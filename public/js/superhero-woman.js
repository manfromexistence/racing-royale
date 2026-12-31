// 3D woman player avatar (rigged, skinned, animated) for Walk + Superhero Flight + Swim.
//
// Model: public/models/characters/woman.glb — copied from the multiverse asset set
// (D:\multiverse_raw_assets\phase2\extracted\poly_City-Pack-kJqRAIGsw0\Animated Woman.glb).
// 41-joint Mixamo-style skeleton (Hips / Spine / Spine1 / Spine2 / Neck / Head /
// Left|Right Shoulder / Arm / ForeArm / Hand / UpLeg / Leg / Foot) with 10 baked
// clips (Idle, Walking, Running, Jump, Jump2, Punch, PickUp, Death, SitIdle, Sitting).
//
// Normalized to 1.70 m tall, bottom-center pivot (min.y = 0), facing +Z (the
// direction heading 0 moves in controllers.js), original PBR texture preserved.

import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';

const WOMAN_HEIGHT_M = 1.70;
const FETCH_TIMEOUT_MS = 60000;

function timeoutSignal(ms) {
  if (AbortSignal.timeout) return AbortSignal.timeout(ms);
  const controller = new AbortController();
  setTimeout(() => controller.abort(new Error('Timed out after ' + ms + 'ms')), ms);
  return controller.signal;
}

function candidateUrls() {
  return [...new Set([
    new URL('../models/characters/woman.glb', import.meta.url).href,
    new URL('models/characters/woman.glb', document.baseURI).href,
    new URL('/models/characters/woman.glb', location.origin).href,
    new URL('/public/models/characters/woman.glb', location.origin).href,
    'https://raw.githubusercontent.com/manfromexistence/racing-royale/main/public/models/characters/woman.glb'
  ])];
}

let gltfPromise = null;

/** Load + parse the woman GLB once (multi-base probing, cached). */
export function loadWomanGLTF() {
  if (gltfPromise) return gltfPromise;
  gltfPromise = (async () => {
    const loader = new GLTFLoader();
    const failures = [];
    for (const url of candidateUrls()) {
      try {
        const res = await fetch(url, { signal: timeoutSignal(FETCH_TIMEOUT_MS) });
        if (!res.ok) { failures.push('HTTP ' + res.status + ' ' + url); continue; }
        const buffer = await res.arrayBuffer();
        const gltf = await loader.parseAsync(buffer, url.slice(0, url.lastIndexOf('/') + 1));
        console.info('[woman] model loaded:', url, '— clips:', (gltf.animations || []).map((c) => c.name).join(', '));
        return gltf;
      } catch (err) {
        failures.push((err?.message || err) + ' ' + url);
      }
    }
    throw Error('woman.glb unreachable — tried:\n  ' + failures.join('\n  '));
  })();
  return gltfPromise;
}

const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();

/** Additive local rotation on top of the mixer's pose (applied after mixer.update). */
function addBoneRot(bone, x, y, z) {
  if (!bone) return;
  _quat.setFromEuler(_euler.set(x, y, z));
  bone.quaternion.multiply(_quat);
}

/**
 * Build a self-contained woman avatar (own cloned skeleton, own mixer) that can be
 * parented to any entity root. Exposes procedural flight banking + locomotion.
 */
