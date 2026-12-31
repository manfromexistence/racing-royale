import * as THREE from 'three/webgpu';

const compositeShader = /* wgsl */ `
@binding(0) @group(0) var sourceTexture: texture_2d<f32>;
@binding(1) @group(0) var sourceSampler: sampler;

struct VSOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vs_main(@builtin(vertex_index) index: u32) -> VSOut {
  var positions = array<vec2f, 3>(
    vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0)
  );
  var output: VSOut;
  let p = positions[index];
  output.position = vec4f(p, 0.0, 1.0);
  output.uv = vec2f(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  return output;
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let sample = textureSampleLevel(sourceTexture, sourceSampler, uv, 0.0);
  if (sample.r > 0.98 && sample.g < 0.02 && sample.b > 0.98) {
    discard;
  }
  let brightness = max(sample.r, max(sample.g, sample.b));
  if (brightness < 0.035) {
    discard;
  }
  return sample;
}
`;

function nativeTexture(renderer, target) {
  const data = renderer.backend.get(target.texture);
  if (!data.initialized || !data.texture) throw new Error('Render target was not initialized');
  return data.texture;
}

export async function createRawWater(renderer, waveTarget, causticTarget) {
  if (!renderer.backend.isWebGPUBackend) throw new Error('Raw WebGPU water requires the WebGPU backend');
  renderer.initRenderTarget(waveTarget);
  renderer.initRenderTarget(causticTarget);
  const device = renderer.backend.device;
  const waveTexture = nativeTexture(renderer, waveTarget);
  const causticTexture = nativeTexture(renderer, causticTarget);
  const colorFormat = navigator.gpu.getPreferredCanvasFormat();
  const { WebgpuWaterConnection } = await import('/vendor/webgpu-water/webgpu-water.js');
  const connection = await WebgpuWaterConnection.create(device, waveTexture, causticTexture, colorFormat);

  let rawColor = null;
  let rawDepth = null;
  let compositePipeline = null;
  let compositeLayout = null;
  let compositeBindGroup = null;
  let width = 0;
  let height = 0;
  const size = new THREE.Vector2();
  const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });

  function resize() {
    renderer.getDrawingBufferSize(size);
    const w = Math.max(1, Math.floor(size.x));
    const h = Math.max(1, Math.floor(size.y));
    if (w === width && h === height) return;
    width = w;
    height = h;
    rawColor?.destroy();
    rawDepth?.destroy();
    rawColor = device.createTexture({
      label: 'webgpu-water/color', size: [w, h], format: colorFormat,
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    });
    rawDepth = device.createTexture({
      label: 'webgpu-water/depth', size: [w, h], format: 'depth24plus',
      usage: GPUTextureUsage.RENDER_ATTACHMENT,
    });
    const shaderModule = device.createShaderModule({ label: 'webgpu-water/composite', code: compositeShader });
    compositeLayout = device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
        { binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
      ],
    });
    compositePipeline = device.createRenderPipeline({
      label: 'webgpu-water/composite',
      layout: device.createPipelineLayout({ bindGroupLayouts: [compositeLayout] }),
      vertex: { module: shaderModule, entryPoint: 'vs_main' },
      fragment: {
        module: shaderModule, entryPoint: 'fs_main',
        targets: [{
          format: colorFormat,
          blend: {
            color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
            alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
          },
        }],
      },
      primitive: { topology: 'triangle-list' },
    });
    compositeBindGroup = device.createBindGroup({
      layout: compositeLayout,
      entries: [
        { binding: 0, resource: rawColor.createView() },
        { binding: 1, resource: sampler },
      ],
    });
  }

  return {
    connection,
    update(viewProjection, sphereViewProjection, eyePosition, sphereCenter, sphereRadius, sphereCenter2, sphereRadius2, renderCenter, renderRadius, renderCenter2, renderRadius2) {
      connection.update(viewProjection, sphereViewProjection, eyePosition, sphereCenter, sphereRadius, sphereCenter2, sphereRadius2, renderCenter, renderRadius, renderCenter2, renderRadius2);
    },
    setLight(x, y, z) { connection.setLight(x, y, z); },
    addDrop(x, y, strength) {
      connection.addDrop(x, y, strength);
    },
    renderAfter() {
      if (window.__DISABLE_RAW_COMPOSITE__) return;
      resize();
      const canvas = renderer.getContext().getCurrentTexture();
      const encoder = device.createCommandEncoder({ label: 'webgpu-water/frame' });
      const rawPass = encoder.beginRenderPass({
        label: 'webgpu-water/raw-scene',
        colorAttachments: [{
          view: rawColor.createView(), loadOp: 'clear', storeOp: 'store',
          clearValue: { r: 1, g: 0, b: 1, a: 1 },
        }],
        depthStencilAttachment: {
          view: rawDepth.createView(), depthLoadOp: 'clear', depthStoreOp: 'store', depthClearValue: 1,
        },
      });
      connection.renderScene(rawPass);
      rawPass.end();
      const composite = encoder.beginRenderPass({
        label: 'webgpu-water/composite',
        colorAttachments: [{ view: canvas.createView(), loadOp: 'load', storeOp: 'store' }],
      });
      composite.setPipeline(compositePipeline);
      composite.setBindGroup(0, compositeBindGroup);
      composite.draw(3);
      composite.end();
      device.queue.submit([encoder.finish()]);
    },
    async sample() {
      const pixels = await renderer.readRenderTargetPixelsAsync(waveTarget, 0, 0, waveTarget.width, waveTarget.height);
      const count = waveTarget.width * waveTarget.height * 4;
      const values = pixels instanceof Float32Array
        ? pixels
        : Float32Array.from({ length: count }, (_, i) => THREE.DataUtils.fromHalfFloat(pixels[i]));
      let min = Infinity, max = -Infinity, sum = 0, sumSq = 0, nonFinite = 0;
      for (let i = 0; i < waveTarget.width * waveTarget.height; i++) {
        const h = values[i * 4];
        if (!Number.isFinite(h)) nonFinite++;
        min = Math.min(min, h);
        max = Math.max(max, h);
        sum += h;
        sumSq += h * h;
      }
      return { min, max, mean: sum / (waveTarget.width * waveTarget.height), rms: Math.sqrt(sumSq / (waveTarget.width * waveTarget.height)), nonFinite };
    },
  };
}
