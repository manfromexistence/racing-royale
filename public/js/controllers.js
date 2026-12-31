import { marine } from './fleet-profiles.js';
import * as THREE from 'three/webgpu';
import {
  ISLAND_BOUNDS,
  CENTRAL_PARK_BOUNDS,
  getIslandBoundsAtZ,
  WATERFRONT_PIERS,
  ROOSEVELT_ISLAND_POLYGON,
  GOVERNORS_ISLAND_POLYGON,
  RANDALLS_ISLAND_POLYGON,
  LIBERTY_ISLAND_POLYGON,
  ELLIS_ISLAND_POLYGON,
  MILL_ROCK_POLYGON,
  NJ_SHORELINE_POLYGON,
  LONG_ISLAND_POLYGONS,
  BRONX_POLYGON,
  UPPER_MANHATTAN_POLYGON,
  STATEN_ISLAND_POLYGON,
  isTypingInField,
  blockAt,
  streetZ
} from './city-config.js';
import { cityUniforms, createCarPaintMaterial, createContactShadowMaterial } from './tsl-materials.js';
import {
  BODY_SPECS,
  buildCarGeometry,
  buildCarSidePatch,
  buildSteerableWheelGeo,
  carTipZ,
  createCarWheelMaterial,
  createLoftedCarMaterial
} from './cars.js';
import {
  buildHelicopterBodyGeometry,
  buildHelicopterMainRotorGeometry,
  buildHelicopterTailRotorGeometry,
  createLoftedHelicopterMaterial
} from './helicopter.js';
import {
  buildBoatBodyGeometry,
  buildBoatPropellerGeometry,
  buildBoatWakeGeometry,
  createLoftedBoatMaterial,
  createBoatWakeMaterial,
  createBoatSplashSystem
} from './boat.js';
import { PersonCrowd, PersonRig } from './pedestrians.js';
import { HEADLIGHTS, createVehicleHeadlight, placeVehicleHeadlight } from './vehicle-lights.js';
import { bryantParkLawn } from './landmarks.js';
import { polygonContact } from './building-collision.js';

// Pre-index all surrounding landmasses, harbor islands, and waterfront piers for fast O(1)-rejected water/shoreline physics
const LAND_OBSTACLE_POLYGONS = (() => {
  const list = [];
  const addPoly = (poly, isPier = false) => {
    if (!poly || poly.length < 3) return;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let sx = 0, sz = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
      sx += p.x;
      sz += p.z;
    }
    list.push({
      poly,
      minX,
      maxX,
      minZ,
      maxZ,
      cx: sx / poly.length,
      cz: sz / poly.length,
      isPier
    });
  };

  addPoly(ROOSEVELT_ISLAND_POLYGON, false);
  addPoly(GOVERNORS_ISLAND_POLYGON, false);
  addPoly(RANDALLS_ISLAND_POLYGON, false);
  addPoly(LIBERTY_ISLAND_POLYGON, false);
  addPoly(ELLIS_ISLAND_POLYGON, false);
  addPoly(MILL_ROCK_POLYGON, false);
  addPoly(UPPER_MANHATTAN_POLYGON, false);
  addPoly(NJ_SHORELINE_POLYGON, false);
  addPoly(BRONX_POLYGON, false);
  addPoly(STATEN_ISLAND_POLYGON, false);
  if (Array.isArray(LONG_ISLAND_POLYGONS)) {
    for (const p of LONG_ISLAND_POLYGONS) addPoly(p, false);
  }
  if (Array.isArray(WATERFRONT_PIERS)) {
    for (const pier of WATERFRONT_PIERS) {
      if (pier && pier.ring && pier.ring.length >= 3) addPoly(pier.ring, true);
    }
  }
  return list;
})();

function pointInPoly2D(poly, x, z) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

function closestPointOnPolyEdge(poly, cx, cz, x, z) {
  let bestDistSq = Infinity;
  let bestX = x;
  let bestZ = z;
  let bestNx = 0;
  let bestNz = 1;

  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[j];
    const b = poly[i];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    if (lenSq < 1e-6) continue;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / lenSq));
    const px = a.x + t * dx;
    const pz = a.z + t * dz;
    const dSq = (x - px) * (x - px) + (z - pz) * (z - pz);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = px;
      bestZ = pz;
      const len = Math.sqrt(lenSq);
      let nx = -dz / len;
      let nz = dx / len;
      // Ensure normal points outward into the water (away from polygon centroid)
      if (nx * (px - cx) + nz * (pz - cz) < 0) {
        nx = -nx;
        nz = -nz;
      }
      bestNx = nx;
      bestNz = nz;
    }
  }
  return { x: bestX, z: bestZ, nx: bestNx, nz: bestNz, dist: Math.sqrt(bestDistSq) };
}

// Player models, animation and movement for walking, driving, cycling, flying, and boating.

// Spawn on 5th Ave at 37th St, facing south down the avenue toward the Empire State Building (34th St)
const SPAWN_Z = streetZ(37);
const groundCollider = { type: 'ground' };

export const MPH_TO_MS = 0.44704;
export const MS_TO_MPH = 2.23694;
export const LIGHT_SPEED_MPH = 670616629; // 1.0 c (Speed of Light in vacuum)
export const LIGHT_SPEED_SIM_MS = 15000.0; // Relativistic warp speed in physics simulation units
export const DARK_MATTER_MPH = 6706166290; // 10.0 c (Dark Matter Halo Tachyon Velocity)
export const DARK_MATTER_SIM_MS = 45000.0;
export const UNIVERSE_EXPANSION_MPH = 22800965386000; // 34,000 c (Observable Universe Superluminal Metric Expansion)
export const UNIVERSE_EXPANSION_SIM_MS = 120000.0;

export const SPEED_PRESETS = [
  { id: '80', label: '80 MPH', mph: 80, ms: 80 * MPH_TO_MS, cMultiple: 0, desc: 'City Default (80 MPH)' },
  { id: '100', label: '100 MPH', mph: 100, ms: 100 * MPH_TO_MS, cMultiple: 0, desc: 'Highway Express (100 MPH)' },
  { id: '300', label: '300 MPH', mph: 300, ms: 300 * MPH_TO_MS, cMultiple: 0, desc: 'Hypercar Velocity (300 MPH)' },
  { id: '500', label: '500 MPH', mph: 500, ms: 500 * MPH_TO_MS, cMultiple: 0, desc: 'Supersonic (500 MPH)' },
  { id: '1000', label: '1,000 MPH', mph: 1000, ms: 1000 * MPH_TO_MS, cMultiple: 0, desc: 'Mach 1.3 Supersonic (1,000 MPH)' },
  { id: '10000', label: '10,000 MPH', mph: 10000, ms: 10000 * MPH_TO_MS, cMultiple: 0, desc: 'Hypersonic (10,000 MPH)' },
  { id: 'light', label: '⚡ Light Speed', mph: LIGHT_SPEED_MPH, ms: LIGHT_SPEED_SIM_MS, cMultiple: 1, desc: 'Light Speed (1.0 c · 670.6M MPH)' },
  { id: 'darkmatter', label: '🌌 Dark Matter', mph: DARK_MATTER_MPH, ms: DARK_MATTER_SIM_MS, cMultiple: 10, desc: 'Dark Matter Speed (10 c · 6.71B MPH)' },
  { id: 'universe', label: '🪐 Universe Exp.', mph: UNIVERSE_EXPANSION_MPH, ms: UNIVERSE_EXPANSION_SIM_MS, cMultiple: 34000, desc: 'Observable Universe Expansion (34,000 c · 22.8T MPH)' }
];

const DEFAULT_SPEED_CAP = 80 * MPH_TO_MS; // Default 80 MPH = 35.7632 m/s

const CAR_DRIVE = {
  minSpeed: 0,
  speed: DEFAULT_SPEED_CAP,
  reverseSpeed: 12.0,
  acceleration: 30.0,
  rolling: 0.14,
  drag: 0.00012,
  coast: 11.5,
  brake: 42.0,
  wheelbase: 2.76,
  grip: 44.0,
  cornering: 52.0
};
const BICYCLE_DRIVE = {
  minSpeed: 0,
  speed: DEFAULT_SPEED_CAP,
  reverseSpeed: 6.5,
  acceleration: 20.0,
  rolling: 0.10,
  drag: 0.00018,
  coast: 9.5,
  brake: 30.0
};
const BOAT_DRIVE = {
  minSpeed: 0,
  speed: DEFAULT_SPEED_CAP,
  reverseSpeed: 11.0,
  acceleration: 28.0,
  rolling: 0.28,
  drag: 0.00045,
  coast: 8.2,
  brake: 26.0
};

function driveSpeed(speed, throttle, dt, drive) {
  if (speed * throttle < 0 && Math.abs(speed) < 0.2) speed = 0;
  const braking = speed * throttle < 0;
  const magnitude = Math.abs(speed);
  const deceleration = drive.rolling + (!throttle ? drive.coast : braking ? Math.abs(throttle) * drive.brake : 0);
  const activeDrag = (!throttle || braking) ? drive.drag : drive.drag * 0.25;
  const coasting = Math.max(0, magnitude - deceleration * dt) / (1 + activeDrag * magnitude * dt);
  if (!throttle || braking) return Math.sign(speed) * coasting;

  const minForward = drive.minSpeed || 0;
  const maxForward = drive.speed;
  const limit = throttle < 0 ? drive.reverseSpeed : Math.max(minForward, maxForward * Math.abs(throttle));
  const acceleration = drive.acceleration;

  const newSpeed = magnitude < minForward && throttle > 0
    ? Math.min(limit, Math.max(minForward, magnitude + acceleration * dt * 3.5))
    : Math.min(limit, coasting + Math.abs(throttle) * acceleration * dt);
  return Math.sign(throttle) * newSpeed;
}

// Walking surface for the player's pedestrian (its rig samples it around its feet)
const personGround = (controllers, x, z) => controllers.getGroundHeight(x, z, 'person');

function collisionBody(mode, radius, heading, margin = 0, fleet = null) {
  const car = mode === 'car' || mode === 'boat';
  const sin = Math.sin(heading), cos = Math.cos(heading);
  const hx = (fleet?.halfW ?? (mode === 'boat' ? 1.48 : 0.86)) + margin;
  const hz = (fleet?.halfL ?? (mode === 'boat' ? 4.25 : 2.18)) + margin;
  return {
    car, sin, cos, hx, hz, radius: radius + margin,
    extX: car ? Math.abs(cos) * hx + Math.abs(sin) * hz : radius + margin,
    extZ: car ? Math.abs(sin) * hx + Math.abs(cos) * hz : radius + margin,
    bottom: mode === 'helicopter' ? -0.25 : 0,
    top: fleet?.height ?? (mode === 'helicopter' ? 3.2 : mode === 'boat' ? 2.4 : car ? 1.8 : 1.9)
  };
}

// Movement and teleports share exact footprint checks after rejecting distant bounds.
// Walking/cycling/flying use circles; cars use oriented rectangles.
function buildingContact(c, x, y, z, body, contact) {
  if (c.destroyed || c._collapsing || c.buildingRecord?.destroyed || c.buildingRecord?._collapsing) return false;
  if (y + body.bottom >= c.maxY || y + body.top <= (c.minY ?? 0)) return false;
  if (x + body.extX <= c.minX || x - body.extX >= c.maxX || z + body.extZ <= c.minZ || z - body.extZ >= c.maxZ) return false;
  if (c._breachOpenings) {
    const margin = body.car ? 0.72 : (body.radius || 0.45) * 0.75;
    for (let i = 0; i < c._breachOpenings.length; i++) {
      const op = c._breachOpenings[i];
      if (op.floor == null ? y + body.bottom >= 4.2 :
          y + body.bottom < op.floor - .25 || y + body.top > op.floor + 3.45) continue;
      const dx = x - op.x;
      const dz = z - op.z;
      const into = -(dx * op.nx + dz * op.nz);
      const along = Math.abs(-dx * op.nz + dz * op.nx);
      if (along <= op.halfWidth - margin * 0.5 && into >= -2.2 && into <= (op.depth || 6.0)) {
        return false;
      }
    }
  }
  if (c.polygon) return polygonContact(c.polygon, x, z, body, contact);
  const o = c.obb;
  const cs = o ? o.cs : 1, sn = o ? o.sn : 0;
  const hx = o ? o.hx : (c.maxX - c.minX) * 0.5;
  const hz = o ? o.hz : (c.maxZ - c.minZ) * 0.5;
  const dx = x - (o ? o.cx : (c.minX + c.maxX) * 0.5);
  const dz = z - (o ? o.cz : (c.minZ + c.maxZ) * 0.5);
  const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
  let nx = 0, nz = 0, depth = Infinity;
  if (body.car) {
    const ls = body.sin * cs - body.cos * sn, lc = body.sin * sn + body.cos * cs;
    for (let axis = 0; axis < 4; axis++) {
      const ax = axis === 0 ? 1 : axis === 1 ? 0 : axis === 2 ? lc : ls;
      const az = axis === 0 ? 0 : axis === 1 ? 1 : axis === 2 ? -ls : lc;
      const distance = lx * ax + lz * az;
      const overlap = hx * Math.abs(ax) + hz * Math.abs(az)
        + body.hx * Math.abs(ax * lc - az * ls) + body.hz * Math.abs(ax * ls + az * lc) - Math.abs(distance);
      if (overlap <= 0) return false;
      if (overlap < depth) {
        depth = overlap;
        const sign = distance <= 0 ? -1 : 1;
        nx = ax * sign; nz = az * sign;
      }
    }
  } else {
    const qx = lx - Math.max(-hx, Math.min(hx, lx));
    const qz = lz - Math.max(-hz, Math.min(hz, lz));
    const distance = Math.hypot(qx, qz);
    if (distance >= body.radius) return false;
    if (distance > 0) {
      nx = qx / distance; nz = qz / distance;
      depth = body.radius - distance;
    } else if (hx - Math.abs(lx) <= hz - Math.abs(lz)) {
      nx = lx <= 0 ? -1 : 1;
      depth = hx - Math.abs(lx) + body.radius;
    } else {
      nz = lz <= 0 ? -1 : 1;
      depth = hz - Math.abs(lz) + body.radius;
    }
  }
  if (contact) {
    const wnx = nx * cs + nz * sn;
    const wnz = -nx * sn + nz * cs;
    contact.nx = wnx;
    contact.nz = wnz;
    contact.depth = depth;
    if (body.car) {
      const corners = [
        { u: body.hx, v: body.hz },
        { u: -body.hx, v: body.hz },
        { u: -body.hx, v: -body.hz },
        { u: body.hx, v: -body.hz }
      ];
      let minDot = Infinity;
      let cx = x, cz = z;
      for (let k = 0; k < 4; k++) {
        const cr = corners[k];
        const wx = x + cr.u * body.cos + cr.v * body.sin;
        const wz = z - cr.u * body.sin + cr.v * body.cos;
        const d = (wx - x) * wnx + (wz - z) * wnz;
        if (d < minDot) {
          minDot = d;
          cx = wx;
          cz = wz;
        }
      }
      contact.x = cx;
      contact.z = cz;
    } else {
      contact.x = x - wnx * (body.radius || 0.45);
      contact.z = z - wnz * (body.radius || 0.45);
    }
  }
  return true;
}

function createTaxiDoorDecalTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffbe14';
  ctx.fillRect(0, 0, 256, 128);
  // Black T&LC circle emblem
  ctx.fillStyle = '#111317';
  ctx.beginPath();
  ctx.arc(58, 64, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffbe14';
  ctx.font = '900 32px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('T', 58, 66);
  // NYC TAXI typography & Fare Rate
  ctx.fillStyle = '#111317';
  ctx.textAlign = 'left';
  ctx.font = '900 26px Inter, Arial, sans-serif';
  ctx.fillText('NYC TAXI', 112, 42);
  ctx.font = '700 15px JetBrains Mono, monospace';
  ctx.fillText('7Y48 · MEDALLION', 112, 68);
  ctx.font = '600 13px Inter, Arial, sans-serif';
  ctx.fillText('$3.00 INITIAL FARE', 112, 90);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  // The decals are mostly seen at grazing angles from the chase camera
  tex.anisotropy = 16;
  return tex;
}

function createNYLicensePlateTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffb81c';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#0d2244';
  ctx.fillRect(6, 6, 244, 24);
  ctx.fillStyle = '#ffb81c';
  ctx.font = '800 15px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NEW YORK', 128, 23);
  ctx.fillStyle = '#0d2244';
  ctx.font = '900 48px JetBrains Mono, monospace';
  ctx.fillText('7Y48A', 128, 82);
  ctx.font = '700 13px Inter, Arial, sans-serif';
  ctx.fillText('NYC T&LC', 128, 114);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

class ThirdPersonControllerManager {
  constructor(scene, colliders = []) {
    this.scene = scene;
    this.colliders = colliders;
    this._colliderCells = null; // built on first use, see nearColliders()
    this.activeMode = 'car'; // 'person' | 'car' | 'cyclist' | 'helicopter'
    // Set by main.js once the WASM physics bridge is loaded (null => JS arcade fallback)
    this.physicsWorld = null;

    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      up: false,
      down: false
    };

    this.entities = {
      person: this.createPersonEntity(),
      flight: this.createFlightEntity(),
      car: this.createCarEntity(),
      cyclist: this.createCyclistEntity(),
      helicopter: this.createHelicopterEntity(),
      boat: this.createBoatEntity()
    };

