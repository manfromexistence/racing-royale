//! Native WebGPU rendering of jeantimex/threejs-water's heightfield solver.
//! A compact CPU wave integrator streams height/normal vertex attributes into
//! WebGPU; caustics, reflection/refraction, pool shading and spheres stay on GPU.
import * as THREE from 'three/webgpu';
import { invoke } from './vendor/tauri-api/api/core.js';
import { createRawWater } from './raw-water.js';
import { cityUniforms } from './tsl-materials.js';
import {
  Fn, float, vec2, vec3, vec4, uniform, texture,
  length, normalize, max, min, mix, abs, exp, pow,
  smoothstep, clamp, refract, reflect, cross, dot,
  triplanarTexture, cubeTexture, cameraPosition, modelWorldMatrix, modelWorldMatrixInverse,
  sqrt, sign, select, positionLocal
} from 'three/tsl';

const SIM = 128;
const COUNT = SIM * SIM;
const WIDTH = 14;
const DEPTH = 12;
const AHEAD = 5.5;
const WALL_H = 1.45;
const WATER_Y = 1.35;
const DROP_RADIUS = 0.52;

export function createWaterSurface({ scene, renderer, cameraSystem, controllerManager }) {
  // The upstream webgpu-water solver writes into Three-owned data targets.
  // Its original WGSL runs on the same GPUDevice; no second canvas is created.
  const waveType = renderer.backend.device.features.has('float32-filterable')
    ? THREE.FloatType : THREE.HalfFloatType;
  const waveTarget = new THREE.RenderTarget(SIM, SIM, {
    type: waveType,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    stencilBuffer: false,
    samples: 0,
    generateMipmaps: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  waveTarget.texture.colorSpace = THREE.NoColorSpace;
  const causticTarget = new THREE.RenderTarget(1024, 1024, {
    type: THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    stencilBuffer: false,
    samples: 0,
    generateMipmaps: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  causticTarget.texture.colorSpace = THREE.NoColorSpace;
  const rawWaterReady = createRawWater(renderer, waveTarget, causticTarget);
  let rawWater = null;
  rawWaterReady.then((value) => { rawWater = value; });

  function addDrop(nx, nz, amp = 0.5) {
    if (rawWater) rawWater.addDrop(
      Math.max(-1, Math.min(1, nx)),
      Math.max(-1, Math.min(1, nz)),
      amp * 0.05,
    );
  }

  const sphereNew = [uniform(new THREE.Vector3()), uniform(new THREE.Vector3())];
  const sphereRadius = [uniform(1.1), uniform(0.88)];
  let clock = 0;

  const waveAt = Fn(([p]) => texture(waveTarget.texture, p.xy.clamp(0, 1)).level(0));
  const heightAt = Fn(([p]) => waveAt(p).r.mul(6.0));

  const tileTexture = new THREE.TextureLoader().load('/textures/pool/tiles.jpg');
  tileTexture.colorSpace = THREE.SRGBColorSpace;
  tileTexture.wrapS = THREE.RepeatWrapping;
  tileTexture.wrapT = THREE.RepeatWrapping;
  tileTexture.anisotropy = Math.min(8, renderer.capabilities?.getMaxAnisotropy?.() || 1);
  const lightDirection = uniform(new THREE.Vector3(-0.35, 0.86, 0.28).normalize());

  function tileMaterial(caustics) {
    const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    mat.colorNode = Fn(() => {
      const tex = triplanarTexture(texture(tileTexture), null, null, float(0.72));
      const aboveWater = smoothstep(float(WATER_Y - 0.08), float(WATER_Y + 0.08), positionLocal.y);
      let c = tex.rgb.mul(mix(vec3(0.30, 0.70, 0.80), vec3(0.76, 0.83, 0.86), aboveWater));
      if (caustics) {
        const cuv = vec2(positionLocal.x.div(WIDTH).add(0.5), float(0.5).sub(positionLocal.z.div(DEPTH)));
        const info = texture(causticTarget.texture, cuv);
        c = c.add(vec3(0.85, 1.05, 0.95).mul(info.r).mul(0.32)).mul(info.g);
      }
      return vec4(c, float(1));
    })();
    return mat;
  }

  // The same sky cubemap used by the upstream demo gives real Fresnel sun
  // glints and sky reflections instead of a flat painted rectangle.
  const sky = new THREE.CubeTextureLoader().load([
    '/textures/water-sky/xpos.jpg', '/textures/water-sky/xneg.jpg',
    '/textures/water-sky/ypos.jpg', '/textures/water-sky/yneg.jpg',
    '/textures/water-sky/zpos.jpg', '/textures/water-sky/zneg.jpg',
  ]);
  sky.colorSpace = THREE.SRGBColorSpace;

  const poolMin = vec3(-WIDTH * 0.5, 0.05 - WATER_Y, -DEPTH * 0.5);
  const poolMax = vec3(WIDTH * 0.5, 2.0, DEPTH * 0.5);
  const intersectPool = Fn(([origin, ray]) => {
    const safeRay = ray.add(vec3(0.00001));
    const t0 = poolMin.sub(origin).div(safeRay);
    const t1 = poolMax.sub(origin).div(safeRay);
    const near = min(t0, t1);
    const far = max(t0, t1);
    return vec2(max(max(near.x, near.y), near.z), min(min(far.x, far.y), far.z));
  });
  const intersectSphereRay = Fn(([origin, ray, center, radius]) => {
    const oc = origin.sub(center);
    const b = dot(oc, ray);
    const c = dot(oc, oc).sub(radius.mul(radius));
    const disc = b.mul(b).sub(c);
    const root = sqrt(max(disc, float(0)));
    const hit = b.negate().sub(root);
    return select(disc.greaterThan(0).and(hit.greaterThan(0)), hit, float(1000000));
  });
  const shadePool = Fn(([hit]) => {
    const floorHit = hit.y.lessThan(0.05 - WATER_Y + 0.04);
    let n = vec3(0, 0, sign(hit.z).negate());
    n = select(abs(hit.x).greaterThan(WIDTH * 0.5 - 0.04), vec3(sign(hit.x).negate(), 0, 0), n);
    n = select(floorHit, vec3(0, 1, 0), n);
    const tex = triplanarTexture(texture(tileTexture), null, null, float(0.72), hit, n);
    const aboveWater = smoothstep(float(-0.08), float(0.08), hit.y);
    let c = tex.rgb.mul(mix(vec3(0.52, 0.82, 0.86), vec3(1), aboveWater));
    const cuv = vec2(hit.x.div(WIDTH).add(0.5), float(0.5).sub(hit.z.div(DEPTH)));
    const info = texture(causticTarget.texture, cuv);
    const floorMask = select(floorHit, float(1), float(0));
    c = c.add(vec3(0.55, 0.95, 1.0).mul(info.r).mul(0.22).mul(floorMask))
      .mul(mix(float(1), info.g, floorMask));
    return c;
  });
  const shadeSphere = Fn(([hit, center]) => {
    const n = normalize(hit.sub(center));
    const diffuse = max(dot(n, lightDirection), float(0));
    let c = vec3(0.48, 0.62, 0.65).mul(float(0.38).add(diffuse.mul(0.62)));
    const cuv = vec2(hit.x.div(WIDTH).add(0.5), float(0.5).sub(hit.z.div(DEPTH)));
    const info = texture(causticTarget.texture, cuv);
    const underwater = float(1).sub(smoothstep(float(-0.04), float(0.04), hit.y));
    c = c.add(vec3(0.45, 0.72, 0.68).mul(info.r).mul(underwater).mul(0.3));
    c = c.mul(info.g).mul(mix(vec3(1), vec3(0.62, 0.88, 0.92), underwater));
    return c;
  });
  const traceWaterRay = Fn(([origin, ray]) => {
    let objectDistance = float(1000000);
    let hitCenter = sphereNew[0];
    for (let i = 0; i < 2; i++) {
      const d = intersectSphereRay(origin, ray, sphereNew[i], sphereRadius[i]);
      const nearer = d.lessThan(objectDistance);
      objectDistance = select(nearer, d, objectDistance);
      hitCenter = select(nearer, sphereNew[i], hitCenter);
    }
    const t = intersectPool(origin, ray);
    const poolHit = origin.add(ray.mul(t.y));
    const poolColor = shadePool(poolHit);
    const worldRay = normalize(modelWorldMatrix.mul(vec4(ray, 0)).xyz);
    const skyColor = cubeTexture(sky, worldRay).rgb;
    const sun = pow(max(dot(lightDirection, ray), float(0)), float(1800))
      .mul(vec3(8, 6.5, 5));
    let color = select(poolHit.y.greaterThan(0.17), skyColor.add(sun), poolColor);
    color = select(objectDistance.lessThan(999999), shadeSphere(origin.add(ray.mul(objectDistance)), hitCenter), color);
    return select(ray.y.lessThan(0), color.mul(vec3(0.38, 0.88, 1.12)), color);
  });

  // Existing Three material samples the upstream solver's real height/normal
  // texture. Channel layout is R=height, G=velocity, B=normal.x, A=normal.z.
  const waterMat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  waterMat.outputNode = Fn(() => {
    const p = vec2(positionLocal.x.div(WIDTH).add(0.5), positionLocal.z.div(DEPTH).add(0.5));
    const data = waveAt(p);
    const h = data.r.mul(6.0);
    const nx = data.b.mul(1.8);
    const nz = data.a.mul(1.8);
    const normal = normalize(vec3(
      nx,
      sqrt(max(float(0.001), float(1).sub(nx.mul(nx)).sub(nz.mul(nz)))),
      nz
    ));
    const surfacePos = positionLocal.add(vec3(0, h, 0));
    const cameraLocal = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz;
    const incoming = normalize(surfacePos.sub(cameraLocal));
    const reflected = reflect(incoming, normal);
    const refracted = refract(incoming, normal, float(1).div(1.333));
    const fresnel = mix(float(0.12), float(1), pow(float(1).sub(max(dot(normal, incoming.negate()), float(0))), float(4)));
    const reflectedColor = traceWaterRay(surfacePos, reflected).mul(vec3(0.72, 0.88, 1.0));
    const refractedColor = traceWaterRay(surfacePos, refracted);
    const clearBlue = vec3(0.015, 0.28, 0.44);
    const color = mix(refractedColor, reflectedColor, fresnel);
    const finalColor = mix(color, clearBlue, float(0.18))
      .add(abs(data.b).add(abs(data.a)).mul(vec3(0.012, 0.028, 0.034)));
    return vec4(finalColor, float(1));
  })();
  waterMat.positionNode = Fn(() => {
    const p = vec2(positionLocal.x.div(WIDTH).add(0.5), positionLocal.z.div(DEPTH).add(0.5));
    return positionLocal.add(vec3(0, heightAt(p), 0));
  })();

  const orbMat = new THREE.MeshPhysicalNodeMaterial({
    color: 0x9aeeee,
    roughness: 0.22,
    metalness: 0.0,
    clearcoat: 0.8,
    clearcoatRoughness: 0.06,
    envMap: sky,
    envMapIntensity: 1.35,
  });

  const group = new THREE.Group();
  group.name = 'MultiverseResortPool';
  scene.add(group);

  const floorGeo = new THREE.PlaneGeometry(WIDTH, DEPTH, 1, 1);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMesh = new THREE.Mesh(floorGeo, tileMaterial(true));
  floorMesh.position.y = 0.05;
  floorMesh.visible = false;
  // upstream raw pool replaces this proxy: group.add(floorMesh);

  const longGeo = new THREE.BoxGeometry(WIDTH, WALL_H, 0.18);
  const shortGeo = new THREE.BoxGeometry(0.18, WALL_H, DEPTH);
  const wallMat = tileMaterial(false);
  for (const z of [-DEPTH / 2, DEPTH / 2]) {
    const w = new THREE.Mesh(longGeo, wallMat);
    w.position.set(0, WALL_H / 2 + 0.05, z);
    w.visible = false;
    // upstream raw pool replaces this proxy: group.add(w);
  }
  for (const x of [-WIDTH / 2, WIDTH / 2]) {
    const w = new THREE.Mesh(shortGeo, wallMat);
    w.position.set(x, WALL_H / 2 + 0.05, 0);
    w.visible = false;
    // upstream raw pool replaces this proxy: group.add(w);
  }

  const rimMat = new THREE.MeshStandardNodeMaterial({ color: 0xd9f7f5, roughness: 0.32, metalness: 0.08 });
  const rimLong = new THREE.BoxGeometry(WIDTH + 0.5, 0.22, 0.42);
  const rimShort = new THREE.BoxGeometry(0.42, 0.22, DEPTH);
  for (const z of [-DEPTH / 2, DEPTH / 2]) {
    const rim = new THREE.Mesh(rimLong, rimMat);
    rim.position.set(0, WALL_H + 0.12, z);
    rim.visible = false;
    // upstream raw pool replaces this proxy: group.add(rim);
  }
  for (const x of [-WIDTH / 2, WIDTH / 2]) {
    const rim = new THREE.Mesh(rimShort, rimMat);
    rim.position.set(x, WALL_H + 0.12, 0);
    rim.visible = false;
    // upstream raw pool replaces this proxy: group.add(rim);
  }

  const surfGeo = new THREE.PlaneGeometry(WIDTH - 0.2, DEPTH - 0.2, SIM - 1, SIM - 1);
  surfGeo.rotateX(-Math.PI / 2);
  const surface = new THREE.Mesh(surfGeo, waterMat);
  surface.position.y = WATER_Y;
  surface.visible = false;
  surface.frustumCulled = false;
  // upstream raw pool replaces this proxy: group.add(surface);

  const orbGeo = new THREE.SphereGeometry(1.1, 24, 18);
  const orbs = [new THREE.Mesh(orbGeo, orbMat), new THREE.Mesh(orbGeo, orbMat)];
  orbs[0].position.set(-2.6, 2.35, -1.8);
  orbs[1].position.set(2.4, 2.25, 1.6);
  orbs[1].scale.setScalar(0.8);
  for (const orb of orbs) orb.visible = false;
  group.add(...orbs);

  // Raycast drag-and-drop for both spheres, plus upstream-style water dragging.
  // Ball drags use a camera-facing plane, so pointer movement controls X, Y and Z.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();
  const dragOffset = new THREE.Vector3();
  const waterPoint = new THREE.Vector3();
  let dragIndex = -1;
  let dragPointerId = null;
  let dragMode = null;
  const baseY = [2.35, 2.25];
  const fallVelocity = [0, 0];
  const api = { dragging: false, dragMode: null, lastHit: -1, dragCount: 0, dropCount: 0 };

  function setPointer(event) {
    const rect = cameraSystem.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, cameraSystem.camera);
  }

  function capturePointer(event) {
    dragPointerId = event.pointerId;
    api.dragging = true;
    try {
      cameraSystem.domElement.setPointerCapture(event.pointerId);
    } catch {
      api.dragging = false;
      dragMode = null;
      dragIndex = -1;
      dragPointerId = null;
      return false;
    }
    event.preventDefault();
    event.stopPropagation();
    return true;
  }

  cameraSystem.domElement.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (dragIndex >= 0 || dragMode || !event.isPrimary) return;
    group.updateMatrixWorld(true);
    cameraSystem.camera.updateMatrixWorld(true);
    setPointer(event);
    const hits = raycaster.intersectObjects(orbs, false);
    if (hits.length) {
      api.lastHit = orbs.indexOf(hits[0].object);
      dragIndex = api.lastHit;
      dragMode = 'ball';
      const localHit = group.worldToLocal(hits[0].point.clone());
      dragOffset.copy(orbs[dragIndex].position).sub(localHit);
      const cameraDir = new THREE.Vector3();
      cameraSystem.camera.getWorldDirection(cameraDir);
      dragPlane.setFromNormalAndCoplanarPoint(cameraDir, hits[0].point);
      fallVelocity[dragIndex] = 0;
      if (capturePointer(event)) api.dragMode = 'ball';
      return;
    }

    const waterWorld = group.localToWorld(new THREE.Vector3(0, WATER_Y, 0));
    waterPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), waterWorld);
    if (raycaster.ray.intersectPlane(waterPlane, waterPoint)) {
      const local = group.worldToLocal(waterPoint.clone());
      if (Math.abs(local.x) <= WIDTH / 2 - 0.15 && Math.abs(local.z) <= DEPTH / 2 - 0.15) {
        api.lastHit = -2;
        dragMode = 'water';
        addDrop(local.x / (WIDTH / 2), local.z / (DEPTH / 2), 0.30);
        api.dropCount++;
        if (capturePointer(event)) api.dragMode = 'water';
      }
    }
  }, true);

  cameraSystem.domElement.addEventListener('pointermove', (event) => {
    if (!dragMode || event.pointerId !== dragPointerId) return;
    setPointer(event);
    if (dragMode === 'ball' && dragIndex >= 0) {
      if (!raycaster.ray.intersectPlane(dragPlane, hitPoint)) return;
      group.updateMatrixWorld(true);
      const local = group.worldToLocal(hitPoint.clone()).add(dragOffset);
      const radius = orbs[dragIndex].scale.x * 1.1;
      orbs[dragIndex].position.x = Math.max(-WIDTH / 2 + radius + 0.12, Math.min(WIDTH / 2 - radius - 0.12, local.x));
      orbs[dragIndex].position.y = Math.max(radius + 0.06, Math.min(4.5, local.y));
      orbs[dragIndex].position.z = Math.max(-DEPTH / 2 + radius + 0.12, Math.min(DEPTH / 2 - radius - 0.12, local.z));
      orbs[dragIndex].updateMatrixWorld(true);
    } else if (dragMode === 'water' && raycaster.ray.intersectPlane(waterPlane, waterPoint)) {
      const local = group.worldToLocal(waterPoint.clone());
      if (Math.abs(local.x) <= WIDTH / 2 && Math.abs(local.z) <= DEPTH / 2) {
        addDrop(local.x / (WIDTH / 2), local.z / (DEPTH / 2), 0.15);
        api.dropCount++;
      }
    }
    event.preventDefault();
    event.stopPropagation();
  }, true);

  function endDrag(event) {
    if (!dragMode || (event.pointerId != null && event.pointerId !== dragPointerId)) return;
    const pointerId = event.pointerId ?? dragPointerId;
    if (dragMode === 'ball' && dragIndex >= 0) {
      const orb = orbs[dragIndex];
      addDrop(orb.position.x / (WIDTH / 2), orb.position.z / (DEPTH / 2), 0.48);
      fallVelocity[dragIndex] = -0.35;
      api.dragCount++;
    } else if (dragMode === 'water') {
      api.dropCount++;
    }
    dragMode = null;
    dragIndex = -1;
    dragPointerId = null;
    api.dragging = false;
    api.dragMode = null;
    if (cameraSystem.domElement.hasPointerCapture(pointerId)) {
      cameraSystem.domElement.releasePointerCapture(pointerId);
    }
    event.preventDefault();
    event.stopPropagation();
  }
  cameraSystem.domElement.addEventListener('pointerup', endDrag, true);
  cameraSystem.domElement.addEventListener('pointercancel', endDrag, true);
  cameraSystem.domElement.addEventListener('lostpointercapture', endDrag, true);
  window.addEventListener('blur', () => {
    if (dragMode) endDrag({ pointerId: null, preventDefault() {}, stopPropagation() {} });
  });

  function place() {
    const ent = controllerManager.getActiveEntity();
    if (!ent) return;
    const p = ent.position;
    const h = ent.heading;
    const roadY = Math.max(0, (p.y || 1.0) - 0.9);
    group.position.set(p.x + Math.sin(h) * AHEAD, roadY, p.z + Math.cos(h) * AHEAD);
    group.rotation.y = h;
  }
  place();

  const reportErrors = [];
  window.addEventListener('error', (event) => {
    if (reportErrors.length < 20) reportErrors.push(String(event.message || event.error || 'error'));
  });
  window.addEventListener('unhandledrejection', (event) => {
    if (reportErrors.length < 20) reportErrors.push(String(event.reason || 'unhandled rejection'));
  });
  const sessionId = crypto.randomUUID();
  let prev = null;
  let ambient = 0;
  let reportAt = -1;
  let reportSeq = 0;
  const poolMatrix = new THREE.Matrix4();
  const inversePoolMatrix = new THREE.Matrix4();
  const viewProjection = new THREE.Matrix4();
  const sphereViewProjection = new THREE.Matrix4();
  const rawCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const poolOrigin = new THREE.Vector3();
  const poolScale = new THREE.Vector3(WIDTH * 0.5, WATER_Y - 0.05, DEPTH * 0.5);
  const sphereScale = new THREE.Vector3(WIDTH / 2 / 1.1, WIDTH / 2 / 1.1, WIDTH / 2 / 1.1);
  const sphereMatrix = new THREE.Matrix4();
  const inverseSphereMatrix = new THREE.Matrix4();
  const eyeLocal = new THREE.Vector3();
  const sphereLocal = new THREE.Vector3();
  const sphereLocal2 = new THREE.Vector3();
  const sphereRender = new THREE.Vector3();
  const sphereRender2 = new THREE.Vector3();
  const sphereWorld = new THREE.Vector3();

  function update(dt = 1 / 60) {
    clock += dt;

    for (let i = 0; i < orbs.length; i++) {
      if (i === dragIndex && dragMode === 'ball') continue;
      const target = baseY[i] + Math.sin(clock * 1.25 + i * 2.1) * 0.045;
      fallVelocity[i] += ((target - orbs[i].position.y) * 22 - fallVelocity[i] * 5.5) * dt;
      orbs[i].position.y += fallVelocity[i] * dt;
      const floor = orbs[i].scale.x * 1.1 + 0.06;
      if (orbs[i].position.y < floor) {
        orbs[i].position.y = floor;
        fallVelocity[i] = Math.abs(fallVelocity[i]) * 0.35;
      }
    }

    place();
    group.updateMatrixWorld(true);
    if (rawWater) {
      const sun = cityUniforms.uSkySunDir.value;
      const sc = Math.cos(group.rotation.y);
      const ss = Math.sin(group.rotation.y);
      rawWater.setLight(sun.x * sc - sun.z * ss, sun.y, sun.x * ss + sun.z * sc);
    }
    const ent = controllerManager.getActiveEntity();
    if (ent) {
      const p = ent.position;
      const dx = p.x - group.position.x;
      const dz = p.z - group.position.z;
      const c = Math.cos(group.rotation.y);
      const s = Math.sin(group.rotation.y);
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      if (Math.abs(lx) <= WIDTH / 2 && Math.abs(lz) <= DEPTH / 2 && prev) {
        const speed = Math.hypot(p.x - prev.x, p.z - prev.z) / Math.max(dt, 1e-4);
        if (speed > 0.05) addDrop(lx / (WIDTH / 2), lz / (DEPTH / 2), Math.min(0.40, 0.12 + speed * 0.08));
      }
      prev = { x: p.x, z: p.z };
    }

    ambient += dt;
    if (ambient > 2.4) {
      ambient = 0;
      addDrop(Math.random() * 1.7 - 0.85, Math.random() * 1.7 - 0.85, Math.random() > 0.5 ? 0.18 : -0.14);
    }

    poolOrigin.set(0, WATER_Y, 0).applyMatrix4(group.matrixWorld);
    poolMatrix.compose(poolOrigin, group.quaternion, poolScale);
    inversePoolMatrix.copy(poolMatrix).invert();
    sphereMatrix.compose(poolOrigin, group.quaternion, sphereScale);
    inverseSphereMatrix.copy(sphereMatrix).invert();
    rawCamera.fov = cameraSystem.camera.fov;
    rawCamera.aspect = cameraSystem.camera.aspect;
    rawCamera.coordinateSystem = THREE.WebGPUCoordinateSystem;
    rawCamera.updateProjectionMatrix();
    rawCamera.matrixWorldInverse.copy(cameraSystem.camera.matrixWorldInverse);
    viewProjection.multiplyMatrices(rawCamera.projectionMatrix, rawCamera.matrixWorldInverse).multiply(poolMatrix);
    sphereViewProjection.multiplyMatrices(rawCamera.projectionMatrix, rawCamera.matrixWorldInverse).multiply(sphereMatrix);
    eyeLocal.copy(cameraSystem.camera.position).applyMatrix4(inversePoolMatrix);
    orbs[0].getWorldPosition(sphereWorld);
    sphereLocal.copy(sphereWorld).applyMatrix4(inversePoolMatrix);
    orbs[1].getWorldPosition(sphereWorld);
    sphereLocal2.copy(sphereWorld).applyMatrix4(inversePoolMatrix);
    orbs[0].getWorldPosition(sphereWorld);
    sphereRender.copy(sphereWorld).applyMatrix4(inverseSphereMatrix);
    orbs[1].getWorldPosition(sphereWorld);
    sphereRender2.copy(sphereWorld).applyMatrix4(inverseSphereMatrix);

    for (let i = 0; i < orbs.length; i++) {
      sphereNew[i].value.copy(orbs[i].position);
      sphereNew[i].value.y -= WATER_Y;
    }
    if (rawWater) {
      rawWater.update(
        viewProjection.elements,
        sphereViewProjection.elements,
        eyeLocal.toArray(),
        sphereLocal.toArray(),
        1.1 / 6.5,
        sphereLocal2.toArray(),
        0.88 / 6.5,
        sphereRender.toArray(),
        1.1 / 6.5,
        sphereRender2.toArray(),
        0.88 / 6.5,
      );
    }

    if (clock - reportAt >= 0.5) {
      reportAt = clock;
      const rect = cameraSystem.domElement.getBoundingClientRect();
      const state = {
        schemaVersion: 1, sessionId, seq: ++reportSeq, reportedAtMs: Date.now(),
        ready: !!window.__NYC_SIM__?.firstFrameRendered,
        clock, dragging: api.dragging, dragMode: api.dragMode,
        lastHit: api.lastHit, dragCount: api.dragCount, dropCount: api.dropCount,
        errors: reportErrors.slice().concat(window.__FIREPLACE_ERROR__ || []),
        fps: Number(document.getElementById('hud-fps')?.textContent || 0),
        viewport: { width: rect.width, height: rect.height },
        dom: (() => {
          const overlay = document.getElementById('loading-overlay');
          const style = overlay ? getComputedStyle(overlay) : null;
          const hit = document.elementFromPoint(rect.width / 2, rect.height / 2);
          return {
            overlayClass: overlay?.className,
            overlayDisplay: style?.display,
            overlayOpacity: style?.opacity,
            fireplaceMode: document.body.classList.contains('fireplace-mode'),
            hitId: hit?.id, hitClass: hit?.className,
          };
        })(),
        pool: { x: group.position.x, y: group.position.y, z: group.position.z },
        balls: orbs.map((o) => {
          cameraSystem.camera.updateMatrixWorld(true);
          const world = o.getWorldPosition(new THREE.Vector3());
          const screen = world.clone().project(cameraSystem.camera);
          const clientX = rect.left + (screen.x + 1) * rect.width / 2;
          const clientY = rect.top + (1 - screen.y) * rect.height / 2;
          const hit = document.elementFromPoint(clientX, clientY);
          return {
            x: o.position.x, y: o.position.y, z: o.position.z,
            screenX: clientX, screenY: clientY,
            hitTag: hit?.tagName, hitId: hit?.id,
          };
        }),
      };
      const sendState = (extra = {}) => invoke('dev_report_state', {
        json: JSON.stringify({ ...state, ...extra, reportedAtMs: Date.now() }),
      }).catch(() => {});
      invoke('dev_wave_requested').then((requested) => {
        if (requested && rawWater) {
          return rawWater.sample()
            .then((wave) => sendState({ wave }))
            .catch((error) => sendState({ waveError: String(error?.stack || error) }));
        }
        return sendState();
      }).catch((error) => sendState({ diagnosticError: String(error?.stack || error) }));
    }
  }

  Object.assign(api, {
    group, pool: surface, orbs, place, addDrop, update,
    renderAfter() { if (rawWater) rawWater.renderAfter(); },
    ready: rawWaterReady,
    sampleWave: () => rawWater?.sample(),
    get clock() { return clock; },
  });
  window.__MULTIVERSE_WATER__ = api;
  return api;
}
