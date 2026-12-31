# HANDOFF — Superhero Flight · Telekinesis · Wall-Breach Interiors · Building Rip

## Hero 2 update

NYC starts in Walk. F or Flight takes off from the current position. Land to return to Walk or descend over water to swim. G or RMB grabs the taxi, street traffic or a building. R splits, E widens, Q narrows, and left click slams or throws. Open palm can enter Flight from Walk.

Surveyed buildings use temporary geometry cuts in facade-cut.js. One room per surveyed building is retained within the ten-room limit. Removing the room restores its triangles. Building release, slam and throw completion restore the source geometry. Other landmarks still use proxies. Street cars rejoin the spawn pool after landing. Highway traffic is separate.

The notes below describe the previous revision. Verification is CLI-only. The New York bundle uses public as its web root and limits dynamic city discovery to NYC. Other city forks have unresolved imports.

**Repo:** `G:\Racing Royale` → `https://github.com/manfromexistence/racing-royale` (public, branch `main`)
**Last commit:** `344be0b` — *"feat: superhero flight, telekinesis, wall-breach interiors, building rip with 3D woman avatar"*
**Status:** implemented + syntax-checked only. **NOT runtime-verified** — the user's hard rule forbade Playwright / screenshots / visual verification, so the author never launched the app. The user reports *"it didn't work"*. Your job: reproduce, find the actual failure(s), fix, verify manually or with allowed checks, commit + push.

---

## 0. Hard constraints (do not break)

