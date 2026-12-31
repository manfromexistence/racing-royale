import * as THREE from 'three/webgpu';
import { pass, mrt, output, normalView, positionView, metalness, roughness, vec2, smoothstep } from 'three/tsl';
import { ssr } from 'three/addons/tsl/display/SSRNode.js';
import { createPostProcessing } from './post-processing.js';
import { ClusteredLighting } from 'three/addons/lighting/ClusteredLighting.js';
import { getLocationLabel, isTypingInField, ROADS, NYC_LANDMARKS, TELEPORT_LOCATIONS, streetZ, ISLAND_BOUNDS } from './city-config.js';
import { buildCityGrid } from './city-grid.js';
import { buildBoroughs } from './boroughs.js';
import { buildLandmarks } from './landmarks.js';
import { buildCityBlocks } from './buildings.js';
import { buildStreetDetails } from './street-details.js';
import { createTrafficSystem, createHighwayTraffic } from './traffic.js';
import { buildRoadPaint } from './road-paint.js';
import { ThirdPersonControllerManager, SPEED_PRESETS } from './controllers.js';
import { installFleet } from './vehicle-fleet.js';
import { TouchControls } from './touch-controls.js';
import { GamepadControls } from './gamepad-controls.js';
import { CameraSystem, CAMERA_PRESETS } from './cameras.js';
import { LightingSystem } from './lighting.js';
import { NYCMapSystem } from './nyc-map.js';
import { setupSceneCulling, updateSceneCulling } from './scene-culling.js';
import { CityAudioSystem } from './audio-system.js';
import { DestructionSystem } from './destruction-system.js';
import { installWomanPlayer } from './superhero-woman.js';
import { TelekinesisController } from './telekinesis.js';
import { Hero } from './hero.js';
import { initWasmPhysics } from './wasm-physics-bridge.js';
import { WasmDestructionBridge } from './wasm-destruction.js';
import { SkidMarks } from './skid-marks.js';
import { createWaterSurface } from './water-surface.js';
import { createFireplaceSurface } from './fireplace.js';
import { invoke } from './vendor/tauri-api/api/core.js';

// Isolated atomic physics / chemistry testbed. The city geometry, destruction
// system, TSL materials and cameras stay; only traffic/crowds are gated out.
const TESTBED = false;
globalThis.MULTIVERSE_TESTBED = TESTBED;
const TEST_PAD = { x: 2500, z: 0, size: 420 };
const VIEW_PARAMS = new URLSearchParams(location.search);
const RENDER_SCALE = Number(VIEW_PARAMS.get('scale')) || 0.75;
const SPIN_TEST = VIEW_PARAMS.get('spin') === '1';
const IS_DHAKA = VIEW_PARAMS.get('city') === 'dhaka';

// Application setup, shader warm-up and frame loop.

