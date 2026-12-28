// Diagnose WebGPU canvas rendering on localhost for Racing Royale — World Edition.
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CDP_PORT = 9348;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ARTIFACTS = path.resolve('dev-mcp/artifacts');
const CITIES = process.argv.slice(2).length ? process.argv.slice(2) : ['dhaka', 'indore', 'nyc'];

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${CDP_PORT}`,
  '--user-data-dir=C:/Users/Computer/AppData/Local/Temp/rr-render-cdp',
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
let id = 1; const pending = new Map(); const logs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); return; }
  if (m.method === 'Runtime.consoleAPICalled' && ['error','warning'].includes(m.params.type)) logs.push(`[${m.params.type}] ${m.params.args.map(a => a.value ?? a.description ?? a.type).join(' ')}`);
  if (m.method === 'Runtime.exceptionThrown') logs.push(`[exception] ${m.params.exceptionDetails.text} ${m.params.exceptionDetails.exception?.description || ''}`);
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') logs.push(`[log.error] ${m.params.entry.text}`);
};
const send = (method, params = {}) => { const n = id++; ws.send(JSON.stringify({ id: n, method, params })); return new Promise((resolve, reject) => pending.set(n, { resolve, reject })); };
const evalJs = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, timeout: 180000 }); return r.result?.value ?? r.exceptionDetails; };
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');

for (const city of CITIES) {
  logs.length = 0;
  await send('Page.navigate', { url: `http://127.0.0.1:8143/index.html?city=${city}` });
  let ready = false;
  for (let i = 0; i < 220; i++) {
    await sleep(700);
    ready = await evalJs('!!(window.__NYC_SIM__ && (window.__NYC_SIM__.firstFrameRendered || document.getElementById("loading-overlay")?.classList.contains("hidden")))');
    if (ready) break;
  }
  await sleep(2500); // let WebGPU present a few frames
  const info = await evalJs(`(() => {
    const s = window.__NYC_SIM__;
    const c = document.querySelector('#canvas-container canvas');
    let px = null;
    try { const gl = c?.getContext('webgpu'); } catch {}
    return {
      city: s?.city?.id, canvas: c ? { w: c.width, h: c.height, cssW: c.clientWidth, cssH: c.clientHeight } : null,
      backend: s?.renderer?.backend?.constructor?.name,
      hasGpu: !!navigator.gpu,
      overlayHidden: document.getElementById('loading-overlay')?.classList.contains('hidden'),
      sceneChildren: s?.scene?.children?.length,
      sim: !!s,
      cam: s?.camera?.position?.toArray?.().map(v => +v.toFixed(1))
    };
  })()`);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const out = path.join(ARTIFACTS, `render-${city}.png`);
  await fs.writeFile(out, Buffer.from(shot.data, 'base64'));
  console.log(city, 'ready=', ready, JSON.stringify(info), 'errors=', logs.slice(0, 6), 'shot=', out);
}
ws.close(); chrome.kill(); process.exit(0);
