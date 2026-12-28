// Isolated atomic-physics testbed: pure Three.js, no city, traffic, crowds or ambient audio.
import * as THREE from 'three/webgpu';

const MAX_PARTICLES = 4000;
const container = document.getElementById('canvas-container');
const loading = document.getElementById('loading');
const hud = document.getElementById('hud');
const statusEl = document.getElementById('status');
const audioButton = document.getElementById('audio-toggle');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9dc3e0);
scene.fog = new THREE.FogExp2(0xa9c9e0, 0.0011);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 6000);
const renderer = new THREE.WebGPURenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);
await renderer.init();

// ---------------------------------------------------------------- lighting + pad
scene.add(new THREE.HemisphereLight(0xdcefff, 0xa08a64, 1.5));
const sun = new THREE.DirectionalLight(0xfff2da, 2.4);
sun.position.set(90, 160, 60);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -160;
sun.shadow.camera.right = 160;
sun.shadow.camera.top = 160;
sun.shadow.camera.bottom = -160;
sun.shadow.camera.far = 600;
scene.add(sun);

const pad = new THREE.Mesh(
  new THREE.PlaneGeometry(6000, 6000),
  new THREE.MeshStandardMaterial({ color: 0xbda980, roughness: 0.98, metalness: 0 })
);
pad.rotation.x = -Math.PI / 2;
pad.receiveShadow = true;
pad.name = 'TestPad';
scene.add(pad);

const grid = new THREE.GridHelper(1600, 80, 0x7e6c4a, 0x9b8b67);
grid.position.y = 0.02;
grid.material.transparent = true;
grid.material.opacity = 0.35;
scene.add(grid);

// A few unobtrusive scale markers on the otherwise empty pad.
const markerMat = new THREE.MeshStandardMaterial({ color: 0xe8e1cc, roughness: 0.8 });
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6, 0.16, 6, 40), markerMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(Math.cos(a) * 90, 0.05, Math.sin(a) * 90);
  scene.add(ring);
}

// ---------------------------------------------------------------- particle system
const particles = [];
const positions = new Float32Array(MAX_PARTICLES * 3);
const colors = new Float32Array(MAX_PARTICLES * 3);
const geom = new THREE.BufferGeometry();
geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
geom.setDrawRange(0, 0);
const points = new THREE.Points(
  geom,
  new THREE.PointsMaterial({ size: 2.6, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })
);
points.frustumCulled = false;
scene.add(points);

const PALETTE = {
  fire: [1.0, 0.42, 0.08],
  ember: [1.0, 0.78, 0.24],
  water: [0.14, 0.62, 0.95],
  steam: [0.86, 0.91, 0.95],
  smoke: [0.22, 0.23, 0.25],
  blast: [1.0, 0.9, 0.5],
};

function spawn(kind, x, y, z, count = 60) {
  const base = PALETTE[kind] || PALETTE.fire;
  for (let i = 0; i < count && particles.length < MAX_PARTICLES; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 4;
    const speed = kind === 'blast' ? 28 : kind === 'steam' ? 5 : 8;
    particles.push({
      x: x + Math.cos(a) * r,
      y: y + Math.random() * 3,
      z: z + Math.sin(a) * r,
      vx: Math.cos(a) * speed * Math.random(),
      vy: (kind === 'blast' ? 22 : 7) * Math.random() + 2,
      vz: Math.sin(a) * speed * Math.random(),
      life: 1,
      decay: 0.005 + Math.random() * 0.008,
      kind,
      color: [
        base[0] * (0.8 + Math.random() * 0.2),
        base[1] * (0.8 + Math.random() * 0.2),
        base[2] * (0.8 + Math.random() * 0.2),
      ],
    });
  }
}

function stepParticles(dt) {
  const k = Math.min(dt / 16.67, 3);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    const buoyant = p.kind === 'steam' || p.kind === 'smoke';
    p.vy += (buoyant ? 0.09 : -0.22) * k;
    p.x += p.vx * k;
    p.y += p.vy * k;
    p.z += p.vz * k;
    if (p.y < 0.1 && !buoyant) {
      p.y = 0.1;
      p.vy *= -0.35;
      p.vx *= 0.8;
      p.vz *= 0.8;
    }
    // Water quenches nearby fire; the pair becomes rising steam.
    if (p.kind === 'water') {
      for (let j = i - 1; j >= 0; j--) {
        const q = particles[j];
        if (q.kind === 'fire' && Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < 5) {
          q.kind = 'steam';
          q.color = PALETTE.steam.slice();
          q.vy = 9;
          p.life -= 0.3;
        }
      }
    }
    p.life -= p.decay * k;
    if (p.life <= 0) particles.splice(i, 1);
  }
  const n = Math.min(particles.length, MAX_PARTICLES);
  for (let i = 0; i < n; i++) {
    const p = particles[i];
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = p.z;
    colors[i * 3] = p.color[0] * p.life;
    colors[i * 3 + 1] = p.color[1] * p.life;
    colors[i * 3 + 2] = p.color[2] * p.life;
  }
  geom.setDrawRange(0, n);
  geom.attributes.position.needsUpdate = true;
  geom.attributes.color.needsUpdate = true;
}

