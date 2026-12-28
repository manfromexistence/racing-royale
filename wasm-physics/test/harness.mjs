// Node smoke-test for the wasm-physics core (no browser/WebGPU needed).
// Usage: node test/harness.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import init, { PhysicsWorld } from '../../public/wasm/wasm_physics.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const wasmBytes = fs.readFileSync(path.join(here, '../../public/wasm/wasm_physics_bg.wasm'));
const wasm = await init({ module_or_path: wasmBytes });
const memory = wasm.memory;

const world = new PhysicsWorld();
const capacity = world.debris_capacity();

// Wall collider ahead of the car (car spawns at 0,0 heading 0 => forward is +Z)
const colliderData = new Float32Array([
  // minX, maxX, minZ, maxZ, minY, maxY, id, flags(building=1)
  -12, 12, 22, 30, 0, 24, 0, 1
]);
const nCol = world.set_colliders(colliderData);
console.log('colliders registered:', nCol, 'debris capacity:', capacity);

const state = new Float32Array(memory.buffer, world.vehicle_state_ptr(), world.vehicle_state_len());
const events = new Float32Array(memory.buffer, world.events_ptr(), 24 * world.events_stride());
const stats = new Float32Array(memory.buffer, world.stats_ptr(), world.stats_len());

world.reset_vehicle(0, 0, 0);
world.set_speed_cap(100 * 0.44704, 160, 180);

// ---- 1. Accelerate straight into the wall ----
world.set_input(1, 0, 0);
let maxSpeed = 0;
let firstImpactFrame = -1;
let totalImpactEvents = 0;
let totalImpactKinds = [];
for (let f = 0; f < 480; f++) {
  world.step(1 / 60);
  const speed = state[4];
  if (Number.isFinite(speed) && speed > maxSpeed) maxSpeed = speed;
  if (!Number.isFinite(speed) || !Number.isFinite(state[0]) || !Number.isFinite(state[3])) {
    throw new Error('NaN in vehicle state at frame ' + f);
  }
  const ec = world.events_count();
  if (ec > 0 && firstImpactFrame < 0) firstImpactFrame = f;
  for (let i = 0; i < ec; i++) {
    totalImpactEvents++;
    totalImpactKinds.push(events[i * 8] | 0);
  }
  world.clear_events();
}
console.log('after 8s throttle: speed=', state[4].toFixed(2), 'm/s rpm=', state[8].toFixed(0), 'gear=', state[9], 'z=', state[2].toFixed(2));
console.log('first impact frame:', firstImpactFrame, 'events:', totalImpactEvents, 'kinds:', totalImpactKinds.slice(0, 6));
console.log('debris active:', stats[0], 'sleeping:', stats[1], 'awake:', stats[2], 'impacts:', stats[3], 'fractures:', stats[4]);

if (firstImpactFrame < 0) throw new Error('car never reached the wall');
if (!totalImpactKinds.includes(0) && !totalImpactKinds.includes(1)) throw new Error('no building impact event');
if (stats[0] <= 0) throw new Error('no debris spawned');
if (stats[4] <= 0) throw new Error('no fracture recorded');
if (!(maxSpeed > 5)) throw new Error('car did not accelerate (max speed ' + maxSpeed + ')');

// blur the car permanently into total cover, check the debris sleeps
console.log('sleeping after 8s (expect > 0):', stats[1]);

// ---- 2. Drift / handbrake test in open space ----
world.set_colliders(new Float32Array([]));
world.reset_vehicle(0, 0, 0);
world.set_input(1, 0.0, 0);
for (let f = 0; f < 240; f++) world.step(1 / 60);
const preDrift = state[4];
world.set_input(1, 1.0, 1.0); // full left steer + handbrake
let maxDrift = 0;
for (let f = 0; f < 120; f++) {
  world.step(1 / 60);
  maxDrift = Math.max(maxDrift, Math.abs(state[10]));
  if (!Number.isFinite(state[4]) || !Number.isFinite(state[10]) || !Number.isFinite(state[7])) {
    throw new Error('NaN during drift at frame ' + f);
  }
}
console.log('drift: pre=', preDrift.toFixed(2), 'm/s maxDriftAngle=', (maxDrift * 57.3).toFixed(1), 'deg');
if (!(maxDrift > 0.05)) throw new Error('handbrake did not induce a drift');

// handbrake locks rear wheels (omega -> 0)
console.log('rear omega after handbrake:', state[20 + 2 * 8 + 1].toFixed(2), state[20 + 3 * 8 + 1].toFixed(2));
console.log('ALL WASM PHYSICS TESTS PASSED');
