import { Water } from './src/water';
import { Pool } from './src/pool';
import { Sphere } from './src/sphere';
import { Cubemap } from './src/cubemap';

function uniformBuffer(device: GPUDevice, size: number, label: string): GPUBuffer {
  return device.createBuffer({
    label,
    size,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
}

async function loadTexture(device: GPUDevice, url: string): Promise<GPUTexture> {
  const response = await fetch(url);
  const bitmap = await createImageBitmap(await response.blob());
  const texture = device.createTexture({
    label: url,
    size: [bitmap.width, bitmap.height],
    format: 'rgba8unorm',
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
  });
  device.queue.copyExternalImageToTexture(
    { source: bitmap, flipY: true },
    { texture },
    { width: bitmap.width, height: bitmap.height },
  );
  bitmap.close();
  return texture;
}

/**
 * Resource/lifecycle glue around the upstream Water class. The upstream
 * simulation, normal, sphere-displacement and caustics WGSL are unchanged.
 */
export class WebgpuWaterConnection {
  readonly water: Water;
  readonly pool: Pool;
  readonly sphere: Sphere;
  readonly sphere2: Sphere;
  private readonly device: GPUDevice;
  private readonly waveTexture: GPUTexture;
  private readonly causticTexture: GPUTexture;
  private readonly commonUniforms = new Float32Array(20);
  private readonly sphereCommonUniforms = new Float32Array(20);
  private readonly poolViewProjection = new Float32Array(16);
  private readonly sphereViewProjection = new Float32Array(16);
  private readonly lightUniforms = new Float32Array(4);
  private readonly sphereUniforms = new Float32Array(4);
  private readonly sphere2Uniforms = new Float32Array(4);
  private readonly sphereRenderUniforms = new Float32Array(4);
  private readonly sphere2RenderUniforms = new Float32Array(4);
  private readonly shadowUniforms = new Float32Array(4);
  private readonly waterUniforms = new Float32Array(4);
  private readonly commonBuffer: GPUBuffer;
  private readonly commonSphereBuffer: GPUBuffer;
  private readonly lightBuffer: GPUBuffer;
  private readonly sphereBuffer: GPUBuffer;
  private readonly sphere2Buffer: GPUBuffer;
  private readonly sphereRenderBuffer: GPUBuffer;
  private readonly sphere2RenderBuffer: GPUBuffer;
  private readonly shadowBuffer: GPUBuffer;
  private readonly waterBuffer: GPUBuffer;
  private lastSphere = new Float32Array(4);
  private hasSphere = false;

  private constructor(
    device: GPUDevice,
    water: Water,
    pool: Pool,
    sphere: Sphere,
    sphere2: Sphere,
    waveTexture: GPUTexture,
    causticTexture: GPUTexture,
    commonBuffer: GPUBuffer,
    commonSphereBuffer: GPUBuffer,
    lightBuffer: GPUBuffer,
    sphereBuffer: GPUBuffer,
    sphere2Buffer: GPUBuffer,
    sphereRenderBuffer: GPUBuffer,
    sphere2RenderBuffer: GPUBuffer,
    shadowBuffer: GPUBuffer,
    waterBuffer: GPUBuffer,
  ) {
    this.device = device;
    this.water = water;
    this.pool = pool;
    this.sphere = sphere;
    this.sphere2 = sphere2;
    this.waveTexture = waveTexture;
    this.causticTexture = causticTexture;
    this.commonBuffer = commonBuffer;
    this.commonSphereBuffer = commonSphereBuffer;
    this.lightBuffer = lightBuffer;
    this.sphereBuffer = sphereBuffer;
    this.sphere2Buffer = sphere2Buffer;
    this.sphereRenderBuffer = sphereRenderBuffer;
    this.sphere2RenderBuffer = sphere2RenderBuffer;
    this.shadowBuffer = shadowBuffer;
    this.waterBuffer = waterBuffer;
    this.lightUniforms.set([-0.35, 0.86, 0.28, 0]);
    this.shadowUniforms.set([0.12, 1, 1, 0]);
    this.waterUniforms.set([1, 1, 1.333, 0.02]);
    device.queue.writeBuffer(this.lightBuffer, 0, this.lightUniforms);
    device.queue.writeBuffer(this.shadowBuffer, 0, this.shadowUniforms);
    device.queue.writeBuffer(this.waterBuffer, 0, this.waterUniforms);
    for (let i = 0; i < 8; i++) {
      water.addDrop(Math.random() * 1.6 - 0.8, Math.random() * 1.6 - 0.8, 0.03, i % 2 ? 0.01 : -0.01);
    }
  }

  static async create(
    device: GPUDevice,
    waveTexture: GPUTexture,
    causticTexture: GPUTexture,
    colorFormat: GPUTextureFormat,
    assetBase = '/vendor/webgpu-water/',
  ): Promise<WebgpuWaterConnection> {
    const [tileTexture, skyTexture] = await Promise.all([
      loadTexture(device, `${assetBase}tiles-hd.jpg`),
      new Cubemap(device).load({
        xpos: `${assetBase}xpos.jpg`,
        xneg: `${assetBase}xneg.jpg`,
        ypos: `${assetBase}ypos.jpg`,
        yneg: `${assetBase}yneg.jpg`,
        zpos: `${assetBase}zpos.jpg`,
        zneg: `${assetBase}zneg.jpg`,
      }),
    ]);
    const tileSampler = device.createSampler({
      magFilter: 'linear', minFilter: 'linear',
      addressModeU: 'repeat', addressModeV: 'repeat',
    });
    const skySampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
    const commonBuffer = uniformBuffer(device, 80, 'webgpu-water/common');
    const commonSphereBuffer = uniformBuffer(device, 80, 'webgpu-water/common-sphere');
    const lightBuffer = uniformBuffer(device, 16, 'webgpu-water/light');
    const sphereBuffer = uniformBuffer(device, 16, 'webgpu-water/sphere');
    const sphere2Buffer = uniformBuffer(device, 16, 'webgpu-water/sphere-2');
    const sphereRenderBuffer = uniformBuffer(device, 16, 'webgpu-water/sphere-render');
    const sphere2RenderBuffer = uniformBuffer(device, 16, 'webgpu-water/sphere2-render');
    const shadowBuffer = uniformBuffer(device, 16, 'webgpu-water/shadow');
    const waterBuffer = uniformBuffer(device, 16, 'webgpu-water/parameters');
    const water = new Water(
      device, 256, 256, commonBuffer, lightBuffer, sphereBuffer,
      shadowBuffer, waterBuffer, tileTexture, tileSampler, skyTexture, skySampler,
    );
    const pool = new Pool(
      device, colorFormat, commonBuffer, tileTexture, tileSampler,
      lightBuffer, sphereBuffer, shadowBuffer,
    );
    const sphere = new Sphere(device, colorFormat, commonSphereBuffer, lightBuffer, sphereRenderBuffer);
    const sphere2 = new Sphere(device, colorFormat, commonSphereBuffer, lightBuffer, sphere2RenderBuffer);
    return new WebgpuWaterConnection(
      device, water, pool, sphere, sphere2, waveTexture, causticTexture, commonBuffer,
      commonSphereBuffer, lightBuffer, sphereBuffer, sphere2Buffer, sphereRenderBuffer, sphere2RenderBuffer, shadowBuffer, waterBuffer,
    );
  }

  update(
    viewProjection: ArrayLike<number>,
    sphereViewProjection: ArrayLike<number>,
    eyePosition: ArrayLike<number>,
    sphereCenter: ArrayLike<number>,
    sphereRadius: number,
    sphereCenter2: ArrayLike<number> = sphereCenter,
    sphereRadius2 = sphereRadius * 0.8,
    renderCenter: ArrayLike<number> = sphereCenter,
    renderRadius = sphereRadius,
    renderCenter2: ArrayLike<number> = sphereCenter2,
    renderRadius2 = sphereRadius2,
  ): void {
    this.poolViewProjection.set(viewProjection);
    this.sphereViewProjection.set(sphereViewProjection);
    this.commonUniforms.set(viewProjection, 0);
    this.commonUniforms.set(eyePosition, 16);
    this.sphereCommonUniforms.set(sphereViewProjection, 0);
    this.sphereCommonUniforms.set(eyePosition, 16);
    this.sphereUniforms.set(sphereCenter, 0);
    this.sphereUniforms[3] = sphereRadius;
    this.device.queue.writeBuffer(this.commonBuffer, 0, this.commonUniforms);
    this.device.queue.writeBuffer(this.commonSphereBuffer, 0, this.sphereCommonUniforms);
    this.sphere2Uniforms.set(sphereCenter2, 0);
    this.sphere2Uniforms[3] = sphereRadius2;
    this.device.queue.writeBuffer(this.sphereBuffer, 0, this.sphereUniforms);
    this.device.queue.writeBuffer(this.sphere2Buffer, 0, this.sphere2Uniforms);
    this.sphereRenderUniforms.set(renderCenter, 0);
    this.sphereRenderUniforms[3] = renderRadius;
    this.sphere2RenderUniforms.set(renderCenter2, 0);
    this.sphere2RenderUniforms[3] = renderRadius2;
    this.device.queue.writeBuffer(this.sphereRenderBuffer, 0, this.sphereRenderUniforms);
    this.device.queue.writeBuffer(this.sphere2RenderBuffer, 0, this.sphere2RenderUniforms);
    if (!this.hasSphere || this.lastSphere.some((value, index) => Math.abs(value - this.sphereUniforms[index]) > 1e-5)) {
      if (this.hasSphere) this.water.moveSphere(this.lastSphere, this.sphereUniforms, sphereRadius);
      this.lastSphere.set(this.sphereUniforms);
      this.hasSphere = true;
    }
    this.water.stepSimulation();
    this.water.stepSimulation();
    this.water.updateNormals();
    this.water.updateNormals(this.waveTexture);
    this.water.updateCaustics();
    this.water.updateCaustics(this.causticTexture);
  }

  setLight(x: number, y: number, z: number): void {
    this.lightUniforms.set([x, y, z, 0]);
    this.device.queue.writeBuffer(this.lightBuffer, 0, this.lightUniforms);
  }

  addDrop(x: number, y: number, strength = 0.01): void {
    this.water.addDrop(x, y, 0.03, strength);
  }

  renderScene(passEncoder: GPURenderPassEncoder): void {
    this.pool.render(passEncoder, this.water.textureA, this.water.sampler, this.water.causticsTexture);
    this.sphere.render(passEncoder, this.water.textureA, this.water.sampler, this.water.causticsTexture);
    this.sphere2.render(passEncoder, this.water.textureA, this.water.sampler, this.water.causticsTexture);
    this.water.renderSurface(passEncoder);
  }
}