async function initApp() {
  const container = document.getElementById('canvas-container');
  const loadingOverlay = document.getElementById('loading-overlay');
  const loadingStatus = document.getElementById('loading-status');
  const loadingTrack = loadingOverlay ? loadingOverlay.querySelector('.loader-track') : null;
  const loadingFill = document.getElementById('loading-progress');
  // Only shader compilation has measurable progress; other stages use the sweeping bar.
  const setLoadingProgress = (p) => {
    if (!loadingFill) return;
    if (loadingTrack) loadingTrack.classList.remove('is-indeterminate');
    loadingFill.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
  };

  async function showLoadingStage(message) {
    if (loadingStatus) loadingStatus.textContent = message;
    if (loadingTrack) loadingTrack.classList.add('is-indeterminate');
    if (document.hidden) return;
    // Let the label paint before synchronous work. The timeout also lets hidden tabs keep loading.
    await new Promise((resolve) => {
      const timeout = setTimeout(resolve, 100);
      requestAnimationFrame(() => {
        clearTimeout(timeout);
        setTimeout(resolve, 0);
      });
    });
  }

  await showLoadingStage('Initializing graphics...');

  // 1. Initialize Three.js WebGPURenderer with 32-bit float reversedDepthBuffer
  const renderer = new THREE.WebGPURenderer({
    antialias: true,
    powerPreference: 'high-performance',
    reversedDepthBuffer: true
  });
  renderer.setPixelRatio(1.0);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.lighting = new ClusteredLighting(256, 32, 28, 48);
  container.appendChild(renderer.domElement);

  // Start-up phase timings (logged once as "[init] ...") to keep load-time regressions traceable
  let initTimings = [];
  let initMark = performance.now();
  const markInit = (label) => {
    const now = performance.now();
    initTimings.push(`${label} ${Math.round(now - initMark)}ms`);
    initMark = now;
    invoke('dev_report_state', {
      json: JSON.stringify({ schemaVersion: 1, initLabel: label, reportedAtMs: Date.now(), ready: false }),
    }).catch(() => {});
  };

  await renderer.init();
  const gl = renderer.backend?.gl;
  const debugInfo = gl ? gl.getExtension('WEBGL_debug_renderer_info') : null;
  const gpuRendererStr = [
    gl ? gl.getParameter(gl.RENDERER) : '',
    gl && debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : ''
  ].join(' ');
  const isSoftwareRenderer = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(gpuRendererStr);
  if (isSoftwareRenderer) {
    renderer.setPixelRatio(0.5);
  } else {
    renderer.setPixelRatio(RENDER_SCALE);
  }
  markInit('renderer');

  // 2. Scene, atmosphere and lighting
  await showLoadingStage('Creating sky and environment lighting...');
  const scene = new THREE.Scene();
  const lightingSystem = new LightingSystem(scene, renderer);
  markInit('lighting');

  // 3. Build Manhattan Geography, Iconic Landmarks, Blocks, Street Details & Traffic
  await showLoadingStage('Building streets, parks and waterfronts...');
  const cityGrid = buildCityGrid(scene);
  markInit('cityGrid');
  await showLoadingStage('Building bridges and surrounding boroughs...');
  const boroughs = IS_DHAKA ? { colliders: [] } : buildBoroughs(scene, { sidewalks: cityGrid.sidewalks });
  markInit('boroughs');
  await showLoadingStage('Building landmarks...');
  const { colliders: landmarkColliders } = buildLandmarks(scene);
  markInit('landmarks');
  await showLoadingStage('Generating building footprints and facades...');
  const cityBlocks = buildCityBlocks(scene, landmarkColliders);
  markInit('blocks');
  const allColliders = [...landmarkColliders, ...cityBlocks.colliders, ...boroughs.colliders, ...(cityGrid.colliders || [])];

  await showLoadingStage('Placing trees, streetlights and street furniture...');
  const streetDetails = buildStreetDetails(scene, allColliders);
  markInit('streetDetails');
  await showLoadingStage('Preparing traffic and pedestrian routes...');
  let trafficSystem;
  let highwayTraffic;
  if (TESTBED) {
    // No vehicles, traffic, ambient crowds or pedestrians are created at all.
    trafficSystem = {
      group: new THREE.Group(),
      network: { edges: [], nodes: [] },
      sidewalks: [],
      footprints: [],
      signalIntersections: [],
      setDestructionSystem() {},
      update() {}
    };
    highwayTraffic = { group: new THREE.Group(), update() {} };
    scene.add(trafficSystem.group, highwayTraffic.group);
  } else {
    // Buildings turned along non-grid streets have oriented colliders whose world bounds reach past their lots: they stay
    // inside the property line anyway, so the road network (lanes & sidewalks) doesn't need them.
    // Elevated building sections that clear even a bus don't obstruct ground traffic.
    trafficSystem = createTrafficSystem(scene, cityGrid.sidewalks, [
      ...cityGrid.footprints,
      ...streetDetails.footprints,
      ...allColliders.filter((c) => !c.obb && (c.minY ?? 0) < 3.5)
    ], streetDetails.signalIntersections);
    // Dhaka has no NYC waterfront highway lanes: skip the empty instanced highway fleet.
    highwayTraffic = cityGrid.highwayLanes && cityGrid.highwayLanes.length
      ? createHighwayTraffic(scene, cityGrid.highwayLanes)
      : { group: new THREE.Group(), cars: [], update() {} };
  }
  markInit('traffic');
  if (!TESTBED) {
    await showLoadingStage('Adding road markings...');
    buildRoadPaint(scene, trafficSystem.network, cityGrid.roadPaint);
  }
  markInit('roadPaint');

  // 4. Initialize Third-Person Controllers (Person, Car, Cyclist, Helicopter) & Multi-Camera System
  await showLoadingStage('Preparing player, vehicles and controls...');
  const controllerManager = new ThirdPersonControllerManager(scene, allColliders);
  // Park the taxi at its normal location, then start NYC on foot.
  // (Saved player state is still persisted, but startup intentionally ignores it for now.)
  if (!TESTBED) {
    controllerManager.setMode('car');
    if (IS_DHAKA) {
      // Spawn on Shahid Minar Road facing the Central Shaheed Minar plaza (origin of the Dhaka frame).
      controllerManager.teleportActiveTo(-56, -46.5, Math.atan2(56, 46.5));
    } else {
      controllerManager.teleportActiveTo(
        (ISLAND_BOUNDS.minX + ISLAND_BOUNDS.maxX) * 0.5,
        (ISLAND_BOUNDS.minZ + ISLAND_BOUNDS.maxZ) * 0.5,
        0
      );
      controllerManager.setMode('person');
    }
  }

  if (TESTBED) {
    // Clean open test pad in the existing world, east of Manhattan: no city
    // clutter, just a flat deck, subtle markers and the real sky/sun lighting.
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x707c82, roughness: 0.95, metalness: 0 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(TEST_PAD.size, 0.6, TEST_PAD.size), deckMat);
    deck.position.set(TEST_PAD.x, 0.3, TEST_PAD.z);
    deck.receiveShadow = true;
    deck.name = 'AtomicTestPad';
    scene.add(deck);
    const markerMat = new THREE.MeshStandardMaterial({ color: 0xf2d06b, roughness: 0.8 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const mark = new THREE.Mesh(new THREE.TorusGeometry(5, 0.18, 6, 32), markerMat);
      mark.rotation.x = Math.PI / 2;
      mark.position.set(TEST_PAD.x + Math.cos(a) * 120, 0.68, TEST_PAD.z + Math.sin(a) * 120);
      scene.add(mark);
    }
    controllerManager.setMode('person');
    controllerManager.teleportActiveTo(TEST_PAD.x + 2.5, TEST_PAD.z, Math.PI, 0.9);
    // Nudge the avatar off the barrier so the pool ahead is unobstructed.
    const spawn = controllerManager.getActiveEntity()?.position;
    if (spawn) controllerManager.teleportActiveTo(spawn.x + 6, spawn.z - 3, Math.PI, 0.9);
  }

  // 3D woman player avatar (Walk + Superhero Flight + Swim), replacing the default pedestrian.
  let womanPlayer = null;
  installWomanPlayer({ controllerManager })
    .then((player) => {
      womanPlayer = player;
      if (player) console.log('[woman-player] active:', player.source);
    })
    .catch((e) => console.warn('[woman-player] failed, keeping fallback:', e));

  function savePlayerState() {
    try {
      const entities = Object.fromEntries(Object.entries(controllerManager.entities).map(([mode, entity]) => [mode, {
        x: entity.position.x, y: entity.position.y, z: entity.position.z, heading: entity.heading,
        damage: Math.round((entity.damage || 0) * 10) / 10
      }]));
      localStorage.setItem('nyc-player-state', JSON.stringify({ version: 1, activeMode: controllerManager.activeMode, entities }));
    } catch { /* Storage may be disabled or full. */ }
  }

  const cameraSystem = new CameraSystem(renderer.domElement, controllerManager);
  let dhakaRuntime = null;
  if (IS_DHAKA) {
    try {
      const { initDhakaRuntime } = await import('./dhaka-runtime.js');
      dhakaRuntime = await initDhakaRuntime({ scene, controllerManager, trafficSystem });
    } catch (err) {
      console.warn('[dhaka] vehicle runtime unavailable:', err);
    }
  }
  const touchControls = new TouchControls(controllerManager);
  const reportStartupError = (error) => {
    console.error('[startup]', error);
    invoke('dev_report_state', {
      json: JSON.stringify({ schemaVersion: 1, startupError: String(error?.stack || error), reportedAtMs: Date.now() }),
    }).catch(() => {});
  };
  window.addEventListener('error', (event) => reportStartupError(event.error || event.message));
  window.addEventListener('unhandledrejection', (event) => reportStartupError(event.reason));
  // Water pool + fireplace portal stay in the codebase but are hidden for now:
  // they spawned directly ahead of the player and are not part of this experience yet.
  const SHOW_WATER_AND_FIRE = false;
  const water = SHOW_WATER_AND_FIRE
    ? createWaterSurface({ scene, renderer, cameraSystem, controllerManager })
    : {
        group: new THREE.Group(),
        dragging: false,
        ready: Promise.resolve(),
        update() {},
        renderAfter() {},
      };
  const fireplace = SHOW_WATER_AND_FIRE
    ? createFireplaceSurface({ renderer, parent: water.group, camera: cameraSystem.camera })
    : {
        group: new THREE.Group(),
        ready: Promise.resolve(),
        active: false,
        enter: async () => {},
        exit() {},
        update() {},
        resize() {},
        renderFullscreen() {},
      };
  const soundButton = document.getElementById('btn-sound');
  const audioSystem = new CityAudioSystem({ controllerManager, trafficSystem, highwayTraffic, streetDetails }, {
    onStateChange: updateSoundButton
  });
  // Sound is enabled by default at 5% volume.
  audioSystem.setEnabled(true);
  audioSystem.setVolume(0.05);
  function updateSoundButton() {
    if (!soundButton) return;
    soundButton.disabled = !audioSystem.supported;
    soundButton.setAttribute('aria-pressed', String(audioSystem.enabled));
    soundButton.setAttribute('aria-label', audioSystem.enabled ? 'Mute sound' : 'Enable sound');
    soundButton.title = audioSystem.supported ? `${audioSystem.enabled ? 'Mute' : 'Enable'} sound [N]` : 'Web Audio is unavailable';
    soundButton.querySelector('use').setAttribute('href', audioSystem.enabled ? '#i-sound' : '#i-sound-off');
  }
  soundButton?.addEventListener('click', () => audioSystem.setEnabled(!audioSystem.enabled));
  updateSoundButton();
  // pagehide also covers navigation away on mobile; preserve the context across back-forward cache restores.
  window.addEventListener('pagehide', (event) => {
    savePlayerState();
    if (!event.persisted) audioSystem.dispose();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) savePlayerState(); });
  markInit('controllers');

  // Island-wide static geometry: chunk & distance-cull the small props, shadow stand-ins for the big casters
  // (scene-culling.js)
  await showLoadingStage('Preparing scene visibility and shadows...');
  const cullingRoots = ['ManhattanCityGrid', 'ManhattanCityBlocks', 'ManhattanStreetDetails', 'ManhattanLandmarks', 'Boroughs', 'RoadMarkings']
    .map((name) => scene.getObjectByName(name))
    .filter(Boolean);
  try {
    setupSceneCulling(scene, cullingRoots, lightingSystem.sunLight.shadow);
  } catch (err) {
    console.warn('[setupSceneCulling skipped]', err);
  }

  // Physics-based Destruction System for props, trees, streetlamps, buildings, vehicles, and mutual damage
  await showLoadingStage('Initializing destruction and effects...');
  const destructionSystem = new DestructionSystem(
    scene,
    streetDetails,
    (kind, x, y, z, speed) => {
      audioSystem.crash({
        a: controllerManager.getActiveEntity(),
        b: { kind },
        kind,
        x,
        y,
        z,
        speed
      });
      const activePos = controllerManager.getActiveEntity()?.position;
      if (activePos) {
        const dist = Math.hypot(activePos.x - x, activePos.z - z);
        if (dist < 55) {
          const distFalloff = Math.max(0, 1 - dist / 55);
          const kindMult = kind === 'building' ? 0.045 : kind === 'vehicle' ? 0.038 : 0.025;
          cameraSystem.addTrauma(Math.min(1.0, (speed * kindMult + 0.15) * distFalloff));
        }
      }
    },
    cityBlocks,
    allColliders
  );
  destructionSystem.cameraSystem = cameraSystem;
  controllerManager.destructionSystem = destructionSystem;
  const hero = new Hero(controllerManager, cameraSystem, destructionSystem, trafficSystem, allColliders, ISLAND_BOUNDS.waterLevel, selectMode);
  controllerManager.hero = hero;
  trafficSystem.setDestructionSystem(destructionSystem);
  const skidMarks = new SkidMarks(scene, controllerManager);

  // Telekinesis (Mouse + Keyboard primary, optional MediaPipe Hands webcam panel)
  const telekinesis = new TelekinesisController({
    scene,
    camera: cameraSystem.camera,
    cameraSystem,
    controllerManager,
    destructionSystem,
    cityBlocks,
    allColliders,
    trafficSystem
  });

  // Rust/WASM physics core: Pacejka vehicle solver + collider spatial hash + destruction debris.
  // Falls back to the JS arcade kernel if the wasm package failed to load.
  await showLoadingStage('Loading physics engine...');
  const wasmPhysics = await initWasmPhysics(allColliders);
  let wasmDestruction = null;
  if (wasmPhysics) {
    try {
      wasmDestruction = new WasmDestructionBridge(wasmPhysics, destructionSystem);
      controllerManager.physicsWorld = wasmPhysics;
      const carEnt = controllerManager.entities.car;
      wasmPhysics.resetVehicle(carEnt.position.x, carEnt.position.z, carEnt.heading);
      // Debug handles for the dev console / headless verification
      window.__WASM_PHYSICS__ = wasmPhysics;
      window.__WASM_DESTRUCTION__ = wasmDestruction;
    } catch (err) {
      console.warn('[wasm-destruction] unavailable, continuing with JS physics:', err);
      controllerManager.physicsWorld = null;
      wasmDestruction = null;
    }
  }
  // Keep player vehicles/characters at 100% Health (invincible for testing collisions)
  for (const ent of Object.values(controllerManager.entities)) {
    ent.damage = 0;
    ent.integrity = 100;
    ent.isWrecked = false;
    delete ent._savedDamage;
  }

  // Initialize static world matrices once, including the chunks and shadow proxies created above.
  // Crowd, tree and building-detail animation changes instance/pose buffers, not Object3D transforms.
  const dynamicRoots = [
    trafficSystem.group,
    highwayTraffic.group,
    destructionSystem.group,
    skidMarks.mesh,
    water.group,
    scene.getObjectByName('StoreClusteredLights'),
    scene.getObjectByName('StreetClusteredLights'),
    ...Object.values(controllerManager.entities).map((entity) => entity.mesh),
    controllerManager.entities.cyclist.helmet
  ].filter(Boolean);
  await showLoadingStage('Finalizing world geometry...');
  scene.updateMatrixWorld(true);
  scene.matrixWorldAutoUpdate = false;
  markInit('culling');

  // On WebGPU, small static InstancedMeshes (<= 1000 instances) keep their matrices in uniform buffers that three.js
  // re-uploads on every draw of every pass (~2.5 MB/frame with the shadow cascades, stalling the GPU queue).
  // Dynamic instanced groups (traffic, highway, destruction pools, streamed building detail) update their counts and
  // partial ranges every frame and must keep standard InstancedBufferAttribute.
  const dynamicInstancedRoots = new Set([
    trafficSystem.group,
    highwayTraffic.group,
    destructionSystem.group,
    skidMarks.mesh,
    cityBlocks.group
  ].filter(Boolean));
  const isInsideDynamicRoot = (obj) => {
    let cur = obj;
    while (cur) {
      if (dynamicInstancedRoots.has(cur)) return true;
      cur = cur.parent;
    }
    return false;
  };
  if (renderer.backend.isWebGPUBackend && typeof THREE.StorageInstancedBufferAttribute === 'function') {
    try {
      scene.traverse((object) => {
        if (
          object.isInstancedMesh &&
          !isInsideDynamicRoot(object) &&
          object.instanceMatrix?.array?.length &&
          !object.instanceMatrix.isStorageInstancedBufferAttribute
        ) {
          object.instanceMatrix = new THREE.StorageInstancedBufferAttribute(object.instanceMatrix.array, 16);
        }
      });
    } catch (err) {
      console.warn('[StorageInstancedBufferAttribute skipped]', err);
    }
  }

  // 5. TSL RenderPipeline with Half-Res Screen Space Reflections (SSRNode), Bloom & Filmic Toning
  await showLoadingStage('Setting up visual effects, map and interface...');
  // FAST PATH (default): the water/road materials already generate the skyline
  // reflections analytically in tsl-materials.js, so the full-screen MRT + SSR
  // chain is pure render-target bandwidth on integrated GPUs.
  const FAST_RENDER = true;
  const usePostPipeline = !isSoftwareRenderer && !FAST_RENDER;
  let scenePass = null;
  let sceneMRT = null;
  let renderPipeline = null;
  let colorGrade = null;
  if (usePostPipeline) {
  scenePass = pass(scene, cameraSystem.camera);
  scenePass.renderTarget.storeMultisampledColorBuffer = false;
  const ssrFade = smoothstep(320.0, 150.0, positionView.z.negate());
  const maxSSRRoughness = 0.72;
  const sceneMRT = mrt({
    output: output,
    normal: normalView,
    metalRough: vec2(roughness.lessThan(maxSSRRoughness).select(metalness.mul(ssrFade), 0), roughness)
  });
  sceneMRT.setBlendMode('normal', new THREE.BlendMode(THREE.MaterialBlending));
  sceneMRT.setBlendMode('metalRough', new THREE.BlendMode(THREE.MaterialBlending));
  scenePass.setMRT(sceneMRT);

  const scenePassColor = scenePass.getTextureNode('output');
  const scenePassDepth = scenePass.getTextureNode('depth');
  const scenePassNormal = scenePass.getTextureNode('normal');
  const scenePassMetalRough = scenePass.getTextureNode('metalRough');

  const ssrPass = ssr(scenePassColor, scenePassDepth, scenePassNormal, {
    metalnessNode: scenePassMetalRough.r,
    roughnessNode: scenePassMetalRough.g,
    camera: cameraSystem.camera
  });
  ssrPass.resolutionScale = isSoftwareRenderer ? 0.25 : 0.38;
  ssrPass.blurQuality = 1;
  ssrPass.maxDistance.value = isSoftwareRenderer ? 10 : 34;
  ssrPass.thickness.value = 0.85;
  ssrPass.quality.value = isSoftwareRenderer ? 0.1 : 0.22;
  ssrPass.binaryRefine = !isSoftwareRenderer;
  ssrPass.intensity.value = isSoftwareRenderer ? 0.0 : 0.48;
  ssrPass.screenEdgeFadeBlack = true;

  const reflectionMask = scenePassMetalRough.r.greaterThan(0).select(smoothstep(maxSSRRoughness, 0.55, scenePassMetalRough.g), 0);
  const reflections = ssrPass.mul(reflectionMask);
  colorGrade = createPostProcessing(renderer, scenePassColor, reflections);
  renderPipeline = new THREE.RenderPipeline(renderer, colorGrade.outputNode);
  } else {
    // Single-pass path keeps ACES filmic toning in the renderer itself.
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
  }
  let useDirectRenderFallback = false;
  const renderFrame = () => {
    if (renderPipeline && !useDirectRenderFallback) {
      try {
        renderPipeline.render();
        return;
      } catch (err) {
        console.warn('[renderPipeline fallback to direct render]', err);
        useDirectRenderFallback = true;
      }
    }
    renderer.render(scene, cameraSystem.camera);
  };

  const renderWorldFrame = () => {
    renderFrame();
    water.renderAfter();
  };

  window.__NYC_SIM__ = {
    scene,
    renderer,
    cameraSystem,
    controllerManager,
    trafficSystem,
    highwayTraffic,
    destructionSystem,
    telekinesis,
    cityBlocks,
    allColliders,
    dhakaRuntime,
    isDhaka: IS_DHAKA,
    engine: IS_DHAKA ? 'nyc-full-dhaka-osm' : 'nyc-full',
    renderFrame,
    setRenderScale: (v) => renderer.setPixelRatio(Math.max(0.5, Math.min(1, Number(v) || RENDER_SCALE)))
  };

  // Clean GPU/audio disposal contract used by the City Switcher before reloading another city.
  window.__RRA_DISPOSE_CITY__ = () => {
    try { renderer.setAnimationLoop(null); } catch { /* ignore */ }
    const geos = new Set(), mats = new Set(), textures = new Set();
    scene.traverse((obj) => {
      if (obj.geometry) geos.add(obj.geometry);
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of list) {
        if (!m) continue;
        mats.add(m);
        for (const key of Object.keys(m)) {
          const v = m[key];
          if (v && v.isTexture) textures.add(v);
        }
      }
    });
    for (const t of textures) t.dispose?.();
    for (const m of mats) m.dispose?.();
    for (const g of geos) g.dispose?.();
    try { audioSystem.dispose?.(); } catch { /* ignore */ }
    try { renderer.dispose?.(); } catch { /* ignore */ }
    window.__RRA_DISPOSE_STATS__ = {
      city: IS_DHAKA ? 'dhaka' : 'nyc', geometries: geos.size, materials: mats.size,
      textures: textures.size, rendererDisposed: true
    };
  };



  // Dhaka (World Edition): rebuild the teleport popover with the real OSM Dhaka landmarks.
  if (IS_DHAKA) {
    const tpPop = document.getElementById('teleport-popover');
    if (tpPop) {
      const title = tpPop.querySelector('.pop-title');
      if (title) title.textContent = 'Teleport in Dhaka';
      tpPop.replaceChildren(...(title ? [title] : []));
      const names = new Map(NYC_LANDMARKS.map((l) => [l.id, l]));
      const subs = {
        shaheedMinar: 'Dhaka University · Hero Spawn Plaza',
        curzonHall: 'DU · Red-brick Mughal Arches',
        tsc: 'Teacher-Student Centre',
        shahbagh: 'Kazi Nazrul Islam Ave · Square',
        ramna: 'Ramna Park & Lake',
        suhrawardy: 'Suhrawardy Udyan',
        nilkhet: 'Nilkhet Road · Book Market',
        palashi: 'Palashi Crossing · BUET',
        buet: 'BUET Campus',
        medical: 'Dhaka Medical College · Shahbagh'
      };
      for (const key of Object.keys(TELEPORT_LOCATIONS)) {
        const lm = names.get(key);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pop-item tp-btn';
        btn.setAttribute('data-teleport', key);
        const n = document.createElement('span');
        n.className = 'pop-name';
        n.textContent = lm ? lm.name : key;
        const sub = document.createElement('span');
        sub.className = 'pop-sub';
        sub.textContent = subs[key] || 'Dhaka';
        btn.append(n, sub);
        tpPop.appendChild(btn);
      }
    }
    const mapTitle = document.querySelector('.fullmap-title h2');
    if (mapTitle) mapTitle.textContent = 'Dhaka Street Atlas';
    document.title = 'Racing Royale — World Edition · Dhaka';
  }

  // 6. Wire UI Controls (Strictly using safe DOM APIs: textContent, classList, addEventListener)
  const modeButtons = document.querySelectorAll('[data-mode]');
  const cameraButtons = document.querySelectorAll('[data-camera]');
  const timeButtons = document.querySelectorAll('[data-time]');
  const teleportButtons = document.querySelectorAll('[data-teleport]');
  const hudToggleBtn = document.getElementById('btn-toggle-hud');
  const modeSwitch = document.getElementById('mode-switch');
  touchControls.onAvailabilityChange = placeModeIndicator;

  const elFps = document.getElementById('hud-fps');
  const fleet = installFleet(controllerManager, dhakaRuntime);
  const elMode = document.getElementById('hud-active-mode');
  const elCamera = document.getElementById('hud-active-camera');
  const elSpeed = document.getElementById('hud-speed');
  const elSpeedMeter = document.getElementById('hud-speed-meter');
  const elAltitude = document.getElementById('hud-altitude');
  const elIntegrity = document.getElementById('hud-integrity');
  const elBrokenCount = document.getElementById('hud-broken-count');
  const elHurtCount = document.getElementById('hud-hurt-count');
  const elKillCount = document.getElementById('hud-kill-count');
  const elImpactBanner = document.getElementById('hud-impact-banner');
  const btnRepair = document.getElementById('btn-repair');
  const btnResetCity = document.getElementById('btn-reset-city');
  const elLocation = document.getElementById('hud-location');
  const elControlsHint = document.getElementById('hud-controls-hint');
  const elFlightLines = document.getElementById('flight-lines');

  // Speed Limit Controls (80 MPH Default to Max Light Speed)
  const speedPresetButtons = document.querySelectorAll('[data-speed-preset]');
  const elSpeedPresetBadge = document.getElementById('hud-speed-preset-badge');
  const speedSlider = document.getElementById('hud-speed-slider');
  const btnSpeedMinus = document.getElementById('btn-speed-minus');
  const btnSpeedPlus = document.getElementById('btn-speed-plus');
  const btnSpeedBoost = document.getElementById('btn-speed-boost');

  function updateSpeedUI(mph, isLightSpeed, presetIndex, activePreset = controllerManager.activeSpeedPreset) {
    const presetId = activePreset ? activePreset.id : (isLightSpeed ? 'light' : String(mph));
    if (elSpeedPresetBadge) {
      if (presetId === 'universe') {
        elSpeedPresetBadge.textContent = '🪐 UNIVERSE EXP. (34,000 c)';
        elSpeedPresetBadge.classList.add('warp-active');
      } else if (presetId === 'darkmatter') {
        elSpeedPresetBadge.textContent = '🌌 DARK MATTER (10 c)';
        elSpeedPresetBadge.classList.add('warp-active');
      } else if (isLightSpeed || presetId === 'light') {
        elSpeedPresetBadge.textContent = '⚡ LIGHT SPEED (1.0 c)';
        elSpeedPresetBadge.classList.add('warp-active');
      } else {
        elSpeedPresetBadge.textContent = `${mph.toLocaleString('en-US')} MPH${mph === 80 ? ' (Default)' : ''}`;
        elSpeedPresetBadge.classList.remove('warp-active');
      }
    }
    speedPresetButtons.forEach((btn) => {
      const p = btn.getAttribute('data-speed-preset');
      btn.classList.toggle('active', p === presetId);
    });
    if (speedSlider) {
      const idx = presetIndex ?? SPEED_PRESETS.findIndex((p) => p.id === presetId);
      if (idx >= 0) speedSlider.value = String(idx);
    }
  }

  controllerManager.onSpeedChange = updateSpeedUI;
  updateSpeedUI(controllerManager.currentSpeedMph, controllerManager.isLightSpeed, controllerManager.speedPresetIndex, controllerManager.activeSpeedPreset);

  speedPresetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const presetId = btn.getAttribute('data-speed-preset');
      controllerManager.setSpeedPreset(presetId);
    });
  });

  if (speedSlider) {
    speedSlider.addEventListener('input', (e) => {
      const idx = parseInt(e.target.value, 10);
      controllerManager.setSpeedPreset(idx);
    });
  }

  if (btnSpeedMinus) {
    btnSpeedMinus.addEventListener('click', () => {
      controllerManager.stepSpeedPreset(-1);
    });
  }
  if (btnSpeedPlus) {
    btnSpeedPlus.addEventListener('click', () => {
      controllerManager.stepSpeedPreset(1);
    });
  }
  function ringPedalBell() {
    const entity=controllerManager.getActiveEntity();
    if (entity.fleet?.sound==='pedal') audioSystem.honk(entity);
  }
  if (btnSpeedBoost) {
    btnSpeedBoost.addEventListener('click', () => {
      ringPedalBell();
      controllerManager.boostActiveEntity();
    });
  }

  if (btnRepair) {
    btnRepair.addEventListener('click', () => {
      destructionSystem.repairEntity(controllerManager.getActiveEntity());
      savePlayerState();
    });
  }
  if (btnResetCity) {
    btnResetCity.addEventListener('click', () => {
      destructionSystem.resetWorldDestruction();
    });
  }
  const gamepadControls = new GamepadControls(controllerManager, cameraSystem, {
    onCycleMode: (step) => {
      const modes = ['person', 'flight', 'car', 'cyclist', 'helicopter', 'boat'];
      selectMode(modes[(modes.indexOf(controllerManager.activeMode) + step + modes.length) % modes.length]);
    },
    onCycleCamera: cycleCamera,
    onToggleMap: () => mapSystem.toggleFullMap(!mapSystem.isFullMapOpen),
    onCloseMap: () => mapSystem.toggleFullMap(false)
  });

  // Keyboard guide for each mode: [keys, action]
  const controlHints = {
    person: [[['W', 'S'], 'Walk / Run'], [['A', 'D'], 'Turn'], [['Space'], 'Jump'], [['Space×2'], 'Flight'], [['RMB / G'], 'Telekinesis'], [['[', ']'], 'Speed Limit'], [['Shift'], 'Boost'], [['B'], 'Boat'], [['R'], 'Repair']],
    flight: [[['W', 'S'], 'Fly / Brake'], [['A', 'D'], 'Bank & Turn'], [['Space', 'E'], 'Ascend'], [['Q', 'C'], 'Descend'], [['Shift'], 'Boost'], [['RMB / G'], 'Telekinesis'], [['F'], 'Back to Walk']],
    car: [[['W', 'S'], 'Drive / Reverse'], [['G'], 'Horn'], [['A', 'D'], 'Steer'], [['[', ']'], 'Speed Limit'], [['Shift'], 'Boost'], [['B'], 'Boat'], [['R'], 'Repair'], [['Drag'], 'Orbit']],
    cyclist: [[['W', 'S'], 'Pedal / Brake'], [['A', 'D'], 'Lean & Turn'], [['[', ']'], 'Speed Limit'], [['Shift'], 'Boost'], [['B'], 'Boat'], [['R'], 'Repair']],
    helicopter: [[['W', 'S'], 'Pitch / Fly'], [['A', 'D'], 'Yaw'], [['Space', 'E'], 'Ascend'], [['Q', 'C'], 'Descend'], [['[', ']'], 'Speed Limit'], [['Shift'], 'Boost'], [['B'], 'Boat']],
    boat: [[['W', 'S'], 'Throttle / Reverse'], [['A', 'D'], 'Rudder Steer'], [['Space'], 'Wave Jump'], [['[', ']'], 'Speed Limit'], [['Shift'], 'Boost'], [['R'], 'Repair'], [['Drag'], 'Orbit']]
  };
  const topSpeedMph = { person: 1000, flight: 1000, car: 1000, cyclist: 1000, helicopter: 1000, boat: 1000 };

  function renderControlHints(mode) {
    if (!elControlsHint) return;
    const items = (controlHints[mode] || []).map(([keys, action]) => {
      const item = document.createElement('span');
      item.className = 'hint';
      for (const key of keys) {
        const kbd = document.createElement('kbd');
        kbd.textContent = key;
        item.appendChild(kbd);
      }
      const label = document.createElement('span');
      label.className = 'hint-label';
      label.textContent = action;
      item.appendChild(label);
      return item;
    });
    elControlsHint.replaceChildren(...items);
  }

  // The taxi-yellow pill under the selected mode glides from button to button
  function placeModeIndicator() {
    const active = modeSwitch ? modeSwitch.querySelector('.mode-btn.active') : null;
    if (!active) return;
    modeSwitch.style.setProperty('--ind-x', `${active.offsetLeft}px`);
    modeSwitch.style.setProperty('--ind-w', `${active.offsetWidth}px`);
  }

  function selectMode(mode) {
    controllerManager.setMode(mode);
    touchControls.setMode(controllerManager.activeMode);
    gamepadControls.reset();
    modeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
    });
    document.body.dataset.mode = mode;
    if (mode === 'car') closePopovers();
    placeModeIndicator();
    const ent = controllerManager.getActiveEntity();
    if (elMode) elMode.textContent = ent.label;
    renderControlHints(mode);

    // If currently on a static scenic camera, switch to 3rd-Person Chase so user sees their selected character/vehicle
    const currentCam = cameraSystem.getActivePreset();
    if (currentCam.category !== 'follow') {
      selectCamera('chase', false);
    }
  }

  function selectCamera(camId, snap = false) {
    cameraSystem.setCameraPreset(camId, snap);
    cameraButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-camera') === camId);
    });
    const preset = cameraSystem.getActivePreset();
    if (elCamera) elCamera.textContent = preset.name;
  }

  // Steps through CAMERA_PRESETS (V / Shift+V, and the arrows either side of the camera name)
  function cycleCamera(step) {
    const n = CAMERA_PRESETS.length;
    const idx = CAMERA_PRESETS.findIndex((p) => p.id === cameraSystem.activePresetId);
    selectCamera(CAMERA_PRESETS[(idx + step + n) % n].id, true);
  }

  function selectTime(timeId) {
    lightingSystem.applyPreset(timeId);
    if (colorGrade) colorGrade.applyPreset(lightingSystem.activePresetId);
    timeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-time') === timeId);
    });
  }

  // Popovers (native [popover]: light dismiss & Esc for free) open against the control that toggles them: data-anchor
  // names the element they sit above / below, data-align the one whose right edge they line up with
  const popovers = document.querySelectorAll('.popover[popover]');
  const supportsPopover = typeof HTMLElement.prototype.togglePopover === 'function';
  function closePopovers() {
    if (!supportsPopover) return;
    popovers.forEach((pop) => {
      if (pop.matches(':popover-open')) pop.hidePopover();
    });
  }
  popovers.forEach((pop) => {
    const invoker = document.querySelector(`[popovertarget="${pop.id}"]`);
    pop.addEventListener('beforetoggle', (e) => {
      const open = e.newState === 'open';
      if (invoker) invoker.classList.toggle('is-open', open);
      if (!open) return;
      const anchor = document.getElementById(pop.dataset.anchor) || invoker;
      const align = document.getElementById(pop.dataset.align) || invoker;
      if (!anchor || !align) return;
      const r = anchor.getBoundingClientRect();
      const spaceAbove = Math.max(0, r.top - 20);
      const spaceBelow = Math.max(0, window.innerHeight - r.bottom - 20);
      let above = pop.dataset.side === 'above';
      // The camera control moves to the top on touch screens; open toward the available space.
      if ((above ? spaceAbove : spaceBelow) < 160) above = spaceAbove > spaceBelow;
      pop.style.right = `${Math.max(8, window.innerWidth - align.getBoundingClientRect().right)}px`;
      if (above) {
        pop.style.top = 'auto';
        pop.style.bottom = `${window.innerHeight - r.top + 8}px`;
        pop.style.maxHeight = `${spaceAbove}px`;
      } else {
        pop.style.bottom = 'auto';
        pop.style.top = `${r.bottom + 8}px`;
        pop.style.maxHeight = `${spaceBelow}px`;
      }
    });
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectMode(btn.getAttribute('data-mode'));
    });
  });

  cameraButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectCamera(btn.getAttribute('data-camera'), true);
      closePopovers();
    });
  });

  const camPrevBtn = document.getElementById('cam-prev');
  const camNextBtn = document.getElementById('cam-next');
  if (camPrevBtn) camPrevBtn.addEventListener('click', () => cycleCamera(-1));
  if (camNextBtn) camNextBtn.addEventListener('click', () => cycleCamera(1));

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectTime(btn.getAttribute('data-time'));
    });
  });

  // A mouse click mustn't leave the focus on a HUD button, or Space (jump / ascend) and Enter would press it again
  document.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('button') : null;
    if (btn && e.detail > 0) btn.blur();
  });

  // Where you are: the place's name over its street corner, drawn as a pair of NYC street-name signs
  const roadNames = new Set(ROADS.map((r) => r.name));
  const placeNames = new Set(NYC_LANDMARKS.map((l) => l.name));
  let locationText = '';
  function renderLocation(label) {
    if (!elLocation || label === locationText) return;
    locationText = label;
    let place = '';
    let streets = label;
    const split = label.indexOf(' · ');
    if (split >= 0) {
      place = label.slice(0, split);
      streets = label.slice(split + 3);
    } else if (placeNames.has(label) || (!label.includes(' & ') && !roadNames.has(label))) {
      place = label;
      streets = '';
    }
    const nodes = [];
    if (place) {
      const el = document.createElement('div');
      el.className = 'location-place';
      el.textContent = place;
      nodes.push(el);
    }
    if (streets) {
      const row = document.createElement('div');
      row.className = 'location-signs';
      if (streets.startsWith('near ')) {
        streets = streets.slice(5);
        const near = document.createElement('span');
        near.className = 'location-near';
        near.textContent = 'near';
        row.appendChild(near);
      }
      for (const name of streets.split(' & ')) {
        const sign = document.createElement('span');
        sign.className = 'street-sign';
        sign.textContent = name;
        row.appendChild(sign);
      }
      nodes.push(row);
    }
    elLocation.replaceChildren(...nodes);
  }

  function teleportTo(x, z, heading = Math.PI) {
    const destination = controllerManager.teleportActiveTo(x, z, heading);
    touchControls.reset();
    gamepadControls.reset();
    cameraSystem.resetForTeleport();
    selectCamera('chase', true);
    mapSystem.waypoint = {
      x: destination.x,
      z: destination.z,
      name: getLocationLabel(destination.x, destination.z)
    };
    return destination;
  }

  const mapSystem = new NYCMapSystem({
    controllerManager,
    cameraSystem,
    trafficSystem,
    allBlocks: cityBlocks.allBlocks,
    onToggle: (open) => {
      controllerManager.resetInput();
      touchControls.setEnabled(!open);
      gamepadControls.setEnabled(!open);
      const mapHint = document.getElementById('fullmap-hover-info');
      if (open && touchControls.available && mapHint) {
        mapHint.textContent = 'Tap to teleport · Drag to pan · Use + / − to zoom';
      }
    },
    onTeleport: teleportTo
  });

  teleportButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-teleport');
      const loc = TELEPORT_LOCATIONS[key];
      if (loc) {
        teleportTo(loc.x, loc.z, loc.heading);
      }
      closePopovers();
    });
  });

  const openMapBtn = document.getElementById('btn-open-map');
  if (openMapBtn) openMapBtn.addEventListener('click', () => mapSystem.toggleFullMap(true));

  if (hudToggleBtn) {
    hudToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('hud-minimized');
      const isMin = document.body.classList.contains('hud-minimized');
      hudToggleBtn.setAttribute('aria-pressed', String(isMin));
      hudToggleBtn.setAttribute('aria-label', isMin ? 'Show HUD' : 'Hide HUD');
      hudToggleBtn.title = isMin ? 'Show the HUD [H]' : 'Clean view: hide the HUD [H]';
      if (isMin) closePopovers();
    });
  }

  // Global keyboard shortcuts for modes (1-4), cameras (V / 5-0), and HUD (H)
  let lastSpaceTap = 0;
  window.addEventListener('keydown', (e) => {
    if (isTypingInField(e)) return;
    switch (e.code) {
      case 'Digit1':
        selectMode('person');
        break;
      case 'KeyF':
        if (!e.repeat && !mapSystem.isFullMapOpen) {
          selectMode(controllerManager.activeMode === 'flight' ? 'person' : 'flight');
        }
        break;
      case 'Digit2':
        selectMode('car');
        break;
      case 'Digit3':
        selectMode('cyclist');
        break;
      case 'Digit4':
        selectMode('helicopter');
        break;
      case 'Digit5':
        if (!e.repeat) selectMode('boat');
        selectCamera('chase', true);
        break;
      case 'Digit6':
        selectCamera('action', true);
        break;
      case 'Digit7':
        selectCamera('pov', true);
        break;
      case 'Digit8':
        selectCamera('fifthAve', true);
        break;
      case 'Digit9':
        selectCamera('timesSquare', true);
        break;
      case 'Digit0':
        selectCamera('chryslerGCT', true);
        break;
      case 'KeyV':
        cycleCamera(e.shiftKey ? -1 : 1);
        break;
      case 'KeyH':
        if (hudToggleBtn) hudToggleBtn.click();
        break;
      case 'KeyN':
        if (!e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) audioSystem.setEnabled(!audioSystem.enabled);
        break;
      case 'KeyG':
        if (!e.repeat && !mapSystem.isFullMapOpen) audioSystem.honk(controllerManager.getActiveEntity());
        break;
      case 'Space':
        if (!e.repeat && !mapSystem.isFullMapOpen) {
          const now = performance.now();
          if (now - lastSpaceTap < 330) {
            // Space double-tap: toggle Superhero Flight (take off from Walk / hover-land).
            lastSpaceTap = 0;
            if (controllerManager.activeMode === 'person') {
              selectMode('flight');
              controllerManager.setFlight(true);
            } else if (controllerManager.activeMode === 'flight') {
              controllerManager.setFlight(!controllerManager.entities.flight.flying);
            }
          } else {
            lastSpaceTap = now;
            ringPedalBell();
          }
        }
        break;
      case 'KeyB':
        if (!e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !mapSystem.isFullMapOpen) {
          if (controllerManager.activeMode !== 'boat') {
            selectMode('boat');
          } else {
            audioSystem.honk(controllerManager.getActiveEntity());
          }
        }
        break;
      case 'KeyR':
        if (!e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !mapSystem.isFullMapOpen) {
          destructionSystem.repairEntity(controllerManager.getActiveEntity());
        }
        break;
      case 'BracketLeft':
        controllerManager.stepSpeedPreset(-1);
        break;
      case 'BracketRight':
        controllerManager.stepSpeedPreset(1);
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        if (!e.repeat && !mapSystem.isFullMapOpen) {
          ringPedalBell();
          controllerManager.boostActiveEntity();
        }
        break;
    }
  });

  window.addEventListener('resize', () => {
    cameraSystem.onResize(window.innerWidth, window.innerHeight);
    renderer.setSize(window.innerWidth, window.innerHeight);
    const drawSize = renderer.getDrawingBufferSize(new THREE.Vector2());
    fireplace.resize(drawSize.x, drawSize.y);
    placeModeIndicator();
    if (mapSystem.isFullMapOpen) {
      mapSystem.resizeFullCanvas();
      mapSystem.renderFullMap();
    }
  });

  // Initialize the UI and chase camera around the restored player, or the default taxi on a first visit.
  selectMode(controllerManager.activeMode);
  selectCamera('chase', true);
  selectTime('golden');
  // the web fonts change the buttons' widths once they arrive
  if (document.fonts) document.fonts.ready.then(placeModeIndicator);
  markInit('ui');

  try {
    if (window.parent && window.parent !== window) {
      window.parent.__NYC_SIM__ = window.__NYC_SIM__;
    }
  } catch { /* cross-origin parent */ }

  // Compile shaders behind the loading screen. Overlapping compileAsync() jobs keep compilation moving
  // while individual jobs yield to the browser.
  const COMPILE_POOL = 16;
  const nextTask = () => (globalThis.scheduler?.yield ? globalThis.scheduler.yield() : new Promise((resolve) => setTimeout(resolve, 0)));
  async function precompileShaders() {
    await showLoadingStage('Preparing reflections and bloom...');
    // An empty frame first: it sets up the post-processing chain, which configures the scene pass's render target
    // (MSAA samples, depth format), so the pipelines compiled below are the very ones the scene pass asks for
    scene.visible = false;
    renderFrame();
    scene.visible = true;
    markInit('postFX');

    // Every visible object with frustum culling off (like the warm-up frame, see the loop). Plain meshes that share
    // a material share its shader, so one job compiles them in turn (the first build serves the rest); every
    // instanced mesh gets a build of its own unless its chunks share a pipeline
    const culled = [];
    const jobs = [];
    const jobByMaterial = new Map();
    const pipelines = new Set();
    scene.traverseVisible((o) => {
      if (o.frustumCulled) {
        culled.push(o);
        o.frustumCulled = false;
      }
      if (!o.isMesh && !o.isLine && !o.isPoints && !o.isSprite) return;
      // Use the first visible chunk: the original representative may be in an inactive tree cell. Shadow stand-ins
      // only draw in the shadow maps (the warm-up frame compiles those).
      if (o.userData.shadowProxy) return;
      const pipeline = o.userData.sharesPipelineWith || o;
      if (pipelines.has(pipeline)) return;
      pipelines.add(pipeline);
      if (o.isInstancedMesh || Array.isArray(o.material)) {
        jobs.push([o]);
        return;
      }
      let job = jobByMaterial.get(o.material);
      if (!job) {
        job = [];
        jobByMaterial.set(o.material, job);
        jobs.push(job);
      }
      job.push(o);
    });

    await showLoadingStage(`Compiling scene shaders... 0 / ${jobs.length} batches`);
    setLoadingProgress(0);
    if (scenePass && sceneMRT) {
      renderer.setRenderTarget(scenePass.renderTarget);
      renderer.setMRT(sceneMRT);
    }
    const compile = async (object) => {
      // Each compile starts in a task of its own: compileAsync() keeps one precompilation state on the renderer,
      // which must not be mid-step for two of them in the same microtask checkpoint
      await nextTask();
      try {
        await renderer.compileAsync(object, cameraSystem.camera, scene);
      } catch (e) {
        console.warn('[compile]', e); // the warm-up frame compiles it instead
      }
    };
    let next = 0;
    let done = 0;
    const worker = async () => {
      while (next < jobs.length) {
        const job = jobs[next++];
        for (const object of job) await compile(object);
        done++;
        if (loadingStatus) {
          loadingStatus.textContent = `Compiling scene shaders... ${done} / ${jobs.length} batches (${Math.round((done / jobs.length) * 100)}%)`;
        }
        setLoadingProgress(done / jobs.length);
      }
    };
    await Promise.all(Array.from({ length: COMPILE_POOL }, worker));
    if (scenePass && sceneMRT) {
      renderer.setMRT(null);
      renderer.setRenderTarget(null);
    }
    for (const o of culled) o.frustumCulled = true;
  }

  if (usePostPipeline) {
    try {
      await precompileShaders();
    } catch (err) {
      console.warn('[precompileShaders skipped]', err);
    }
  } else if (renderer.backend.isWebGPUBackend && !isSoftwareRenderer) {
    // On native WebGPU, precompile with a bounded timeout so a slow driver never freezes loading.
    await showLoadingStage('Compiling scene shaders...');
    try {
      await Promise.race([
        renderer.compileAsync(scene, cameraSystem.camera),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Shader compile timed out')), 15000))
      ]);
    } catch (err) {
      console.warn('[scene compile skipped]', err);
    }
  } else {
    // WebGL2 fallback and software renderers compile the visible frustum lazily on the first frame;
    // compiling the entire city upfront blocks the main thread and stalls the loading screen.
    updateSceneCulling(cameraSystem.camera.position);
  }
  try {
    await Promise.all([water.ready, fireplace.ready]);
  } catch (err) {
    console.warn('[raw scene init skipped]', err);
  }
  markInit('compile');
  await showLoadingStage('Preparing shadows and the first frame...');

  const hideLoadingOverlay = () => {
    if (loadingOverlay) {
      loadingOverlay.classList.add('hidden');
      loadingOverlay.style.display = 'none';
    }
    audioSystem.ready = true;
    setLoadingProgress(1);
  };

  // 6. Animation Loop
  let lastTime = performance.now();
  let elapsed = 0;
  let frameCount = 0;
  let fpsTimer = 0;
  let nextPlayerSave = 0;
  let lastCityPos = null;
  let cityFrame = 0;
  let lastPerfLog = 0;
  let warmedUp = false; // see the first frame below

  if (elFps) elFps.textContent = '60';

  renderer.setAnimationLoop((now) => {
    const rawDt = (now - lastTime) * 0.001;
    lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    elapsed += dt;

    if (fireplace.active) {
      fireplace.update(dt);
      fireplace.renderFullscreen();
      return;
    }

    // Update 3rd-person controllers, camera, signals, traffic & vehicle collisions, building LODs, and dynamic shadow focus
    gamepadControls.update(dt);
    if (!water.dragging) controllerManager.update(dt, elapsed, cameraSystem.initialized ? cameraSystem.currentPos : null);
    if (controllerManager.activeMode === 'flight' && controllerManager.entities.flight.landed) selectMode('person');
    skidMarks.update();
    if (wasmDestruction) wasmDestruction.update();
    cameraSystem.update(dt, elapsed);
    // Superhero flight speed FX: FOV ramp + radial motion lines, easing back when grounded.
    {
      const flightEnt = controllerManager.entities.flight;
      const flightActive = controllerManager.activeMode === 'flight';
      const flightFrac = flightActive ? (flightEnt.speedFrac || 0) : 0;
      const baseFov = cameraSystem.getActivePreset().fov;
      const targetFov = baseFov + flightFrac * 20;
      const cam = cameraSystem.camera;
      if (Math.abs(cam.fov - targetFov) > 0.02) {
        cam.fov += (targetFov - cam.fov) * Math.min(1, dt * 5);
        cam.updateProjectionMatrix();
      }
      if (elFlightLines) {
        elFlightLines.style.opacity = flightActive ? String(Math.min(1, Math.max(0, (flightFrac - 0.3) * 1.5))) : '0';
      }
    }
    hero.update(dt, elapsed);
    water.update(dt);
    fireplace.update(dt);
    womanPlayer?.update(dt, elapsed);
    if (SPIN_TEST) cameraSystem.orbitYawOffset += dt * 0.45; // one 360° sweep in ~14 s
    streetDetails.signalClock.value = elapsed;
    trafficSystem.update(
      dt,
      elapsed,
      cameraSystem.currentPos,
      controllerManager.getActiveEntity(),
      controllerManager.activeMode,
      cameraSystem.camera
    );
    highwayTraffic.update(dt, cameraSystem.camera, controllerManager.getActiveEntity(), controllerManager.activeMode);
    dhakaRuntime?.update(dt);
    telekinesis.update(dt, elapsed);
    fleet.update(dt);
    destructionSystem.update(dt, cameraSystem.camera);
    const activeEntForWreck = controllerManager.getActiveEntity();
    if (activeEntForWreck && activeEntForWreck.isWrecked) {
      activeEntForWreck.wreckTimer = (activeEntForWreck.wreckTimer ?? 3.2) - dt;
      if (elIntegrity) {
        elIntegrity.textContent = '0% (WRECKED)';
        elIntegrity.style.color = '#ef4444';
      }
      if (activeEntForWreck.wreckTimer > 0) {
        destructionSystem.lastImpactLabel = `HEALTH 0% — TOTAL WRECK! STARTING OVER IN ${Math.max(1, Math.ceil(activeEntForWreck.wreckTimer))}s...`;
        destructionSystem.lastImpactTimer = Math.max(destructionSystem.lastImpactTimer, 0.5);
      } else {
        destructionSystem.repairEntity(activeEntForWreck);
        teleportTo(0, streetZ(37), Math.PI);
        if (elIntegrity) {
          elIntegrity.textContent = '100%';
          elIntegrity.style.color = '#4ade80';
        }
        destructionSystem.lastImpactLabel = 'STARTED OVER — 100% HEALTH RESTORED';
        destructionSystem.lastImpactTimer = 2.2;
        savePlayerState();
      }
    }
    if (elImpactBanner) {
      if (destructionSystem.lastImpactTimer > 0 && destructionSystem.lastImpactLabel) {
        elImpactBanner.textContent = `IMPACT · ${destructionSystem.lastImpactLabel}`;
        elImpactBanner.style.opacity = String(Math.min(1, destructionSystem.lastImpactTimer * 1.2));
      } else {
        elImpactBanner.style.opacity = '0';
      }
    }
    if (!document.hidden && now >= nextPlayerSave) {
      savePlayerState();
      nextPlayerSave = now + 5000;
    }
    // Heavy city scans on a 3-frame stagger, or at once after >1.5 m of camera motion.
    // Player, Ara animation, camera, shadow focus and rendering stay at full rate.
    // Four independent slots: no single frame pays for culling + LOD + shadows + props.
    const camPos = cameraSystem.currentPos;
    const slot = cityFrame++ % 4;
    if (slot === 0 && (warmedUp || !usePostPipeline)) {
      updateSceneCulling(cameraSystem.camera.position);
    }
    if (slot === 1) {
      cityBlocks.update(camPos.x, camPos.z);
      if (cityBlocks.updateLights) cityBlocks.updateLights(cameraSystem.camera);
    }
    if (slot === 2) {
      lightingSystem.update(camPos, true);
    }
    if (slot === 3) {
      if (boroughs.update) boroughs.update(elapsed);
      if (streetDetails.update) streetDetails.update(cameraSystem.camera);
    }
    if (slot !== 2) lightingSystem.update(camPos, false);
    mapSystem.update();
    audioSystem.update(dt, elapsed, cameraSystem.camera, lightingSystem.activePresetId === 'midnight');
    // Traffic collisions can move the player after controller updates; finalize moving hierarchies here.
    for (const root of dynamicRoots) root.updateMatrixWorld();

    // Render frame via TSL RenderPipeline (SSR + Bloom on WebGPU) or direct ACES single-pass
    if (!warmedUp && usePostPipeline) {
      // First frame = pipeline warm-up behind the loading screen, for what precompileShaders() can't reach (the shadow
      // map passes): with frustum culling off, every visible material's pipelines compile now instead of stalling the
      // first time the camera turns towards it (one chunk / shadow stand-in per shared pipeline is enough)
      const culled = [];
      const pipelines = new Set();
      scene.traverseVisible((o) => {
        const pipeline = o.userData.sharesPipelineWith || o;
        if (pipelines.has(pipeline)) return;
        pipelines.add(pipeline);
        if (o.frustumCulled) {
          culled.push(o);
          o.frustumCulled = false;
        }
      });
      renderWorldFrame();
      for (const o of culled) o.frustumCulled = true;
      markInit('warmup');
    }
    try {
      renderWorldFrame();
      window.__NYC_SIM__.firstFrameRendered = true;
    } catch (err) {
      if (!warmedUp) {
        console.error('[first frame render error]', err);
        hideLoadingOverlay();
        warmedUp = true;
      } else {
        throw err;
      }
    }
    if (now - lastPerfLog >= 2000) {
      lastPerfLog = now;
      const renderInfo = renderer.info && renderer.info.render;
      console.log(
        `[perf] draw calls ${renderInfo ? renderInfo.calls : 'n/a'} | triangles ${
          renderInfo ? renderInfo.triangles : 'n/a'
        } | ${FAST_RENDER ? 'single-pass' : 'MRT+SSR'}`
      );
    }
    if (!warmedUp) {
      warmedUp = true;
      markInit('firstFrame');
      hideLoadingOverlay();
      // The GPU fence below is telemetry only; the loading screen must never
      // depend on onSubmittedWorkDone resolving (it can stall in WebView2).
      const device = renderer.backend.device;
      Promise.race([
        Promise.resolve(device && device.queue && device.queue.onSubmittedWorkDone ? device.queue.onSubmittedWorkDone() : null),
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]).catch(() => {}).then(() => {
        markInit('gpu');
        if (initTimings) {
          console.log(`[init] ${initTimings.join(', ')}`);
          initTimings = null;
        }
        hideLoadingOverlay();
      });
    }

    // Telemetry uses wall time, not the clamped simulation step, so slow frames and high-refresh displays report
    // their actual frame rate (updates DOM every 250ms).
    frameCount++;
    fpsTimer += Math.max(0, rawDt);
    if (fpsTimer >= 0.25) {
      const currentFps = Math.round(frameCount / fpsTimer);
      frameCount = 0;
      fpsTimer = 0;

      const activeEnt = controllerManager.getActiveEntity();
      const displayMph = controllerManager.getDisplaySpeedMph(activeEnt.speed);
      const altFt = Math.round(activeEnt.position.y * 3.281);

      if (elFps) {
        elFps.textContent = String(currentFps);
        elFps.className = currentFps >= 50 ? 'fps-ok' : currentFps >= 30 ? 'fps-warn' : 'fps-bad';
      }
      if (SPIN_TEST) {
        document.title = `Racing Royale Auto ${currentFps} FPS | 360 spin | scale ${RENDER_SCALE}`;
        fetch(`http://127.0.0.1:9000/fps?n=${currentFps}&scale=${RENDER_SCALE}`).catch(() => {});
      }
      const elGaugeUnit = document.querySelector('.gauge-unit');
      if (elSpeed) {
        if (displayMph >= 1e12) {
          elSpeed.textContent = `${(displayMph / 1e12).toFixed(2)}T`;
        } else if (displayMph >= 1e9) {
          elSpeed.textContent = `${(displayMph / 1e9).toFixed(2)}B`;
        } else if (displayMph >= 1e6) {
          elSpeed.textContent = `${(displayMph / 1e6).toFixed(1)}M`;
        } else {
          elSpeed.textContent = String(displayMph.toLocaleString('en-US'));
        }
      }
      if (elGaugeUnit) {
        if (controllerManager.isLightSpeed && displayMph >= 1e5) {
          const cRatio = displayMph / 670616629;
          const cText = cRatio >= 100 ? `${Math.round(cRatio).toLocaleString('en-US')} c` : `${cRatio.toFixed(1)} c`;
          elGaugeUnit.textContent = `mph · ${cText}`;
        } else {
          elGaugeUnit.textContent = 'mph';
        }
      }
      const simRatio = Math.min(1, Math.max(0, Math.abs(activeEnt.speed) / Math.max(1, controllerManager.currentSpeedCap || 17.88)));
      if (elSpeedMeter) {
        elSpeedMeter.style.transform = `scaleX(${simRatio})`;
        if (controllerManager.isLightSpeed) {
          elSpeedMeter.style.background = 'linear-gradient(90deg, #38bdf8, #a855f7, #ec4899)';
        } else {
          elSpeedMeter.style.background = 'var(--text)';
        }
      }
      if (elAltitude) elAltitude.textContent = altFt.toLocaleString('en-US');
      if (elIntegrity) {
        const integrity = Math.max(0, Math.round(activeEnt.integrity ?? 100));
        elIntegrity.textContent = `${integrity}%`;
        elIntegrity.style.color = integrity >= 65 ? '#4ade80' : integrity >= 30 ? '#fbbf24' : '#f87171';
      }
      if (elBrokenCount) {
        elBrokenCount.textContent = String(destructionSystem.stats.propsDestroyed || 0);
      }
      if (elHurtCount) {
        elHurtCount.textContent = String(destructionSystem.stats.pedestriansHurt || 0);
      }
      if (elKillCount) {
        elKillCount.textContent = String(destructionSystem.stats.pedestriansKilled || 0);
      }
      // The street corner of the player on the follow cameras, of the camera itself on the scenic ones
      const where = cameraSystem.getActivePreset().category === 'follow' ? activeEnt.position : cameraSystem.currentPos;
      renderLocation(getLocationLabel(where.x, where.z));
    }
  });
}

initApp().catch((err) => {
  console.error('[initApp error]', err);
  const status = document.getElementById('loading-status');
  if (status) status.textContent = `Error: ${err?.message || err}`;
  invoke('dev_report_state', {
    json: JSON.stringify({ schemaVersion: 1, startupError: String(err?.stack || err), reportedAtMs: Date.now() }),
  }).catch(() => {});
});