// ---------------------------------------------------------------- audio (muted by default)
let audioCtx = null;
let muted = true;
function setMuted(v) {
  muted = v;
  audioButton.textContent = `AUDIO: ${muted ? 'MUTED' : 'ON'} [M]`;
  audioButton.classList.toggle('active', !muted);
  audioButton.setAttribute('aria-pressed', String(!muted));
}
audioButton.addEventListener('click', () => {
  if (muted && !audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* no Web Audio */ }
  }
  setMuted(!muted);
});
function reactionSound(freq, duration = 0.12) {
  if (muted || !audioCtx) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, audioCtx.currentTime);
  g.gain.setValueAtTime(0.12, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
  o.connect(g).connect(audioCtx.destination);
  o.start();
  o.stop(audioCtx.currentTime + duration);
}

// ---------------------------------------------------------------- player + character
const player = new THREE.Group();
player.position.set(0, 0, 40);
scene.add(player);

function fallbackHuman() {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xc79b7a, roughness: 0.8 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x2f6fa8, roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x28313c, roughness: 0.9 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.8, 4, 10), cloth);
  torso.position.y = 1.25;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), skin);
  head.position.y = 2.05;
  const limbs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.6, 4, 8), skin);
    arm.position.set(side * 0.45, 1.3, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.72, 4, 8), dark);
    leg.position.set(side * 0.18, 0.48, 0);
    g.add(arm, leg);
    limbs.push({ arm, leg, side });
  }
  g.add(torso, head);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.name = 'FallbackHuman';
  return { object: g, limbs };
}

const fallback = fallbackHuman();
let avatarRoot = fallback.object;
player.add(avatarRoot);
let mixer = null;
let actions = {};
let hero = null;
let characterSource = 'procedural fallback (offline)';

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

async function loadAraHero() {
  const urls = ['https://esm.sh/ara3d@0', 'https://cdn.jsdelivr.net/npm/ara3d@0/+esm'];
  for (const url of urls) {
    try {
      const mod = await Promise.race([import(/* @vite-ignore */ url), timeout(6000)]);
      const create = mod.createCharacter || mod.default?.createCharacter;
      if (typeof create !== 'function') continue;
      const h = await Promise.race([
        create('The Soldier', { animations: ['idle', 'walk', 'run'] }),
        timeout(8000),
      ]);
      const root = h?.object3d || h?.object || h?.group || h?.scene || h?.model || h;
      if (!root?.isObject3D) continue;
      return { h, root };
    } catch (e) {
      console.warn('[testbed] Ara loader failed for', url, e?.message || e);
    }
  }
  return null;
}

try {
  const loaded = await loadAraHero();
  if (loaded) {
    hero = loaded.h;
    player.remove(avatarRoot);
    avatarRoot = loaded.root;
    avatarRoot.scale.setScalar(1);
    player.add(avatarRoot);
    characterSource = 'Ara 3D — The Soldier (rigged)';
    const clips = hero?.animations || hero?.clips || [];
    if (clips.length) {
      mixer = new THREE.AnimationMixer(avatarRoot);
      for (const clip of clips) {
        const name = (clip.name || '').toLowerCase();
        const action = mixer.clipAction(clip);
        if (name.includes('idle')) actions.idle = action;
        else if (name.includes('walk')) actions.walk = action;
        else if (name.includes('run')) actions.run = action;
      }
      for (const a of Object.values(actions)) {
        a.enabled = true;
        a.setEffectiveWeight(0);
        a.play();
      }
      if (actions.idle) actions.idle.setEffectiveWeight(1);
    }
  }
} catch (e) {
  console.warn('[testbed] character setup failed, keeping fallback', e);
}

// ---------------------------------------------------------------- controls
const keys = new Set();
let yaw = Math.PI;
let pitch = -0.06;
let dragging = false;
let lastX = 0;
let lastY = 0;
window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyF') { spawn('fire', player.position.x, 1, player.position.z, 90); reactionSound(180); }
  if (e.code === 'KeyW' && !keys.has('ShiftLeft')) { spawn('water', player.position.x, 4, player.position.z, 90); reactionSound(420, 0.08); }
  if (e.code === 'KeyS') { spawn('steam', player.position.x, 2, player.position.z, 60); }
  if (e.code === 'KeyE') { spawn('blast', player.position.x, 2, player.position.z, 180); reactionSound(70, 0.3); }
  if (e.code === 'KeyC') { particles.length = 0; geom.setDrawRange(0, 0); }
  if (e.code === 'KeyM') audioButton.click();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.button === 0) { dragging = true; lastX = e.clientX; lastY = e.clientY; }
});
window.addEventListener('pointerup', () => { dragging = false; });
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  yaw -= (e.clientX - lastX) * 0.003;
  pitch = Math.max(-1.2, Math.min(1.0, pitch - (e.clientY - lastY) * 0.003));
  lastX = e.clientX;
  lastY = e.clientY;
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

