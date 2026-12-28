// Local verification server: serves app/public, but rewrites the index.html importmap
// from the jsDelivr three.js pin to the local G:\Dx\multiverse\zzz\three.js checkout
// (jsDelivr is blocked in this environment). File on disk is never modified.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(here, '../public');
const THREE_DIR = path.resolve(here, '../../zzz/three.js');
const PORT = Number(process.argv[2] || 8124);
const CDN = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@a95ccae85e314e853d36420e8f48e1b1519d42be/';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gz': 'application/gzip',
  '.bin': 'application/octet-stream'
};

function sendFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('not found: ' + filePath);
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store'
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url.startsWith('/three/')) {
    const rel = url.slice('/three/'.length);
    const fp = path.join(THREE_DIR, rel);
    if (!fp.startsWith(THREE_DIR)) { res.writeHead(403); res.end(); return; }
    sendFile(res, fp);
    return;
  }
  if (url === '/' || url === '/index.html' || url === '/testbed.html') {
    const file = path.join(PUBLIC_DIR, url === '/' ? 'index.html' : url.slice(1));
    fs.readFile(file, 'utf8', (err, html) => {
      if (err) { res.writeHead(404); res.end('missing ' + file); return; }
      const patched = html.split(CDN).join('/three/');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(patched);
    });
    return;
  }
  const fp = path.join(PUBLIC_DIR, url);
  if (!fp.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end(); return; }
  sendFile(res, fp);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`verify-server on http://127.0.0.1:${PORT}  (three.js -> ${THREE_DIR})`);
});
