// Persistent drift / tire skid prints laid flat on the road surface.
//
// A single pooled InstancedMesh draws dark quad strips at the rear tire contact
// patches only while the tires are genuinely slipping. Opacity and width scale
// smoothly from the slip threshold to deep drift, and each wheel's strip breaks
// as soon as that wheel stops slipping so no line stretches across the road.

import * as THREE from 'three/webgpu';
import { attribute } from 'three/tsl';

const MAX_SEGMENTS = 12000;
const MIN_STEP = 0.18;   // metres between stamped segments
const MAX_STEP = 8.0;    // break the trail across teleports / resets
const MARK_WIDTH = 0.27; // max tyre contact patch width
const BASE_OPACITY = 0.62;

// Strict slip thresholds: no marks during normal straight-line driving.
const MIN_SPEED = 6.0;            // m/s
const MIN_SLIP_ANGLE = 0.22;      // rad lateral slip angle
const DEEP_SLIP_ANGLE = 0.60;     // rad -> full opacity/width
const MIN_SLIP_RATIO = 0.35;      // longitudinal slip ratio
const DEEP_SLIP_RATIO = 0.90;     // -> full opacity/width
const HANDBRAKE_SPEED_SPAN = 6.0; // m/s fade-in above MIN_SPEED under handbrake

const smooth01 = (t) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

export class SkidMarks {
  constructor(scene, controllerManager) {
    this.controllerManager = controllerManager;
    this.cursor = 0;
    this.count = 0;
    this._lastCount = 0;
    this.dirtyMin = Infinity;
    this.dirtyMax = -1;
    this.tracks = [
      { has: false, x: 0, y: 0, z: 0 },
      { has: false, x: 0, y: 0, z: 0 }
    ];

    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    this.opacityAttr = new THREE.InstancedBufferAttribute(new Float32Array(MAX_SEGMENTS), 1);
    this.opacityAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aSkidOpacity', this.opacityAttr);

    const mat = new THREE.MeshBasicNodeMaterial({
      color: 0x0d0d0f,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      side: THREE.DoubleSide
    });
    mat.opacityNode = attribute('aSkidOpacity', 'float').mul(BASE_OPACITY);

    this.mesh = new THREE.InstancedMesh(geo, mat, MAX_SEGMENTS);
    this.mesh.name = 'DriftSkidMarks';
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.renderOrder = 2;
    this.mesh.count = 0;
    scene.add(this.mesh);

    this._matrix = new THREE.Matrix4();
    this._position = new THREE.Vector3();
    this._quaternion = new THREE.Quaternion();
    this._scale = new THREE.Vector3();
    this._euler = new THREE.Euler(0, 0, 0, 'YXZ');
  }

  _clearTracks() {
    this.tracks[0].has = false;
    this.tracks[1].has = false;
  }

