// Infinite Ara 3D human gallery: locally generated GLBs, parsed with THIS app's
// three.js build. No CDN worker at runtime (it fails in the browser).
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const DELAY = (ms) => new Promise((r) => setTimeout(r, ms));
// Twelve distinct MALE Ara presets, generated locally with the Ara CLI.
const GLBS = [
  './ara/male/The_Soldier.glb',
  './ara/male/The_Secret_Agent.glb',
  './ara/male/The_Gamer.glb',
  './ara/male/The_Maasai_Warrior.glb',
  './ara/male/The_Explorer.glb',
  './ara/male/The_Arabian_Oil_Tycoon.glb',
  './ara/male/The_Mob_Boss.glb',
  './ara/male/The_Bodyguard.glb',
  './ara/male/The_Professional_Hitman.glb',
  './ara/male/The_American_Sheriff.glb',
  './ara/male/The_Police_Officer_USA.glb',
  './ara/male/The_Footballer.glb',
];
// The 10-second auto-rotation churned WebGPU pipeline and texture allocations
// (and crashed the AMD driver on this machine). Default to the rigged Soldier
// player; `?araGallery=1` opts back into the rotating gallery.
const AUTO_CYCLE_GALLERY = new URLSearchParams(location.search).get('araGallery') === '1';
const GALLERY_SOURCE = AUTO_CYCLE_GALLERY
  ? 'Ara 3D generator — 12 local GLBs, infinite gallery'
  : 'Ara 3D generator — The Soldier';
// Dev-only diagnostics beacon; disabled in production builds so the browser
// console stays free of 404s on static/Tauri hosting.
const beacon = (tag, msg) => {
  if (window.__RRA_DEV_BEACON__ !== true) return;
  try {
    fetch(`/__ara_${tag}?msg=${encodeURIComponent(String(msg).slice(0, 600))}`).catch(() => {});
  } catch { /* no network */ }
};

function fallbackHuman(seed = 0) {
  const palettes = [
    [0xc08a68, 0x33465e, 0x222c38], [0x8d5a3c, 0x5c3348, 0x2d2430],
    [0xe0b48f, 0x2f6b5a, 0x24333c], [0x6f4b38, 0x8a5a2b, 0x30302e],
  ];
  const [skinC, clothC, darkC] = palettes[seed % palettes.length];
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: skinC, roughness: 0.8 });
  const cloth = new THREE.MeshStandardMaterial({ color: clothC, roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: darkC, roughness: 0.9 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.78, 4, 10), cloth);
  torso.position.y = 1.2;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), skin);
  head.position.y = 1.98;
  group.add(torso, head);
  const limbs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.58, 4, 8), skin);
    arm.position.set(side * 0.44, 1.25, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.7, 4, 8), dark);
    leg.position.set(side * 0.17, 0.46, 0);
    group.add(arm, leg);
    limbs.push({ arm, leg, side });
  }
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { group, limbs };
}

