// Headless WebGPU verification for Racing Royale — World Edition.
// Boots ?city=<id> routes, records console/page/network errors, verifies HUD
// restoration, GLB vehicle loading, landmarks and GPU disposal.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = path.resolve('public');
const PORT = 8144;
const CDP_PORT = 9343;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ARTIFACTS = path.resolve('dev-mcp/artifacts');
const CITIES = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['dhaka', 'indore', 'nyc', 'bangkok', 'kahramanmaras'];

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.bin': 'application/octet-stream', '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary', '.gz': 'gzip'
};

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
    let file = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!file.startsWith(ROOT)) throw new Error('bad path');
    if ((await fs.stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const body = await fs.readFile(file);
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
await fs.mkdir(ARTIFACTS, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${CDP_PORT}`,
  `--user-data-dir=C:/Users/Computer/AppData/Local/Temp/rr-world-cdp`,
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

let nextId = 1;
const pending = new Map();
let logs = [];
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
    if (msg.params.type === 'error' || msg.params.type === 'warning') logs.push(`[${msg.params.type}] ${text}`);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    logs.push(`[exception] ${d.text} ${d.exception?.description || ''}`);
  } else if (msg.method === 'Log.entryAdded') {
    const e = msg.params.entry;
    if (e.level === 'error') logs.push(`[log.error] ${e.text} ${e.url || ''}`);
  } else if (msg.method === 'Network.loadingFailed') {
    logs.push(`[requestfailed] ${msg.params.errorText}`);
  }
};
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}
async function evaluate(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, timeout: 180000 });
  if (r.exceptionDetails) return { error: r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || '') };
  return r.result?.value;
}

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');

const results = [];
for (const cityId of CITIES) {
  logs = [];
  const url = `http://127.0.0.1:${PORT}/index.html?city=${encodeURIComponent(cityId)}`;
  await send('Page.navigate', { url });
  let ready = false;
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    await sleep(700);
    ready = await evaluate('!!(window.__NYC_SIM__ && document.getElementById("loading-overlay")?.classList.contains("hidden"))');
    if (ready) break;
  }
  const info = await evaluate(`(() => {
    const s = window.__NYC_SIM__;
    const vis = (sel) => { const e = document.querySelector(sel); if (!e) return 'missing'; const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05; };
    return {
      city: s?.city?.id, name: s?.city?.name, country: s?.city?.country, driveSide: s?.driveSide,
      engine: s?.engine, importedGeo: s?.importedGeo,
      vehicleFactory: s?.vehicleFactory,
      landmarks: s?.landmarks,
      hud: { topLeft: vis('.hud-top-left'), topRight: vis('.hud-top-right'), bottomLeft: vis('.hud-bottom-left'), bottomCenter: vis('.hud-bottom-center'), bottomRight: vis('.hud-bottom-right'), switcher: vis('#city-switcher'), minimap: vis('#minimap-card') },
      switcherCities: document.querySelectorAll('#city-select option').length,
      vehiclePanelVisible: vis('#vehicle-switcher'),
      activeMode: document.getElementById('hud-active-mode')?.textContent,
      driveSideLabel: document.getElementById('city-drive-side')?.textContent
    };
  })()`);
  let dispose = null;
  if (ready) {
    dispose = await evaluate('(window.__RRA_DISPOSE_CITY__?.(), window.__RRA_DISPOSE_STATS__ || null)');
    if (cityId === 'dhaka') {
      try {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        await fs.writeFile(path.join(ARTIFACTS, 'dhaka.png'), Buffer.from(shot.data, 'base64'));
      } catch {}
    }
  }
  results.push({ cityId, ready, info, dispose, errors: logs.filter((l) => l.includes('error') || l.includes('exception') || l.includes('requestfailed')), warnings: logs.filter((l) => l.includes('warning')) });
  console.log(`\n=== ${cityId} === ready=${ready}`);
  console.log('INFO', JSON.stringify(info));
  console.log('DISPOSE', JSON.stringify(dispose));
  console.log('ERRORS', results.at(-1).errors.length, results.at(-1).errors.slice(0, 8));
  if (results.at(-1).warnings.length) console.log('WARNINGS', results.at(-1).warnings.slice(0, 5));
}

const summary = {
  allReady: results.every((r) => r.ready),
  totalErrors: results.reduce((a, r) => a + r.errors.length, 0),
  results
};
await fs.writeFile(path.join(ARTIFACTS, 'world-verify.json'), JSON.stringify(summary, null, 2));
console.log(`\nSUMMARY allReady=${summary.allReady} totalErrors=${summary.totalErrors}`);
ws.close();
chrome.kill();
server.close();
process.exit(summary.allReady && summary.totalErrors === 0 ? 0 : 1);