  _addSegment(x1, y1, z1, x2, y2, z2, intensity, tread = MARK_WIDTH) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const length = Math.hypot(dx, dz);
    if (length < 1e-4) return;
    const angle = Math.atan2(dx, dz);
    const width = tread * (0.62 + 0.55 * intensity);
    this._position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
    this._quaternion.setFromEuler(this._euler.set(0, angle, 0));
    this._scale.set(width, 1, length * 1.06);
    this._matrix.compose(this._position, this._quaternion, this._scale);
    const index = this.cursor;
    this.mesh.setMatrixAt(index, this._matrix);
    this.opacityAttr.array[index] = intensity;
    this.cursor = (index + 1) % MAX_SEGMENTS;
    if (this.count < MAX_SEGMENTS) this.count++;
    if (index < this.dirtyMin) this.dirtyMin = index;
    if (index > this.dirtyMax) this.dirtyMax = index;
  }

  _flush() {
    if (this.count !== this._lastCount) {
      this.mesh.count = this.count;
      this._lastCount = this.count;
    }
    if (this.dirtyMax >= this.dirtyMin) {
      const start = this.dirtyMin;
      const count = this.dirtyMax - this.dirtyMin + 1;
      for (const attr of [this.mesh.instanceMatrix, this.opacityAttr]) {
        if (typeof attr.clearUpdateRanges === 'function' && typeof attr.addUpdateRange === 'function') {
          attr.clearUpdateRanges();
          attr.addUpdateRange(start * attr.itemSize, count * attr.itemSize);
        }
        attr.needsUpdate = true;
      }
      this.dirtyMin = Infinity;
      this.dirtyMax = -1;
    }
  }

  update() {
    const cm = this.controllerManager;
    const car = cm.entities.car;
    const driving = cm.activeMode === 'car' && car && !car.isWrecked && car.mesh?.visible !== false;
    const speed = Math.abs(Number.isFinite(car?.speedMps) ? car.speedMps : (car?.speed || 0));
    if (!driving || speed <= MIN_SPEED) {
      if (this.tracks[0].has || this.tracks[1].has) this._clearTracks();
      this._flush();
      return;
    }

    const handbrake = !!car.handbrake;
    const sinH = Math.sin(car.heading);
    const cosH = Math.cos(car.heading);
    // JS fallback kernel has no per-wheel slip channels; estimate chassis slip for it.
    const fallbackForward = Math.abs(car.speed || 0);
    const fallbackSideways = Math.abs((car.vx || 0) * cosH - (car.vz || 0) * sinH);
    const fallbackAngle = Math.atan2(fallbackSideways, Math.max(1.0, fallbackForward));
    const handbrakeFade = handbrake ? smooth01((speed - MIN_SPEED) / HANDBRAKE_SPEED_SPAN) : 0;

    const profile=car.fleet;
    if (this.profile !== profile) { this._clearTracks(); this.profile=profile; }
    let anySlip = false;
    for (let k = 0; k < (profile?.wheelCount===2?1:2); k++) {
      const wheel = car.wheels?.[2 + k];
      const track = this.tracks[k];
      if (!wheel || !wheel.steerPivot) {
        track.has = false;
        continue;
      }
      const slipAngle = Number.isFinite(wheel.slipAngle) ? Math.abs(wheel.slipAngle) : fallbackAngle;
      const slipRatio = Number.isFinite(wheel.slipRatio) ? Math.abs(wheel.slipRatio) : 0;
      const slips = slipAngle > MIN_SLIP_ANGLE || handbrake || slipRatio > MIN_SLIP_RATIO;
      if (!slips) {
        // This wheel stopped slipping: break its ribbon so no line stretches across the road.
        track.has = false;
        continue;
      }
      const angleLevel = smooth01((slipAngle - MIN_SLIP_ANGLE) / (DEEP_SLIP_ANGLE - MIN_SLIP_ANGLE));
      const ratioLevel = smooth01((slipRatio - MIN_SLIP_RATIO) / (DEEP_SLIP_RATIO - MIN_SLIP_RATIO));
      const intensity = Math.max(angleLevel, ratioLevel, handbrakeFade);
      if (intensity <= 0.01) {
        track.has = false;
        continue;
      }
      anySlip = true;

      const lx = profile ? (k===0?-1:1)*profile.track*.5 : wheel.steerPivot.position.x;
      const lz = profile ? -profile.wheelbase*.5 : wheel.steerPivot.position.z;
      const wx = car.position.x + lx * cosH + lz * sinH;
      const wz = car.position.z - lx * sinH + lz * cosH;
      const ground = typeof cm.getGroundHeight === 'function' ? cm.getGroundHeight(wx, wz, 'car') : 0;
      const wy = ground + 0.025;
      if (!track.has) {
        track.has = true;
        track.x = wx; track.y = wy; track.z = wz;
        continue;
      }
      const dist = Math.hypot(wx - track.x, wz - track.z);
      if (dist > MAX_STEP) {
        track.x = wx; track.y = wy; track.z = wz;
        continue;
      }
      if (dist < MIN_STEP) continue;
      if (profile?.kind==='heavy_truck') {
        for (let side=-1;side<=1;side+=2) {
          const d=side*profile.tread*.27;
          this._addSegment(track.x+d*cosH,track.y,track.z-d*sinH,wx+d*cosH,wy,wz-d*sinH,intensity,profile.tread*.43);
        }
      } else this._addSegment(track.x,track.y,track.z,wx,wy,wz,intensity,profile?.tread);
      track.x = wx; track.y = wy; track.z = wz;
    }
    if (!anySlip) this._clearTracks();
    this._flush();
  }
}
