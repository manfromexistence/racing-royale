import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'artifacts');
const STATE = path.join(HERE, 'state.json');
const WAVE_REQUEST = path.join(HERE, 'wave-request.json');
const TOKEN_FILE = path.join(HERE, 'dev-token.json');
const PORT = Number(process.env.MULTIVERSE_DEV_PORT || 9012);
const TOKEN = randomBytes(24).toString('hex');
await fs.mkdir(OUT, { recursive: true });
await fs.writeFile(TOKEN_FILE, JSON.stringify({ token: TOKEN, port: PORT, pid: process.pid, startedAt: Date.now() }));
let busy = false;

const safeName = (value, fallback) => {
  const s = String(value || fallback).replace(/[^a-z0-9_-]/gi, '_').slice(0, 64);
  return /^[a-z0-9][a-z0-9_-]*$/i.test(s) ? s : fallback;
};
const finite = (value, fallback, min, max) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
};

function run(command, args, timeout = 20000) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: HERE, windowsHide: true });
    let out = '', err = '', settled = false;
    const append = (target, chunk) => {
      const text = chunk.toString();
      return target.length < 65536 ? target + text.slice(0, 65536 - target.length) : target;
    };
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      reject(new Error(`${command} timed out after ${timeout}ms`));
    }, timeout);
    child.stdout.on('data', (chunk) => { out = append(out, chunk); });
    child.stderr.on('data', (chunk) => { err = append(err, chunk); });
    child.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code === 0) resolve(out);
      else reject(new Error(err || `${command} exited ${code}`));
    });
  });
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) throw new Error('request body exceeds 64 KiB');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString();
}

async function readState({ requireFresh = true } = {}) {
  let state;
  try { state = JSON.parse(await fs.readFile(STATE, 'utf8')); }
  catch { throw new Error('Multiverse state is unavailable'); }
  if (!state || typeof state !== 'object') throw new Error('Multiverse state is invalid');
  if (state.startupError) throw new Error(`Multiverse startup failed: ${state.startupError}`);
  if (requireFresh && (!state.ready || Date.now() - Number(state.reportedAtMs || 0) > 4000)) {
    throw new Error('Multiverse state is stale or not ready');
  }
  return state;
}

async function windowInfo(release = false) {
  const args = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'window-info.ps1')];
  if (release) args.push('-Release');
  return JSON.parse(await run('powershell.exe', args));
}

function authorized(req, url) {
  if (req.headers['x-dev-token'] !== TOKEN) return false;
  const host = req.headers.host;
  if (host !== `127.0.0.1:${PORT}` && host !== `localhost:${PORT}`) return false;
  const origin = req.headers.origin;
  return !origin || origin === `http://127.0.0.1:${PORT}` || origin === `http://localhost:${PORT}`;
}

async function acquire() {
  if (busy) {
    const error = new Error('another capture operation is running');
    error.status = 429;
    throw error;
  }
  busy = true;
}