function shuffled(a) {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/// Fresh order, never starting with the human that just left the screen.
function nextOrder(previousLast) {
  const out = shuffled(GLBS);
  if (out.length > 1 && out[0] === previousLast) {
    [out[0], out[1]] = [out[1], out[0]];
  }
  return out;
}

// Release the GPU resources of a replaced gallery human. Material.dispose()
// does not dispose its textures, so rotating models leaked VRAM every 10 s
// until WebGPU ran out of memory and lost the device.
function disposeGalleryRoot(rootObj) {
  if (!rootObj) return;
  const materials = new Set();
  const textures = new Set();
  rootObj.traverse((o) => {
    o.geometry?.dispose?.();
    if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose?.();
    const mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    for (const m of mats) {
      if (m) materials.add(m);
    }
  });
  for (const m of materials) {
    for (const key of Object.keys(m)) {
      const value = m[key];
      if (value && value.isTexture) textures.add(value);
      else if (Array.isArray(value)) {
        for (const item of value) if (item && item.isTexture) textures.add(item);
      }
    }
    m.dispose?.();
  }
  for (const t of textures) t.dispose?.();
}

/** Cycle 12 locally generated Ara humans, one every 3 seconds, forever. */
export async function installAraPlayer({ entity }) {
  if (!entity?.mesh) return { update() {}, source: 'no player entity' };
  // Remove the low-poly pedestrian entirely — hiding is not enough because the
  // controller's crowd pose pass makes its meshes visible again every frame.
  if (entity.crowd?.meshes) {
    for (const m of entity.crowd.meshes) {
      m.visible = false;
      m.parent?.remove(m);
    }
  }
  entity.useAraHuman = true;
  // Clean up any gallery root from an earlier install/reload in this page.
  for (const child of [...entity.mesh.children]) {
    if (child.userData?.araGallery || child.name?.startsWith('AraFallbackHuman')) {
      entity.mesh.remove(child);
      disposeGalleryRoot(child);
    }
  }

  const loader = new GLTFLoader();
  let root = null;
  let walkAction = null;
  let runAction = null;
  let mixer = null;
  let limbs = null;
  let t = 0;
  let cycle = 0;
  let order = shuffled(GLBS);

  function attach(nextRoot, nextClips, nextLimbs) {
    if (entity._araGalleryRoot && entity._araGalleryRoot !== root) {
      entity._araGalleryRoot.parent?.remove(entity._araGalleryRoot);
      disposeGalleryRoot(entity._araGalleryRoot);
    }
    if (root) {
      entity.mesh.remove(root);
      disposeGalleryRoot(root);
    }
    if (mixer) {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
    }
    root = nextRoot;
    root.userData.araGallery = true;
    entity._araGalleryRoot = root;
    limbs = nextLimbs || null;
    walkAction = runAction = null;
    mixer = null;
    if (nextClips?.length) {
      mixer = new THREE.AnimationMixer(root);
      const find = (test) => nextClips.find((c) => test(c.name || ''));
      const walkClip = find((n) => /^walk$/i.test(n.trim())) ||
        find((n) => /walk/i.test(n) && !/backwards|slouch|catwalk/i.test(n));
      const runClip = find((n) => /^run$/i.test(n.trim()));
      if (walkClip || runClip) {
        // Locomotion clips: blended by movement speed in update() below.
        if (walkClip) {
          walkAction = mixer.clipAction(walkClip);
          walkAction.enabled = true;
          walkAction.play();
          walkAction.setEffectiveWeight(1);
          walkAction.setEffectiveTimeScale(0); // hold the neutral pose until moving
        }
        if (runClip) {
          runAction = mixer.clipAction(runClip);
          runAction.enabled = true;
          runAction.play();
          runAction.setEffectiveWeight(0);
          runAction.setEffectiveTimeScale(0);
        }
      } else {
        // No locomotion clips: play the first clip once and hold the pose.
        const first = mixer.clipAction(nextClips[0]);
        first.enabled = true;
        first.setLoop(THREE.LoopOnce);
        first.clampWhenFinished = true;
        first.play();
      }
    }
    entity.mesh.add(root);
  }

  async function showNext() {
    if (AUTO_CYCLE_GALLERY && cycle && cycle % GLBS.length === 0) {
      order = nextOrder(order[order.length - 1]);
    }
    const url = AUTO_CYCLE_GALLERY ? order[cycle % order.length] : GLBS[0];
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const bytes = await res.arrayBuffer();
      const gltf = await loader.parseAsync(bytes, '');
      const name = url.split('/').pop();
      const clipNames = (gltf.animations || []).map((c) => c.name).join(',');
      attach(gltf.scene, gltf.animations, null);
      window.__ARA_STATUS = `#${++cycle} ${name} — [${clipNames || 'no clips'}]`;
      beacon('ok', window.__ARA_STATUS);
      console.log('[ara-player]', window.__ARA_STATUS);
    } catch (e) {
      window.__ARA_STATUS = `GLB failed: ${url} — ${e?.message || e}`;
      beacon('error', window.__ARA_STATUS);
      const fb = fallbackHuman(cycle++);
      attach(fb.group, [], fb.limbs);
    }
  }

  await showNext();
  if (AUTO_CYCLE_GALLERY) {
    (async () => {
      while (true) {
        await DELAY(10000); // show each human for 10 seconds
        await showNext();
      }
    })();
  }

  window.ARA_GALLERY = {
    source: GALLERY_SOURCE,
    get status() { return window.__ARA_STATUS || ''; },
  };

  return {
    source: window.ARA_GALLERY.source,
    update(dt, speed = 0) {
      t += dt;
      if (mixer) {
        const spd = Math.abs(speed);
        const moving = spd > 0.15;
        if (walkAction || runAction) {
          // Blend walk → run with speed; freeze at the neutral pose when idle.
          const runWeight = spd > 6.0 ? 1 : 0;
          if (walkAction) {
            walkAction.setEffectiveWeight(1 - runWeight);
            walkAction.setEffectiveTimeScale(moving ? Math.min(1.7, 0.55 + spd * 0.24) : 0);
          }
          if (runAction) {
            runAction.setEffectiveWeight(runWeight);
            runAction.setEffectiveTimeScale(moving ? Math.min(1.5, 0.5 + spd * 0.1) : 0);
          }
        }
        mixer.update(dt);
      }
      if (limbs) {
        const moving = speed > 0.2;
        const swing = moving ? Math.sin(t * 9) * 0.5 * Math.min(1, speed / 14) : 0;
        for (const l of limbs) {
          l.arm.rotation.x = swing * l.side;
          l.leg.rotation.x = -swing * l.side;
        }
      }
    },
  };
}