export function createWomanAvatar(gltf) {
  const root = new THREE.Group();
  root.name = 'WomanAvatar';

  const model = cloneSkeleton(gltf.scene || gltf.scenes?.[0]);
  model.traverse((o) => {
    if (o.isMesh || o.isSkinnedMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false; // skinned bounds lag the bones
    }
  });

  // Normalize: 1.70 m tall, feet on y=0, centered on the footprint, facing +Z.
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model, true);
  const size = box.getSize(new THREE.Vector3());
  const scale = WOMAN_HEIGHT_M / Math.max(0.001, size.y);
  model.scale.setScalar(scale);
  model.updateMatrixWorld(true);
  box.setFromObject(model, true);
  model.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  root.add(model);

  // Skeleton lookup (41 joints in the GLB; keep the ones the banking code drives).
  const bones = {};
  model.traverse((o) => {
    if (!o.isBone) return;
    const n = (o.name || '').replace(/^.*\|/, '');
    if (n) bones[n] = o;
  });

  // Animation clips.
  const clips = gltf.animations || [];
  const find = (re) => clips.find((c) => re.test((c.name || '').split('|').pop().trim()));
  const clipIdle = find(/^idle$/i) || find(/idle/i);
  const clipWalk = find(/^walking$/i) || find(/walk/i);
  const clipRun = find(/^running$/i) || find(/run/i);
  const clipJump = find(/^jump$/i);
  const clipPunch = find(/^punch$/i);

  const mixer = new THREE.AnimationMixer(model);
  const action = (clip) => {
    if (!clip) return null;
    const a = mixer.clipAction(clip);
    a.enabled = true;
    a.play();
    a.setEffectiveWeight(0);
    a.setEffectiveTimeScale(0);
    return a;
  };
  const idle = action(clipIdle);
  const walk = action(clipWalk);
  const run = action(clipRun);
  const jump = action(clipJump);
  const punch = action(clipPunch);
  if (idle) { idle.setEffectiveWeight(1); idle.setEffectiveTimeScale(1); }

  let jumpTimer = 0;
  let punchTimer = 0;
  let mode = 'ground'; // 'ground' | 'flight' | 'swim'
  let pendingPose = null; // flight pose applied AFTER mixer.update (see update)

  function playJump() {
    if (!jump) return;
    jumpTimer = 0.9;
    for (const a of [idle, walk, run]) if (a) a.setEffectiveWeight(0);
    jump.reset();
    jump.setLoop(THREE.LoopOnce, 1);
    jump.clampWhenFinished = true;
    jump.setEffectiveWeight(1);
    jump.setEffectiveTimeScale(1);
    jump.play();
  }

  function playPunch() {
    if (!punch) return;
    punchTimer = 0.55;
    for (const a of [idle, walk, run]) if (a) a.setEffectiveWeight(0);
    punch.reset();
    punch.setLoop(THREE.LoopOnce, 1);
    punch.clampWhenFinished = true;
    punch.setEffectiveWeight(1);
    punch.setEffectiveTimeScale(1.6);
    punch.play();
  }

  /** Ground locomotion: idle / walk / run blended by speed. */
  function setLocomotion(speed) {
    if (jumpTimer > 0 || punchTimer > 0) return;
    const spd = Math.abs(speed);
    const wIdle = spd < 0.2 ? 1 : 0;
    const wRun = spd > 5.2 ? 1 : 0;
    const wWalk = 1 - wIdle - wRun;
    if (idle) { idle.setEffectiveWeight(wIdle); idle.setEffectiveTimeScale(wIdle ? 1 : 0); }
    if (walk) { walk.setEffectiveWeight(wWalk); walk.setEffectiveTimeScale(wWalk ? Math.min(1.8, 0.65 + spd * 0.22) : 0); }
    if (run) { run.setEffectiveWeight(wRun); run.setEffectiveTimeScale(wRun ? Math.min(1.6, 0.6 + spd * 0.12) : 0); }
  }

  /**
   * Weighted superhero flight pose. Called every frame for the flight entity:
   *  - pitch torso forward as speed rises (bones + root lean)
   *  - bank shoulders & hips into turns from angular velocity (roll)
   *  - sweep arms back during boost
   *  - hover upright with subtle breathing/bobbing when stationary
   * Root transform is set immediately; the additive bone rotations are queued
   * and applied right AFTER mixer.update() so the clip pose never wipes them.
   */
  function applyFlightPose(pose) {
    const { pitch = 0, roll = 0, speedFrac = 0, boost = 0, hover = false, swimming = false, elapsed = 0, verticalVel = 0 } = pose;
    mode = swimming ? 'swim' : 'flight';
    pendingPose = { pitch, roll, speedFrac, boost, hover, swimming, elapsed, verticalVel };
    // Root: lean + bank. rotation.x > 0 pitches the +Z nose down (forward).
    root.rotation.x = swimming ? 1.08 : pitch * 0.5;
    root.rotation.z = roll * 0.9;
    root.position.y = swimming
      ? Math.sin(elapsed * 2.4) * 0.04
      : (hover ? Math.sin(elapsed * 2.1) * 0.07 : Math.sin(elapsed * 3.4) * 0.025);
  }

  /** Additive bone banking — must run after mixer.update() has written the clip pose. */
  function applyBoneBanking({ pitch, roll, speedFrac, boost, hover, swimming, elapsed, verticalVel }) {
    // Hover: upright (blend the flight pitch out), arms relaxed.
    const lean = swimming ? 0 : pitch;
    const breath = Math.sin(elapsed * 1.7) * (hover ? 0.035 : 0.012);
    addBoneRot(bones.Spine, lean * 0.2 + breath, 0, roll * 0.15);
    addBoneRot(bones.Spine1, lean * 0.24 + breath, 0, roll * 0.15);
    addBoneRot(bones.Spine2, lean * 0.2, 0, roll * 0.12);
    // Head keeps looking where she flies.
    addBoneRot(bones.Neck, -lean * 0.38, 0, -roll * 0.22);
    addBoneRot(bones.Head, -lean * 0.22, 0, -roll * 0.15);
    // Shoulders + hips bank into turns.
    addBoneRot(bones.LeftShoulder, 0, 0, -roll * 0.34);
    addBoneRot(bones.RightShoulder, 0, 0, -roll * 0.34);
    addBoneRot(bones.Hips, 0, 0, roll * 0.3);
    // Arms sweep back during boost; swim stroke while swimming.
    const sweep = boost * 1.0;
    if (swimming) {
      const stroke = Math.sin(elapsed * 3.2);
      addBoneRot(bones.LeftArm, -1.1 + stroke * 0.9, 0, 0.35);
      addBoneRot(bones.RightArm, -1.1 - stroke * 0.9, 0, -0.35);
      addBoneRot(bones.LeftForeArm, -0.3 - stroke * 0.4, 0, 0);
      addBoneRot(bones.RightForeArm, -0.3 + stroke * 0.4, 0, 0);
      addBoneRot(bones.LeftUpLeg, 0.25 + stroke * 0.35, 0, 0);
      addBoneRot(bones.RightUpLeg, 0.25 - stroke * 0.35, 0, 0);
      addBoneRot(bones.LeftLeg, -0.35 - Math.max(0, stroke) * 0.3, 0, 0);
      addBoneRot(bones.RightLeg, -0.35 - Math.max(0, -stroke) * 0.3, 0, 0);
    } else {
      addBoneRot(bones.LeftArm, -sweep * 0.95 - lean * 0.25, 0, sweep * 0.5 + 0.12);
      addBoneRot(bones.RightArm, -sweep * 0.95 - lean * 0.25, 0, -sweep * 0.5 - 0.12);
      addBoneRot(bones.LeftForeArm, -sweep * 0.45, 0, 0);
      addBoneRot(bones.RightForeArm, -sweep * 0.45, 0, 0);
      // Legs trail behind the body in fast flight, dangle when hovering.
      const trail = hover ? 0.05 : 0.18 + speedFrac * 0.25 - Math.max(-0.2, Math.min(0.2, verticalVel * 0.01));
      addBoneRot(bones.LeftUpLeg, -trail, 0, 0);
      addBoneRot(bones.RightUpLeg, -trail, 0, 0);
      addBoneRot(bones.LeftLeg, trail * 0.9, 0, 0);
      addBoneRot(bones.RightLeg, trail * 0.9, 0, 0);
    }
  }

  function resetFlightPose() {
    mode = 'ground';
    pendingPose = null;
    root.rotation.x = 0;
    root.rotation.z = 0;
    root.position.y = 0;
  }

  // Restore the base pose even when the mixer skips unchanged tracks.
  const poseBones=Object.values(bones).map(bone=>[bone,bone.quaternion.clone()]);
  function update(dt, elapsed) {
    for(const [bone,q] of poseBones) bone.quaternion.copy(q);
    if (jumpTimer > 0) {
      jumpTimer = Math.max(0, jumpTimer - dt);
      if (jumpTimer === 0 && jump) jump.setEffectiveWeight(0);
    }
    if (punchTimer > 0) {
      punchTimer = Math.max(0, punchTimer - dt);
      if (punchTimer === 0 && punch) punch.setEffectiveWeight(0);
    }
    // Flight/swim keep the Idle clip as the base pose (setLocomotion(0) sets its
    // weight to 1); the additive banking / stroke rotations go on top of it.
    mixer.update(dt);
    for(const [bone,q] of poseBones) q.copy(bone.quaternion);
    // Additive banking goes on top of the freshly evaluated clip pose.
    if (pendingPose) applyBoneBanking(pendingPose);
  }

  return {
    root, model, bones, mixer, clips, actions: { idle, walk, run, jump, punch },
    setLocomotion, applyFlightPose, resetFlightPose, update, playJump, playPunch,
    get mode() { return mode; }
  };
}