const server = http.createServer(async (req, res) => {
  const send = (status, data) => {
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(data));
  };
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    if (url.pathname === '/health' && req.method === 'GET') {
      return send(200, { ok: true, busy, port: PORT });
    }
    if (!authorized(req, url)) return send(401, { ok: false, error: 'unauthorized' });

    if (url.pathname === '/state' && req.method === 'GET') {
      return send(200, { ok: true, state: await readState({ requireFresh: false }) });
    }
    if (url.pathname === '/screenshot' && req.method === 'POST') {
      await acquire();
      try {
        const state = await readState();
        const { name = 'screenshot' } = JSON.parse(await readBody(req) || '{}');
        const file = path.join(OUT, `${safeName(name, 'screenshot')}.png`);
        await run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'capture.ps1'), '-Output', file]);
        return send(200, { ok: true, path: file, sessionId: state.sessionId, seq: state.seq });
      } finally { busy = false; }
    }
    if (url.pathname === '/drag-ball' && req.method === 'POST') {
      await acquire();
      try {
        const body = JSON.parse(await readBody(req) || '{}');
        const before = await readState();
        const index = Math.max(0, Math.min(1, Math.trunc(finite(body.index, 0, 0, 1))));
        const dx = finite(body.dx, 120, -500, 500);
        const dy = finite(body.dy, -100, -500, 500);
        const ball = before.balls?.[index];
        if (!ball) throw new Error(`ball ${index} state is unavailable`);
        if (ball.hitTag !== 'CANVAS') throw new Error(`ball ${index} is occluded by ${ball.hitTag || 'an unknown element'}`);
        if (!before.viewport?.width || !before.viewport?.height) throw new Error('viewport state is unavailable');
        await windowInfo(false);
        await run('powershell.exe', [
          '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'mouse.ps1'),
          '-StartX', String(Math.round(ball.screenX)), '-StartY', String(Math.round(ball.screenY)),
          '-EndX', String(Math.round(ball.screenX + dx)), '-EndY', String(Math.round(ball.screenY + dy)),
          '-ViewportWidth', String(Math.round(before.viewport.width)), '-ViewportHeight', String(Math.round(before.viewport.height)),
        ]);
        let after = before;
        for (let i = 0; i < 20; i++) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          after = await readState();
          if (after.seq > before.seq && after.dragCount > before.dragCount) break;
        }
        const moved = Math.hypot(after.balls[index].x - before.balls[index].x, after.balls[index].z - before.balls[index].z) > 0.02;
        const dropped = after.balls[index].y < before.balls[index].y - 0.02 || Math.abs(after.balls[index].y - before.balls[index].y) > 0.02;
        if (after.dragCount <= before.dragCount || (!moved && !dropped)) {
          return send(200, { ok: false, error: 'drag did not move the ball', before, after });
        }
        return send(200, { ok: true, before: before.balls[index], after: after.balls[index], state: after });
      } finally { busy = false; }
    }
    if (url.pathname === '/water-drag' && req.method === 'POST') {
      await acquire();
      try {
        const body = JSON.parse(await readBody(req) || '{}');
        const before = await readState();
        const sx = finite(body.startX, 640, 0, before.viewport.width);
        const sy = finite(body.startY, 360, 0, before.viewport.height);
        const ex = finite(body.endX, sx + 100, 0, before.viewport.width);
        const ey = finite(body.endY, sy - 60, 0, before.viewport.height);
        await windowInfo(false);
        await run('powershell.exe', [
          '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'mouse.ps1'),
          '-StartX', String(Math.round(sx)), '-StartY', String(Math.round(sy)),
          '-EndX', String(Math.round(ex)), '-EndY', String(Math.round(ey)),
          '-ViewportWidth', String(Math.round(before.viewport.width)), '-ViewportHeight', String(Math.round(before.viewport.height)),
        ]);
        let after = before;
        for (let i = 0; i < 20; i++) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          after = await readState();
          if (after.seq > before.seq && after.dropCount > before.dropCount) break;
        }
        return send(200, { ok: after.dropCount > before.dropCount, before, after });
      } finally { busy = false; }
    }
    if (url.pathname === '/wave-sample' && req.method === 'POST') {
      await acquire();
      try {
        const started = Date.now();
        await readState();
        await fs.writeFile(WAVE_REQUEST, JSON.stringify({ started }));
        let state;
        for (let i = 0; i < 30; i++) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          state = await readState();
          if (state.waveError) throw new Error(state.waveError);
          if (state.wave && state.reportedAtMs >= started) break;
        }
        if (!state?.wave) throw new Error('wave sample timed out');
        return send(200, { ok: true, wave: state.wave, clock: state.clock, seq: state.seq });
      } finally {
        busy = false;
        await fs.rm(WAVE_REQUEST, { force: true }).catch(() => {});
      }
    }
    if (url.pathname === '/record' && req.method === 'POST') {
      await acquire();
      let info;
      try {
        const state = await readState();
        const body = JSON.parse(await readBody(req) || '{}');
        const name = safeName(body.name, 'video');
        const duration = finite(body.duration, 4000, 500, 10000) / 1000;
        const fps = Math.trunc(finite(body.fps, 20, 5, 30));
        const file = path.join(OUT, `${name}.mp4`);
        info = await windowInfo(false);
        await run('ffmpeg', [
          '-hide_banner', '-loglevel', 'error', '-y',
          '-f', 'gdigrab', '-framerate', String(fps),
          '-offset_x', String(info.x), '-offset_y', String(info.y),
          '-video_size', `${info.width}x${info.height}`, '-i', 'desktop',
          '-t', String(duration), '-an', '-c:v', 'libx264', '-preset', 'ultrafast',
          '-crf', '23', '-pix_fmt', 'yuv420p', file,
        ], Math.ceil(duration * 1000) + 15000);
        const stat = await fs.stat(file);
        if (stat.size > 30 * 1024 * 1024) throw new Error('recording exceeded the 30 MiB artifact limit');
        return send(200, { ok: true, path: file, sessionId: state.sessionId, window: info, bytes: stat.size });
      } finally {
        busy = false;
        if (info) await windowInfo(true).catch(() => {});
      }
    }
    send(404, { ok: false, error: 'not found' });
  } catch (error) {
    send(error.status || 500, { ok: false, error: String(error.message || error) });
  }
});

server.on('error', (error) => {
  console.error(error);
  process.exitCode = 1;
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Multiverse Windows dev MCP ready: http://127.0.0.1:${PORT}`);
});
const shutdown = async () => {
  server.close();
  await fs.rm(TOKEN_FILE, { force: true }).catch(() => {});
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