- Pure **static web app** in `public/` (Three.js WebGPU via jsDelivr import map, prebuilt Rust WASM in `public/wasm/`). Must keep working when served with `npx serve public` / `python -m http.server --directory public` and inside Google AI Studio's Next.js wrapper (`app/page.tsx` iframes `/index.html`).
- **No `F:\` / `D:\` drive paths in runtime code.** All runtime assets are copied into `public/` and fetched via relative web URLs.
- Keep `.gitignore` as is (runtime assets tracked; `public/city-apps/`, `src-tauri/target/`, `wasm-physics/target/`, `node_modules/`, `.next/`, root `/*.png` ignored). **No staged file ≥ 95 MB** (GitHub hard limit 100 MB; current largest ~61 MB).
- Bump the import-map `?v=` cache busters in `public/index.html` whenever you change a module that is listed there (`main.js`, `controllers.js`, `destruction-system.js`, `vehicle-fleet.js`, …). Current tag: `20261231-hero1`.
- If the user again forbids visual verification, respect it; otherwise use the smoke test in §7.

## 1. How to run / test

```bash
cd G:/Racing Royale
npm install                # only needed for Next wrapper (AI Studio parity)
npm run dev                # Next.js on 0.0.0.0:3000  → open http://127.0.0.1:3000/index.html
# OR zero-build static:
python -m http.server 8143 --bind 127.0.0.1 --directory public   # → http://127.0.0.1:8143/index.html
```
Note: on this machine another app squats on IPv6 `[::1]:3000`; use `127.0.0.1:3000` explicitly.
Syntax check (ESM): `node --input-type=module --check < public/js/<file>.js`
Dev console handles: `window.__NYC_SIM__` → `{ scene, renderer, cameraSystem, controllerManager, trafficSystem, destructionSystem, telekinesis, cityBlocks, allColliders, … }`, `window.__WASM_PHYSICS__`.

## 2. The original request (checklist to satisfy)

1. **Load & rig a 3D woman** from `D:\multiverse` via GLTFLoader, normalize to ~1.70 m, bottom-center pivot, preserve PBR + skeleton; **replace the default Walk/Swim/Fly player avatar**; keep Drive/Boat/Plane switching intact.
2. **Superhero Flight mode** (toggle via `Space` double-tap or a dedicated mode button alongside Walk/Drive/Boat/Plane): weighted banking driven by angular velocity (torso pitch forward with speed, bank shoulders+hips in turns, arms sweep back on `Shift` boost, hover upright with breathing/bob when stationary); speed FX (radial motion lines / FOV ramp) easing back; touch-down → Walk; hitting the Hudson → Swim.
3. **TelekinesisController** — Mouse + Keyboard by default, optional toggleable MediaPipe Hands webcam panel top-left (`Auto` / `Flight` / `Telekinesis`):
   - Hold **Right-Click** (or `G`): lock + levitate nearby **car** or **building** under the crosshair, with glowing reticle/tether from her outstretched hand.
   - **Mouse move + Scroll wheel**: move / pull / push the grabbed object in 3D.
   - **Left-Click** while holding: telekinetic throw at high velocity with collision impact + sparks/debris.
   - **`R`** while holding a building: split vertically into two halves; **`Q`/`E`** (or mouse drag) pull apart; **Left-Click** slam back together → massive pooled debris/dust burst.
4. **Wall-Breach Interior Rooms** in `destruction-system.js`: high-speed flight impact into a facade (or thrown car) carves/stamps a recessed 3D interior room (floor, ceiling, back/side walls, warm light, furniture silhouettes) at the impact point + pooled brick/glass debris, keeping 60 FPS.
5. Final report: woman model path + bones detected; files created/modified; controls cheat-sheet; 0 syntax errors.

## 3. What exists now (commit `344be0b`)

### Assets
- `public/models/characters/woman.glb` (1.4 MB) ← copied from
  `D:\multiverse_raw_assets\phase2\extracted\poly_City-Pack-kJqRAIGsw0\Animated Woman.glb`
  (D:\multiverse does not exist; multiverse lives at `G:\Dx\multiverse` and `D:\multiverse_raw_assets`).
  GLB facts: 1 skinned mesh, 1 908 tris, 1 skin, **41 joints** (`Hips, Spine, Spine1, Spine2, Neck, Head, Left/Right Shoulder, Arm, ForeArm, Hand, UpLeg, Leg, Foot`, Mixamo naming), **10 clips**: `Armature|Death, Idle, Jump, Jump2, PickUp, Punch, Running, SitIdle, Sitting, Walking`.

### New files
- **`public/js/superhero-woman.js`** — `loadWomanGLTF()` (multi-base + raw.githubusercontent fallback, `GLTFLoader.parseAsync`), `createWomanAvatar(gltf)` (SkeletonUtils.clone, 1.70 m normalize, bottom-center, `Idle/Walking/Running` weight blend, `Jump`/`Punch` one-shots, additive bone banking `applyBoneBanking()` applied **after** `mixer.update()`), `installWomanPlayer({ controllerManager })` → attaches one avatar to `entities.person.mesh` (removes the old pedestrian crowd, sets `person.useAraHuman = true`) and one to `entities.flight.mesh`; returns `{ update(dt, elapsed) }`.
- **`public/js/telekinesis.js`** — `TelekinesisController` (class): crosshair ray picking (`pickTarget()`), grab (`beginGrab()`), hold-follow + aim/wheel, `throwHeld()`, `toggleSplit()`, `slamHalves()`, thrown-object simulation (`_updateThrown`), tether `THREE.Line` + torus ring, DOM reticle/status, optional MediaPipe Hands (`enableHandTracking()` loads `@mediapipe/hands@0.4.1675469240` from jsDelivr, gestures in `_processHandGestures()`).

### Modified files
- **`public/js/controllers.js`**
  - `entities.flight = this.createFlightEntity()` (line ~422, def ~897): root `PlayerSuperhero` + contact shadow, state `{flying, swimming, pitch, roll, turnVel, speedFrac, _boostFlash, …}`.
  - `setFlight(flying)` (~940), `updateFlight(dt, elapsed)` (~955): thrust `cap = max(14, currentSpeedCap*0.62)`, turn-rate tracking, hover/ascend/descend, ground jump, sub-stepped `resolveHorizontalCollision(pos, 0.45, null, f)`, swim state in water (`isPointInWater`), touchdown → walk, banking targets.
  - `update()` dispatch (~2545) routes `'flight'` → `updateFlight`; pedestrian auto-walk skipped in flight mode.
  - `boostActiveEntity()` sets `_boostFlash` + `flying` for flight.
  - `resolveHorizontalCollision()` treats `flight` like aircraft for bounds (3 spots) so she can fly over water.
  - `poseCharacters()` hides pedestrian in flight mode; toggles `flight.mesh.visible` only when active.
  - `teleportActiveTo()` flight branch resets y/velocities/flying.
- **`public/js/destruction-system.js`**
  - `MAX_BREACH_ROOMS = 10`; `breachWallInterior(x, y, z, nx, nz, opts)` (~3198): pooled recessed room (floor/ceiling/back+side walls, emissive warm panel + lamp, desk/chair/bookshelf, broken lintel/jambs), ring-buffer pool, reuses `spawnDebrisBurst`, `_spawnSparkStreaks`, `_spawnVolumetricPlume`; `this._breachMats` created once.
  - `onBuildingCollision()` (~3742) calls `breachWallInterior` when `impact >= 8 && (mode === 'flight' || entity?._tkThrown)`.
- **`public/js/main.js`**
  - imports (`installWomanPlayer`, `TelekinesisController`), `installWomanPlayer({ controllerManager })` (~220) replaces old `installAraPlayer` call, `new TelekinesisController({...})` (~353), added to `window.__NYC_SIM__`.
  - Loop: FOV ramp `baseFov + speedFrac*20` + `#flight-lines` opacity (~1260-1272), `womanPlayer?.update(dt, elapsed)`, `telekinesis.update(dt, elapsed)`.
  - Keys: `KeyF` toggles flight ↔ person (~987); `Space` double-tap (<330 ms) enters flight + `setFlight(true)` from person, toggles `setFlight(!flying)` in flight (~1035).
  - Gamepad cycle array includes `'flight'`; `controlHints.flight` added.
- **`public/index.html`** — `#i-flight` symbol, `#mode-flight` button (`data-mode="flight"`, label "Flight", kbd F), `#flight-lines` overlay, `#tk-reticle`, `#tk-panel` (status, hand state, `#tk-webcam-toggle`, `[data-hand-mode]` Auto/Flight/Telekinesis), import-map `?v=20261231-hero1`.
- **`public/css/style.css`** — `#flight-lines` (repeating-conic-gradient radial streaks), `#tk-reticle` (+ `.locked` cyan glow), `.tk-panel` / `.tk-btn` styles.

## 4. Known limitations / unverified assumptions (read first!)

1. **Nothing was executed.** All of §3 was written blind and only passed `node --input-type=module --check`. Expect at least one real runtime bug.
2. **Woman model facing/scale/axes are assumed, not seen.** Mixamo-style rigs normally face +Z (game heading 0 = +Z); `Box3` normalization to 1.70 m should hold because the Armature node carries the 0.01 scale. Bone local axes for `addBoneRot` (Spine/Shoulder/Arm/UpLeg…) were guessed from Mixamo convention — banking may rotate in the wrong direction or look broken; adjust signs/axes in `applyBoneBanking()` (superhero-woman.js:194).
3. **Only the player's taxi (`entities.car`) is a grabbable "car".** Traffic cars are `InstancedMesh` batches (`traffic.js` `cars[]` records have no per-car Object3D), so they are not telekinesis targets.
4. **Buildings are static merged batches** (buildings.js `surveyedBuckets` → merged meshes) — the real mesh cannot be hidden/moved. Grabbing a building spawns a **proxy chunk** (two `BoxGeometry` halves, footprint from the collider, height `min(22, rec.height*0.55)`, color `rec.facadeColor`) at the building base; the original building stays visible underneath. This is a deliberate compromise, not a bug, but may be what the user perceives as "not working" if they expected the real building to lift.
5. **`pickTarget()` building filter** requires `c.buildingRecord || c._landmarkSlices` and `(c.maxY||0) >= 8`; `c.obb` colliders are skipped. If nothing locks, check what `cm.nearColliders()` actually returns for a given camera position.
6. **Room recess direction**: `breachWallInterior` places the room at the hit point rotated `atan2(nx, nz)` with the box extending along local **-Z**; it assumes `nx,nz` from `onBuildingCollision` point *out* of the facade toward the entity (true for `resolveHorizontalCollision` push-out normals). If rooms poke out of walls, flip the local Z offsets.
7. **Wall-breach trigger thresholds**: flight needs `impact >= 8` (impact = `max(vn, effectiveVn)` from `resolveHorizontalCollision`; for flight `effectiveVn = vn`) and passes the 85 ms `_lastBuildingFxMs` throttle. Default flight speed 80 mph → `cap ≈ 22 m/s`, so head-on hits qualify; glancing hits may not.
8. **Scene matrix pitfall**: `main.js` sets `scene.matrixWorldAutoUpdate = false` after startup; only `dynamicRoots` get `updateMatrixWorld()` each frame (includes `destructionSystem.group`, every `entity.mesh`). Anything else added to `scene` later must call `updateMatrixWorld(true)` itself — telekinesis chunk does; tether/ring do; breach rooms do once at creation.
9. **Telekinesis event capture**: window **capture** listeners (`contextmenu`, `pointerdown`, `wheel`, `keydown`) try to pre-empt `cameras.js` canvas pointerdown (orbit drag), `main.js` `KeyG` horn / `KeyR` repair, and `controllers.js` `KeyQ/KeyE`. Verify this actually works in a real browser (registration order, `stopPropagation` vs `stopImmediatePropagation`, `passive:false` on wheel).
10. **`touch-controls.js` `setMode('flight')` returns early** (no touch UI for flight) — fine on desktop, mobile has no flight buttons.
11. **`cameras.js` has no `flight` special case** — chase uses `cameraTargetOffset (0,0.9,0)` + default `lookUpBias 1.55` → look target ~2.45 m above her feet; `minCamY 0.65` is fine at altitude. POV eye 1.68 m. Tune in `createFlightEntity()` if framing is off.
12. **No motion-blur / particle motion lines** — speed lines are a CSS overlay only; FOV ramp is applied in main loop, resets when leaving flight.
13. **Webcam panel** loads MediaPipe from CDN at click time; if CDN blocked it logs a warning and stays on Mouse+Keyboard (by design).
14. **Old `public/js/ara-player.js` still exists but is no longer imported** by `main.js` (the woman replaced the ARA Soldier as the Walk avatar). `controllers.js` still contains the `useAraHuman` hooks — harmless.

## 5. Prioritized debug checklist (start here)

1. **Open DevTools console first.** Any red error at boot is the answer. Common suspects if the whole game is blank: a typo/undefined in `main.js` init path, `TelekinesisController` constructor DOM lookups, or `installWomanPlayer` (async — logs `[woman] model loaded:` then `[woman] player avatar installed:` or `[woman] avatar unavailable`).
2. **Woman visible?** In Human mode (key `1`) the player should be the woman (check `__NYC_SIM__.controllerManager.entities.person.womanAvatar`). In Flight mode (`F`) check `entities.flight.womanAvatar` and `entities.flight.mesh.visible`. If T-pose/invisible: inspect `createWomanAvatar` normalize step and `SkeletonUtils.clone` (needs `gltf.scene` with skeleton; clip names resolved after `split('|').pop()`).
3. **Flight controls?** `selectMode('flight')` → `controllerManager.activeMode === 'flight'`. `updateFlight` reads `this.keys` (forward/backward/left/right/up/down) — verify keyboard bindings still drive `keys` in flight mode; `Space` is `keys.up` so holding Space ascends and double-tap toggles `setFlight` (watch the `lastSpaceTap` 330 ms window in main.js).
4. **Telekinesis target lock?** Aim crosshair at the taxi parked near spawn or at a building; `window.__NYC_SIM__.telekinesis.target` should be non-null and `#tk-reticle` gets `.locked`. If always null: `pickTarget()` — check `cm.nearColliders()` result, car sphere radius 3.4 m, building filters.
5. **Throw / split / slam?** While holding: LMB → `primaryAction()`; `R` on building → `toggleSplit()`; `Q/E` adjust `held.sep`; LMB with split → `slamHalves()`.
6. **Wall-breach?** Fly fast (hold W, Shift boost) straight into a facade at ground/any height; expect `BreachInteriorRoom` group added under `destructionSystem.group` (`__NYC_SIM__.destructionSystem._breachRooms.length`). If nothing: log `onBuildingCollision` arguments and whether the `impact >= 8` / throttle gates pass.
7. **FPS**: all FX are pooled (`MAX_BREACH_ROOMS=10`, existing debris/spark/plume pools) — if perf tanks, the culprit is likely the skinned woman (`frustumCulled=false`, 2 instances) or per-frame `pickTarget()` allocations, not the FX.

## 6. Quick smoke test (if allowed)

```js
// paste in DevTools on http://127.0.0.1:8143/index.html after load
const S = window.__NYC_SIM__;
console.log('mode', S.controllerManager.activeMode, 'woman', !!S.controllerManager.entities.person.womanAvatar,
  'flightMesh', !!S.controllerManager.entities.flight, 'tk', !!S.telekinesis);
// flight
document.getElementById('mode-flight').click();               // or press F
S.controllerManager.setFlight(true);
console.log('flight state', S.controllerManager.entities.flight.flying, 'avatar', !!S.controllerManager.entities.flight.womanAvatar);
// telekinesis probe
S.telekinesis.target = S.telekinesis.pickTarget(); console.log('tk target', S.telekinesis.target?.type);
// wall breach probe (forced)
S.destructionSystem.breachWallInterior(0, 6, 40, 0, 1, { speed: 20 });
console.log('breach rooms', S.destructionSystem._breachRooms.length);
```

## 7. House rules for the next commit

- Commit style: `feat:`/`fix:` summary line, bullet body; push to `origin main`.
- Bump `?v=` in `public/index.html` for every changed module listed in the import map.
- Keep `public/models/characters/woman.glb` and the fleet models tracked; do not add binaries > 95 MB.
- Update `AGENTS.md` / this `HANDOFF.md` if behaviour changes materially.
