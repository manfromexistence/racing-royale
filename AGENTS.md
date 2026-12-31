# AGENTS.md — Racing Royale (World Edition)

Guide for AI coding agents (Google AI Studio, Gemini CLI, etc.) working on this repo.
Goal: run the full 3D web app — vehicles, boats, plane, WASM physics — with **no
external drives and no Tauri build required**.

## What this project is

A self-contained Three.js (WebGPU) 3D driving/destruction game. The playable app is
**pure static files**:

- `public/index.html` — the web entry point (import map pins three.js from jsDelivr).
- `public/js/` — ES-module game code (`main.js` boots everything).
- `public/wasm/` — prebuilt Rust physics (`wasm_physics.js` + `wasm_physics_bg.wasm`), **tracked in git**.
- `public/models/<slug>/` — every vehicle/boat/plane GLB with its `meta.json` + `collider.json` (or `raw.glb`), **tracked in git**.
- `app/page.tsx` — optional Next.js wrapper that iframes `/index.html` (also what AI Studio previews).
- `src-tauri/` — optional desktop shell. **Never needed** to run the web app.

## How to run (agent checklist)

```bash
# Option A — static server (fastest, zero install beyond Node/Python)
npx serve public          # or: python3 -m http.server 8000 --directory public
# open http://localhost:3000/index.html   (use the port your server prints)
```

```bash
# Option B — Next.js wrapper (matches AI Studio preview)
npm install
npm run dev               # open the printed localhost URL
```

IMPORTANT: open `/index.html`, **not** the server root — `index.html` is the app.

### Verify it is fully working (all of these should be true)

1. No console errors and no 404s in the network tab.
2. Console shows `[wasm-physics] loaded: <N> colliders registered` — proves WASM physics.
3. The vehicle picker (`#fleet-picker`) lists ~28 road vehicles; switching to
   **CNG**, **Red Bull RB22**, **Auto Rickshaw**, **Zodiac** (boat mode) or
   **Boeing 787-9** (plane mode) loads the real GLB with no `Vehicle unavailable` tooltip.
4. `document.body.dataset.mode`, `window.__WASM_PHYSICS__` exist for scripted checks.

## 3D models — layout and rules

- Fleet manifest: `public/models/fleet.txt` (30 slugs, one per line).
- Smelt-optimized models: `public/models/<slug>/model.glb` + `meta.json` + `collider.json`.
- Original unprocessed imports: `public/models/<slug>/raw.glb` (loader picks `raw.glb` for slugs flagged `raw: true` in `public/js/vehicle-fleet.js`).
- Loader: `public/js/vehicle-fleet.js` fetches **relative web URLs** resolved from
  `import.meta.url` (`../models/<id>/…`). Works on any static server, any subpath,
  and in Tauri. **Do not** reintroduce absolute paths (`http://fleet.localhost/`,
  `F:/`, `D:/`, or drive letters) — the repo must stay self-contained.
- Dhaka city extras live in `public/models/dhaka/` (see `manifest.json`);
  `public/models/dhaka/rickshaw.glb` and `cng.glb` are optional with procedural fallbacks.
- Largest file is `realistic-traditional-bangladeshi-rickshaw/model.glb` (~61 MB).
  **Guard: never stage any file ≥ 95 MB** (GitHub rejects ≥ 100 MB). If a new GLB is
  huge, smelt/optimize it first or report before committing.

## Do / don't

- DO keep `public/wasm/`, `public/models/`, `public/cities/`, `public/js/`, `public/index.html` tracked — they are runtime assets.
- DO NOT commit `public/city-apps/` (2.8 GB generated bundles, gitignored; the embedded-city loader handles their absence), `src-tauri/target/`, `wasm-physics/target/`, `node_modules/`, `.next/`, or root `*.png` captures.
- DO NOT edit `public/wasm/wasm_physics_bg.wasm` by hand. Rebuild with `npm run build:wasm` (needs Rust + wasm-pack); the JS arcade fallback keeps the game playable if WASM is missing.
- Model pipeline sources live outside this repo; treat `public/models/` as the single source of truth here.

## Troubleshooting

- Blank page / `[bootstrap error] Failed to fetch … main.js` → you opened the wrong URL (use `/index.html`) or a module 404; check `public/js/` files are served.
- Vehicles show "unavailable" → `/models/<slug>/model.glb` (or `raw.glb`) missing/404; verify `fleet.txt` slugs match folder names exactly.
- WASM console warning + arcade physics → `public/wasm/` missing; restore from git or run `npm run build:wasm`.
- Broken rendering in CI/headless → the game needs WebGL2/WebGPU; launch Chrome with `--enable-unsafe-webgpu --ignore-gpu-blocklist --use-angle=d3d11`.