    Object.values(this.entities).forEach((ent) => {
      if (ent.mesh) {
        ent.mesh.traverse((child) => {
          if (
            child.isMesh &&
            !child.material?.isMeshBasicNodeMaterial &&
            child.material?.type !== 'MeshBasicNodeMaterial' &&
            !child.material?.transparent
          ) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
      }
    });

    this.speedPresetIndex = 0; // Default: 80 MPH
    this.activeSpeedPreset = SPEED_PRESETS[0];
    this.currentSpeedMph = 80;
    this.currentSpeedCap = DEFAULT_SPEED_CAP;
    this.isLightSpeed = false;
    this.onSpeedChange = null;

    this.bindKeyboard();
  }

  setSpeedMph(mph, isLightSpeed = false, customSimMs = null, presetObj = null) {
    this.isLightSpeed = Boolean(isLightSpeed || mph >= LIGHT_SPEED_MPH);
    this.currentSpeedMph = Math.max(10, mph);
    if (customSimMs !== null && Number.isFinite(customSimMs)) {
      this.currentSpeedCap = customSimMs;
    } else if (mph >= UNIVERSE_EXPANSION_MPH) {
      this.currentSpeedCap = UNIVERSE_EXPANSION_SIM_MS;
    } else if (mph >= DARK_MATTER_MPH) {
      this.currentSpeedCap = DARK_MATTER_SIM_MS;
    } else if (this.isLightSpeed) {
      this.currentSpeedCap = LIGHT_SPEED_SIM_MS;
    } else {
      this.currentSpeedCap = this.currentSpeedMph * MPH_TO_MS;
    }
    if (presetObj) {
      this.activeSpeedPreset = presetObj;
    }

    const spd = this.currentSpeedCap;
    const accel = Math.max(36.0, spd * 3.6);
    const brake = Math.max(45.0, spd * 4.5);

    CAR_DRIVE.minSpeed = 0;
    CAR_DRIVE.speed = spd;
    CAR_DRIVE.acceleration = accel;
    CAR_DRIVE.brake = brake;
    CAR_DRIVE.reverseSpeed = Math.min(2500.0, Math.max(12.0, spd * 0.35));
    CAR_DRIVE.grip = Math.max(42.0, spd * 1.25);
    CAR_DRIVE.cornering = Math.max(55.0, spd * 1.35);

    BICYCLE_DRIVE.minSpeed = 0;
    BICYCLE_DRIVE.speed = spd;
    BICYCLE_DRIVE.acceleration = accel;
    BICYCLE_DRIVE.brake = brake;
    BICYCLE_DRIVE.reverseSpeed = Math.min(1200.0, Math.max(8.0, spd * 0.3));

    BOAT_DRIVE.minSpeed = 0;
    BOAT_DRIVE.speed = spd;
    BOAT_DRIVE.acceleration = accel;
    BOAT_DRIVE.brake = brake;
    BOAT_DRIVE.reverseSpeed = Math.min(2000.0, Math.max(14.0, spd * 0.35));

    if (typeof this.onSpeedChange === 'function') {
      this.onSpeedChange(this.currentSpeedMph, this.isLightSpeed, this.speedPresetIndex, this.activeSpeedPreset);
    }
  }

  setSpeedPreset(identifier) {
    let preset = null;
    let idx = -1;
    if (typeof identifier === 'number') {
      idx = Math.max(0, Math.min(SPEED_PRESETS.length - 1, Math.round(identifier)));
      preset = SPEED_PRESETS[idx];
    } else {
      idx = SPEED_PRESETS.findIndex((p) => p.id === String(identifier));
      preset = idx >= 0 ? SPEED_PRESETS[idx] : SPEED_PRESETS[0];
      if (idx < 0) idx = 0;
    }
    if (preset) {
      this.speedPresetIndex = idx;
      this.activeSpeedPreset = preset;
      const isCosmic = preset.id === 'light' || preset.id === 'darkmatter' || preset.id === 'universe';
      this.setSpeedMph(preset.mph, isCosmic, preset.ms, preset);
    }
  }

  getDisplaySpeedMph(simSpeed) {
    const absSim = Math.abs(simSpeed || 0);
    if (this.isLightSpeed && this.currentSpeedCap > 0) {
      const ratio = Math.min(1.0, absSim / this.currentSpeedCap);
      return Math.round(ratio * this.currentSpeedMph);
    }
    return Math.round(absSim * MS_TO_MPH);
  }

  stepSpeedPreset(delta) {
    const nextIdx = Math.max(0, Math.min(SPEED_PRESETS.length - 1, this.speedPresetIndex + delta));
    this.setSpeedPreset(nextIdx);
  }

  boostActiveEntity() {
    const ent = this.getActiveEntity();
    if (!ent) return;
    const target = this.currentSpeedCap;
    ent.speed = ent.type==='boat'
      ? Math.min(target,(marine[ent.fleet?.id] ?? marine.speedboat).speed)
      : target;
    ent.vx = 0;
    ent.vz = 0;
    if (this.activeMode === 'helicopter') {
      ent.verticalSpeed = 0;
    }
    if (this.activeMode === 'flight') {
      ent._boostFlash = 1.4;
      ent.flying = true;
      ent.verticalVel = Math.max(ent.verticalVel || 0, 2.2);
    }
    if (this.destructionSystem && typeof this.destructionSystem.triggerWarpShockwave === 'function') {
      this.destructionSystem.triggerWarpShockwave(ent.position.x, ent.position.y, ent.position.z);
    }
  }

  setCollisionListener(listener) {
    this._collisionListener = typeof listener === 'function' ? listener : null;
    this._collisionEvent ??= { a: null, b: null, kind: '', x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, speed: 0 };
  }

  // Reuse one synchronous event; consumers must copy retained fields. Normal points from b toward a.
  reportCollision(a, b, kind, x, y, z, nx, ny, nz, speed) {
    if (!this._collisionListener || speed <= 0.5) return;
    const event = this._collisionEvent;
    event.a = a; event.b = b; event.kind = kind;
    event.x = x; event.y = y; event.z = z;
    event.nx = nx; event.ny = ny; event.nz = nz; event.speed = speed;
    this._collisionListener(event);
  }

  bindKeyboard() {
    const bindings = {
      forward: ['KeyW', 'ArrowUp'],
      backward: ['KeyS', 'ArrowDown'],
      left: ['KeyA', 'ArrowLeft'],
      right: ['KeyD', 'ArrowRight'],
      up: ['Space', 'KeyE'],
      down: ['KeyQ', 'KeyC']
    };
    const actionsByCode = new Map(Object.entries(bindings).flatMap(([action, codes]) => codes.map((code) => [code, action])));
    this._pressedCodes = new Set();
    this._keyboardKeys = {};
    this._touchKeys = {};
    this._gamepadKeys = {};

    const onKey = (e, isDown) => {
      const action = actionsByCode.get(e.code);
      if (!action || (isDown && isTypingInField(e))) return;
      if (isDown) this._pressedCodes.add(e.code);
      else this._pressedCodes.delete(e.code);
      // Releasing one binding must not cancel another key held for the same action.
      this._keyboardKeys[action] = bindings[action].some((code) => this._pressedCodes.has(code));
      this._blendInput(action);
    };

    window.addEventListener('keydown', (e) => onKey(e, true));
    window.addEventListener('keyup', (e) => onKey(e, false));
    window.addEventListener('blur', () => this.resetInput());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.resetInput();
    });
  }

  _blendInput(action) {
    const keyboard = this._keyboardKeys[action] || false;
    const touch = this._touchKeys[action] || false;
    const gamepad = this._gamepadKeys[action] || false;
    const strength = Math.max(keyboard, touch, gamepad);
    // Preserve digital button values while allowing either analog source to be strongest.
    this.keys[action] = keyboard === true || touch === true || gamepad === true ? true : strength || false;
  }

  _setAnalogInput(source, action, value) {
    if (!Object.hasOwn(this.keys, action)) return;
    const strength = Number(value);
    source[action] = typeof value === 'boolean' ? value : Number.isFinite(strength) ? Math.max(0, Math.min(1, strength)) : 0;
    this._blendInput(action);
  }

  setTouchInput(action, value) {
    this._setAnalogInput(this._touchKeys, action, value);
  }

  setGamepadInput(action, value) {
    this._setAnalogInput(this._gamepadKeys, action, value);
  }

  clearTouchInput() {
    this._touchKeys = {};
    for (const action of Object.keys(this.keys)) this._blendInput(action);
  }

  clearGamepadInput() {
    this._gamepadKeys = {};
    for (const action of Object.keys(this.keys)) this._blendInput(action);
  }

  resetInput() {
    this._pressedCodes.clear();
    this._keyboardKeys = {};
    this._touchKeys = {};
    this._gamepadKeys = {};
    for (const action of Object.keys(this.keys)) this.keys[action] = false;
  }

  setMode(mode) {
    if (!this.entities[mode]) return;
    const prevEntity = this.entities[this.activeMode];
    this.activeMode = mode;
    const active = this.entities[mode];
    if (mode === 'flight' && prevEntity !== active) {
      active.position.copy(prevEntity.position);
      active.heading = prevEntity.heading;
      active.speed = active.turnVel = active.verticalVel = 0;
      active.landed = false;
      this.setFlight(true);
    } else if (mode === 'person' && prevEntity.type === 'flight') {
      active.position.copy(prevEntity.position);
      active.heading = prevEntity.heading;
      active.verticalVel = active.speed = 0;
    }
    if (active.mesh) active.mesh.visible = true;
    if (active.helmet) active.helmet.visible = true;
    if (mode === 'person') active._charHidden = false;
    else if (mode === 'cyclist') {
      active._riderHidden = false;
      active._posedX = NaN;
    } else if (mode === 'boat') {
      // Search offshore from the Battery, avoiding piers and harbor islands.
      const tip = getIslandBoundsAtZ(ISLAND_BOUNDS.maxZ-3);
      const cx = (tip.westX+tip.eastX)/2;
      const cz = ISLAND_BOUNDS.maxZ;
      outer: for (const clearance of [320,180,80,30]) {
        for (let dz=700;dz<=3400;dz+=150) {
          for (const dx of [0,-350,350,-700,700,-1050,1050,-1500,1500]) {
            if (!this.isPointInWater(cx+dx,cz+dz,clearance)) continue;
            let clear=true;
            for (let i=1;i<10;i++) {
              if (!this.isPointInWater(cx+dx*i/10,cz+dz*i/10,5)) {clear=false;break;}
            }
            if (!clear && clearance>30) continue;
            active.position.set(cx+dx,ISLAND_BOUNDS.waterLevel??-2.2,cz+dz);
            active.heading=Math.atan2(-dx,-dz);
            break outer;
          }
        }
      }
      active.prevX=active.position.x;
      active.prevZ=active.position.z;
      active.speed=active.vx=active.vz=active.angularVel=active.verticalVel=0;
      active.pitchAngle=active.rollAngle=0;
      active.mesh.position.copy(active.position);
      active.mesh.rotation.y=active.heading;
    }
    const car = this.entities.car;
    if (mode !== 'car' && car?.carState) car.carState.value.x = car.carState.value.w = 0;
  }

  getActiveEntity() {
    return this.entities[this.activeMode];
  }

  teleportActiveTo(x, z, heading = Math.PI, savedAltitude = null) {
    const ent = this.getActiveEntity();
    this.resetInput();
    if (!Number.isFinite(heading)) heading = ent.heading;
    const heli = this.activeMode === 'helicopter';
    const boat = this.activeMode === 'boat';
    const altitude = heli ? Math.max(0.25, Math.min(380, savedAltitude ?? Math.max(92, ent.position.y))) : 0;
    const destination = this.findTeleportPosition(x, z, heading, altitude);
    if (destination) {
      ent.position.x = destination.x;
      ent.position.z = destination.z;
      ent.heading = heading;
      ent.position.y = heli ? altitude : this.getGroundHeight(destination.x, destination.z, this.activeMode);
    }
    ent.speed = 0;
    if (this.activeMode === 'person') {
      ent.verticalVel = 0;
      ent._charHidden = false;
      if (ent.mesh) ent.mesh.visible = true;
      if (!ent.useAraHuman) {
        ent.rig.reset(ent.position.x, ent.position.z, ent.heading, personGround, this);
        ent.crowd.begin();
        ent.crowd.add(ent.rig, 0);
        ent.crowd.end();
      }
    } else if (this.activeMode === 'car') {
      ent.prevX = ent.position.x;
      ent.prevZ = ent.position.z;
      ent.vx = ent.vz = ent.angularVel = ent.steerAngle = 0;
      ent.pitchVel = ent.rollVel = ent.heaveY = ent.heaveVel = 0;
      ent.chassisPivot.rotation.x = ent.chassisPivot.rotation.z = 0;
      ent.chassisPivot.position.y = 0;
      ent.lastCollisionSpark = null;
      for (const wheel of ent.wheels) if (wheel.isFront) wheel.steerPivot.rotation.y = 0;
      if (ent.carState) ent.carState.value.x = ent.carState.value.w = 0;
    } else if (this.activeMode === 'cyclist') {
      ent.leanAngle = ent.leanPivot.rotation.z = 0;
      ent._riderHidden = false;
      ent._posedX = NaN;
      if (ent.helmet) ent.helmet.visible = true;
    } else if (heli) {
      ent.verticalSpeed = ent.pitchAngle = ent.rollAngle = 0;
      ent.tiltPivot.rotation.x = ent.tiltPivot.rotation.z = 0;
      ent.tiltPivot.position.y = 0;
    } else if (boat) {
      ent.prevX = ent.position.x;
      ent.prevZ = ent.position.z;
      ent.vx = ent.vz = ent.angularVel = ent.verticalVel = 0;
      ent.pitchAngle = ent.rollAngle = 0;
      ent.hullPivot.rotation.x = ent.hullPivot.rotation.z = 0;
    } else if (this.activeMode === 'flight') {
      ent.position.y = this.getGroundHeight(ent.position.x, ent.position.z, 'person');
      ent.speed = ent.vx = ent.vz = ent.verticalVel = ent.turnVel = 0;
      ent.pitch = ent.roll = 0;
      ent.speedFrac = 0;
      ent._boostFlash = 0;
      ent.flying = false;
      ent.swimming = false;
    }
    ent.mesh.position.copy(ent.position);
    ent.mesh.rotation.y = ent.heading;
    return { x: ent.position.x, z: ent.position.z };
  }

  // Find a fully clear arrival before moving the player. Sequential collision pushes can leave a player trapped
  // between overlapping buildings, so test whole candidate footprints instead; retain the old position if none fits.
  findTeleportPosition(x, z, heading, altitude) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    const heli = this.activeMode === 'helicopter';
    const boat = this.activeMode === 'boat';
    if (boat) {
      const bz = Math.max(ISLAND_BOUNDS.minZ - 4000, Math.min(ISLAND_BOUNDS.maxZ + 4000, z));
      const bx = Math.max(ISLAND_BOUNDS.minX - 4000, Math.min(ISLAND_BOUNDS.maxX + 4000, x));
      if (this.isPointInWater(bx, bz, 5.0)) {
        return { x: bx, z: bz };
      }
      const clampedZ = Math.max(ISLAND_BOUNDS.minZ + 40, Math.min(ISLAND_BOUNDS.maxZ - 40, bz));
      const shore = getIslandBoundsAtZ ? getIslandBoundsAtZ(clampedZ) : { westX: -1260, eastX: 1450 };
      const toWest = Math.abs(bx - shore.westX);
      const toEast = Math.abs(bx - shore.eastX);
      const dir = toEast < toWest ? 1 : -1;
      const baseShoreX = toEast < toWest ? shore.eastX : shore.westX;
      let candX = baseShoreX + dir * 95;
      for (let offset = 95; offset <= 340; offset += 25) {
        const testX = baseShoreX + dir * offset;
        if (this.isPointInWater(testX, clampedZ, 5.0)) {
          candX = testX;
          break;
        }
      }
      return {
        x: candX,
        z: clampedZ
      };
    }
    const radius = heli ? 4.5 : this.activeMode === 'person' ? 0.48 : 0.65;
    const sinH = Math.sin(heading), cosH = Math.cos(heading);
    const shape = collisionBody(this.activeMode, radius, heading, 0.1, this.getActiveEntity()?.fleet);
    const reach = Math.max(shape.extX, shape.extZ);
    const margin = heli ? 6000 : 0;
    const entity = this.getActiveEntity();
    // Conservative body cylinders, including the taxi's corners, bicycle wheels, boat hull and helicopter tail/rotor.
    const body = { person: [0.48, 1.9], car: [2.4, 1.9], cyclist: [1.0, 1.9], helicopter: [6.2, 3.2], boat: [4.4, 2.4] };
    const others = Object.values(this.entities).filter(e => e !== entity).map(e => ({
      x: e.position.x, z: e.position.z, radius: (body[e.type] || [2.4, 1.9])[0],
      bottom: e.position.y - (e.type === 'helicopter' ? 0.7 : 0), top: e.position.y + (body[e.type] || [2.4, 1.9])[1]
    }));
    const cameraBack = Math.cos(0.09) * entity.chaseDistance;
    const cameraUp = entity.chaseHeight + Math.sin(0.09) * entity.chaseDistance * 0.85;
    const clampPoint = (px, pz) => {
      pz = Math.max(ISLAND_BOUNDS.minZ + (heli ? -6000 : 30), Math.min(ISLAND_BOUNDS.maxZ + margin, pz));
      px = Math.max(ISLAND_BOUNDS.minX - margin, Math.min(ISLAND_BOUNDS.maxX + margin, px));
      if (!heli && getIslandBoundsAtZ) {
        const shore = getIslandBoundsAtZ(pz);
        const west = shore.westX + 8, east = shore.eastX - 8;
        if (west > east) return null;
        px = Math.max(west, Math.min(east, px));
      }
      return { x: px, z: pz };
    };
    const clear = (p) => {
      if (!p) return false;
      const baseY = heli ? altitude : this.getGroundHeight(p.x, p.z, this.activeMode);
      // Keep other player models out of both the arrival and its default chase view. A corridor also prevents a
      // parked car between camera and character from hiding the character even when the camera itself is outside it.
      const entBody = body[entity.type] || [2.4, 1.9];
      const viewTop = baseY + Math.max(entBody[1], cameraUp);
      for (const other of others) {
        if (other.bottom > viewTop + 0.3 || other.top < baseY - (heli ? 0.7 : 0) - 0.3) continue;
        const dx = other.x - p.x, dz = other.z - p.z;
        const back = Math.max(0, Math.min(cameraBack, -dx * sinH - dz * cosH));
        if (Math.hypot(dx + sinH * back, dz + cosH * back) < other.radius + Math.max(entBody[0], 0.5) + 0.1) return false;
      }
      for (const c of this.nearColliders(p.x, p.z, reach)) {
        if (buildingContact(c, p.x, baseY, p.z, shape)) return false;
      }
      return true;
    };
    const origin = clampPoint(x, z);
    if (clear(origin)) return origin;
    // Four-metre rings cover nearby streets and courtyards, with bounded work even for a click inside a large block.
    const cx = origin ? origin.x : Math.max(ISLAND_BOUNDS.minX, Math.min(ISLAND_BOUNDS.maxX, x));
    const cz = origin ? origin.z : Math.max(ISLAND_BOUNDS.minZ + 30, Math.min(ISLAND_BOUNDS.maxZ, z));
    for (let distance = 4; distance <= 256; distance += 4) {
      for (let i = 0; i < 32; i++) {
        const angle = i * Math.PI / 16;
        const p = clampPoint(cx + Math.cos(angle) * distance, cz + Math.sin(angle) * distance);
        if (clear(p)) return p;
      }
    }
    return null;
  }

  // =========================================================================
  // 1. PERSON (SKINNED NYC PEDESTRIAN WITH PLANTED-FOOTSTEP IK GAIT, see pedestrians.js)
  // =========================================================================
  createPersonEntity() {
    const root = new THREE.Group();
    root.name = 'PlayerPerson';

    // One skinned person, posed in world space every frame by its rig (walk, run, turn, jump)
    const crowd = new PersonCrowd(1, { farDistance: Infinity });
    crowd.meshes.forEach((m) => this.scene.add(m));
    const rig = new PersonRig({ seed: 4.2, scale: 1.0, girth: 1.02, hair: 0.18, armSwing: 1.0 });

    // Soft Under-Foot Contact Shadow (AO)
    const shadowGeo = new THREE.PlaneGeometry(0.95, 0.95);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const pedShadow = new THREE.Mesh(shadowGeo, createContactShadowMaterial());
    pedShadow.position.y = 0.02;
    pedShadow.renderOrder = 998;
    root.add(pedShadow);

    this.scene.add(root);

    return {
      type: 'person',
      label: 'ARA Human',
      isPlayer: true,
      damage: 0,
      integrity: 100,
      mesh: root,
      crowd,
      rig,
      position: new THREE.Vector3(-14.1, ISLAND_BOUNDS.sidewalkHeight, SPAWN_Z + 12),
      prevX: -14.1,
      prevZ: SPAWN_Z + 12,
      heading: 0,
      speed: 0,
      vx: 0,
      vz: 0,
      verticalVel: 0,
      stumbleTimer: 0,
      cameraTargetOffset: new THREE.Vector3(0, 1.55, 0),
      // Pulled back so the whole character and the surrounding test objects are visible.
      chaseDistance: 10.0,
      chaseHeight: 3.6
    };
  }

  // =========================================================================
  // 1a. SUPERHERO FLIGHT (weighted flight + hover + water swim; woman avatar
  //     attached by superhero-woman.js)
  // =========================================================================
  createFlightEntity() {
    const root = new THREE.Group();
    root.name = 'PlayerSuperhero';

    // Soft under-foot contact shadow, identical to the pedestrian's.
    const shadowGeo = new THREE.PlaneGeometry(0.95, 0.95);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const pedShadow = new THREE.Mesh(shadowGeo, createContactShadowMaterial());
    pedShadow.position.y = 0.02;
    pedShadow.renderOrder = 998;
    root.add(pedShadow);

    this.scene.add(root);

    return {
      type: 'flight',
      label: 'Superhero',
      isPlayer: true,
      damage: 0,
      integrity: 100,
      mesh: root,
      position: new THREE.Vector3(-14.1, ISLAND_BOUNDS.sidewalkHeight, SPAWN_Z + 12),
      prevX: -14.1,
      prevZ: SPAWN_Z + 12,
      heading: 0,
      speed: 0,
      vx: 0,
      vz: 0,
      verticalVel: 0,
      flying: false,
      swimming: false,
      pitch: 0,
      roll: 0,
      turnVel: 0,
      speedFrac: 0,
      _boostFlash: 0,
      cameraTargetOffset: new THREE.Vector3(0, 0.9, 0),
      chaseDistance: 8.6,
      chaseHeight: 3.1
    };
  }

  // Enter / leave powered flight on the flight entity (Space double-tap or button).
  setFlight(flying) {
    const f = this.entities.flight;
    if (!f) return;
    if (flying) {
      f.flying = true;
      f.swimming = false;
      const ground = this.getGroundHeight(f.position.x, f.position.z, 'person');
      if (f.position.y <= ground + 0.25) f.position.y = ground + 0.3;
      f.verticalVel = Math.max(f.verticalVel || 0, 5.5);
    } else {
      f.flying = false;
      f.verticalVel = Math.min(0, f.verticalVel || 0);
    }
  }

  updateFlight(dt, elapsed) {
    if (dt <= 0) return;
    const f = this.entities.flight;
    f.prevX = f.position.x;
    f.prevZ = f.position.z;
    const keys = this.keys;
    const waterY = ISLAND_BOUNDS.waterLevel ?? -2.2;
    const cap = Math.max(14, this.currentSpeedCap * 0.62); // flight cruise speed
    f._boostFlash = Math.max(0, (f._boostFlash || 0) - dt * 0.8);

    // --- Water: hitting the Hudson / East River transitions into swimming ---
    const inWater = this.isPointInWater(f.position.x, f.position.z, 0);
    if (inWater && f.position.y <= waterY + 0.9 && f.verticalVel <= 0) {
      f.swimming = true;
      f.flying = false;
    } else if (!inWater) {
      f.swimming = false;
    }

    if (f.swimming) {
      f.position.y += ((waterY - 0.42) + Math.sin(elapsed * 1.6) * 0.08 - f.position.y) * Math.min(1, dt * 6);
      f.verticalVel = 0;
      let target = 0;
      if (keys.forward) target = 4.2;
      else if (keys.backward) target = -2.2;
      f.speed += Math.max(-10 * dt, Math.min(10 * dt, target - f.speed));
      if (keys.left) f.heading += 2.2 * dt * keys.left;
      if (keys.right) f.heading -= 2.2 * dt * keys.right;
      f.position.x += Math.sin(f.heading) * f.speed * dt;
      f.position.z += Math.cos(f.heading) * f.speed * dt;
      this.resolveHorizontalCollision(f.position, 0.45, null, f);
      if (keys.up) {
        // Leap out of the water back into flight.
        f.swimming = false;
        f.flying = true;
        f.position.y = waterY + 0.35;
        f.verticalVel = 7.5;
      }
      f.pitch += (0 - f.pitch) * Math.min(1, dt * 6);
      f.roll += (0 - f.roll) * Math.min(1, dt * 6);
      f.turnVel = 0;
      f.speedFrac = 0;
      return;
    }

    // --- Horizontal thrust & steering (turn rate tracked for banking) ---
    let targetSpeed = 0;
    if (keys.forward) targetSpeed = cap;
    else if (keys.backward) targetSpeed = -Math.min(10, cap * 0.3);
    const accel = f.flying ? 26 : 30;
    f.speed += Math.max(-accel * dt, Math.min(accel * dt, targetSpeed - f.speed));

    const turnRate = f.flying ? 2.4 : 3.2;
    const turnInput = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
    const targetTurn = turnInput * turnRate;
    f.turnVel = (f.turnVel || 0) + (targetTurn - (f.turnVel || 0)) * Math.min(1, dt * 8);
    f.heading += f.turnVel * dt;

    // --- Vertical: powered hover / ascend / descend while flying, jump on ground ---
    const groundBefore = inWater ? waterY : this.getGroundHeight(f.position.x, f.position.z, 'person');
    if (f.flying) {
      let targetVy = 0;
      if (keys.up) targetVy = 13;
      else if (keys.down) targetVy = -11;
      f.verticalVel += (targetVy - f.verticalVel) * Math.min(1, dt * 4);
      f.position.y += f.verticalVel * dt;
    } else {
      if (keys.up && f.position.y <= groundBefore + 0.05) {
        f.verticalVel = 8.8;
      }
      f.verticalVel = (f.verticalVel || 0) - 21.5 * dt;
      f.position.y += f.verticalVel * dt;
      if (f.position.y <= groundBefore) {
        f.position.y = groundBefore;
        f.verticalVel = 0;
      }
    }

    // --- Horizontal motion with sub-stepped collision ---
    const steps = Math.min(64, Math.max(4, Math.ceil((Math.abs(f.speed) * dt) / 0.85)));
    const step = dt / steps;
    for (let s = 0; s < steps; s++) {
      f.prevX = f.position.x;
      f.prevZ = f.position.z;
      f.position.x += Math.sin(f.heading) * f.speed * step;
      f.position.z += Math.cos(f.heading) * f.speed * step;
      this.resolveHorizontalCollision(f.position, 0.45, null, f);
      if (this.destructionSystem) {
        this.destructionSystem.checkEntityPropCollisions(f, 'flight', step, true);
      }
    }

    // --- Touchdown: smoothly return to Walk on the ground ---
    const ground = this.getGroundHeight(f.position.x, f.position.z, 'person');
    if (!this.isPointInWater(f.position.x, f.position.z) && f.position.y <= ground + 0.08 && f.verticalVel <= 0) {
      f.landed = true;
      f.position.y = ground;
      f.flying = false;
      f.verticalVel = 0;
    }
    if (f.position.y > 420) {
      f.position.y = 420;
      f.verticalVel = Math.min(0, f.verticalVel || 0);
    }

    // --- Weighted banking targets from angular velocity & speed ---
    const speedFrac = Math.min(1, Math.abs(f.speed) / Math.max(12, cap));
    const targetPitch = f.flying ? (0.12 + speedFrac * 0.85) * (f.speed >= 0 ? 1 : -0.4) : 0;
    const targetRoll = f.flying ? Math.max(-0.85, Math.min(0.85, -(f.turnVel || 0) * (0.22 + speedFrac * 0.5))) : 0;
    f.pitch += (targetPitch - f.pitch) * Math.min(1, dt * 5);
    f.roll += (targetRoll - f.roll) * Math.min(1, dt * 6);
    f.speedFrac = speedFrac;
  }

  // =========================================================================
  // 2. CAR (3D LOFTED SCULPTED NYC MEDALLION YELLOW TAXI SEDAN)
  // =========================================================================
  createCarEntity() {
    const root = new THREE.Group();
    root.name = 'PlayerTaxiCar';

    const chassisPivot = new THREE.Group();
    root.add(chassisPivot);

    const spec = BODY_SPECS.taxi;
    const taxiLoftMat = createLoftedCarMaterial(spec, 0xffbe14);

    // 1. 3D Lofted Taxi Body + Curved Windscreens + Crowned Roof + Side Mirrors + Roof Sign
    const carBodyGeo = buildCarGeometry(spec, false);
    const carBodyMesh = new THREE.Mesh(carBodyGeo, taxiLoftMat);
    carBodyMesh.castShadow = true;
    carBodyMesh.receiveShadow = true;
    chassisPivot.add(carBodyMesh);

    // 2. Authentic NYC Taxi Side Door T&LC Medallion & Fare Tariff Emblem Decals, hugging the curved front doors
    const doorDecalTex = createTaxiDoorDecalTexture();
    const doorDecalMat = new THREE.MeshStandardNodeMaterial({
      map: doorDecalTex,
      roughness: 0.24,
      metalness: 0.34,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const doorMid = (spec.doors[0] + spec.doors[1]) / 2;
    for (const side of [-1, 1]) {
      const decal = new THREE.Mesh(buildCarSidePatch(spec, side, doorMid - 0.36, doorMid + 0.36, 0.53, 0.81, 0.003), doorDecalMat);
      chassisPivot.add(decal);
    }

    // 3. High-Detail NY Empire Gold License Plates on the raked bumpers, tilted to follow the fascias
    const nyPlateTex = createNYLicensePlateTexture();
    const nyPlateMat = new THREE.MeshStandardNodeMaterial({ map: nyPlateTex, roughness: 0.28 });
    for (const front of [true, false]) {
      const y = spec.plates[front ? 0 : 1];
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.008), nyPlateMat);
      plate.position.set(0, y, carTipZ(spec, y, front) + (front ? 0.003 : -0.003));
      plate.rotation.x = Math.atan((carTipZ(spec, y + 0.07, front) - carTipZ(spec, y - 0.07, front)) / 0.14);
      chassisPivot.add(plate);
    }

    // 3b. Brake, reverse & turn lights are lit by the taxi material from its carState uniform (see updateCar)
    const carState = taxiLoftMat.userData.carState;

    // 4. Steerable & Spinning 3D LatheGeometry Tyres + Recessed 5-Spoke Alloy Wheels
    const leftWheelGeo = buildSteerableWheelGeo(spec, -1);
    const rightWheelGeo = buildSteerableWheelGeo(spec, 1);
    const taxiWheelMat = createCarWheelMaterial({ wheelRadius: spec.wheelRadius });

    const wheels = [];
    const wheelCoords = [
      { side: -1, z: spec.wheelZ, isFront: true },
      { side: 1, z: spec.wheelZ, isFront: true },
      { side: -1, z: -spec.wheelZ, isFront: false },
      { side: 1, z: -spec.wheelZ, isFront: false }
    ];
    for (const wc of wheelCoords) {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(wc.side * spec.wheelX, spec.wheelRadius, wc.z);
      const tire = new THREE.Mesh(wc.side < 0 ? leftWheelGeo : rightWheelGeo, taxiWheelMat);
      tire.castShadow = true;
      tire.receiveShadow = true;
      steerPivot.add(tire);
      root.add(steerPivot);
      wheels.push({
        steerPivot,
        tire,
        isFront: wc.isFront,
        side: wc.side,
        z: wc.z,
        camber: 0,
        toe: 0,
        wobble: 0,
        detached: false,
        rotation: steerPivot.rotation
      });
    }

    // 5. Ground contact shadow and paired headlight spotlights
    const carShadowGeo = new THREE.PlaneGeometry(2.22, 5.05);
    carShadowGeo.rotateX(-Math.PI * 0.5);
    const carShadow = new THREE.Mesh(carShadowGeo, createContactShadowMaterial());
    carShadow.position.set(0, 0.02, 0.0);
    carShadow.renderOrder = 998;
    root.add(carShadow);

    const headLights = [];
    for (const side of [-1, 1]) {
      const spot = createVehicleHeadlight();
      placeVehicleHeadlight(spot, spec, side);
      spot._side = side;
      spot._broken = false;
      spot._flicker = 0;
      chassisPivot.add(spot, spot.target);
      headLights.push(spot);
    }

    this.scene.add(root);

    const origPosAttr = carBodyGeo.attributes.position;
    const origPositions = origPosAttr ? new Float32Array(origPosAttr.array) : null;

    return {
      type: 'car',
      label: 'NYC Yellow Taxi',
      isPlayer: true,
      damage: 0,
      integrity: 100,
      mesh: root,
      body: chassisPivot,
      chassisPivot,
      carBodyMesh,
      _origPositions: origPositions,
      carState,
      headLights,
      wheels,
      position: new THREE.Vector3(3.6, 0.0, SPAWN_Z + 12),
      prevX: 3.6,
      prevZ: SPAWN_Z + 12,
      heading: 0,
      speed: 0,
      vx: 0,
      vz: 0,
      angularVel: 0,
      pitchVel: 0,
      rollVel: 0,
      heaveY: 0,
      heaveVel: 0,
      lastCollisionSpark: null,
      steerAngle: 0,
      wheelSpin: 0,
      cameraTargetOffset: new THREE.Vector3(0, 0.96, 0),
      chaseDistance: 6.9,
      chaseHeight: 2.12
    };
  }

  // =========================================================================
  // 3. CYCLIST (3D LOFTED RIDER + ROAD/CITI BICYCLE)
  // =========================================================================
  createCyclistEntity() {
    const root = new THREE.Group();
    root.name = 'PlayerCyclist';

    const leanPivot = new THREE.Group();
    root.add(leanPivot);

    const frameMat = createCarPaintMaterial(0x0078e8);
    const tireMat = new THREE.MeshStandardNodeMaterial({
      color: 0x181a1e,
      roughness: 0.60
    });
    const chromeMat = new THREE.MeshStandardNodeMaterial({
      color: 0xe0e8f0,
      roughness: 0.16,
      metalness: 0.78
    });
    const shortsMat = new THREE.MeshStandardNodeMaterial({
      color: 0x1c2028,
      roughness: 0.55
    });
    const helmetMat = new THREE.MeshStandardNodeMaterial({
      color: 0xf4f7fb,
      emissive: 0x181c22,
      roughness: 0.22,
      metalness: 0.25
    });

    const wheelTorusGeo = new THREE.TorusGeometry(0.35, 0.038, 12, 24);
    wheelTorusGeo.rotateY(Math.PI * 0.5);
    const rimTorusGeo = new THREE.TorusGeometry(0.31, 0.018, 8, 24);
    rimTorusGeo.rotateY(Math.PI * 0.5);

    const frontWheel = new THREE.Mesh(wheelTorusGeo, tireMat);
    frontWheel.add(new THREE.Mesh(rimTorusGeo, chromeMat));
    frontWheel.position.set(0, 0.38, 0.58);
    leanPivot.add(frontWheel);

    const rearWheel = new THREE.Mesh(wheelTorusGeo, tireMat);
    rearWheel.add(new THREE.Mesh(rimTorusGeo, chromeMat));
    rearWheel.position.set(0, 0.38, -0.58);
    leanPivot.add(rearWheel);

    // Rear red LED safety strobe on seatpost
    const tailLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 8),
      new THREE.MeshBasicNodeMaterial({ color: 0xff1e26 })
    );
    tailLed.position.set(0, 0.86, -0.32);
    leanPivot.add(tailLed);

    const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 10), frameMat);
    topTube.rotation.x = Math.PI * 0.46;
    topTube.position.set(0, 0.78, 0.04);
    leanPivot.add(topTube);

    const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.78, 10), frameMat);
    downTube.rotation.x = Math.PI * 0.28;
    downTube.position.set(0, 0.58, 0.16);
    leanPivot.add(downTube);

    const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 10), frameMat);
    seatTube.rotation.x = -0.22;
    seatTube.position.set(0, 0.66, -0.22);
    leanPivot.add(seatTube);

    const saddle = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.16, 8, 10), shortsMat);
    saddle.rotation.x = Math.PI * 0.5;
    saddle.scale.set(1.15, 1.0, 0.55);
    saddle.position.set(0, 0.96, -0.28);
    leanPivot.add(saddle);

    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.68, 10), chromeMat);
    fork.rotation.x = -0.24;
    fork.position.set(0, 0.68, 0.48);
    leanPivot.add(fork);

    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 10), chromeMat);
    handlebar.rotation.z = Math.PI * 0.5;
    handlebar.position.set(0, 0.98, 0.40);
    leanPivot.add(handlebar);

    // Pedal cranks at the bottom bracket (they turn with the pedal phase, the pedals stay level)
    const bikeFrame = {
      seat: new THREE.Vector3(0, 0.98, -0.28),
      bars: new THREE.Vector3(0, 0.98, 0.4),
      gripHalf: 0.22,
      bracket: new THREE.Vector3(0, 0.34, -0.145),
      crankLength: 0.17
    };
    const crankPivot = new THREE.Group();
    crankPivot.position.copy(bikeFrame.bracket);
    const crankGeo = new THREE.BoxGeometry(0.016, bikeFrame.crankLength, 0.03).translate(0, -bikeFrame.crankLength / 2, 0);
    const pedalGeo = new THREE.BoxGeometry(0.09, 0.018, 0.07);
    const pedals = [];
    for (const side of [1, -1]) {
      const arm = new THREE.Group();
      arm.rotation.x = side > 0 ? 0 : Math.PI;
      const crank = new THREE.Mesh(crankGeo, chromeMat);
      crank.position.x = side * 0.065;
      const pedal = new THREE.Mesh(pedalGeo, tireMat);
      pedal.position.set(side * 0.1, -bikeFrame.crankLength, 0);
      arm.add(crank, pedal);
      crankPivot.add(arm);
      pedals.push(pedal);
    }
    leanPivot.add(crankPivot);

    // Skinned rider (see pedestrians.js), posed every frame with its hands on the grips and feet on the pedals; the
    // helmet rides on its head
    const riderCrowd = new PersonCrowd(1, { farDistance: Infinity });
    riderCrowd.meshes.forEach((m) => this.scene.add(m));
    const riderRig = new PersonRig({ seed: 12.8, scale: 1.0, girth: 0.97, hair: 0.1 });
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), helmetMat);
    helmet.scale.set(0.95, 0.68, 1.28);
    this.scene.add(helmet);

    const bikeShadowGeo = new THREE.PlaneGeometry(0.85, 2.25);
    bikeShadowGeo.rotateX(-Math.PI * 0.5);
    const bikeShadow = new THREE.Mesh(bikeShadowGeo, createContactShadowMaterial());
    bikeShadow.position.set(0, 0.02, 0.0);
    bikeShadow.renderOrder = 998;
    root.add(bikeShadow);

    const headLight = new THREE.SpotLight(0xf2f7ff, 0, 20, 0.34, 0.76, 1.25);
    headLight.position.set(0, 1.32, 0.62);
    headLight.target.position.set(0, 0.0, 7.6);
    leanPivot.add(headLight, headLight.target);

    this.scene.add(root);

    return {
      type: 'cyclist',
      label: 'NYC Bike Lane Cyclist',
      isPlayer: true,
      damage: 0,
      integrity: 100,
      mesh: root,
      bike: leanPivot,
      leanPivot,
      frontWheel,
      rearWheel,
      fork,
      handlebar,
      saddle,
      topTube,
      downTube,
      crankPivot,
      pedals,
      bikeFrame,
      riderCrowd,
      riderRig,
      helmet,
      headLight,
      wheelBuckle: 0,
      rearBuckle: 0,
      barTwist: 0,
      forkBend: 0,
      position: new THREE.Vector3(5.2, 0.0, SPAWN_Z - 8),
      prevX: 5.2,
      prevZ: SPAWN_Z - 8,
      heading: 0,
      speed: 0,
      vx: 0,
      vz: 0,
      leanAngle: 0,
      pedalPhase: 0,
      cameraTargetOffset: new THREE.Vector3(0, 1.35, 0),
      chaseDistance: 4.8,
      chaseHeight: 2.05
    };
  }

  // =========================================================================
  // 4. HELICOPTER / PLANE (3D LOFTED MANHATTAN SIGHTSEEING AIRCRAFT)
  // =========================================================================
  createHelicopterEntity() {
    const root = new THREE.Group();
    root.name = 'PlayerHelicopter';

    const tiltPivot = new THREE.Group();
    root.add(tiltPivot);

    const heliLoftMat = createLoftedHelicopterMaterial();
    const blurDiscMat = new THREE.MeshBasicNodeMaterial({
      color: 0xc8d8e8,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    // 1. 3D Lofted Monocoque Fuselage + Tailboom + Twin-Turbine Cowling + Swept Fin + Stabilizers + Tubular Skids
    const heliBodyGeo = buildHelicopterBodyGeometry();
    const heliBodyMesh = new THREE.Mesh(heliBodyGeo, heliLoftMat);
    heliBodyMesh.castShadow = true;
    heliBodyMesh.receiveShadow = true;
    tiltPivot.add(heliBodyMesh);

    // 1b. Fixed-Wing Aeroplane Wings for hybrid Plane/Helicopter flight
    const planeWings = new THREE.Group();
    const wingMat = new THREE.MeshStandardNodeMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.65 });
    const wingTipMat = new THREE.MeshStandardNodeMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.4 });
    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.11, 1.25), wingMat);
    mainWing.position.set(0, 1.65, -0.25);
    mainWing.castShadow = true;
    planeWings.add(mainWing);
    const winglets = [];
    for (const side of [-1, 1]) {
      const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.9), wingTipMat);
      winglet.position.set(side * 4.3, 1.88, -0.35);
      winglet._side = side;
      planeWings.add(winglet);
      winglets.push(winglet);
    }
    tiltPivot.add(planeWings);

    // 2. 4-Blade Main Rotor Assembly with Swashplate, Hub Dome & Yellow Safety Blade Tips
    const mainRotorPivot = new THREE.Group();
    mainRotorPivot.position.set(0, 2.66, -0.35);
    const mainRotorGeo = buildHelicopterMainRotorGeometry();
    const mainRotorMesh = new THREE.Mesh(mainRotorGeo, heliLoftMat);
    mainRotorMesh.castShadow = true;
    mainRotorPivot.add(mainRotorMesh);

    const blurDisc = new THREE.Mesh(new THREE.CylinderGeometry(4.85, 4.85, 0.015, 32), blurDiscMat);
    mainRotorPivot.add(blurDisc);
    tiltPivot.add(mainRotorPivot);

    // 3. 4-Blade Tail Rotor Assembly on Swept Vertical Fin
    const tailRotorPivot = new THREE.Group();
    tailRotorPivot.position.set(0.18, 2.02, -5.62);
    const tailRotorGeo = buildHelicopterTailRotorGeometry();
    const tailRotorMesh = new THREE.Mesh(tailRotorGeo, heliLoftMat);
    tailRotorPivot.add(tailRotorMesh);
    tiltPivot.add(tailRotorPivot);

    // 4. FAA Port (Red), Starboard (Green) & Anti-Collision Fin Beacon (Red) Navigation Strobes
    const navRed = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 8),
      new THREE.MeshBasicNodeMaterial({ color: 0xff2b2b })
    );
    navRed.position.set(-1.09, 1.54, -4.35);
    const navGreen = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 8),
      new THREE.MeshBasicNodeMaterial({ color: 0x22ff66 })
    );
    navGreen.position.set(1.09, 1.54, -4.35);
    const navTail = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 8, 8),
      new THREE.MeshBasicNodeMaterial({ color: 0xff3b2b })
    );
    navTail.position.set(0, 2.84, -6.04);
    tiltPivot.add(navRed, navGreen, navTail);

    this.scene.add(root);

    const origHeliPos = heliBodyGeo.attributes.position
      ? new Float32Array(heliBodyGeo.attributes.position.array)
      : null;

    return {
      type: 'helicopter',
      label: 'Sightseeing Plane / Heli',
      isPlayer: true,
      damage: 0,
      integrity: 100,
      mesh: root,
      body: heliBodyMesh,
      heliBodyMesh,
      _origPositions: origHeliPos,
      planeWings,
      mainWing,
      winglets,
      tiltPivot,
      mainRotorPivot,
      tailRotorPivot,
      position: new THREE.Vector3(-110, 96, SPAWN_Z - 60),
      prevX: -110,
      prevZ: SPAWN_Z - 60,
      heading: 0.62,
      speed: 0,
      vx: 0,
      vz: 0,
      verticalSpeed: 0,
      pitchAngle: 0,
      rollAngle: 0,
      cameraTargetOffset: new THREE.Vector3(0, 1.55, 0),
      chaseDistance: 11.4,
      chaseHeight: 3.3
    };
  }

  // =========================================================================
  // 5. BOAT (3D LOFTED NYC HARBOR SPEEDBOAT / COASTAL PATROL CRUISER)
  // =========================================================================
  createBoatEntity() {
    const root = new THREE.Group();
    root.name = 'PlayerBoat';

    const hullPivot = new THREE.Group();
    root.add(hullPivot);

    const boatLoftMat = createLoftedBoatMaterial();
    const boatBodyGeo = buildBoatBodyGeometry();
    const boatBodyMesh = new THREE.Mesh(boatBodyGeo, boatLoftMat);
    const bounds=boatBodyGeo.userData.hullBounds;
    boatBodyMesh.position.y=-bounds.min.y-(bounds.max.y-bounds.min.y)*marine.speedboat.draft;
    boatBodyMesh.castShadow = true;
    boatBodyMesh.receiveShadow = true;
    hullPivot.add(boatBodyMesh);

    const propellerPivot = new THREE.Group();
    const propGeo = buildBoatPropellerGeometry();
    const propMesh = new THREE.Mesh(propGeo, boatLoftMat);
    propellerPivot.position.y=boatBodyMesh.position.y;
    propellerPivot.add(propMesh);
    hullPivot.add(propellerPivot);

    const wakeMat = createBoatWakeMaterial();
    const wakeGeo = buildBoatWakeGeometry();
    const wakeMesh = new THREE.Mesh(wakeGeo, wakeMat);
    wakeMesh.position.y = 0.04;
    wakeMesh.castShadow = false;
    wakeMesh.receiveShadow = false;
    root.add(wakeMesh);

    const splashSystem = createBoatSplashSystem(this.scene);

    const headLights = [];
    for (const side of [-0.68, 0.68]) {
      const spot = createVehicleHeadlight();
      spot.position.set(side, 2.26, -0.95);
      spot.target.position.set(side * 1.4, -0.4, 24.0);
      spot._side = side;
      spot._broken = false;
      spot._flicker = 0;
      hullPivot.add(spot, spot.target);
      headLights.push(spot);
    }

    this.scene.add(root);

    const origBoatPos = boatBodyGeo.attributes.position
      ? new Float32Array(boatBodyGeo.attributes.position.array)
      : null;

    const shore = getIslandBoundsAtZ ? getIslandBoundsAtZ(SPAWN_Z) : { westX: -1260 };
    let spawnX = shore.westX - 110.0;
    for (let offset = 110; offset <= 340; offset += 25) {
      const testX = shore.westX - offset;
      if (this.isPointInWater(testX, SPAWN_Z, 5.0)) {
        spawnX = testX;
        break;
      }
    }
    const waterY = ISLAND_BOUNDS.waterLevel ?? -2.2;

    return {
      type: 'boat',
      label: 'NYC Harbor Speedboat',
      isPlayer: true,
      damage: 0,
      integrity: 100,
      mesh: root,
      body: boatBodyMesh,
      boatBodyMesh,
      _origPositions: origBoatPos,
      hullPivot,
      propellerPivot,
      wakeMesh,
      wakeMat,
      splashSystem,
      wakeSteer: 0,
      headLights,
      position: new THREE.Vector3(spawnX, waterY, SPAWN_Z),
      prevX: spawnX,
      prevZ: SPAWN_Z,
      heading: 0,
      speed: 0,
      vx: 0,
      vz: 0,
      verticalVel: 0,
      angularVel: 0,
      pitchAngle: 0,
      rollAngle: 0,
      cameraTargetOffset: new THREE.Vector3(0, 1.45, 0),
      chaseDistance: 9.2,
      chaseHeight: 2.85
    };
  }

  // Returns true when (x, z) is in navigable harbor/river water outside Manhattan's bulkhead, piers, and surrounding islands/boroughs
  isPointInWater(x, z, clearance = 0) {
    // 1. Check main Manhattan island bulkhead (from Harlem River cutZ down to Battery Park)
    const minZ = ISLAND_BOUNDS.minZ - clearance;
    const maxZ = ISLAND_BOUNDS.maxZ + clearance;
    if (z >= minZ && z <= maxZ && getIslandBoundsAtZ) {
      const clampedZ = Math.max(ISLAND_BOUNDS.minZ + 2, Math.min(ISLAND_BOUNDS.maxZ - 2, z));
      const shore = getIslandBoundsAtZ(clampedZ);
      const westEdge = shore.westX - clearance;
      const eastEdge = shore.eastX + clearance;
      if (x > westEdge && x < eastEdge) {
        return false;
      }
    }

    // 2. Check waterfront piers, harbor islands (Roosevelt, Governors, Liberty, Ellis, Randalls) & surrounding boroughs
    for (let i = 0; i < LAND_OBSTACLE_POLYGONS.length; i++) {
      const item = LAND_OBSTACLE_POLYGONS[i];
      if (
        x >= item.minX - clearance &&
        x <= item.maxX + clearance &&
        z >= item.minZ - clearance &&
        z <= item.maxZ + clearance
      ) {
        if (pointInPoly2D(item.poly, x, z)) {
          return false;
        }
        if (clearance > 0.1) {
          const edge = closestPointOnPolyEdge(item.poly, item.cx, item.cz, x, z);
          if (edge.dist < clearance) {
            return false;
          }
        }
      }
    }

    return true;
  }

  // Computes realistic multi-directional harbor wave elevation & surface slopes at (x, z)
  sampleHull(b, elapsed) {
    const {x,z}=b.position;
    const sin=Math.sin(b.heading), cos=Math.cos(b.heading);
    const length=(b.fleet?.halfL ?? 4.25)*.84;
    const beam=(b.fleet?.halfW ?? 1.48)*.82;
    const bow=this.getWaterWaveState(x+sin*length,z+cos*length,elapsed).eta;
    const stern=this.getWaterWaveState(x-sin*length,z-cos*length,elapsed).eta;
    const port=this.getWaterWaveState(x+cos*beam,z-sin*beam,elapsed).eta;
    const starboard=this.getWaterWaveState(x-cos*beam,z+sin*beam,elapsed).eta;
    return {
      eta:(bow+stern+port+starboard)*.25,
      pitch:Math.atan2(stern-bow,2*length),
      roll:Math.atan2(port-starboard,2*beam)
    };
  }

  getWaterWaveState(x, z, elapsed = 0) {
    const k1x = 0.045, k1z = 0.032, w1 = 2.4;
    const k2x = -0.068, k2z = 0.055, w2 = 3.1;
    const k3x = 0.11, k3z = -0.085, w3 = 4.2;

    const p1 = x * k1x + z * k1z + elapsed * w1;
    const p2 = x * k2x + z * k2z - elapsed * w2;
    const p3 = x * k3x + z * k3z + elapsed * w3;

    const a1 = 0.075, a2 = 0.042, a3 = 0.022;
    const eta = Math.sin(p1) * a1 + Math.sin(p2) * a2 + Math.cos(p3) * a3;
    const dEtaDx = Math.cos(p1) * a1 * k1x + Math.cos(p2) * a2 * k2x - Math.sin(p3) * a3 * k3x;
    const dEtaDz = Math.cos(p1) * a1 * k1z + Math.cos(p2) * a2 * k2z - Math.sin(p3) * a3 * k3z;
    return { eta, dEtaDx, dEtaDz };
  }

  // Strictly enforces that the boat hull stays in water and deflects realistically off seawalls, piers, and island shorelines
  enforceBoatInWater(b, prevX, prevZ) {
    if (!b || !b.position) return;
    const pos = b.position;
    const hullClearance = b.fleet?.halfL ?? 3.2;

    // 1. Prevent high-speed / relativistic tunneling across Manhattan or islands by checking swept path
    const dx = pos.x - prevX;
    const dz = pos.z - prevZ;
    const dist = Math.hypot(dx, dz);
    if (dist > 2.5 && this.isPointInWater(prevX, prevZ, 1.5)) {
      const samples = Math.min(48, Math.max(2, Math.ceil(dist / 6.0)));
      for (let s = 1; s <= samples; s++) {
        const t = s / samples;
        const sx = prevX + dx * t;
        const sz = prevZ + dz * t;
        if (!this.isPointInWater(sx, sz, hullClearance)) {
          // Binary-refine exact shoreline contact along the swept segment
          let lo = (s - 1) / samples;
          let hi = t;
          for (let iter = 0; iter < 5; iter++) {
            const mid = (lo + hi) * 0.5;
            if (this.isPointInWater(prevX + dx * mid, prevZ + dz * mid, hullClearance)) {
              lo = mid;
            } else {
              hi = mid;
            }
          }
          pos.x = prevX + dx * hi;
          pos.z = prevZ + dz * hi;
          break;
        }
      }
    }

    // 2. Resolve Manhattan bulkhead collision with true shoreline tangent & normal
    let hitShore = false;
    let wallNx = 0;
    let wallNz = 0;
    let hitX = pos.x;
    let hitZ = pos.z;

    const minZ = ISLAND_BOUNDS.minZ - hullClearance;
    const maxZ = ISLAND_BOUNDS.maxZ + hullClearance;
    if (pos.z >= minZ && pos.z <= maxZ && getIslandBoundsAtZ) {
      const clampedZ = Math.max(ISLAND_BOUNDS.minZ + 4, Math.min(ISLAND_BOUNDS.maxZ - 4, pos.z));
      const shore = getIslandBoundsAtZ(clampedZ);
      const westWaterEdge = shore.westX - hullClearance;
      const eastWaterEdge = shore.eastX + hullClearance;

      if (pos.x > westWaterEdge && pos.x < eastWaterEdge) {
        hitShore = true;
        // Compute local shoreline slope d(shoreX)/dz for accurate angled deflection
        const zA = Math.max(ISLAND_BOUNDS.minZ + 2, clampedZ - 6);
        const zB = Math.min(ISLAND_BOUNDS.maxZ - 2, clampedZ + 6);
        const spanZ = Math.max(1.0, zB - zA);
        const shoreA = getIslandBoundsAtZ(zA);
        const shoreB = getIslandBoundsAtZ(zB);

        const distWest = Math.abs(pos.x - westWaterEdge);
        const distEast = Math.abs(pos.x - eastWaterEdge);
        const distSouth = Math.abs(pos.z - maxZ);
        const distNorth = Math.abs(pos.z - minZ);

        // Check if hitting the Battery southern tip or northern Harlem River cut
        if (pos.z > ISLAND_BOUNDS.maxZ - 18 && distSouth < Math.min(distWest, distEast)) {
          pos.z = maxZ + 0.5;
          wallNx = 0;
          wallNz = 1;
          hitX = pos.x;
          hitZ = ISLAND_BOUNDS.maxZ;
        } else if (pos.z < ISLAND_BOUNDS.minZ + 18 && distNorth < Math.min(distWest, distEast)) {
          pos.z = minZ - 0.5;
          wallNx = 0;
          wallNz = -1;
          hitX = pos.x;
          hitZ = ISLAND_BOUNDS.minZ;
        } else {
          // Use previous position side if available so fast boats never flip to the opposite river
          const refX = this.isPointInWater(prevX, prevZ, 0.5) ? prevX : pos.x;
          const midX = (westWaterEdge + eastWaterEdge) * 0.5;
          const isWest = refX < midX;
          if (isWest) {
            const slopeX = (shoreB.westX - shoreA.westX) / spanZ;
            const nLen = Math.hypot(-1, slopeX) || 1;
            wallNx = -1 / nLen;
            wallNz = slopeX / nLen;
            pos.x = westWaterEdge - 0.15;
            hitX = shore.westX;
            hitZ = pos.z;
          } else {
            const slopeX = (shoreB.eastX - shoreA.eastX) / spanZ;
            const nLen = Math.hypot(1, -slopeX) || 1;
            wallNx = 1 / nLen;
            wallNz = -slopeX / nLen;
            pos.x = eastWaterEdge + 0.15;
            hitX = shore.eastX;
            hitZ = pos.z;
          }
        }
      }
    }

    // 3. Resolve collisions with Waterfront Piers, Harbor Islands & Outer Borough Shorelines
    for (let i = 0; i < LAND_OBSTACLE_POLYGONS.length; i++) {
      const item = LAND_OBSTACLE_POLYGONS[i];
      if (
        pos.x >= item.minX - hullClearance &&
        pos.x <= item.maxX + hullClearance &&
        pos.z >= item.minZ - hullClearance &&
        pos.z <= item.maxZ + hullClearance
      ) {
        const inside = pointInPoly2D(item.poly, pos.x, pos.z);
        const edge = closestPointOnPolyEdge(item.poly, item.cx, item.cz, pos.x, pos.z);
        if (inside || edge.dist < hullClearance) {
          hitShore = true;
          wallNx = edge.nx;
          wallNz = edge.nz;
          hitX = edge.x;
          hitZ = edge.z;
          pos.x = edge.x + edge.nx * (hullClearance + 0.25);
          pos.z = edge.z + edge.nz * (hullClearance + 0.25);
        }
      }
    }

    // 4. Apply realistic rigid-body hull-seawall impact & deflection response
    if (hitShore) {
      const sinB = Math.sin(b.heading || 0);
      const cosB = Math.cos(b.heading || 0);
      const totalVx = sinB * (b.speed || 0) + (b.vx || 0);
      const totalVz = cosB * (b.speed || 0) + (b.vz || 0);
      const vn = -(totalVx * wallNx + totalVz * wallNz);

      const tx = -wallNz;
      const tz = wallNx;
      const vt = totalVx * tx + totalVz * tz;

      if (vn > 0.1) {
        const restitution = 0.28;
        const wallFriction = 0.26;
        const normalImpulse = vn * (1.0 + restitution);
        const tangentImpulse = -Math.sign(vt) * Math.min(Math.abs(vt), normalImpulse * wallFriction);

        const newVx = totalVx + wallNx * normalImpulse + tx * tangentImpulse;
        const newVz = totalVz + wallNz * normalImpulse + tz * tangentImpulse;

        b.speed = newVx * sinB + newVz * cosB;
        b.vx = newVx - sinB * b.speed;
        b.vz = newVz - cosB * b.speed;

        // Bow lever-arm yaw deflection: oblique hits turn the bow parallel to the seawall
        const forwardDot = sinB * wallNx + cosB * wallNz;
        const sideDot = cosB * wallNx - sinB * wallNz;
        b.angularVel = (b.angularVel || 0) - sideDot * forwardDot * Math.min(4.2, vn * 0.35);

        // Hull roll & pitch reaction from seawall impact
        b.rollAngle = (b.rollAngle || 0) - sideDot * Math.min(0.34, vn * 0.032);
        b.pitchAngle = (b.pitchAngle || 0) + forwardDot * Math.min(0.22, vn * 0.022);

        if (vn > 1.2) {
          this.reportCollision(b, groundCollider, 'building', hitX, pos.y + 0.5, hitZ, wallNx, 0, wallNz, vn);
          if (this.destructionSystem) {
            const nowMs = performance.now();
            if (nowMs - (b._lastShoreHitMs || 0) > 95) {
              b._lastShoreHitMs = nowMs;
              this.destructionSystem.applyEntityDamage(
                b,
                'boat',
                vn * 0.55,
                hitX,
                pos.y + 0.5,
                hitZ,
                wallNx,
                wallNz,
                true
              );
            }
          }
        }
      } else {
        // Smooth hull rubbing/sliding along bulkhead tangent
        const slideVt = vt * 0.96;
        const newVx = tx * slideVt;
        const newVz = tz * slideVt;
        b.speed = newVx * sinB + newVz * cosB;
        b.vx = newVx - sinB * b.speed;
        b.vz = newVz - cosB * b.speed;
      }
    }
  }

  // Strictly keeps land entities (car, cyclist, pedestrian) inside Manhattan's perimeter seawall at all speeds
  enforceManhattanSeawallForLandEntity(pos, entity, carEntity = null) {
    if (!getIslandBoundsAtZ) return;
    const minZ = ISLAND_BOUNDS.minZ + 26;
    const maxZ = ISLAND_BOUNDS.maxZ - 26;
    let clampedZ = pos.z;
    let hitWall = false;
    let wallNx = 0;
    let wallNz = 0;

    if (pos.z < minZ) {
      pos.z = minZ;
      clampedZ = minZ;
      hitWall = true;
      wallNz = 1;
    } else if (pos.z > maxZ) {
      pos.z = maxZ;
      clampedZ = maxZ;
      hitWall = true;
      wallNz = -1;
    }

    const shore = getIslandBoundsAtZ(clampedZ);
    const margin = carEntity ? 7.5 : 5.5;
    const minShoreX = shore.westX + margin;
    const maxShoreX = shore.eastX - margin;

    if (pos.x < minShoreX) {
      pos.x = minShoreX;
      hitWall = true;
      wallNx = 1;
    } else if (pos.x > maxShoreX) {
      pos.x = maxShoreX;
      hitWall = true;
      wallNx = -1;
    }

    if (hitWall && entity) {
      const nLen = Math.hypot(wallNx, wallNz) || 1;
      const nx = wallNx / nLen;
      const nz = wallNz / nLen;
      const sin = Math.sin(entity.heading || 0);
      const cos = Math.cos(entity.heading || 0);
      const totalVx = sin * (entity.speed || 0) + (entity.vx || 0);
      const totalVz = cos * (entity.speed || 0) + (entity.vz || 0);
      const vn = -(totalVx * nx + totalVz * nz);
      const tx = -nz;
      const tz = nx;
      const vt = totalVx * tx + totalVz * tz;

      if (vn > 0.2) {
        const restitution = carEntity ? 0.25 : 0.18;
        const normalImpulse = vn * (1.0 + restitution);
        const frictionImpulse = -Math.sign(vt) * Math.min(Math.abs(vt), normalImpulse * 0.28);
        const newVx = totalVx + nx * normalImpulse + tx * frictionImpulse;
        const newVz = totalVz + nz * normalImpulse + tz * frictionImpulse;

        entity.speed = newVx * sin + newVz * cos;
        entity.vx = newVx - sin * entity.speed;
        entity.vz = newVz - cos * entity.speed;

        if (carEntity) {
          const sideDot = cos * nx - sin * nz;
          const forwardDot = sin * nx + cos * nz;
          carEntity.angularVel = (carEntity.angularVel || 0) - sideDot * forwardDot * Math.min(3.2, vn * 0.22);
          carEntity.pitchVel = (carEntity.pitchVel || 0) + forwardDot * Math.min(10.0, vn * 0.85) * 0.18;
          carEntity.rollVel = (carEntity.rollVel || 0) - sideDot * Math.min(10.0, vn * 0.85) * 0.22;
          carEntity.heaveVel = (carEntity.heaveVel || 0) + Math.min(2.2, vn * 0.15);
          if (vn > 2.2) {
            this.reportCollision(carEntity, groundCollider, 'building', pos.x, pos.y + 0.5, pos.z, nx, 0, nz, vn);
            carEntity.lastCollisionSpark = {
              x: pos.x - nx * 1.1,
              y: 0.52,
              z: pos.z - nz * 1.1,
              nx,
              nz,
              speed: vn
            };
          }
        }
      } else {
        const slideVt = vt * 0.96;
        entity.speed = slideVt * (sin * tx + cos * tz);
        entity.vx = tx * slideVt - sin * entity.speed;
        entity.vz = tz * slideVt - cos * entity.speed;
      }
    }
  }

  // On a raised curb island (city-config.js BLOCKS: the real blocks, malls & plazas), not in a park
  isPointOnSidewalk(x, z) {
    const b = blockAt(x, z);
    return !!b && !(b.park > 0.6 && !b.median);
  }

  getGroundHeight(x, z, mode = 'person') {
    const waterY = ISLAND_BOUNDS.waterLevel ?? -2.2;
    if (mode === 'boat') {
      return waterY;
    }
    if (this.isPointInWater(x, z)) {
      return mode === 'helicopter' ? waterY : 0.0;
    }
    // Inside Central Park (5th Ave to Central Park West, 59th St to 110th St)
    const cp = CENTRAL_PARK_BOUNDS;
    if (x > cp.minX && x < cp.maxX && z > cp.minZ && z < cp.maxZ) {
      return 1.24;
    }
    // Inside Bryant Park's Great Lawn (west of the New York Public Library, 40th-42nd St)
    const lawn = bryantParkLawn;
    if (lawn && x > lawn.minX && x < lawn.maxX && z > lawn.minZ && z < lawn.maxZ) {
      return lawn.top;
    }
    const onSidewalk = this.isPointOnSidewalk(x, z);
    const swH = ISLAND_BOUNDS.sidewalkHeight || 0.22;
    if (onSidewalk) {
      return swH;
    }
    return 0.0;
  }

  // Static colliders within `r` of (x, z), kept in their original order and indexed once into 48 m cells.
  nearColliders(x, z, r) {
    const CELL = 48;
    const key = (ix, iz) => (ix + 4096) * 8192 + (iz + 4096);
    if (!this._colliderCells) {
      this._colliderCells = new Map();
      this.colliders.forEach((c, i) => {
        c._order = i;
        for (let ix = Math.floor(c.minX / CELL); ix <= Math.floor(c.maxX / CELL); ix++) {
          for (let iz = Math.floor(c.minZ / CELL); iz <= Math.floor(c.maxZ / CELL); iz++) {
            const k = key(ix, iz);
            let list = this._colliderCells.get(k);
            if (!list) this._colliderCells.set(k, (list = []));
            list.push(c);
          }
        }
      });
      this._nearList = [];
      this._nearStamp = 0;
    }
    const out = this._nearList;
    out.length = 0;
    const stamp = ++this._nearStamp;
    for (let ix = Math.floor((x - r) / CELL); ix <= Math.floor((x + r) / CELL); ix++) {
      for (let iz = Math.floor((z - r) / CELL); iz <= Math.floor((z + r) / CELL); iz++) {
        const list = this._colliderCells.get(key(ix, iz));
        if (!list) continue;
        for (const c of list) {
          if (c._seen === stamp || c.destroyed || c.buildingRecord?.lifted) continue;
          c._seen = stamp;
          out.push(c);
        }
      }
    }
    if (out.length > 1) out.sort((a, b) => a._order - b._order);
    return out;
  }

  resolveHelicopterRoofCollision(h, step) {
    if (!h || !h.position) return;
    const x = h.position.x;
    const y = h.position.y;
    const z = h.position.z;
    const prevY = h._prevY ?? y;
    const near = this.nearColliders(x, z, 8.0);

    for (let i = 0; i < near.length; i++) {
      const c = near[i];
      if (c.destroyed || c._collapsing || c.buildingRecord?.destroyed || c.buildingRecord?._collapsing) continue;
      const roofY = c.maxY;
      if (!roofY || roofY <= 1.2) continue;

      let inside = false;
      if (c.polygon) {
        const testBody = { car: false, radius: 2.2, hx: 2.2, hz: 2.2, extX: 2.2, extZ: 2.2, sin: 0, cos: 1 };
        inside = polygonContact(c.polygon, x, z, testBody);
      } else if (c.obb) {
        const o = c.obb;
        const dx = x - o.cx;
        const dz = z - o.cz;
        const lx = dx * o.cs - dz * o.sn;
        const lz = dx * o.sn + dz * o.cs;
        inside = Math.abs(lx) <= o.hx + 1.8 && Math.abs(lz) <= o.hz + 1.8;
      } else {
        inside = x >= c.minX - 1.8 && x <= c.maxX + 1.8 && z >= c.minZ - 1.8 && z <= c.maxZ + 1.8;
      }

      if (!inside) continue;

      const isRoofHit =
        (y <= roofY + 0.35 && y >= roofY - 5.5) ||
        (prevY >= roofY - 0.5 && y <= roofY + 0.35) ||
        (y <= roofY + 1.5 && (h.verticalSpeed || 0) < -1.5);

      if (isRoofHit) {
        const sin = Math.sin(h.heading || 0);
        const cos = Math.cos(h.heading || 0);
        const horizVx = sin * (h.speed || 0) + (h.vx || 0);
        const horizVz = cos * (h.speed || 0) + (h.vz || 0);
        const vertV = Math.abs(h.verticalSpeed || 0);
        const impactSpeed = Math.max(1.8, Math.hypot(horizVx, vertV, horizVz));

        if (impactSpeed > 0.5 && this._collisionListener) {
          this.reportCollision(h, c, 'building', x, roofY, z, 0, 1, 0, impactSpeed);
        }

        const nowMs = performance.now();
        if (this.destructionSystem && impactSpeed > 0.45 && nowMs - (c._lastRoofHitMs || 0) > 40) {
          c._lastRoofHitMs = nowMs;
          this.destructionSystem.onBuildingCollision(
            h,
            'helicopter',
            x,
            roofY,
            z,
            0,
            0,
            impactSpeed,
            true,
            c
          );
        }

        const target = c.buildingRecord || c;
        const isCollapsed = c.destroyed || c._collapsing || (target && (target.destroyed || target._collapsing || target._collapsed));

        if (isCollapsed) {
          h.speed *= 0.88;
          h.verticalSpeed = (h.verticalSpeed || 0) * 0.84;
          h.vx = (h.vx || 0) * 0.88;
          h.vz = (h.vz || 0) * 0.88;
          h.pitchAngle = (h.pitchAngle || 0) + (Math.random() - 0.5) * 0.14;
          h.rollAngle = (h.rollAngle || 0) + (Math.random() - 0.5) * 0.18;
          continue;
        } else {
          h.position.y = Math.max(h.position.y, roofY + 0.35);
          if (h.verticalSpeed < 0) {
            if (impactSpeed > 2.8) {
              h.verticalSpeed = Math.abs(h.verticalSpeed) * 0.36;
              h.speed *= 0.70;
              h.vx = (h.vx || 0) * 0.70;
              h.vz = (h.vz || 0) * 0.70;
            } else {
              h.verticalSpeed = 0;
            }
          }
        }
        break;
      }
    }
  }

  resolveHorizontalCollision(pos, radius, carEntity = null, entity = carEntity, skipColliders = false) {
    // Only aircraft (helicopter/plane) and watercraft (boat) roam outside Manhattan's perimeter seawall;
    // boats are strictly constrained to water, and land modes (car, cyclist, pedestrian) are strictly constrained to dry land
    const heli = this.activeMode === 'helicopter';
    const boat = this.activeMode === 'boat';
    const prevX = entity ? (entity.prevX ?? pos.x) : pos.x;
    const prevZ = entity ? (entity.prevZ ?? pos.z) : pos.z;

    if (heli || boat || this.activeMode === 'flight') {
      const m = 18000;
      pos.x = Math.max(ISLAND_BOUNDS.minX - m, Math.min(ISLAND_BOUNDS.maxX + m, pos.x));
      pos.z = Math.max(ISLAND_BOUNDS.minZ - m, Math.min(ISLAND_BOUNDS.maxZ + m, pos.z));
    }

    if (boat) {
      this.enforceBoatInWater(entity || { position: pos, heading: 0, speed: 0, vx: 0, vz: 0 }, prevX, prevZ);
    } else if (!heli && this.activeMode !== 'flight') {
      this.enforceManhattanSeawallForLandEntity(pos, entity, carEntity);
    }

    // The WASM solver owns building collider contact; JS keeps only the static boundary clamps.
    if (skipColliders) return;

    const body = collisionBody(this.activeMode, radius, carEntity ? carEntity.heading : (entity ? entity.heading : 0), 0, entity?.fleet);
    const { sin: sinH, cos: cosH, extX, extZ } = body;
    const contact = this._buildingContact ??= { nx: 0, nz: 0, depth: 0, x: 0, z: 0 };

    // Continuous Collision Detection (CCD): for fast motion, sweep ray from prev position
    const moveDx = pos.x - prevX;
    const moveDz = pos.z - prevZ;
    const moveDist = Math.hypot(moveDx, moveDz);

    const reach = Math.max(extX, extZ) + 8 + Math.min(96, moveDist * 0.55);
    let gx = (prevX + pos.x) * 0.5;
    let gz = (prevZ + pos.z) * 0.5;
    let near = this.nearColliders(gx, gz, reach);

    // At high / supersonic / relativistic speeds, sweep a continuous destruction corridor along the path
    if (
      this.destructionSystem &&
      entity &&
      (this.isLightSpeed || Math.abs(entity.speed || 0) >= (heli ? 95 : 350) || (heli && moveDist > 9.0)) &&
      moveDist > 1.5
    ) {
      if (typeof this.destructionSystem.sweepRelativisticCorridor === 'function') {
        this.destructionSystem.sweepRelativisticCorridor(
          entity,
          this.activeMode,
          prevX,
          pos.y,
          prevZ,
          pos.x,
          pos.y,
          pos.z,
          Math.max(Math.abs(entity.speed || 0), moveDist * 60)
        );
      }
    }

    if (moveDist > 0.45 && near.length > 0 && !this.isLightSpeed) {
      let earliestT = 1.0;
      let earliestNx = 0, earliestNz = 0;
      let hitCollider = null;

      for (let i = 0; i < near.length; i++) {
        const c = near[i];
        if (c.destroyed || c._collapsing || c.buildingRecord?.destroyed || c.buildingRecord?._collapsing) continue;
        if (pos.y + body.bottom >= c.maxY || pos.y + body.top <= (c.minY ?? 0)) continue;

        // Expanded bounds test for ray segment
        const minX = c.minX - extX, maxX = c.maxX + extX;
        const minZ = c.minZ - extZ, maxZ = c.maxZ + extZ;
        const wasOutside = prevX < minX || prevX > maxX || prevZ < minZ || prevZ > maxZ;
        const isNowInside = pos.x >= minX && pos.x <= maxX && pos.z >= minZ && pos.z <= maxZ;

        if (wasOutside && isNowInside) {
          let t0 = 0, t1 = 1;
          let nx0 = 0, nz0 = 0;
          if (Math.abs(moveDx) > 1e-6) {
            let tx1 = (minX - prevX) / moveDx;
            let tx2 = (maxX - prevX) / moveDx;
            let signX = -1;
            if (tx1 > tx2) { const tmp = tx1; tx1 = tx2; tx2 = tmp; signX = 1; }
            if (tx1 > t0) { t0 = tx1; nx0 = signX; nz0 = 0; }
            t1 = Math.min(t1, tx2);
          }
          if (Math.abs(moveDz) > 1e-6) {
            let tz1 = (minZ - prevZ) / moveDz;
            let tz2 = (maxZ - prevZ) / moveDz;
            let signZ = -1;
            if (tz1 > tz2) { const tmp = tz1; tz1 = tz2; tz2 = tmp; signZ = 1; }
            if (tz1 > t0) { t0 = tz1; nx0 = 0; nz0 = signZ; }
            t1 = Math.min(t1, tz2);
          }
          if (t0 <= t1 && t0 >= 0 && t0 < earliestT) {
            earliestT = t0;
            earliestNx = nx0;
            earliestNz = nz0;
            hitCollider = c;
          }
        }
      }

      if (earliestT < 0.999 && hitCollider) {
        pos.x = prevX + moveDx * Math.max(0, earliestT - 0.002) + earliestNx * 0.05;
        pos.z = prevZ + moveDz * Math.max(0, earliestT - 0.002) + earliestNz * 0.05;
        gx = pos.x;
        gz = pos.z;
        near = this.nearColliders(gx, gz, reach);
      }
    }

    // Multi-pass iterative solver (up to 3 relaxation passes) prevents corner trapping and alley sticking
    const MAX_SOLVER_PASSES = 3;
    for (let pass = 0; pass < MAX_SOLVER_PASSES; pass++) {
      let resolvedAny = false;

      for (let i = 0; i < near.length; i++) {
        const c = near[i];
        if (c.destroyed || c._collapsing || c.buildingRecord?.destroyed || c.buildingRecord?._collapsing) continue;
        if (buildingContact(c, pos.x, pos.y, pos.z, body, contact)) {
          resolvedAny = true;
          let { nx, nz, depth } = contact;

          if (entity && pass === 0) {
            const sin = carEntity ? sinH : Math.sin(entity.heading || 0);
            const cos = carEntity ? cosH : Math.cos(entity.heading || 0);
            const totalVx = sin * (entity.speed || 0) + (entity.vx || 0);
            const totalVz = cos * (entity.speed || 0) + (entity.vz || 0);
            const totalVy = heli ? (entity.verticalSpeed || 0) : 0;
            const totalSpeed3D = Math.hypot(totalVx, totalVy, totalVz);
            const vn = -(totalVx * nx + totalVz * nz);
            const effectiveVn = heli ? Math.max(vn, totalSpeed3D * 0.95, Math.abs(entity.speed || 0) * 0.95, 6.5) : vn;
            const hitX = contact.x !== undefined ? contact.x + (this.activeMode==='flight' ? nx*depth : 0) : (pos.x - nx * extX);
            const hitY = pos.y + (heli ? 1.35 : 0.56);
            const hitZ = contact.z !== undefined ? contact.z + (this.activeMode==='flight' ? nz*depth : 0) : (pos.z - nz * extZ);

            if ((vn > 0.8 || effectiveVn > 0.8) && this._collisionListener) {
              this.reportCollision(entity, c, 'building', hitX, hitY, hitZ, nx, 0, nz, Math.max(vn, effectiveVn));
            }

            const nowMs = performance.now();
            const targetObj = c.buildingRecord || c;
            const perBuildingCooldown = heli || this.isLightSpeed ? 16 : 85;
            if (
              this.destructionSystem &&
              (vn > 0.65 || effectiveVn > 0.65) &&
              nowMs - (targetObj._lastHitMs || 0) > perBuildingCooldown
            ) {
              targetObj._lastHitMs = nowMs;
              entity._lastBldgDestroyMs = nowMs;
              this.destructionSystem.onBuildingCollision(
                entity,
                this.activeMode,
                hitX,
                hitY,
                hitZ,
                nx,
                nz,
                Math.max(vn, effectiveVn),
                true,
                c
              );
              if (vn > 6.5 && !boat && typeof this.destructionSystem.damageRoadSurface === 'function') {
                this.destructionSystem.damageRoadSurface(pos.x, pos.z, vn * 0.9, true);
              }
            }

            const targetRec = c.buildingRecord || c;
            const justCollapsed = c.destroyed || c._collapsing || targetRec.destroyed || targetRec._collapsing || targetRec._collapsed;

            if (justCollapsed || !buildingContact(c, pos.x, pos.y, pos.z, body, contact)) {
              const keepRatio = this.isLightSpeed ? 0.995 : (heli ? 0.84 : 0.74);
              if (carEntity && vn > 0.8) {
                carEntity.speed *= keepRatio;
                carEntity.vx = (carEntity.vx || 0) * keepRatio;
                carEntity.vz = (carEntity.vz || 0) * keepRatio;
                carEntity.lastCollisionSpark = {
                  x: hitX,
                  y: 0.56,
                  z: hitZ,
                  nx,
                  nz,
                  speed: vn
                };
              } else if (entity) {
                entity.speed = (entity.speed || 0) * keepRatio;
                entity.vx = (entity.vx || 0) * keepRatio;
                entity.vz = (entity.vz || 0) * keepRatio;
                if (heli) {
                  const sideDot = cos * nx - sin * nz;
                  entity.pitchAngle = (entity.pitchAngle || 0) - 0.22 + (Math.random() - 0.5) * 0.14;
                  entity.rollAngle = (entity.rollAngle || 0) - sideDot * 0.36 + (Math.random() - 0.5) * 0.22;
                  entity.verticalSpeed = (entity.verticalSpeed || 0) - Math.min(3.8, Math.max(0.8, effectiveVn * 0.06));
                }
              }
              continue;
            }
            nx = contact.nx;
            nz = contact.nz;
            depth = contact.depth;
          }

          pos.x += nx * depth;
          pos.z += nz * depth;

          if (entity && !carEntity) {
            const sin = Math.sin(entity.heading || 0);
            const cos = Math.cos(entity.heading || 0);
            const totalVx = sin * (entity.speed || 0) + (entity.vx || 0);
            const totalVz = cos * (entity.speed || 0) + (entity.vz || 0);
            const vn = -(totalVx * nx + totalVz * nz);
            if (vn > 0.05) {
              const restitution = heli ? 0.38 : this.activeMode === 'cyclist' ? 0.32 : 0.22;
              const normalImpulse = vn * (1.0 + restitution);
              const tx = -nz, tz = nx;
              const vt = totalVx * tx + totalVz * tz;
              const frictionImpulse = -Math.sign(vt) * Math.min(Math.abs(vt), normalImpulse * 0.32);

              const postVx = totalVx + nx * normalImpulse + tx * frictionImpulse;
              const postVz = totalVz + nz * normalImpulse + tz * frictionImpulse;

              entity.speed = postVx * sin + postVz * cos;
              entity.vx = postVx - sin * entity.speed;
              entity.vz = postVz - cos * entity.speed;

              if (this.activeMode === 'cyclist') {
                const sideDot = cos * nx - sin * nz;
                entity.leanAngle = (entity.leanAngle || 0) - sideDot * Math.min(0.65, vn * 0.08);
              } else if (heli) {
                entity.verticalSpeed = (entity.verticalSpeed || 0) + (Math.random() - 0.35) * Math.min(4.5, vn * 0.28);
              }
            } else if (vn > -0.05) {
              const tx = -nz, tz = nx;
              const vt = totalVx * tx + totalVz * tz;
              entity.speed = vt * (sin * tx + cos * tz);
              entity.vx = tx * vt - sin * entity.speed;
              entity.vz = tz * vt - cos * entity.speed;
            }
          }

          if (carEntity) {
            const totalVx = sinH * carEntity.speed + (carEntity.vx || 0);
            const totalVz = cosH * carEntity.speed + (carEntity.vz || 0);
            const vn = -(totalVx * nx + totalVz * nz);
            const headOn = Math.abs(sinH * nx + cosH * nz);
            const sideDot = cosH * nx - sinH * nz;

            // Accurate rigid-body lever-arm torque: r x N
            const hitX = contact.x !== undefined ? contact.x : (pos.x - nx * extX);
            const hitZ = contact.z !== undefined ? contact.z : (pos.z - nz * extZ);
            const rx = hitX - pos.x;
            const rz = hitZ - pos.z;
            const leverArmTorque = rx * nz - rz * nx;

            if (vn > 0.05) {
              const restitution = 0.26 + 0.10 * (1.0 - headOn);
              const normalImpulse = vn * (1.0 + restitution);

              const tx = -nz, tz = nx;
              const vt = totalVx * tx + totalVz * tz;
              const wallMu = 0.30;
              const tangentImpulse = -Math.sign(vt) * Math.min(Math.abs(vt), normalImpulse * wallMu);

              const newVx = totalVx + nx * normalImpulse + tx * tangentImpulse;
              const newVz = totalVz + nz * normalImpulse + tz * tangentImpulse;

              carEntity.speed = newVx * sinH + newVz * cosH;
              carEntity.vx = newVx - sinH * carEntity.speed;
              carEntity.vz = newVz - cosH * carEntity.speed;

              // Apply yaw torque deflection from lever arm
              carEntity.angularVel = (carEntity.angularVel || 0) - leverArmTorque * Math.min(3.5, vn * 0.25);

              // Suspension pitch & roll reaction proportional to impulse
              const forwardDot = sinH * nx + cosH * nz;
              carEntity.pitchVel = (carEntity.pitchVel || 0) + forwardDot * Math.min(14.0, vn * 1.15) * 0.18;
              carEntity.rollVel = (carEntity.rollVel || 0) - sideDot * Math.min(14.0, vn * 1.15) * 0.22;
              carEntity.heaveVel = (carEntity.heaveVel || 0) + Math.min(1.8, vn * 0.12);

              if (vn > 1.8 && pass === 0) {
                carEntity.lastCollisionSpark = {
                  x: hitX,
                  y: 0.56,
                  z: hitZ,
                  nx,
                  nz,
                  speed: vn
                };
              }
            } else if (vn > -0.05) {
              // Sustained wall contact / smooth grinding along facade
              const tx = -nz, tz = nx;
              const vt = totalVx * tx + totalVz * tz;
              const scrapedVt = vt * 0.985;
              const newVx = tx * scrapedVt;
              const newVz = tz * scrapedVt;
              carEntity.speed = newVx * sinH + newVz * cosH;
              carEntity.vx = newVx - sinH * carEntity.speed;
              carEntity.vz = newVz - cosH * carEntity.speed;

              // Smoothly deflect heading parallel to the wall tangent to avoid getting hooked
              const wallYaw = Math.atan2(tx, tz);
              const headingDiff = Math.atan2(Math.sin(wallYaw - carEntity.heading), Math.cos(wallYaw - carEntity.heading));
              if (Math.abs(headingDiff) < 1.45) {
                carEntity.heading += headingDiff * Math.min(0.25, Math.abs(carEntity.speed) * 0.015);
              }
            }
          }

          if (Math.abs(pos.x - gx) > 5 || Math.abs(pos.z - gz) > 5) {
            gx = pos.x;
            gz = pos.z;
            const order = c._order;
            near = this.nearColliders(gx, gz, reach);
            i = -1;
            while (i + 1 < near.length && near[i + 1]._order <= order) i++;
          }
        }
      }

      if (!resolvedAny) break;
    }

    // Final guarantee after building collision relaxation: boats remain in water, land entities remain on Manhattan
    if (boat) {
      this.enforceBoatInWater(entity || { position: pos, heading: 0, speed: 0, vx: 0, vz: 0 }, prevX, prevZ);
    } else if (!heli && this.activeMode !== 'flight') {
      this.enforceManhattanSeawallForLandEntity(pos, entity, carEntity);
    }
  }

  // Pose the skinned characters once every entity has moved: the pedestrian's rig walks (or runs, turns, jumps) it to
  // where it now is, planting its feet on the ground; the cyclist sits on the bike, hands on the grips, feet on the
  // pedals, helmet on its head
  poseCharacters(dt, focusPos = null) {
    const focus = focusPos || this.getActiveEntity()?.position;
    const maxDistSq = 320 * 320;

    const p = this.entities.person;
    if (p) {
      const dx = focus ? p.position.x - focus.x : 0;
      const dz = focus ? p.position.z - focus.z : 0;
      if (this.activeMode === 'person' || (this.activeMode !== 'flight' && dx * dx + dz * dz <= maxDistSq)) {
        p._charHidden = false;
        if (p.mesh) p.mesh.visible = true;
        const air = p.position.y - this.getGroundHeight(p.position.x, p.position.z, 'person');
        // The Ara character owns the player mesh now; never pose the old low-poly rig.
        if (!p.useAraHuman) {
          p.rig.update(dt, p.position.x, p.position.z, p.heading, personGround, this, air > 0.02 ? air : 0);
          p.crowd.begin();
          p.crowd.add(p.rig, 0);
          p.crowd.end();
        }
      } else if (!p._charHidden) {
        p.rig.placed = false;
        p.crowd.begin();
        p.crowd.end();
        if (p.crowd.updates > 2 || p.useAraHuman) {
          if (p.mesh) p.mesh.visible = false;
          p._charHidden = true;
        }
      }
    }

    // Superhero flight avatar: visible only while the flight mode is active.
    const fl = this.entities.flight;
    if (fl && fl.mesh) {
      const wantVisible = this.activeMode === 'flight';
      if (fl.mesh.visible !== wantVisible) fl.mesh.visible = wantVisible;
    }

    const b = this.entities.cyclist;
    if (b) {
      const dx = focus ? b.position.x - focus.x : 0;
      const dz = focus ? b.position.z - focus.z : 0;
      if (this.activeMode === 'cyclist' || dx * dx + dz * dz <= maxDistSq) {
        if (b.helmet) b.helmet.visible = true;
        const moved =
          this.activeMode === 'cyclist' ||
          b._riderHidden ||
          b._posedX !== b.position.x ||
          b._posedY !== b.position.y ||
          b._posedZ !== b.position.z ||
          b._posedH !== b.heading ||
          b._posedLean !== b.leanAngle ||
          b._posedPedal !== b.pedalPhase;
        b._riderHidden = false;
        if (moved) {
          b.riderRig.ride(b.leanPivot, b.pedalPhase, b.bikeFrame);
          b.riderCrowd.begin();
          b.riderCrowd.add(b.riderRig, 0);
          b.riderCrowd.end();
          b.helmet.quaternion.copy(b.riderRig.headQuaternion);
          b.helmet.position.set(0, 0.175, -0.012).applyQuaternion(b.helmet.quaternion).add(b.riderRig.headPosition);
          b._posedX = b.position.x;
          b._posedY = b.position.y;
          b._posedZ = b.position.z;
          b._posedH = b.heading;
          b._posedLean = b.leanAngle;
          b._posedPedal = b.pedalPhase;
        }
      } else if (!b._riderHidden) {
        b.riderCrowd.begin();
        b.riderCrowd.end();
        if (b.riderCrowd.updates > 2) {
          if (b.helmet) b.helmet.visible = false;
          b._riderHidden = true;
          b._posedX = NaN;
        }
      }
    }
  }

  update(dt, elapsed, focusPos = null) {
    const heli = this.entities.helicopter;
    heli.mainRotorPivot.rotation.y += dt * 24.0;
    heli.tailRotorPivot.rotation.x += dt * 32.0;

    if (this.activeMode === 'person') {
      if (!this.hero?.move(dt, elapsed)) this.updatePerson(dt, elapsed);
    } else if (this.activeMode === 'flight') {
      this.updateFlight(dt, elapsed);
    } else {
      // Keep the sidewalk pedestrian walking naturally when not actively controlled
      const p = this.entities.person;
      const walkSpeed = 1.48;
      p.speed = walkSpeed;
      p.position.x += Math.sin(p.heading) * walkSpeed * dt;
      p.position.z += Math.cos(p.heading) * walkSpeed * dt;
      if (p.position.z < -340) p.heading = 0;
      else if (p.position.z > 340) p.heading = Math.PI;
    }

    if (this.activeMode === 'car') {
      this.updateCar(dt, elapsed);
    } else if (this.activeMode === 'cyclist') {
      this.updateCyclist(dt, elapsed);
    } else if (this.activeMode === 'helicopter') {
      this.updateHelicopter(dt, elapsed);
    } else if (this.activeMode === 'boat') {
      this.updateBoat(dt, elapsed);
    }

    // Idle gentle harbor wave bobbing when boat is not actively piloted
    const boatEnt = this.entities.boat;
    if (boatEnt && this.activeMode !== 'boat') {
      const waterY = ISLAND_BOUNDS.waterLevel ?? -2.2;
      const wave = this.sampleHull(boatEnt,elapsed);
      boatEnt.position.y = waterY + wave.eta;
      boatEnt.hullPivot.rotation.x = wave.pitch;
      boatEnt.hullPivot.rotation.z = wave.roll;
      if (boatEnt.wakeMesh) boatEnt.wakeMesh.visible = false;
      if (boatEnt.splashSystem) {
        boatEnt.splashSystem.update(dt, boatEnt, false, waterY, 0);
      }
    }

    // Check collisions between active player entity and all street props (trees, streetlamps, signals, hydrants, carts, steam stacks)
    const activeEnt = this.getActiveEntity();
    if (this.destructionSystem && activeEnt) {
      this.destructionSystem.checkEntityPropCollisions(activeEnt, this.activeMode, dt, true);
      if (typeof this.destructionSystem.applyCraterSuspensionJolt === 'function') {
        this.destructionSystem.applyCraterSuspensionJolt(activeEnt, this.activeMode, dt);
      }
    }

    for (const key of Object.keys(this.entities)) {
      const e = this.entities[key];
      e.mesh.position.copy(e.position);
      e.mesh.rotation.y = e.heading;
    }

    // Modulate clustered vehicle, boat & bike lights by time of day (off during Midday & Golden Hour; fade in at Dusk & Night)
    const glow = cityUniforms && cityUniforms.uInteriorGlow ? cityUniforms.uInteriorGlow.value : 0.48;
    const beamScale = Math.min(1.28, Math.max(0.0, (glow - 0.60) * 1.45));
    const car = this.entities.car;
    if (car.headLights) {
      for (const spot of car.headLights) {
        if (spot._broken) {
          spot.intensity = 0;
        } else if (spot._flicker > 0) {
          const flk = Math.sin(elapsed * 37.0 + spot._side * 4.0) > -0.2 ? 0.55 : 0.08;
          spot.intensity = HEADLIGHTS.intensity * beamScale * flk;
        } else {
          spot.intensity = HEADLIGHTS.intensity * beamScale;
        }
      }
    }
    if (boatEnt && boatEnt.headLights) {
      const boatActive = this.activeMode === 'boat';
      for (const spot of boatEnt.headLights) {
        spot.intensity = boatActive ? HEADLIGHTS.intensity * beamScale * 1.15 : 0;
      }
    }
    const bike = this.entities.cyclist;
    if (bike.headLight) {
      const bikeActive = this.activeMode === 'cyclist';
      bike.headLight.intensity = bikeActive ? 115 * beamScale : 0;
    }

    this.poseCharacters(dt, focusPos);
  }

  updatePerson(dt) {
    const p = this.entities.person;
    p.prevX = p.position.x;
    p.prevZ = p.position.z;
    if (p.isWrecked) {
      p.speed *= Math.exp(-10.0 * dt);
      p.vx = (p.vx || 0) * Math.exp(-8.0 * dt);
      p.vz = (p.vz || 0) * Math.exp(-8.0 * dt);
      p.position.x += p.vx * dt;
      p.position.z += p.vz * dt;
      this.resolveHorizontalCollision(p.position, 0.48, null, p);
      p.position.y = this.getGroundHeight(p.position.x, p.position.z, 'person');
      if (p.rig) {
        p.rig.pelvisTilt = 1.35;
        p.rig.pelvisRoll = 0.55;
      }
      return;
    }
    if (p.stumbleTimer > 0) {
      p.stumbleTimer = Math.max(0, p.stumbleTimer - dt);
    }
    const targetMax = this.currentSpeedCap;
    const turnRate = 3.6;

    let targetSpeed = 0;
    if (this.keys.forward) {
      const throttle = typeof this.keys.forward === 'number' ? this.keys.forward : 1.0;
      targetSpeed = targetMax * throttle;
    } else if (this.keys.backward) {
      const throttle = typeof this.keys.backward === 'number' ? this.keys.backward : 1.0;
      targetSpeed = -Math.min(25.0, targetMax * 0.35) * throttle;
    }

    if (this.keys.left) p.heading += turnRate * dt * this.keys.left;
    if (this.keys.right) p.heading -= turnRate * dt * this.keys.right;

    const isAirborne = p.position.y > this.getGroundHeight(p.position.x, p.position.z, 'person') + 0.08;
    const accelRate = (isAirborne ? 14.0 : Math.max(28.0, targetMax * 3.4)) * (p.stumbleTimer > 0 ? 0.45 : 1.0);
    p.speed += Math.max(-accelRate * dt, Math.min(accelRate * dt, targetSpeed - p.speed));

    p.vx = (p.vx || 0) * Math.exp(-5.8 * dt);
    p.vz = (p.vz || 0) * Math.exp(-5.8 * dt);

    const personSpd = Math.max(Math.abs(p.speed), Math.hypot(p.vx, p.vz));
    const personSteps = Math.min(64, Math.max(4, Math.ceil((personSpd * dt) / 0.85)));
    const personStep = dt / personSteps;

    for (let s = 0; s < personSteps; s++) {
      p.prevX = p.position.x;
      p.prevZ = p.position.z;
      p.position.x += (Math.sin(p.heading) * p.speed + p.vx) * personStep;
      p.position.z += (Math.cos(p.heading) * p.speed + p.vz) * personStep;
      this.resolveHorizontalCollision(p.position, 0.48, null, p);
      if (this.destructionSystem) {
        this.destructionSystem.checkEntityPropCollisions(p, 'person', personStep, true);
      }
    }

    const groundY = this.getGroundHeight(p.position.x, p.position.z, 'person');
    if (this.keys.up && p.position.y <= groundY + 0.03) {
      p.verticalVel = 9.2;
    }
    p.verticalVel = (p.verticalVel || 0) - 21.5 * dt;
    p.position.y += p.verticalVel * dt;
    if (p.position.y < groundY) {
      const impactVy = -p.verticalVel;
      p.position.y = groundY;
      p.verticalVel = 0;
      if (impactVy > 4.5 && p.rig) {
        p.rig.pelvisTilt = Math.min(0.22, impactVy * 0.018);
      }
    }
  }

  updateCar(dt) {
    if (dt <= 0) return;
    const c = this.entities.car;

    let throttle = 0;
    if (!c.isWrecked) {
      if (this.keys.forward) throttle = this.keys.forward;
      else if (this.keys.backward) throttle = -this.keys.backward;
    } else {
      c.speed *= Math.exp(-7.5 * dt);
    }

    let steerInput = 0;
    if (!c.isWrecked) {
      if (this.keys.left) steerInput = this.keys.left;
      if (this.keys.right) steerInput = -this.keys.right;
    }

    const prevX = c.position.x;
    const prevZ = c.position.z;
    c.prevX = prevX;
    c.prevZ = prevZ;
    const braking = c.isWrecked || c.speed * throttle < 0;

    // ------------------------------------------------------------------
    // WASM Pacejka vehicle solver (fixed 120 Hz, interpolated here)
    // ------------------------------------------------------------------
    const wasm = this.physicsWorld;
    if (wasm) {
      // The entity can be teleported (speed preset, repair, camera reset); snap the solver to it.
      const st0 = wasm.vehicleState;
      const tdx = st0[0] - prevX;
      const tdz = st0[2] - prevZ;
      let dHead = st0[3] - c.heading;
      if (dHead > Math.PI) dHead -= Math.PI * 2;
      else if (dHead < -Math.PI) dHead += Math.PI * 2;
      if (tdx * tdx + tdz * tdz > 49.0 || Math.abs(dHead) > 0.9) {
        wasm.resetVehicle(prevX, prevZ, c.heading);
      }

      // Spacebar (this.keys.up) doubles as the handbrake while driving
      const handbrake = !c.isWrecked && (this.keys.up || this.keys.handbrake) ? 1 : 0;

      wasm.setAxles(c.fleet);
      wasm.setSpeedCap(this.currentSpeedCap || CAR_DRIVE.speed, CAR_DRIVE.acceleration, CAR_DRIVE.brake);
      wasm.setWrecked(c.isWrecked);
      wasm.setVehicleInput(throttle, steerInput, handbrake);
      wasm.step(dt);
      // Re-read after step(): the view is rebuilt if WASM linear memory grew.
      const st = wasm.vehicleState;

      c.position.x = st[0];
      c.position.z = st[2];
      c.heading = st[3];
      c.speed = st[4];
      c.vx = st[5];
      c.vz = st[6];
      c.angularVel = st[7];
      c.engineRpm = st[8];
      c.gear = st[9];
      c.driftAngle = st[10];
      c.steerAngle = st[11];
      c.speedMps = st[14];
      c.longAccel = st[15];
      c.latAccel = st[16];
      c.handbrake = handbrake;

      // Per-wheel outputs: spin angle/velocity, slip ratio/angle, slip intensity, load, compression, steer
      for (let i = 0; i < c.wheels.length && i < 4; i++) {
        const w = c.wheels[i];
        const base = 20 + i * 8;
        w.spinAngle = st[base];
        w.spinVelocity = st[base + 1];
        w.slipRatio = st[base + 2];
        w.slipAngle = st[base + 3];
        w.slipIntensity = st[base + 4];
        w.wheelLoad = st[base + 5];
        w.compression = st[base + 6];
        w.steer = st[base + 7];
      }

      // Boundary clamps (seawall / island bounds); building contact is resolved in WASM.
      this.resolveHorizontalCollision(c.position, 1.35, c, c, true);
      const jx = c.position.x - st[0];
      const jz = c.position.z - st[2];
      if (jx * jx + jz * jz > 1e-6) {
        wasm.syncPose(c.position.x, c.position.z, c.heading);
      }

      if (this.destructionSystem) {
        this.destructionSystem.checkEntityPropCollisions(c, 'car', dt, true);
      }

      // Ground height + curb impulses
      const targetGroundY = this.getGroundHeight(c.position.x, c.position.z, 'car');
      const curbDelta = targetGroundY - (c.position.y || 0);
      if (Math.abs(curbDelta) > 0.05) {
        const curbImpulse = Math.min(2.6, Math.abs(curbDelta) * Math.max(1.5, Math.abs(c.speed)) * 0.16);
        c.pitchVel += (curbDelta > 0 ? -1 : 1) * curbImpulse * 0.45;
        c.heaveVel = (c.heaveVel || 0) + (curbDelta > 0 ? 0.65 : -0.55) * curbImpulse;
      }
      c.position.y = targetGroundY;

      // Chassis pitch (accel squat / brake dive) & roll (centrifugal) springs
      const accelRef = Math.max(1.0, CAR_DRIVE.acceleration);
      const targetPitch = -Math.max(-1.2, Math.min(1.2, (c.longAccel || 0) / accelRef)) * 0.034 + (c.dentPitch || 0);
      const targetRoll = Math.max(-0.16, Math.min(0.16, (c.latAccel || 0) * 0.0060)) + (c.dentRoll || 0);
      c.pitchVel += ((targetPitch - c.chassisPivot.rotation.x) * 72 - c.pitchVel * 11.5) * dt;
      c.rollVel += ((targetRoll - c.chassisPivot.rotation.z) * 72 - c.rollVel * 11.5) * dt;
      c.chassisPivot.rotation.x = Math.max(-0.20, Math.min(0.20, c.chassisPivot.rotation.x + c.pitchVel * dt));
      c.chassisPivot.rotation.z = Math.max(-0.24, Math.min(0.24, c.chassisPivot.rotation.z + c.rollVel * dt));
      c.heaveVel = (c.heaveVel || 0) + (-(c.heaveY || 0) * 92.0 - (c.heaveVel || 0) * 13.5) * dt;
      c.heaveY = Math.max(-0.14, Math.min(0.18, (c.heaveY || 0) + c.heaveVel * dt));
      c.chassisPivot.position.y = c.heaveY || 0;

      if (c.carState) {
        c.carState.value.x = braking ? 1 : 0;
        c.carState.value.w = c.speed < -0.2 ? 1 : 0;
      }

      // Wheel transforms driven directly by the per-wheel solver state
      for (const w of c.wheels) {
        const spin = w.spinAngle || 0;
        w.tire.rotation.x = spin + (w.isFront ? 0.0 : 0.55);
        w.steerPivot.rotation.z = (w.camber || 0) + Math.sin(spin * 2.0 + w.side) * (w.wobble || 0);
        if (w.isFront) {
          w.steerPivot.rotation.y = (w.steer || 0) + (w.toe || 0);
        } else {
          w.steerPivot.rotation.y = w.toe || 0;
        }
      }
      return;
    }

    // ------------------------------------------------------------------
    // Legacy JS arcade kernel (fallback when the WASM package is missing)
    // ------------------------------------------------------------------
    const estSpd = Math.max(Math.abs(c.speed), Math.hypot(c.vx || 0, c.vz || 0));
    const steps = Math.min(64, Math.max(4, Math.ceil((estSpd * dt) / 0.85)));
    const step = dt / steps;
    const steerResponse = 1 - Math.exp(-(Math.abs(steerInput) < 0.05 ? 26 : 18) * step);
    const yawResponse = 1 - Math.exp(-8 * step);
    const tireResponse = 1 - Math.exp(-6 * step);

    for (let i = 0; i < steps; i++) {
      c.prevX = c.position.x;
      c.prevZ = c.position.z;
      const sin = Math.sin(c.heading), cos = Math.cos(c.heading);
      const vx = sin * c.speed + c.vx, vz = cos * c.speed + c.vz;
      const forward = vx * sin + vz * cos;
      const sideways = vx * cos - vz * sin;
      const speed = driveSpeed(forward, throttle, step, CAR_DRIVE);
      const acceleration = (speed - forward) / step;

      // Aerodynamic downforce increases tire normal load & grip at high speeds
      const downforceBonus = Math.min(18.0, (forward * forward) * 0.0025);
      const effectiveGrip = CAR_DRIVE.grip + downforceBonus;
      const tireAcceleration = acceleration + CAR_DRIVE.drag * forward * Math.abs(forward);
      const grip = Math.sqrt(Math.max(0, effectiveGrip ** 2 - Math.min(effectiveGrip * 0.92, Math.abs(tireAcceleration)) ** 2));
      const handbrake = forward * throttle < 0 ? Math.abs(throttle) * Math.min(1, Math.abs(forward) / 5) : 0;
      const lateralGrip = grip * (1 - 0.65 * handbrake);
      const steeringGrip = grip + (effectiveGrip - grip) * handbrake;

      const turn = (c.fleet?.wheelbase ?? CAR_DRIVE.wheelbase) * CAR_DRIVE.cornering;
      const maxSteer = Math.atan(turn / Math.max(speed * speed, turn / Math.tan(0.75)));
      c.steerAngle += (steerInput * maxSteer - c.steerAngle) * steerResponse;
      const yawLimit = steeringGrip / Math.max(2, Math.abs(speed));
      const targetYaw = Math.max(-yawLimit, Math.min(yawLimit, speed * Math.tan(c.steerAngle) / (c.fleet?.wheelbase ?? CAR_DRIVE.wheelbase)));
      const yawStep = steeringGrip * 0.65 * step;
      c.angularVel += Math.max(-yawStep, Math.min(yawStep, (targetYaw - c.angularVel) * yawResponse));
      c.heading += c.angularVel * step;

      const nextSin = Math.sin(c.heading), nextCos = Math.cos(c.heading);
      const worldX = sin * speed + cos * sideways;
      const worldZ = cos * speed - sin * sideways;
      c.speed = worldX * nextSin + worldZ * nextCos;
      const slip = worldX * nextCos - worldZ * nextSin;
      const correction = Math.max(-lateralGrip * step, Math.min(lateralGrip * step, -slip * tireResponse));
      c.vx = nextCos * (slip + correction);
      c.vz = -nextSin * (slip + correction);
      c.position.x += (nextSin * c.speed + c.vx) * step;
      c.position.z += (nextCos * c.speed + c.vz) * step;
      this.resolveHorizontalCollision(c.position, 1.35, c);
      if (this.destructionSystem) {
        this.destructionSystem.checkEntityPropCollisions(c, 'car', step, true);
      }

      // Realistic longitudinal weight transfer (braking nose-dive / acceleration squat) & centrifugal roll
      const latAccel = c.speed * c.angularVel + (correction / step);
      const targetPitch = -Math.max(-1.2, Math.min(1.2, acceleration / CAR_DRIVE.acceleration)) * 0.034 + (c.dentPitch || 0);
      const targetRoll = Math.max(-0.16, Math.min(0.16, latAccel * 0.0060)) + (c.dentRoll || 0);
      c.pitchVel += ((targetPitch - c.chassisPivot.rotation.x) * 72 - c.pitchVel * 11.5) * step;
      c.rollVel += ((targetRoll - c.chassisPivot.rotation.z) * 72 - c.rollVel * 11.5) * step;
      c.chassisPivot.rotation.x = Math.max(-0.20, Math.min(0.20, c.chassisPivot.rotation.x + c.pitchVel * step));
      c.chassisPivot.rotation.z = Math.max(-0.24, Math.min(0.24, c.chassisPivot.rotation.z + c.rollVel * step));

      // Vertical spring-damper suspension heave (preserves curb & crater impulses)
      c.heaveVel = (c.heaveVel || 0) + (-(c.heaveY || 0) * 92.0 - (c.heaveVel || 0) * 13.5) * step;
      c.heaveY = Math.max(-0.14, Math.min(0.18, (c.heaveY || 0) + c.heaveVel * step));
    }

    const targetGroundY = this.getGroundHeight(c.position.x, c.position.z, 'car');
    const curbDelta = targetGroundY - (c.position.y || 0);
    if (Math.abs(curbDelta) > 0.05) {
      const curbImpulse = Math.min(2.6, Math.abs(curbDelta) * Math.max(1.5, Math.abs(c.speed)) * 0.16);
      c.pitchVel += (curbDelta > 0 ? -1 : 1) * curbImpulse * 0.45;
      c.heaveVel = (c.heaveVel || 0) + (curbDelta > 0 ? 0.65 : -0.55) * curbImpulse;
    }
    c.position.y = targetGroundY;
    c.chassisPivot.position.y = c.heaveY || 0;

    if (c.carState) {
      c.carState.value.x = braking ? 1 : 0;
      c.carState.value.w = c.speed < -0.2 ? 1 : 0;
    }

    const forwardDist = (c.position.x - prevX) * Math.sin(c.heading) + (c.position.z - prevZ) * Math.cos(c.heading);
    const rawWheelStep = forwardDist / 0.35;
    const wheelStep = Math.sign(rawWheelStep) * Math.min(Math.abs(rawWheelStep), 0.48);
    c.wheelSpin = (c.wheelSpin + wheelStep) % (Math.PI * 2);
    for (const w of c.wheels) {
      w.tire.rotation.x = c.wheelSpin + (w.isFront ? 0.0 : 0.55);
      // Bent wheel axle camber & rotational wobble from impacts
      w.steerPivot.rotation.z = (w.camber || 0) + Math.sin(c.wheelSpin * 2.0 + w.side) * (w.wobble || 0);
      if (w.isFront) {
        w.steerPivot.rotation.y = c.steerAngle + (w.toe || 0);
      } else {
        w.steerPivot.rotation.y = w.toe || 0;
      }
    }
  }

  updateCyclist(dt) {
    const b = this.entities.cyclist;
    b.prevX = b.position.x;
    b.prevZ = b.position.z;

    let throttle = 0;
    if (!b.isWrecked) {
      if (this.keys.forward) throttle = this.keys.forward;
      else if (this.keys.backward) throttle = -0.6 * this.keys.backward;
    } else {
      b.speed *= Math.exp(-8.0 * dt);
    }

    b.speed = driveSpeed(b.speed, throttle, dt, BICYCLE_DRIVE);

    let turnInput = 0;
    if (!b.isWrecked) {
      if (this.keys.left) turnInput = this.keys.left;
      if (this.keys.right) turnInput = -this.keys.right;
    }

    // Speed-dependent steering geometry: nimble at low speed, stable trail geometry at high speed
    const absSpd = Math.abs(b.speed);
    if (absSpd > 0.12) {
      const dirSign = b.speed >= 0 ? 1 : -1;
      const steerAuthority = 3.6 / (1.0 + absSpd * 0.025);
      b.heading += turnInput * steerAuthority * dirSign * dt;
    }

    b.vx = (b.vx || 0) * Math.exp(-5.5 * dt);
    b.vz = (b.vz || 0) * Math.exp(-5.5 * dt);

    const estBikeSpd = Math.max(absSpd, Math.hypot(b.vx, b.vz));
    const bikeSteps = Math.min(64, Math.max(4, Math.ceil((estBikeSpd * dt) / 0.85)));
    const bikeStep = dt / bikeSteps;

    for (let s = 0; s < bikeSteps; s++) {
      b.prevX = b.position.x;
      b.prevZ = b.position.z;
      b.position.x += (Math.sin(b.heading) * b.speed + b.vx) * bikeStep;
      b.position.z += (Math.cos(b.heading) * b.speed + b.vz) * bikeStep;
      this.resolveHorizontalCollision(b.position, 0.65, null, b);
      if (this.destructionSystem) {
        this.destructionSystem.checkEntityPropCollisions(b, 'cyclist', bikeStep, true);
      }
    }

    // Vertical curb hop & bunny-hop kinematics
    const groundY = this.getGroundHeight(b.position.x, b.position.z, 'cyclist');
    if (this.keys.up && !b.isWrecked && b.position.y <= groundY + 0.03) {
      b.verticalVel = 7.6;
    }
    b.verticalVel = (b.verticalVel || 0) - 22.0 * dt;
    b.position.y += b.verticalVel * dt;
    if (b.position.y < groundY) {
      b.position.y = groundY;
      b.verticalVel = 0;
    }

    const targetLean = b.isWrecked
      ? 1.15
      : (-turnInput * Math.min(1.0, absSpd / 16.0) * 0.42 + (b.dentRoll || 0));
    b.leanAngle += (targetLean - b.leanAngle) * Math.min(1, dt * 10);
    b.leanPivot.rotation.z = b.leanAngle;

    const wheelDelta = (b.speed / 0.35) * dt;
    b.frontWheel.rotation.x += wheelDelta;
    b.rearWheel.rotation.x += wheelDelta;
    if (b.wheelBuckle) {
      b.frontWheel.rotation.z = Math.sin(b.frontWheel.rotation.x * 2.0) * b.wheelBuckle;
    }
    if (b.rearBuckle) {
      b.rearWheel.rotation.z = Math.cos(b.rearWheel.rotation.x * 2.0) * b.rearBuckle;
    }

    if (throttle > 0 && wheelDelta > 0) b.pedalPhase += wheelDelta / 3.2;
    b.crankPivot.rotation.x = b.pedalPhase;
    for (const pedal of b.pedals) pedal.rotation.x = -b.pedalPhase;
  }

  updateHelicopter(dt, elapsed) {
    const h = this.entities.helicopter;
    h.prevX = h.position.x;
    h.prevZ = h.position.z;
    const maxHorizSpeed = this.currentSpeedCap;
    const maxVertSpeed = Math.max(24.0, Math.min(2400.0, this.currentSpeedCap * 0.35));

    let fwdInput = 0;
    let yawInput = 0;
    let vertInput = 0;
    if (!h.isWrecked) {
      if (this.keys.forward) fwdInput = this.keys.forward;
      else if (this.keys.backward) fwdInput = -this.keys.backward;

      if (this.keys.left) yawInput = this.keys.left;
      if (this.keys.right) yawInput = -this.keys.right;

      if (this.keys.up) vertInput = this.keys.up;
      else if (this.keys.down) vertInput = -this.keys.down;
    } else {
      h.speed *= Math.exp(-5.0 * dt);
      vertInput = -0.8;
    }

    const prevSpeed = h.speed || 0;
    if (fwdInput !== 0) {
      const targetHeliSpd = fwdInput > 0
        ? maxHorizSpeed * Math.abs(fwdInput)
        : -Math.min(1200.0, maxHorizSpeed * 0.4) * Math.abs(fwdInput);
      const heliAccel = Math.max(36.0, maxHorizSpeed * 3.6);
      h.speed += Math.max(-heliAccel * dt, Math.min(heliAccel * dt, targetHeliSpd - h.speed));
    } else {
      // Aerodynamic parasitic + induced drag deceleration
      h.speed *= Math.exp(-1.95 * dt);
      if (Math.abs(h.speed) < 0.05) h.speed = 0;
    }
    const longAccel = (h.speed - prevSpeed) / Math.max(1e-4, dt);

    if (vertInput !== 0) {
      h.verticalSpeed += vertInput * Math.max(48.0, maxVertSpeed * 2.5) * dt;
      h.verticalSpeed = Math.max(-maxVertSpeed, Math.min(maxVertSpeed, h.verticalSpeed));
    } else {
      h.verticalSpeed *= Math.exp(-3.4 * dt);
      if (Math.abs(h.verticalSpeed) < 0.04) h.verticalSpeed = 0;
    }

    // Coordinated bank-to-turn yaw inertia
    const targetAngularVel = yawInput * 2.35;
    h.angularVel = (h.angularVel || 0) + (targetAngularVel - (h.angularVel || 0)) * Math.min(1, dt * 8.5);
    h.heading += h.angularVel * dt;

    h.vx = (h.vx || 0) * Math.exp(-3.8 * dt);
    h.vz = (h.vz || 0) * Math.exp(-3.8 * dt);

    const estHeliSpd = Math.max(Math.abs(h.speed), Math.hypot(h.vx, h.vz), Math.abs(h.verticalSpeed));
    const heliSteps = Math.min(64, Math.max(4, Math.ceil((estHeliSpd * dt) / 1.0)));
    const heliStep = dt / heliSteps;

    for (let s = 0; s < heliSteps; s++) {
      h.prevX = h.position.x;
      h.prevZ = h.position.z;
      h._prevY = h.position.y;
      h.position.x += (Math.sin(h.heading) * h.speed + h.vx) * heliStep;
      h.position.z += (Math.cos(h.heading) * h.speed + h.vz) * heliStep;
      h.position.y += h.verticalSpeed * heliStep;
      this.resolveHelicopterRoofCollision(h, heliStep);
      this.resolveHorizontalCollision(h.position, 4.5, null, h);
      if (this.destructionSystem) {
        this.destructionSystem.checkEntityPropCollisions(h, 'helicopter', heliStep, true);
      }
    }

    // Surface collision: differentiate between harbor water surface and solid ground/street
    const overWater = this.isPointInWater(h.position.x, h.position.z);
    const surfaceFloorY = overWater ? (ISLAND_BOUNDS.waterLevel ?? -2.2) + 0.45 : 0.25;
    if (h.position.y < surfaceFloorY) {
      const impactV = Math.max(-h.verticalSpeed, Math.abs(h.speed) * 0.45);
      h.position.y = surfaceFloorY;
      if (overWater) {
        // Skimming or ditching on harbor water surface: hydrodynamic drag + bounce
        h.speed *= Math.exp(-2.8 * dt);
        if (h.verticalSpeed < 0) h.verticalSpeed = Math.abs(h.verticalSpeed) * 0.28;
      } else {
        this.reportCollision(h, groundCollider, 'ground', h.position.x, 0.25, h.position.z, 0, 1, 0, impactV);
        if (this.destructionSystem && impactV > 3.2) {
          this.destructionSystem.applyEntityDamage(h, 'helicopter', impactV * 0.95, h.position.x, 0.4, h.position.z, 0, 1, true);
          if (typeof this.destructionSystem.damageRoadSurface === 'function') {
            this.destructionSystem.damageRoadSurface(h.position.x, h.position.z, impactV * 1.15, true);
          }
          h.verticalSpeed = Math.abs(h.verticalSpeed) * 0.42;
        } else if (h.verticalSpeed < 0) {
          h.verticalSpeed = 0;
        }
      }
    }
    h.position.y = Math.max(surfaceFloorY, Math.min(480, h.position.y));

    const dmgShake = h.damage > 20 ? Math.sin(elapsed * 22.0) * 0.025 * Math.min(1, h.damage / 80) : 0;
    const climbPitch = -Math.max(-0.22, Math.min(0.22, (h.verticalSpeed / Math.max(20.0, maxVertSpeed)) * 0.22));
    const speedPitch = (h.speed / Math.max(18.0, maxHorizSpeed)) * 0.22 + Math.max(-0.08, Math.min(0.08, longAccel * 0.0018));
    const targetPitch = speedPitch + climbPitch + (h.dentPitch || 0) + dmgShake;
    const targetRoll = -(h.angularVel / 2.35) * 0.38 + (h.dentRoll || 0) + dmgShake * 1.2;
    h.pitchAngle += (targetPitch - h.pitchAngle) * Math.min(1, dt * 6.5);
    h.rollAngle += (targetRoll - h.rollAngle) * Math.min(1, dt * 6.5);

    h.tiltPivot.rotation.x = h.pitchAngle;
    h.tiltPivot.rotation.z = h.rollAngle;
    h.tiltPivot.position.y = Math.sin(elapsed * 2.6) * 0.16;
  }

  updateBoat(dt, elapsed) {
    if (dt <= 0) return;
    const b = this.entities.boat;
    b.prevX = b.position.x;
    b.prevZ = b.position.z;

    const waterY = ISLAND_BOUNDS.waterLevel ?? -2.2;
    const wave = this.sampleHull(b,elapsed);
    const prevSpeed = b.speed || 0;

    let throttle = 0;
    if (!b.isWrecked) {
      if (this.keys.forward) throttle = this.keys.forward;
      else if (this.keys.backward) throttle = -this.keys.backward;
    } else {
      b.speed *= Math.exp(-5.0 * dt);
    }

    let steerInput = 0;
    if (!b.isWrecked) {
      if (this.keys.left) steerInput = this.keys.left;
      if (this.keys.right) steerInput = -this.keys.right;
    }

    // Propellers only generate full hydrodynamic thrust when in water contact
    const airborneHeight = Math.max(0, b.position.y - (waterY + wave.eta));
    const propSubmergence = Math.max(0.15, 1.0 - Math.min(1.0, airborneHeight / 0.65));
    const hull = marine[b.fleet?.id] ?? marine.speedboat;
    const stroke = hull===marine.boat && throttle ? .18+.82*Math.max(0,Math.sin(elapsed*4.5)) : 1;
    // Oar cadence affects thrust only. Drag acts continuously, even between strokes.
    const thrust = throttle * propSubmergence;
    const resistance = hull.rolling + hull.drag * prevSpeed * prevSpeed + (!throttle ? hull.coast : 0);
    const coast = Math.sign(b.speed)*Math.max(0,Math.abs(b.speed)-resistance*dt);
    b.speed = coast + thrust * (prevSpeed*throttle<0 ? hull.brake : hull.acceleration*stroke) * dt;
    b.speed = Math.max(-hull.reverseSpeed,Math.min(hull.speed,b.speed));
    const longAccel = (b.speed - prevSpeed) / Math.max(1e-4, dt);

    // Rudder & vectored twin-outboard turning physics with stern drift and angular inertia
    const absSpd = Math.abs(b.speed || 0);
    const turnAuthority = Math.min(1.0, absSpd / 4.2 + (throttle ? 0.32 : 0.12)) * propSubmergence;
    const dirSign = b.speed >= -0.1 ? 1 : -1;
    const targetYawRate = steerInput * 2.45 * turnAuthority * dirSign;
    b.angularVel = (b.angularVel || 0) + (targetYawRate - (b.angularVel || 0)) * Math.min(1, dt * 7.5);
    b.heading += b.angularVel * dt;

    // Hydrodynamic chine bite + centrifugal stern slip when carving turns
    const sinH = Math.sin(b.heading);
    const cosH = Math.cos(b.heading);
    const sternDrift = -b.angularVel * Math.min(14.0, absSpd) * 0.18 * dt;
    b.vx = ((b.vx || 0) + cosH * sternDrift) * Math.exp(-3.8 * dt);
    b.vz = ((b.vz || 0) - sinH * sternDrift) * Math.exp(-3.8 * dt);

    const estBoatSpd = Math.max(absSpd, Math.hypot(b.vx, b.vz));
    const boatSteps = Math.min(64, Math.max(4, Math.ceil((estBoatSpd * dt) / 0.95)));
    const boatStep = dt / boatSteps;

    for (let s = 0; s < boatSteps; s++) {
      b.prevX = b.position.x;
      b.prevZ = b.position.z;
      b.position.x += (Math.sin(b.heading) * b.speed + b.vx) * boatStep;
      b.position.z += (Math.cos(b.heading) * b.speed + b.vz) * boatStep;
      this.resolveHorizontalCollision(b.position, 2.25, b, b);
      if (this.destructionSystem) {
        this.destructionSystem.checkEntityPropCollisions(b, 'boat', boatStep, true);
      }
    }

    // Archimedes Buoyancy, Froude Planing Lift & Wave-Crest Jump Kinematics
    const postWave = this.sampleHull(b,elapsed);
    const froudeNorm = Math.min(1.0, absSpd / 16.0);
    // Hydrodynamic planing lifts the deep-V hull slightly higher on the water surface at speed
    const planingLift = Math.min(froudeNorm*froudeNorm*hull.lift, (b.fleet?.hullHeight??1.98)*hull.draft*.55);
    const equilibriumWaterY = waterY + postWave.eta + planingLift;

    if (this.keys.up && !b.isWrecked && b.position.y <= equilibriumWaterY + 0.20) {
      b.verticalVel = 9.2;
      b.pitchAngle = (b.pitchAngle || 0) - 0.12;
    }

    // Gravity vs buoyancy spring-damper
    b.verticalVel = (b.verticalVel || 0) - 21.5 * dt;
    b.position.y += b.verticalVel * dt;
    if (b.position.y < equilibriumWaterY) {
      const slamVel = -b.verticalVel;
      b.position.y = equilibriumWaterY;
      if (slamVel > 3.2) {
        // Hull water-slam bounce & nose pitch reaction after wave jump
        b.verticalVel = Math.min(2.6, slamVel * 0.22 * hull.chop);
        b.pitchAngle = (b.pitchAngle || 0) + Math.min(0.14, slamVel * 0.014);
      } else {
        b.verticalVel = 0;
      }
    }



    // Planing hull trim: bow rises through transition hump (6-18 m/s), levels slightly at high planing speed, and nods on braking
    const humpTrim = Math.sin(Math.min(1.0, absSpd / 14.0) * Math.PI * 0.65) * 0.13 * Math.sign(b.speed || 1);
    const accelTrim = Math.max(-0.07, Math.min(0.08, longAccel * 0.004));
    const airbornePitch = Math.max(-0.18, Math.min(0.18, (b.verticalVel || 0) * 0.018));
    const targetPitch = -(humpTrim * hull.lift/.24 + accelTrim + airbornePitch) + postWave.pitch * hull.chop + (b.dentPitch || 0);

    // Deep-V planing hull banks inward into turns due to chine hydrodynamics
    const turnBank = -(b.angularVel / 2.45) * Math.min(1.0, absSpd / 10.0) * 0.30;
    const targetRoll = turnBank + postWave.roll * hull.chop + (b.dentRoll || 0);

    b.pitchAngle += (targetPitch - b.pitchAngle) * Math.min(1, dt * 8.0);
    b.rollAngle += (targetRoll - hOrZero(b.rollAngle)) * Math.min(1, dt * 8.0);
    b.hullPivot.rotation.x = b.pitchAngle;
    b.hullPivot.rotation.z = b.rollAngle;

    if (b.propellerPivot) {
      b.propellerPivot.rotation.z += (b.speed * 1.9 + (throttle ? 14.0 * Math.sign(throttle) : 1.2)) * dt;
    }

    const inWater = this.isPointInWater(b.position.x, b.position.z, 0.5);
    b.wakeSteer = (b.wakeSteer || 0) + (steerInput * Math.sign(b.speed || 1) - (b.wakeSteer || 0)) * Math.min(1, dt * 5.5);

    if (b.wakeMat && b.wakeMat.userData) {
      if (b.wakeMat.userData.uWakeSpeed) b.wakeMat.userData.uWakeSpeed.value = absSpd*hull.wake;
      if (b.wakeMat.userData.uWakeSteer) b.wakeMat.userData.uWakeSteer.value = b.wakeSteer;
    }

    if (b.wakeMesh) {
      const moving = absSpd > 0.65 && inWater && b.position.y <= waterY + 0.65;
      b.wakeMesh.visible = moving;
      if (moving) {
        const widthScale = Math.min(1.75, 0.62 + absSpd / 28.0);
        const lengthScale = Math.min(2.25, 0.65 + absSpd / 20.0);
        b.wakeMesh.scale.set(widthScale*hull.wake, 1.0, lengthScale*hull.wake);
        // Keep wake hugging the water surface even as the hull pitches and heaves
        b.wakeMesh.position.y = (waterY + postWave.eta - b.position.y) + 0.035;
      }
    }

    if (b.splashSystem) {
      b.splashSystem.update(dt, b, inWater, waterY + postWave.eta, steerInput);
    }
  }
}

function hOrZero(v) {
  return Number.isFinite(v) ? v : 0;
}

export { ThirdPersonControllerManager };
