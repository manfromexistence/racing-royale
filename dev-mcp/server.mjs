import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'artifacts');
await fs.mkdir(OUT, { recursive: true });
const PORT = 9010;
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
};

const staticServer = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    let file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT)) throw new Error('bad path');
    if ((await fs.stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const body = await fs.readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
staticServer.listen(PORT, '127.0.0.1');

const browser = await chromium.launch({
  headless: true,
  args: [
    '--enable-unsafe-webgpu',
    '--enable-features=Vulkan,UseSkiaRenderer',
    '--use-angle=swiftshader',
    '--disable-vulkan-surface',
    '--no-sandbox',
  ],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle', timeout: 120000 });
await page.waitForFunction(() => window.__NYC_SIM__ && window.__MULTIVERSE_WATER__, null, { timeout: 120000 });
await page.waitForTimeout(2500);

async function json(req, res, data) {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify(data));
}

async function body(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString() || '{}');
}

const api = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/state') {
      const state = await page.evaluate(() => {
        const w = window.__MULTIVERSE_WATER__;
        const sim = window.__NYC_SIM__;
        return {
          ready: !!w,
          fps: Number(document.getElementById('hud-fps')?.textContent || 0),
          clock: w?.clock,
          dragging: w?.dragging,
          pool: w ? { x: w.group.position.x, y: w.group.position.y, z: w.group.position.z } : null,
          balls: w?.orbs.map((o) => ({ x: o.position.x, y: o.position.y, z: o.position.z })),
          meshCount: sim?.renderer?.info?.render?.calls,
          errors: window.__e2eErrors || [],
        };
      });
      return await json(req, res, { ok: true, state, consoleErrors: errors.slice(-20) });
    }
    if (url.pathname === '/screenshot') {
      const { name = 'screenshot' } = await body(req);
      const file = path.join(OUT, `${name.replace(/[^a-z0-9_-]/gi, '_')}.png`);
      await page.screenshot({ path: file, fullPage: false });
      return await json(req, res, { ok: true, path: file });
    }
    if (url.pathname === '/drag-ball') {
      const { index = 0, dx = 100, dy = -80 } = await body(req);
      const start = await page.evaluate((i) => {
        const w = window.__MULTIVERSE_WATER__;
        const camera = window.__NYC_SIM__.cameraSystem.camera;
        const p = w.orbs[i].getWorldPosition(new w.group.position.constructor()).project(camera);
        return { x: (p.x + 1) * innerWidth / 2, y: (1 - p.y) * innerHeight / 2 };
      }, index);
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.mouse.move(start.x + dx, start.y + dy, { steps: 12 });
      await page.mouse.up();
      await page.waitForTimeout(300);
      const state = await page.evaluate(() => window.__MULTIVERSE_WATER__.orbs.map((o) => ({ x: o.position.x, y: o.position.y, z: o.position.z })));
      return await json(req, res, { ok: true, start, balls: state });
    }
    if (url.pathname === '/record') {
      const { name = 'video', duration = 4000 } = await body(req);
      const videoContext = await browser.newContext({
        viewport: { width: 1280, height: 720 },
        recordVideo: { dir: OUT, size: { width: 1280, height: 720 } },
      });
      const videoPage = await videoContext.newPage();
      await videoPage.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle', timeout: 120000 });
      await videoPage.waitForFunction(() => window.__NYC_SIM__ && window.__MULTIVERSE_WATER__, null, { timeout: 120000 });
      await videoPage.waitForTimeout(duration);
      const video = videoPage.video();
      await videoContext.close();
      return await json(req, res, { ok: true, path: await video.path() });
    }
    res.writeHead(404); res.end('not found');
  } catch (err) {
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: String(err) }));
  }
});
api.listen(9011, '127.0.0.1');
console.log(`Multiverse dev MCP ready: http://127.0.0.1:9011 (site :${PORT})`);
