import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = process.argv[2] || 'http://127.0.0.1:8124/index.html';
const WAIT_MS = Number(process.argv[3] || 120000);
const OUT = process.argv[4] || 'cdp-shot.png';
const PORT = 9333;

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  '--user-data-dir=C:/Users/Computer/AppData/Local/Temp/cdp-prof',
  '--enable-unsafe-webgpu',
  '--ignore-gpu-blocklist',
  '--use-angle=swiftshader',
  '--enable-features=Vulkan,UseSkiaRenderer',
  '--disable-vulkan-surface',
  '--no-sandbox',
  '--window-size=1280,720',
  '--autoplay-policy=no-user-gesture-required',
  '--disable-web-security',
  'about:blank'
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJson(path) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}${path}`);
      if (r.ok) return await r.json();
    } catch {}
    await sleep(300);
  }
  throw new Error('chrome devtools not reachable');
}

await getJson('/json/version');
const targets = await getJson('/json/list');
let pageTarget = targets.find((t) => t.type === 'page');
if (!pageTarget) {
  const r = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
  pageTarget = await r.json();
}
const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let nextId = 1;
const pending = new Map();
const logs = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
    return;
  }
  if (msg.method === 'Runtime.consoleAPICalled') {
    const text = msg.params.args.map((a) => (a.value !== undefined ? a.value : a.description || a.type)).join(' ');
    logs.push(`[console.${msg.params.type}] ${text}`);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    logs.push(`[pageerror] ${d.text} ${d.exception?.description || ''}`);
  } else if (msg.method === 'Log.entryAdded') {
    const e = msg.params.entry;
    if (e.level === 'error' || e.level === 'warning') logs.push(`[log.${e.level}] ${e.text} ${e.url || ''}`);
  } else if (msg.method === 'Network.loadingFailed') {
    logs.push(`[requestfailed] ${msg.params.errorText} ${msg.params.requestId}`);
  }
};
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
await send('Page.navigate', { url: URL });

async function evaluate(expr, awaitPromise = true) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise, timeout: 240000 });
  if (r.exceptionDetails) return { error: r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || '') };
  return r.result?.value;
}

// Wait until the wasm bridge and the controller manager exist (main loop may still be warming up).
let ready = false;
const deadline = Date.now() + WAIT_MS;
while (Date.now() < deadline) {
  await sleep(1500);
  ready = await evaluate('!!(window.__WASM_PHYSICS__ && window.__NYC_SIM__ && window.__WASM_DESTRUCTION__)', false).then((v) => !!v).catch(() => false);
  if (ready) break;
}
console.log('READY', ready);

const info = await evaluate(`(() => {
  const w = window.__WASM_PHYSICS__;
  return {
    status: document.getElementById('loading-status')?.textContent,
    gpu: !!navigator.gpu,
    colliders: w ? w.count : null,
    canvas: !!document.querySelector('canvas')
  };
})()`, false);
console.log('INFO ' + JSON.stringify(info));

const drive = await evaluate(`(async () => {
  const sim = window.__NYC_SIM__;
  const w = window.__WASM_PHYSICS__;
  const d = window.__WASM_DESTRUCTION__;
  if (!sim || !w || !d) return { error: 'bridges missing' };
  const ctrl = sim.controllerManager;
  const car = ctrl.entities.car;
  const out = {};

  // ---- 1. Drive in car mode (40 mph preset) ----
  ctrl.setMode('car');
  ctrl.setSpeedPreset('40');
  w.setSpeedCap(17.8816, 64, 80);
  w.resetVehicle(car.position.x, car.position.z, car.heading);
  ctrl.keys.forward = 1;
  for (let i = 0; i < 180; i++) ctrl.updateCar(1 / 60);
  ctrl.keys.forward = 0;
  const st = w.vehicleState;
  out.drive = {
    x: +st[0].toFixed(2), z: +st[2].toFixed(2), speed: +st[4].toFixed(2),
    rpm: Math.round(st[8]), gear: st[9], steer: +st[11].toFixed(3),
    wheelSpin: +st[20].toFixed(2),
    entitySpeed: +car.speed.toFixed(2), entityX: +car.position.x.toFixed(2), entityZ: +car.position.z.toFixed(2)
  };

  // ---- 2. Handbrake drift test ----
  ctrl.setSpeedPreset('100');
  w.resetVehicle(0, 0, 0);
  ctrl.keys.forward = 1;
  for (let i = 0; i < 180; i++) ctrl.updateCar(1 / 60);
  ctrl.keys.left = 1; ctrl.keys.up = 1; // steer left + Space handbrake
  let maxDrift = 0;
  for (let i = 0; i < 90; i++) {
    ctrl.updateCar(1 / 60);
    maxDrift = Math.max(maxDrift, Math.abs(w.vehicleState[10]));
  }
  ctrl.keys.left = 0; ctrl.keys.up = 0; ctrl.keys.forward = 0;
  out.drift = { maxDriftDeg: +(maxDrift * 57.3).toFixed(1), rearOmega: [w.vehicleState[44], w.vehicleState[52]] };

  // ---- 3. Controlled building crash (synthetic collider through the bridge) ----
  const wall = { minX: -12, maxX: 12, minZ: 22, maxZ: 30, minY: 0, maxY: 24, buildingRecord: null };
  w.setColliders([wall]);
  car.position.set(0, 0, 0);
  car.heading = 0;
  w.setSpeedCap(60, 400, 400);
  w.resetVehicle(0, 0, 0);
  ctrl.keys.forward = 1;
  for (let i = 0; i < 300; i++) ctrl.updateCar(1 / 60);
  ctrl.keys.forward = 0;
  d.update();
  out.controlled = {
    stats: Array.from(w.stats),
    debrisCount: d.mesh.count,
    carZ: +w.vehicleState[2].toFixed(2)
  };

  // ---- 4. Inspect the first real building collider and try to hit it at 300 mph ----
  const cols = sim.allColliders;
  let target = null;
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    if (!c || !c.buildingRecord) continue;
    const wdt = c.maxX - c.minX, dpt = c.maxZ - c.minZ;
    if (wdt >= 10 && wdt <= 30 && dpt >= 10 && dpt <= 30 && (c.maxY || 0) > 12) { target = c; break; }
  }
  if (target) {
    out.target = {
      obb: !!target.obb, minX: +target.minX.toFixed(1), maxX: +target.maxX.toFixed(1),
      minZ: +target.minZ.toFixed(1), maxZ: +target.maxZ.toFixed(1),
      minY: target.minY, maxY: target.maxY, destroyed: !!target.destroyed
    };
    w.setColliders(sim.allColliders);
    const cx = (target.minX + target.maxX) / 2;
    const startX = cx, startZ = target.minZ - 18, heading = 0;
    car.position.set(startX, 0, startZ);
    car.heading = heading;
    w.setSpeedCap(134, 1000, 1000);
    w.resetVehicle(startX, startZ, heading);
    ctrl.keys.forward = 1;
    let hit = false;
    for (let i = 0; i < 240; i++) {
      ctrl.updateCar(1 / 60);
      if (w.eventsCount() > 0) hit = true;
    }
    ctrl.keys.forward = 0;
    d.update();
    out.realCrash = {
      hit, carZ: +w.vehicleState[2].toFixed(2), wallZ: +target.minZ.toFixed(2),
      stats: Array.from(w.stats), debrisCount: d.mesh.count,
      buildingsDamaged: sim.destructionSystem.stats.buildingsDamaged,
      breachedQuads: target.buildingRecord?._breachedQuads?.size || 0
    };
  }

  // ---- 5. Direct WASM check with the full collider set restored ----
  w.setColliders(sim.allColliders);
  let dTarget = target;
  if (!dTarget) {
    const list = sim.cityBlocks?.colliders || [];
    for (const c of list) { if (c && c.buildingRecord && (c.maxY||0) > 12) { dTarget = c; break; } }
  }
  if (dTarget) {
    const cx = (dTarget.minX + dTarget.maxX) / 2;
    const sx = cx, sz = dTarget.minZ - 18;
    w.setSpeedCap(134, 1000, 1000);
    w.setVehicleInput(1, 0, 0);
    w.resetVehicle(sx, sz, 0);
    let ev = 0;
    for (let i = 0; i < 240; i++) {
      w.step(1 / 60);
      const n = w.eventsCount();
      if (n) { ev += n; w.clearEvents(); }
    }
    out.direct = { ev, z: +w.vehicleState[2].toFixed(2), wallZ: +dTarget.minZ.toFixed(2), stats: Array.from(w.stats), fromCityBlocks: !!(dTarget && sim.cityBlocks?.colliders?.includes(dTarget)) };
    d.update();
    out.direct.debris = d.mesh.count;
  }
  return out;
})()`);
console.log('TEST ' + JSON.stringify(drive, null, 1));

const shot = await send('Page.captureScreenshot', { format: 'png', timeout: 120000 });
fs.writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
console.log('SHOT ' + OUT);

console.log('--- console (filtered) ---');
const filtered = logs.filter((l) => !/\[console\.log\] \[init\]/.test(l));
console.log(filtered.slice(-40).join('\n') || '(no logs)');

ws.close();
chrome.kill();
