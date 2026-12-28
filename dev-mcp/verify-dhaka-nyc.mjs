// Final verification for Dhaka on the full NYC engine + NYC regression check.
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CDP_PORT = 9360;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ARTIFACTS = path.resolve('dev-mcp/artifacts');

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${CDP_PORT}`,
  '--user-data-dir=C:/Users/Computer/AppData/Local/Temp/rr-final-cdp',
  '--enable-unsafe-webgpu', '--ignore-gpu-blocklist',
  '--use-angle=swiftshader', '--enable-features=Vulkan,UseSkiaRenderer',
  '--disable-vulkan-surface', '--no-sandbox', '--window-size=1280,720',
  '--autoplay-policy=no-user-gesture-required', '--disable-web-security',
  'about:blank'
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJson(p) {
  for (let i = 0; i < 80; i++) {
    try { const r = await fetch(`http://127.0.0.1:${CDP_PORT}${p}`); if (r.ok) return await r.json(); } catch {}
    await sleep(250);
  }
  throw new Error('CDP unreachable');
}
await getJson('/json/version');
let target = (await getJson('/json/list')).find((t) => t.type === 'page');
if (!target) target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1; const pending = new Map(); let logs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); return; }
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push(`[console.error] ${m.params.args.map(a => a.value ?? a.description ?? a.type).join(' ')}`);
  if (m.method === 'Runtime.exceptionThrown') logs.push(`[exception] ${m.params.exceptionDetails.text} ${m.params.exceptionDetails.exception?.description || ''}`);
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') logs.push(`[log.error] ${m.params.entry.text} ${m.params.entry.url || ''}`);
};
const send = (method, params = {}) => { const n = id++; ws.send(JSON.stringify({ id: n, method, params })); return new Promise((resolve, reject) => pending.set(n, { resolve, reject })); };
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, timeout: 180000 }); return r.result?.value ?? r.exceptionDetails; };
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
await fs.mkdir(ARTIFACTS, { recursive: true });

// --- Dhaka on the full NYC engine ---
logs = [];
await send('Page.navigate', { url: 'http://127.0.0.1:8143/index.html?city=dhaka' });
let ready = false;
for (let i = 0; i < 240; i++) {
  await sleep(700);
  ready = await ev('!!(window.__NYC_SIM__ && window.__NYC_SIM__.firstFrameRendered && document.getElementById("loading-overlay")?.classList.contains("hidden"))');
  if (ready) break;
}
await sleep(3500);

const meta = JSON.parse(await fs.readFile(path.resolve('public/cities/dhaka/dhaka-meta.json'), 'utf8'));
const dhakaInfo = await ev(`(() => {
  const s = window.__NYC_SIM__;
  const hasLandmarks = [];
  s.scene.traverse(o => { if (o.name === 'DhakaLandmarks' || o.name === 'DhakaFleet') hasLandmarks.push(o.name); });
  return {
    isDhaka: s?.isDhaka, engine: s?.engine,
    hasCityBlocksPipeline: !!s?.cityBlocks?.allBlocks?.length,
    surveyedBuildingsLoaded: s?.cityBlocks?.allBlocks?.length,
    colliders: s?.allColliders?.length,
    dhakaVehicles: s?.dhakaRuntime?.stats,
    sceneGroups: hasLandmarks,
    vehicleLabel: document.getElementById('hud-active-mode')?.textContent,
    activeVehicle: s?.dhakaRuntime?.active,
    hudVisible: !document.body.classList.contains('hud-minimized'),
    fps: document.getElementById('hud-fps')?.textContent
  };
})()`);

const shot1 = await send('Page.captureScreenshot', { format: 'png' });
await fs.writeFile(path.join(ARTIFACTS, 'dhaka-full-engine-cng.png'), Buffer.from(shot1.data, 'base64'));

// Switch to rickshaw via the UI button
await ev(`document.querySelector('.vehicle-btn[data-vehicle="rickshaw"]').click()`);
await sleep(1200);
const rickInfo = await ev(`({ active: window.__NYC_SIM__?.dhakaRuntime?.active, label: document.getElementById('hud-active-mode')?.textContent })`);
const shot2 = await send('Page.captureScreenshot', { format: 'png' });
await fs.writeFile(path.join(ARTIFACTS, 'dhaka-full-engine-rickshaw.png'), Buffer.from(shot2.data, 'base64'));

const disposeStats = await ev('(window.__RRA_DISPOSE_CITY__?.(), window.__RRA_DISPOSE_STATS__ || null)');
const dhakaErrors = [...logs];

// --- NYC regression ---
logs = [];
await send('Page.navigate', { url: 'http://127.0.0.1:8143/index.html?city=nyc' });
let nycReady = false;
for (let i = 0; i < 240; i++) {
  await sleep(700);
  nycReady = await ev('!!(window.__NYC_SIM__ && window.__NYC_SIM__.firstFrameRendered && document.getElementById("loading-overlay")?.classList.contains("hidden"))');
  if (nycReady) break;
}
await sleep(2500);
const nycInfo = await ev(`({ engine: window.__NYC_SIM__?.engine, isDhaka: window.__NYC_SIM__?.isDhaka, buildings: window.__NYC_SIM__?.cityBlocks?.allBlocks?.length })`);

const out = {
  dhaka: { ready, ...dhakaInfo, osmMeta: { buildings: meta.buildings, roadWays: meta.roadWays, roadSegments: meta.roadSegments, roadGraphLinks: meta.roadGraphLinks, avenues: meta.avenues, streets: meta.streets }, rick: rickInfo, disposeStats },
  nyc: { ready: nycReady, ...nycInfo }
};
out.dhaka.errors = dhakaErrors;
out.dhaka.errorCount = dhakaErrors.length;
out.nyc.errors = [...logs];
out.nyc.errorCount = logs.length;
await fs.writeFile(path.join(ARTIFACTS, 'dhaka-nyc-verify.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
ws.close(); chrome.kill(); process.exit(0);