hud.querySelectorAll('button[data-action]').forEach((b) => {
  b.addEventListener('click', () => {
    const a = b.dataset.action;
    if (a === 'fire') spawn('fire', player.position.x, 1, player.position.z, 90);
    if (a === 'water') spawn('water', player.position.x, 4, player.position.z, 90);
    if (a === 'steam') spawn('steam', player.position.x, 2, player.position.z, 60);
    if (a === 'explode') spawn('blast', player.position.x, 2, player.position.z, 180);
    if (a === 'clear') { particles.length = 0; geom.setDrawRange(0, 0); }
  });
});

// ---------------------------------------------------------------- frame loop
const clock = new THREE.Clock();
let frames = 0;
let fpsTimer = 0;
let fps = 0;
let animTime = 0;

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const ms = dt * 1000;
  animTime += dt;

  // Movement, relative to the look direction.
  const fwd = [Math.sin(yaw), Math.cos(yaw)];
  const right = [fwd[1], -fwd[0]];
  let mx = 0;
  let mz = 0;
  if (keys.has('KeyW')) { mx += fwd[0]; mz += fwd[1]; }
  if (keys.has('KeyS')) { mx -= fwd[0]; mz -= fwd[1]; }
  if (keys.has('KeyA')) { mx -= right[0]; mz -= right[1]; }
  if (keys.has('KeyD')) { mx += right[0]; mz += right[1]; }
  const mag = Math.hypot(mx, mz);
  const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 26 : 10;
  if (mag > 0.001) {
    player.position.x += (mx / mag) * speed * dt;
    player.position.z += (mz / mag) * speed * dt;
    player.rotation.y = Math.atan2(mx, mz);
  }
  player.position.x = Math.max(-2800, Math.min(2800, player.position.x));
  player.position.z = Math.max(-2800, Math.min(2800, player.position.z));

  // Character animation: Ara locomotion when available, procedural rig otherwise.
  const moving = mag > 0.001;
  const normalizedSpeed = moving ? Math.min(1, speed / 26) : 0;
  if (mixer) {
    const targetRun = moving && speed > 12 ? 1 : 0;
    const targetWalk = moving && speed <= 12 ? 1 : 0;
    const lerp = (a, target) => a + (target - a) * Math.min(1, dt * 10);
    if (actions.idle) actions.idle.setEffectiveWeight(lerp(actions.idle.getEffectiveWeight(), moving ? 0 : 1));
    if (actions.walk) actions.walk.setEffectiveWeight(lerp(actions.walk.getEffectiveWeight(), targetWalk));
    if (actions.run) actions.run.setEffectiveWeight(lerp(actions.run.getEffectiveWeight(), targetRun));
    mixer.update(dt);
  }
  if (hero && typeof hero.locomotion === 'function') {
    try { hero.locomotion(normalizedSpeed); } catch { /* optional API */ }
  }
  if (avatarRoot === fallback.object) {
    const swing = moving ? Math.sin(animTime * 9) * 0.5 * normalizedSpeed : 0;
    for (const l of fallback.limbs) {
      l.arm.rotation.x = swing * l.side;
      l.leg.rotation.x = -swing * l.side;
    }
  }

  stepParticles(ms);

  // Third-person follow camera.
  const cp = player.position;
  const dist = 11;
  camera.position.set(
    cp.x - Math.sin(yaw) * Math.cos(pitch) * dist,
    cp.y + 4.4 - Math.sin(pitch) * dist,
    cp.z - Math.cos(yaw) * Math.cos(pitch) * dist
  );
  camera.lookAt(cp.x, cp.y + 1.6, cp.z);

  frames++;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) {
    fps = frames / fpsTimer;
    frames = 0;
    fpsTimer = 0;
    statusEl.textContent = `${characterSource} · ${particles.length} particles · ${fps.toFixed(0)} FPS · audio ${muted ? 'muted' : 'on'}`;
  }
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

setMuted(true);
loading.remove();
hud.hidden = false;
statusEl.textContent = `Loading Ara 3D human… (${characterSource} active)`;

window.ATOM = {
  scene,
  renderer,
  player,
  spawn,
  spawnFire: () => spawn('fire', player.position.x, 1, player.position.z, 90),
  spawnWater: () => spawn('water', player.position.x, 4, player.position.z, 90),
  spawnSteam: () => spawn('steam', player.position.x, 2, player.position.z, 60),
  explode: () => spawn('blast', player.position.x, 2, player.position.z, 180),
  clear: () => { particles.length = 0; },
  setMuted,
  get muted() { return muted; },
  get characterSource() { return characterSource; },
  get particleCount() { return particles.length; },
};