/**
 * Install the woman as the Walk avatar (person entity) and the Superhero Flight
 * avatar (flight entity). Returns `{ update(dt, elapsed) }` or null on failure.
 */
export async function installWomanPlayer({ controllerManager }) {
  let gltf;
  try {
    gltf = await loadWomanGLTF();
  } catch (err) {
    console.warn('[woman] avatar unavailable, keeping existing character:', err?.message || err);
    return null;
  }

  const person = controllerManager.entities.person;
  const flight = controllerManager.entities.flight;
  let personAvatar = null;
  let flightAvatar = null;

  if (person?.mesh) {
    // Remove the low-poly pedestrian crowd entirely (hiding is not enough: the
    // pose pass makes its meshes visible again every frame).
    if (person.crowd?.meshes) {
      for (const m of person.crowd.meshes) {
        m.visible = false;
        m.parent?.remove(m);
      }
    }
    person.useAraHuman = true; // controllers.js skips the procedural rig when this is set
    for (const child of [...person.mesh.children]) {
      if (child.userData?.araGallery) {
        person.mesh.remove(child);
        child.traverse?.((o) => { o.geometry?.dispose?.(); });
      }
    }
    personAvatar = createWomanAvatar(gltf);
    personAvatar.root.name = 'WomanWalkAvatar';
    person.mesh.add(personAvatar.root);
    person.womanAvatar = personAvatar;
  }

  if (flight?.mesh) {
    flightAvatar = createWomanAvatar(gltf);
    flightAvatar.root.name = 'WomanFlightAvatar';
    flight.mesh.add(flightAvatar.root);
    flight.womanAvatar = flightAvatar;
  }

  const state = { ready: true, source: 'Animated Woman (multiverse) — 41-joint rig, 10 clips' };
  console.info('[woman] player avatar installed:', state.source, 'bones:', Object.keys(personAvatar?.bones || flightAvatar?.bones || {}).length);

  return {
    ...state,
    personAvatar,
    flightAvatar,
    update(dt, elapsed) {
      // --- Walk / Swim / idle avatar (person entity) ---
      if (personAvatar) {
        const p = person;
        if (controllerManager.activeMode === 'flight') {
          personAvatar.setLocomotion(0);
          personAvatar.resetFlightPose();
        } else {
          // Jump clip when she leaves the ground on foot.
          if ((p.verticalVel || 0) > 2.5 && !personAvatar._airJumped) {
            personAvatar._airJumped = true;
            personAvatar.playJump();
          }
          if ((p.verticalVel || 0) <= 0.1) personAvatar._airJumped = false;
          personAvatar.setLocomotion(p.speed || 0);
          personAvatar.resetFlightPose();
        }
        personAvatar.update(dt, elapsed);
      }
      // --- Superhero flight avatar (flight entity) ---
      if (flightAvatar) {
        const f = flight;
        if (controllerManager.activeMode === 'flight') {
          const hovering = f.flying && Math.abs(f.speed || 0) < 0.6 && Math.abs(f.verticalVel || 0) < 0.8;
          flightAvatar.setLocomotion(0);
          flightAvatar.applyFlightPose({
            pitch: f.pitch || 0,
            roll: f.roll || 0,
            speedFrac: f.speedFrac || 0,
            boost: Math.min(1, Math.max(0, f._boostFlash || 0)),
            hover: hovering && !f.swimming,
            swimming: !!f.swimming,
            elapsed,
            verticalVel: f.verticalVel || 0
          });
          flightAvatar.update(dt, elapsed);
        } else {
          flightAvatar.resetFlightPose();
          flightAvatar.setLocomotion(0);
          flightAvatar.update(dt, elapsed);
        }
      }
    }
  };
}
