import * as THREE from 'three/webgpu';
import { Fn, screenUV, texture, smoothstep } from 'three/tsl';

function nativeTexture(renderer, target) {
  const data = renderer.backend.get(target.texture);
  if (!data.initialized || !data.texture) throw new Error('Fireplace target was not initialized');
  return data.texture;
}

export function createFireplaceSurface({ renderer, parent, camera: mainCamera }) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const pixelScale = Math.min(1, Math.sqrt(400000 / Math.max(1, size.x * size.y)));
  const width = Math.max(2, Math.floor(size.x * pixelScale));
  const height = Math.max(2, Math.floor(size.y * pixelScale));
  const target = new THREE.RenderTarget(width, height, {
    type: THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    stencilBuffer: false,
    samples: 0,
    generateMipmaps: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  // Fireplace already tone-maps and gamma-encodes its final image.
  target.texture.colorSpace = THREE.NoColorSpace;
  renderer.initRenderTarget(target);
  const outputTexture = nativeTexture(renderer, target);

  const ready = (async () => {
    if (!renderer.backend.isWebGPUBackend) throw new Error('Fireplace requires WebGPU');
    const { FireplaceConnection } = await import('/vendor/fireplace/fireplace.js');
    return FireplaceConnection.create(renderer.backend.device, outputTexture, width, height, {
      room: 'campfire', quality: 'low', detail: 'low', mode: 'lit',
    });
  })();
  let connection = null;
  let active = false;
  let worldAccumulator = 0;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  ready.then((value) => { connection = value; }).catch((error) => {
    window.__FIREPLACE_ERROR__ = String(error?.stack || error);
    console.error('[fireplace]', error);
  });

  const pipeline = new THREE.RenderPipeline(
    renderer,
    Fn(() => texture(target.texture, screenUV))(),
  );
  pipeline.outputColorTransform = false;

  const group = new THREE.Group();
  group.name = 'MultiverseCampfire';
  group.position.set(5.5, 0.35, -6.8);
  group.rotation.y = Math.PI;
  parent?.add(group);

  const fireTexel = Fn(() => texture(target.texture, screenUV))();
  const fireMat = new THREE.MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  fireMat.colorNode = fireTexel.rgb;
  const luminance = fireTexel.r.mul(0.2126)
    .add(fireTexel.g.mul(0.7152))
    .add(fireTexel.b.mul(0.0722));
  fireMat.opacityNode = smoothstep(0.02, 0.25, luminance);
  const portal = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.0), fireMat);
  portal.position.y = 1.0;
  group.add(portal);

  const stoneMat = new THREE.MeshStandardNodeMaterial({ color: 0x4a4642, roughness: 0.92, metalness: 0.02 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.26, 8, 32), stoneMat);
  ring.rotation.x = Math.PI / 2;
  ring.scale.set(1, 0.62, 1);
  ring.position.y = 0.08;
  group.add(ring);

  const camPosition = new THREE.Vector3();
  const camForward = new THREE.Vector3();
  const camMatrix = new THREE.Matrix4();
  const camQuaternion = new THREE.Quaternion();
  const groupQuaternion = new THREE.Quaternion();

  function syncToMainCamera() {
    if (!connection || !mainCamera || active) return;
    group.updateWorldMatrix(true, false);
    mainCamera.updateMatrixWorld();
    camMatrix.copy(group.matrixWorld).invert();
    mainCamera.getWorldPosition(camPosition).applyMatrix4(camMatrix);
    mainCamera.getWorldDirection(camForward).transformDirection(camMatrix);
    const cam = connection.camera;
    cam.mode = 'look';
    cam.flight = null;
    cam.place = [camPosition.x, camPosition.y, camPosition.z];
    cam.pitch = Math.asin(THREE.MathUtils.clamp(camForward.y, -1, 1));
    cam.yaw = Math.atan2(-camForward.x, -camForward.z);
    cam.fovDeg = mainCamera.fov;
    mainCamera.getWorldQuaternion(camQuaternion);
    group.getWorldQuaternion(groupQuaternion).invert();
    portal.quaternion.copy(groupQuaternion.multiply(camQuaternion));
  }

  const exitHint = document.createElement('div');
  exitHint.id = 'fireplace-exit';
  exitHint.textContent = 'F / Esc — Leave fireplace · drag to orbit · wheel to zoom';
  exitHint.hidden = true;
  document.body.appendChild(exitHint);

  function setActive(value) {
    active = value;
    document.body.classList.toggle('fireplace-mode', value);
    exitHint.hidden = !value;
    renderer.domElement.style.cursor = value ? 'grabbing' : '';
    if (!value && pointerId != null && renderer.domElement.hasPointerCapture(pointerId)) {
      renderer.domElement.releasePointerCapture(pointerId);
    }
    pointerId = null;
  }

  async function enter() {
    if (active) return;
    await ready;
    if (!connection) return;
    setActive(true);
  }

  function exit() {
    if (active) setActive(false);
  }

  renderer.domElement.addEventListener('pointerdown', (event) => {
    if (!active || event.button !== 0) return;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    renderer.domElement.setPointerCapture(event.pointerId);
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  renderer.domElement.addEventListener('pointermove', (event) => {
    if (!active || event.pointerId !== pointerId) return;
    connection.camera.orbit((event.clientX - lastX) * 0.006, (event.clientY - lastY) * 0.006);
    lastX = event.clientX;
    lastY = event.clientY;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  const endPointer = (event) => {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    if (renderer.domElement.hasPointerCapture(event.pointerId)) renderer.domElement.releasePointerCapture(event.pointerId);
    event.stopImmediatePropagation();
  };
  renderer.domElement.addEventListener('pointerup', endPointer, true);
  renderer.domElement.addEventListener('pointercancel', endPointer, true);

  renderer.domElement.addEventListener('wheel', (event) => {
    if (!active) return;
    connection.camera.zoom(Math.exp(event.deltaY * 0.001));
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { passive: false, capture: true });

  window.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'f' && event.key !== 'Escape') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat) return;
    if (active) exit(); else enter().catch(() => {});
  }, true);

  return {
    group,
    ready,
    get active() { return active; },
    enter,
    exit,
    update(dt) {
      if (!connection) return;
      if (active) {
        connection.update(dt);
      } else {
        syncToMainCamera();
        worldAccumulator += dt;
        if (worldAccumulator < 1 / 20) return;
        const step = Math.min(worldAccumulator, 0.1);
        worldAccumulator = 0;
        connection.update(step);
      }
    },
    resize(w, h) {
      if (!connection) return;
      const rw = Math.max(2, Math.floor(w));
      const rh = Math.max(2, Math.floor(h));
      const scale = Math.min(1, Math.sqrt(400000 / Math.max(1, rw * rh)));
      const targetWidth = Math.max(2, Math.floor(rw * scale));
      const targetHeight = Math.max(2, Math.floor(rh * scale));
      target.setSize(targetWidth, targetHeight);
      renderer.initRenderTarget(target);
      const texture = nativeTexture(renderer, target);
      connection.renderer.context = { getCurrentTexture: () => texture };
      connection.resize(targetWidth, targetHeight);
    },
    renderFullscreen() {
      if (!active) return;
      renderer.setRenderTarget(null);
      renderer.setMRT(null);
      pipeline.render();
    },
  };
}
