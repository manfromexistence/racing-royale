// TelekinesisController — 100% playable with Mouse + Keyboard, with an optional
// MediaPipe Hands webcam panel (Auto / Flight / Telekinesis) in the top-left.
//
// Mouse + Keyboard (default, no webcam required):
//   Hold Right-Click (or G)  lock onto the car / building under the crosshair and lift it
//   Mouse Move + Wheel       move the grabbed object in 3D space / pull-push distance
//   Left-Click (while held)  telekinetic throw — launch it forward with full impact FX
//   R (holding a building)   split & rip the building vertically into two halves
//   Q / E (split active)     push halves together / pull them apart
//   Left-Click (split)       slam the halves back together → pooled debris + dust burst
//
// Buildings are static merged batches, so a grabbed building is represented by a
// ripped-out facade chunk (two halves, footprint-matched) that lifts, splits and
// slams with pooled debris bursts. The car target is the real player taxi entity.

import * as THREE from 'three/webgpu';
import { cutFacade } from './facade-cut.js';
import { polygonContact } from './building-collision.js';

const MAX_GRAB_DIST = 78;
const MIN_HOLD_DIST = 3.5;
const MAX_HOLD_DIST = 72;
const THROW_SPEED = 62;
const CHUNK_MAX_W = 26;
const CHUNK_MAX_H = 22;
const MAX_SPLIT_SEP = 14;

const HAND_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';

export class TelekinesisController {
  constructor({ scene, camera, cameraSystem, controllerManager, destructionSystem, cityBlocks, allColliders, trafficSystem }) {
    this.scene = scene;
    this.camera = camera;
    this.cameraSystem = cameraSystem;
    this.cm = controllerManager;
    this.ds = destructionSystem;
    this.cityBlocks = cityBlocks;
    this.allColliders = allColliders || [];
    this.trafficSystem = trafficSystem;

    this.held = null;      // { type:'car'|'building', ... }
    this.thrown = null;    // { kind:'car'|'chunk', ... }
    this.fallingCar = null;
    this.target = null;    // current crosshair target { type, dist, ... }
    this.aim = { x: 0, y: 0 };
    this._lastPointer = { x: 0, y: 0 };
    this._gHeld = false;
    this._time = 0;

    // Scratch vectors (no per-frame allocations).
    this._dir = new THREE.Vector3();
    this._fwd = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._up = new THREE.Vector3();
    this._target = new THREE.Vector3();
    this._handPos = new THREE.Vector3();
    this._hit = { t: 0, nx: 0, nz: 1, ny: 0 };

    // DOM refs
    this.elReticle = document.getElementById('tk-reticle');
    this.elStatus = document.getElementById('tk-status');
    this.elHandState = document.getElementById('tk-hand-state');
    this.elWebcamBtn = document.getElementById('tk-webcam-toggle');
    this.elHandModeBtns = document.querySelectorAll('[data-hand-mode]');
    this.handMode = 'auto';

    // World visuals: tether line + target ring.
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    this.tether = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({
      color: 0x7df9ff, transparent: true, opacity: 0.85, depthWrite: false
    }));
    this.tether.name = 'TelekinesisTether';
    this.tether.frustumCulled = false;
    this.tether.visible = false;
    scene.add(this.tether);
    this.tether.updateMatrixWorld(true);

    this.ring = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.045, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.9, depthWrite: false })
    );
    this.ring.name = 'TelekinesisRing';
    this.ring.frustumCulled = false;
    this.ring.visible = false;
    scene.add(this.ring);
    this.ring.updateMatrixWorld(true);

    this.bindInput();
    this.bindPanel();
  }

  canUse() {
    const m = this.cm.activeMode;
    return m === 'person' || m === 'flight';
  }

  // ------------------------------------------------------------------ input
  bindInput() {
    const isTyping = (e) => {
      const t = e.target;
      return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    };

    // Right-click hold = grab. Prevent the browser context menu while active.
    window.addEventListener('contextmenu', (e) => {
      if (this.canUse()) e.preventDefault();
    }, true);

    window.addEventListener('pointerdown', (e) => {
      if (!this.canUse() || isTyping(e)) return;
      if (e.button === 2) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this._lastPointer.x=e.clientX;
        this._lastPointer.y=e.clientY;
        this.beginGrab();
      } else if (e.button === 0 && this.held) {
        // Left-click while holding: throw (or slam when split).
        e.preventDefault();
        e.stopPropagation();
        this.primaryAction();
      }
    }, true);

    window.addEventListener('pointerup', (e) => {
      if (e.button === 2 && this.held && !this._gHeld) this.release('drop');
    }, true);

    window.addEventListener('pointermove', (e) => {
      if (!this.held) { this._lastPointer.x = e.clientX; this._lastPointer.y = e.clientY; return; }
      const dx = e.clientX - this._lastPointer.x;
      const dy = e.clientY - this._lastPointer.y;
      this._lastPointer.x = e.clientX;
      this._lastPointer.y = e.clientY;
      this.aim.x = Math.max(-0.85, Math.min(0.85, this.aim.x + dx * 0.0022));
      this.aim.y = Math.max(-0.65, Math.min(0.75, this.aim.y + dy * 0.0022));
    }, true);

    window.addEventListener('wheel', (e) => {
      if (!this.held) return;
      e.preventDefault();
      e.stopPropagation();
      if (this.held.type === 'building' && this.held.split) {
        // Scroll adjusts split separation while halves are being ripped apart.
        this.held.sep = Math.max(0, Math.min(MAX_SPLIT_SEP, this.held.sep - e.deltaY * 0.01));
      } else {
        this.held.dist = Math.max(MIN_HOLD_DIST, Math.min(MAX_HOLD_DIST, this.held.dist + e.deltaY * 0.02));
      }
    }, { capture: true, passive: false });

    window.addEventListener('keydown', (e) => {
      if (!this.canUse() || isTyping(e)) return;
      if (e.code === 'KeyG') {
        if (!this.held && !this._gHeld) { this._gHeld = true; this.beginGrab(); }
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (!this.held) return;
      if (e.code === 'KeyR' && this.held.type === 'building') {
        if (!e.repeat) this.toggleSplit();
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (this.held.type === 'building' && this.held.split) {
        if (e.code === 'KeyE' || e.code === 'KeyQ') {
          const delta = e.code === 'KeyE' ? 1 : -1;
          this.held.sep = Math.max(0, Math.min(MAX_SPLIT_SEP, this.held.sep + delta * (e.shiftKey ? 1.2 : 0.55)));
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      }
    }, true);

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyG') {
        this._gHeld = false;
        if (this.held && !e.repeat) this.release('drop');
      }
    }, true);
  }

  bindPanel() {
    this.elHandModeBtns?.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handMode = btn.getAttribute('data-hand-mode') || 'auto';
        this.elHandModeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        if (this.elHandState) this.elHandState.textContent = `Hand mode: ${this.handMode[0].toUpperCase() + this.handMode.slice(1)}`;
      });
    });
    this.elWebcamBtn?.addEventListener('click', () => {
      if (this.handActive) this.disableHandTracking();
      else this.enableHandTracking();
    });
  }

  // -------------------------------------------------------------- targeting
  _rayBox(ox, oy, oz, dx, dy, dz, c) {
    // Slab ray/AABB test against a collider box; returns entry t + face normal.
    const minY = c.minY ?? 0;
    const maxY = c.maxY ?? 0;
    let tmin = 0, tmax = 1e9, nx = 0, ny = 0, nz = 0;
    const axes = [
      [ox, dx, c.minX, c.maxX, 0],
      [oy, dy, minY, maxY, 1],
      [oz, dz, c.minZ, c.maxZ, 2]
    ];
    for (const [o, d, lo, hi, axis] of axes) {
      if (Math.abs(d) < 1e-8) {
        if (o < lo || o > hi) return null;
        continue;
      }
      let t1 = (lo - o) / d;
      let t2 = (hi - o) / d;
      let sign = -1;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sign = 1; }
      if (t1 > tmin) {
        tmin = t1;
        nx = axis === 0 ? sign : 0;
        ny = axis === 1 ? sign : 0;
        nz = axis === 2 ? sign : 0;
      }
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
    if (tmax < 0) return null;
    this._hit.t = tmin;
    this._hit.nx = nx; this._hit.ny = ny; this._hit.nz = nz;
    return this._hit;
  }

  pickTarget() {
    const cam = this.camera;
    const origin = cam.position;
    cam.getWorldDirection(this._dir);
    const dx = this._dir.x, dy = this._dir.y, dz = this._dir.z;
    let best = null;

    // Car: the player's taxi (real Object3D entity) — sphere test around it.
    const carEnt = this.cm.entities.car;
    if (carEnt?.position && !carEnt._tkThrown && !carEnt._tkFalling) {
      const vx = carEnt.position.x - origin.x;
      const vy = (carEnt.position.y + 0.9) - origin.y;
      const vz = carEnt.position.z - origin.z;
      const t = vx * dx + vy * dy + vz * dz;
      if (t > 1.5 && t < MAX_GRAB_DIST) {
        const px = origin.x + dx * t, py = origin.y + dy * t, pz = origin.z + dz * t;
        const distSq = (px - carEnt.position.x) ** 2 + (py - carEnt.position.y - 0.9) ** 2 + (pz - carEnt.position.z) ** 2;
        if (distSq < 3.4 * 3.4) best = { type: 'car', dist: t, ent: carEnt };
      }
    }

    // Building: nearest collider box intersected by the crosshair ray.
    for (const v of this.trafficSystem?.cars ?? []) {
      if (!v.edge || v.held) continue;
      const x=v.x-origin.x, y=.95-origin.y, z=v.z-origin.z;
      const t=x*dx+y*dy+z*dz;
      if (t>1 && t<(best?.dist ?? MAX_GRAB_DIST) && x*x+y*y+z*z-t*t<3.24)
        best={type:'car',dist:t,traffic:v};
    }
    const near = this.cm.nearColliders
      ? this.cm.nearColliders(origin.x + dx * 24, origin.z + dz * 24, MAX_GRAB_DIST)
      : this.allColliders;
    for (let i = 0; i < near.length; i++) {
      const c = near[i];
      if (c.obb || c.destroyed || c._collapsing) continue;
      if ((c.maxY || 0) < 8) continue; // low props / cars are not building targets
      if (!c.buildingRecord && !c._landmarkSlices) continue;
      const hit = this._rayBox(origin.x, origin.y, origin.z, dx, dy, dz, c);
      if (!hit) continue;
      if (hit.t < 1.5 || hit.t > MAX_GRAB_DIST) continue;
      if (!best || hit.t < best.dist) {
        best = { type: 'building', dist: hit.t, col: c, nx: hit.nx, nz: hit.nz, ny: hit.ny };
      }
    }
    return best;
  }

  // ------------------------------------------------------------------ grab
  beginGrab() {
    if (this.held || this.thrown || this.fallingCar) return;
    const t = this.pickTarget();
    if (!t) return;
    this.aim.x = 0;
    this.aim.y = 0;
    if (t.type === 'car') {
      const v=t.traffic;
      const carEnt = v ? {
        type:'car', traffic:v, mesh:this.trafficSystem.ensureDeformableMesh(v),
        position:new THREE.Vector3(v.x,0,v.z), heading:v.yaw || 0,
        chassisPivot:new THREE.Object3D(), integrity:100, damage:0
      } : t.ent;
      if(v) { v.held=true; v.edge=null; this.movingCar=carEnt; }
      carEnt.speed = 0;
      carEnt.vx = carEnt.vz = 0;
      this.held = {
        type: 'car',
        ent: carEnt,
        dist: Math.max(MIN_HOLD_DIST, Math.min(MAX_HOLD_DIST, t.dist)),
        spin: 0,
        baseHeading: carEnt.heading
      };
      if (this.ds?._spawnSparkStreaks) {
        this.ds._spawnSparkStreaks(carEnt.position.x, carEnt.position.y + 1.0, carEnt.position.z, 0, 0, 8, 8, new THREE.Color(0x7df9ff));
      }
      return;
    }
    // Building: build a footprint-matched ripped-out facade chunk (two halves).
    const c = t.col;
    const rec = c.buildingRecord || c;
    const real=!!rec._footprintSlice;
    const w = real ? c.maxX-c.minX : Math.min(CHUNK_MAX_W, Math.max(4,c.maxX-c.minX));
    const d = real ? c.maxZ-c.minZ : Math.min(CHUNK_MAX_W, Math.max(4,c.maxZ-c.minZ));
    const h = real ? c.maxY : Math.min(CHUNK_MAX_H,Math.max(6,c.maxY*.55));
    const cx = (c.minX + c.maxX) * 0.5;
    const cz = (c.minZ + c.maxZ) * 0.5;
    const color = typeof rec.facadeColor === 'number' ? rec.facadeColor : 0x9a8f80;

    const chunk = new THREE.Group();
    chunk.name = 'TelekinesisBuildingChunk';
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0.04 });
    const halfGeo = new THREE.BoxGeometry(w / 2 - 0.08, h, d);
    for(const room of this.ds?._breachRooms ?? []) {
      if(room.userData.collider===c) this.ds.removeRoom(room);
    }
    const cut=cutFacade(c,new THREE.Vector3(cx,h/2+.25,cz));
    const left = cut?.pieces[0] ?? new THREE.Mesh(halfGeo, mat);
    const right = cut?.pieces[1] ?? new THREE.Mesh(halfGeo, mat);
    if(cut) {
      left.geometry.translate(w/4,0,0);
      right.geometry.translate(-w/4,0,0);
    }
    left.castShadow = right.castShadow = true;
    left.receiveShadow = right.receiveShadow = true;
    left.position.x = -w / 4;
    right.position.x = w / 4;
    chunk.add(left, right);
    chunk.position.set(cx, h / 2 + 0.25, cz);
    this.scene.add(chunk);
    chunk.updateMatrixWorld(true);

    this.held = {
      type: 'building',
      chunk, left, right, mat, halfGeo, cut,
      col: c,
      w, h, d,
      dist: Math.max(10, Math.min(MAX_HOLD_DIST, t.dist)),
      split: false,
      sep: 0,
      slam: 0,
      baseYaw: 0
    };
    if (this.ds?.spawnDebrisBurst) {
      this.ds.spawnDebrisBurst(cx, 2.0, cz, t.nx || 0, t.nz || 1, 18, { count: 12, persistent: true });
    }
    if (this.cameraSystem?.addTrauma) this.cameraSystem.addTrauma(0.2);
  }

  toggleSplit() {
    if (!this.held || this.held.type !== 'building') return;
    this.held.split = true;
    this.held.sep = Math.max(this.held.sep, 1.2);
    if (this.elStatus) this.elStatus.textContent = 'Building split — Q/E: pull apart · LMB: slam together';
  }

  /** Left-click while holding: throw (car / building chunk) or slam split halves. */
  primaryAction() {
    if (!this.held) return;
    const h = this.held;
    if (h.type === 'building' && h.split) {
      this.slamHalves();
      return;
    }
    this.throwHeld();
  }

  release() {
    if (!this.held) return;
    if (this.held.slamming && this.canUse()) return;
    const h = this.held;
    this.held = null;
    if (h.type === 'car') {
      // Drop: fall to the ground and settle.
      this.fallingCar = { ent: h.ent, vy: 0 };
    } else if (h.type === 'building') {
      this.disposeChunk(h);
    }
    this._hideVisuals();
  }

  disposeChunk(h) {
    if (!h?.chunk) return;
    this.scene.remove(h.chunk);
    h.cut?.restore();
    h.halfGeo?.dispose?.();
    h.mat?.dispose?.();
  }

  throwHeld() {
    const h = this.held;
    if (!h) return;
    this.held = null;
    this._computeTargetPoint(h.dist, this._target);
    const dir = this._fwd.copy(this._target).sub(this.camera.position).normalize();
    if (h.type === 'car') {
      const ent = h.ent;
      ent._tkThrown = true;
      ent.heading = Math.atan2(dir.x, dir.z);
      ent.speed = 0;
      ent.vx = ent.vz = 0;
      ent.chassisPivot.rotation.x = 0;
      ent.chassisPivot.rotation.z = 0;
      this.thrown = {
        kind: 'car',
        ent,
        vx: dir.x * THROW_SPEED,
        vy: dir.y * THROW_SPEED + 5.5,
        vz: dir.z * THROW_SPEED,
        spin: 2.5,
        life: 6
      };
      if (this.ds?._spawnSparkStreaks) {
        this.ds._spawnSparkStreaks(ent.position.x, ent.position.y + 1, ent.position.z, dir.x, dir.z, 16, 12, new THREE.Color(0x7df9ff));
      }
    } else if (h.type === 'building') {
      this.thrown = {
        kind: 'chunk',
        held: h,
        chunk: h.chunk,
        vx: dir.x * THROW_SPEED * 0.8,
        vy: dir.y * THROW_SPEED * 0.8 + 4,
        vz: dir.z * THROW_SPEED * 0.8,
        spin: 0.9,
        life: 5
      };
    }
    this._hideVisuals();
  }

  slamHalves() {
    const h = this.held;
    if (!h || h.type !== 'building') return;
    if (!h.slamming) { h.slamming=true; return; }
    this.held = null;
    this._hideVisuals();
    const cx = h.chunk.position.x, cy = h.chunk.position.y, cz = h.chunk.position.z;
    // Massive pooled debris + dust burst at the slam point.
    if (this.ds) {
      const brick = this.ds.mats?.brick;
      this.ds.spawnDebrisBurst?.(cx, cy, cz, 0, 0, 34, { count: 18, matA: brick, matB: this.ds.mats?.concrete, scaleMin: 0.2, scaleMax: 0.5 });
      this.ds.spawnDebrisBurst?.(cx, cy, cz, 0, 0, 28, { count: 14, matA: this.ds.mats?.glassShard, matB: brick, scaleMin: 0.14, scaleMax: 0.34 });
      this.ds._spawnSparkStreaks?.(cx, cy, cz, 0, 0, 26, 18);
      for (let i = 0; i < 6; i++) {
        this.ds._spawnVolumetricPlume?.(cx + (Math.random() - 0.5) * 2.5, cy + (Math.random() - 0.5) * 1.5, cz + (Math.random() - 0.5) * 2.5, 'dust', 1.4, 2.2, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3);
      }
      if (this.ds.stats) this.ds.stats.buildingsDamaged = (this.ds.stats.buildingsDamaged || 0) + 1;
    }
    this.cameraSystem?.addTrauma?.(0.7);
    this.disposeChunk(h);
  }

  _hideVisuals() {
    this.tether.visible = false;
    this.ring.visible = false;
  }

  // --------------------------------------------------------------- helpers
  _computeTargetPoint(dist, out) {
    const cam = this.camera;
    cam.getWorldDirection(this._fwd);
    this._right.crossVectors(this._fwd, cam.up).normalize();
    this._up.crossVectors(this._right, this._fwd).normalize();
    out.copy(cam.position)
      .addScaledVector(this._fwd, dist)
      .addScaledVector(this._right, this.aim.x * dist * 0.6)
      .addScaledVector(this._up, this.aim.y * dist * 0.6);
    return out;
  }

  _handWorld(out) {
    const ent = this.cm.getActiveEntity();
    const hand=ent.womanAvatar?.bones.RightHand;
    if(hand) {
      const {RightArm:arm,RightForeArm:elbow}=ent.womanAvatar.bones;
      if(arm && elbow) {
        const origin=arm.getWorldPosition(new THREE.Vector3());
        const from=elbow.getWorldPosition(new THREE.Vector3()).sub(origin).normalize();
        const to=this._target.clone().sub(origin).normalize();
        const parent=arm.parent.getWorldQuaternion(new THREE.Quaternion());
        const rotation=new THREE.Quaternion().setFromUnitVectors(from,to);
        arm.quaternion.premultiply(parent.clone().invert().multiply(rotation).multiply(parent));
      }
      return hand.getWorldPosition(out);
    }
    if (!ent?.position) return out.set(0, 1.4, 0);
    const h = ent.heading || 0;
    // Right hand, held out toward the target.
    return out.set(
      ent.position.x + Math.sin(h) * 0.55 + Math.cos(h) * 0.45,
      ent.position.y + 1.35,
      ent.position.z + Math.cos(h) * 0.55 - Math.sin(h) * 0.45
    );
  }

  _updateVisuals() {
    if (!this.held) { this._hideVisuals(); return; }
    const h = this.held;
    this._computeTargetPoint(h.dist, this._target);
    let cx = this._target.x, cy = this._target.y, cz = this._target.z, radius = 2.2;
    if (h.type === 'car') {
      cx = h.ent.position.x; cy = h.ent.position.y + 1.0; cz = h.ent.position.z; radius = 3.0;
    } else {
      cx = h.chunk.position.x; cy = h.chunk.position.y; cz = h.chunk.position.z; radius = Math.max(3.5, Math.min(h.w, h.d) * 0.55);
    }
    this._handWorld(this._handPos);
    const posAttr = this.tether.geometry.getAttribute('position');
    posAttr.setXYZ(0, this._handPos.x, this._handPos.y, this._handPos.z);
    posAttr.setXYZ(1, cx, cy, cz);
    posAttr.needsUpdate = true;
    this.tether.visible = true;

    this.ring.visible = true;
    this.ring.position.set(cx, cy, cz);
    this.ring.lookAt(this.camera.position);
    const pulse = 1 + Math.sin(this._time * 6) * 0.04;
    this.ring.scale.setScalar(radius * pulse);
    this.ring.rotateZ(this._time * 0.8);
    this.ring.updateMatrixWorld(true);
  }

  // ------------------------------------------------------------- simulation
  update(dt, elapsed) {
    this._time += dt;
    const canUse = this.canUse();
    if (!canUse && (this.held || this.thrown)) {
      if (this.held) this.release();
      if (this.thrown) this._endThrown(null, false);
    }

    // ---- Thrown objects (telekinetic car / chunk) ----
    const steps=Math.max(1,Math.ceil(dt*90));
    for(let i=0;i<steps && this.thrown;i++) this._updateThrown(dt/steps);

    // ---- Dropped car falling back to the street ----
    if (this.fallingCar) {
      const ent = this.fallingCar.ent;
      const ground = this.cm.getGroundHeight(ent.position.x, ent.position.z, 'person');
      this.fallingCar.vy -= 19.6 * dt;
      ent.position.y += this.fallingCar.vy * dt;
      if (ent.position.y <= ground) {
        ent.position.y = ground;
        ent.chassisPivot.rotation.x = 0;
        ent.chassisPivot.rotation.z = 0;
        if(ent.traffic) {
          ent.traffic.held=false;
          ent.traffic.edge=null;
          ent.mesh.visible=false;
          this.movingCar=null;
        }
        this.fallingCar = null;
      }
    }

    // ---- Held object follows the aim point ----
    if (this.held) {
      const h = this.held;
      this._computeTargetPoint(h.dist, this._target);
      const k = 1 - Math.exp(-dt * 9);
      if (h.type === 'car') {
        const ent = h.ent;
        ent.position.x += (this._target.x - ent.position.x) * k;
        ent.position.y += (this._target.y - 1.0 - ent.position.y) * k;
        ent.position.z += (this._target.z - ent.position.z) * k;
        ent.position.y = Math.max(0.05, ent.position.y);
        h.spin += dt * 0.9;
        ent.heading = h.baseHeading + h.spin;
        ent.chassisPivot.rotation.z = Math.sin(this._time * 2.2) * 0.22;
        ent.chassisPivot.rotation.x = Math.sin(this._time * 1.7) * 0.16;
      } else {
        const c = h.chunk;
        c.position.x += (this._target.x - c.position.x) * k;
        c.position.y += (Math.max(h.h/2+2,this._target.y) - c.position.y) * k;
        c.position.z += (this._target.z - c.position.z) * k;
        c.rotation.y = h.baseYaw + Math.sin(this._time * 0.7) * 0.12;
        // Split & rip: halves slide apart along local X.
        const half = h.w / 4;
        if(h.slamming) h.sep=Math.max(0,h.sep-dt*32);
        const sep = h.split ? h.sep : 0;
        h.left.position.x = -half - sep / 2;
        h.right.position.x = half + sep / 2;
        c.updateMatrixWorld(true);
        if(h.slamming && !sep) this.slamHalves();
      }
      this._updateVisuals();
    } else {
      this._hideVisuals();
      // Crosshair target acquisition + reticle feedback.
      this.target = canUse ? this.pickTarget() : null;
      if (this.elReticle) this.elReticle.classList.toggle('locked', !!this.target);
    }

    // Traffic resets its batches each frame. Draw the detached car afterwards.
    const moving=this.movingCar;
    if(moving) {
      const pivot=moving.chassisPivot;
      pivot.position.copy(moving.position);
      pivot.rotation.order='YXZ';
      pivot.rotation.y=moving.heading;
      pivot.updateMatrix();
      moving.mesh.visible=true;
      moving.mesh.setMatrixAt(0,pivot.matrix);
      moving.mesh.instanceMatrix.needsUpdate=true;
    }
    // ---- Hand-tracking gestures (optional webcam) ----
    if (this.handActive) this._processHandGestures();

    // ---- Status text ----
    if (this.elStatus) {
      let text;
      if (this.held) {
        if (this.held.type === 'car') text = 'Holding car — Mouse: move · Wheel: distance · LMB: throw';
        else if (this.held.split) text = 'Building SPLIT — Q/E: pull apart · LMB: slam together';
        else text = 'Holding BUILDING — Mouse: move · Wheel: distance · R: split & rip · LMB: throw';
      } else if (this.target) {
        text = `Locked: ${this.target.type === 'car' ? 'Car' : 'Building'} — hold Right-Click / G to lift`;
      } else {
        text = canUse ? 'Mouse + Keyboard · aim at a car or building' : 'Telekinesis available in Human / Flight modes';
      }
      if (this._lastStatus !== text) {
        this._lastStatus = text;
        this.elStatus.textContent = text;
      }
    }
  }

  _updateThrown(dt) {
    const t = this.thrown;
    t.life -= dt;
    const pos = t.kind === 'car' ? t.ent.position : t.chunk.position;
    t.vy -= 19.6 * dt;
    const prevX = pos.x, prevY = pos.y, prevZ = pos.z;
    pos.x += t.vx * dt;
    pos.y += t.vy * dt;
    pos.z += t.vz * dt;
    const speed = Math.hypot(t.vx, t.vy, t.vz);

    if (t.kind === 'car') {
      const ent = t.ent;
      ent.heading += t.spin * dt;
      ent.chassisPivot.rotation.x += t.spin * dt * 1.6;
      ent.chassisPivot.rotation.z += t.spin * dt * 0.7;
    } else {
      t.chunk.rotation.x += t.spin * dt * 0.6;
      t.chunk.rotation.z += t.spin * dt * 0.4;
      t.chunk.updateMatrixWorld(true);
    }

    // Collide with buildings (swept sphere vs nearby collider boxes).
    const near = this.cm.nearColliders(pos.x, pos.z, 6);
    for (let i = 0; i < near.length; i++) {
      const c = near[i];
      if (c.destroyed || c._collapsing || (c.maxY || 0) < 1.2) continue;
      const minY = c.minY ?? 0, maxY = c.maxY ?? 0;
      if (pos.y + 1.2 < minY || pos.y - 1.2 > maxY) continue;
      if (pos.x + 1.6 < c.minX || pos.x - 1.6 > c.maxX || pos.z + 1.6 < c.minZ || pos.z - 1.6 > c.maxZ) continue;
      // Impact normal from the entry side.
      let nx = 0, nz = 0;
      const px = prevX - pos.x, pz = prevZ - pos.z;
      if (Math.abs(px) > Math.abs(pz)) nx = px > 0 ? 1 : -1; else nz = pz > 0 ? 1 : -1;
      let offset=1.4;
      if(c.polygon) {
        const contact={};
        if(!polygonContact(c.polygon,pos.x,pos.z,{radius:1.4},contact)) continue;
        nx=contact.nx;
        nz=contact.nz;
        offset-=contact.depth;
      }
      if (this.ds?.onBuildingCollision && t.kind === 'car') {
        this.ds.onBuildingCollision(t.ent, 'car', pos.x - nx * offset, pos.y, pos.z - nz * offset, nx, nz, Math.max(10, speed), true, c);
      } else if (this.ds) {
        this.ds.spawnDebrisBurst?.(pos.x, pos.y, pos.z, nx, nz, 24, { count: 14 });
        this.ds._spawnSparkStreaks?.(pos.x, pos.y, pos.z, nx, nz, 24, 14);
        if (this.ds.breachWallInterior) this.ds.breachWallInterior(pos.x - nx * 1.4, pos.y, pos.z - nz * 1.4, nx, nz, { speed: 20, collider: c });
      }
      this.cameraSystem?.addTrauma?.(0.35);
      this._endThrown(pos, true);
      return;
    }

    // Ground / water impact.
    const ground = this.cm.getGroundHeight(pos.x, pos.z, 'person');
    if (pos.y <= ground + (t.kind === 'car' ? 0.4 : 0.8)) {
      pos.y = ground + (t.kind === 'car' ? 0.4 : 0.8);
      if (this.ds?.spawnDebrisBurst) {
        this.ds.spawnDebrisBurst(pos.x, ground + 0.4, pos.z, t.vx * 0.02, t.vz * 0.02, 20, { count: 12 });
        this.ds._spawnSparkStreaks?.(pos.x, ground + 0.4, pos.z, 0, 0, 16, 10);
      }
      this.cameraSystem?.addTrauma?.(0.25);
      this._endThrown(pos, false);
      return;
    }
    if (t.life <= 0) this._endThrown(pos, false);
  }

  _endThrown(pos, hitWall) {
    const t = this.thrown;
    this.thrown = null;
    if (!t) return;
    if (t.kind === 'car') {
      const ent = t.ent;
      ent._tkThrown = false;
      ent.speed = 0; ent.vx = ent.vz = 0;
      ent.chassisPivot.rotation.x = 0;
      ent.chassisPivot.rotation.z = 0;
      ent.heading = Math.round(ent.heading / (Math.PI / 2)) * (Math.PI / 2);
      this.fallingCar = { ent, vy: hitWall ? -2 : 0 };
    } else {
      this.disposeChunk(t.held);
    }
  }

  // -------------------------------------------------- optional webcam hands
  async enableHandTracking() {
    if (this.handActive) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      if (this.elHandState) this.elHandState.textContent = 'Hand tracking: camera API unavailable';
      return;
    }
    try {
      if (this.elHandState) this.elHandState.textContent = 'Hand tracking: requesting camera…';
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' }, audio: false });
      this.handVideo = document.createElement('video');
      this.handVideo.playsInline = true;
      this.handVideo.muted = true;
      this.handVideo.srcObject = stream;
      await this.handVideo.play().catch(() => {});
      this.handStream = stream;

      if (!window.Hands) {
        if (this.elHandState) this.elHandState.textContent = 'Hand tracking: loading MediaPipe Hands…';
        await this._loadScript(HAND_CDN + 'hands.js');
      }
      if (!window.Hands) throw new Error('MediaPipe Hands failed to load');
      const hands = new window.Hands({ locateFile: (f) => HAND_CDN + f });
      hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.5 });
      hands.onResults((r) => this._onHandResults(r));
      this.hands = hands;
      this.handActive = true;
      this._handPrev = { pinch: false, open: false };
      this.handTimer = setInterval(() => {
        if (!this.handActive || !this.handVideo || this.handVideo.readyState < 2) return;
        this.hands.send({ image: this.handVideo }).catch(() => {});
      }, 100);
      if (this.elWebcamBtn) this.elWebcamBtn.textContent = 'Disable Hand Cam';
      if (this.elHandState) this.elHandState.textContent = `Hand tracking: On · mode ${this.handMode}`;
      console.info('[telekinesis] webcam hand tracking enabled');
    } catch (err) {
      console.warn('[telekinesis] webcam hand tracking unavailable:', err?.message || err);
      this.disableHandTracking();
      if (this.elHandState) this.elHandState.textContent = 'Hand tracking: unavailable (using Mouse + Keyboard)';
    }
  }

  _loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.crossOrigin = 'anonymous';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  disableHandTracking() {
    this.handActive = false;
    if (this.handTimer) { clearInterval(this.handTimer); this.handTimer = null; }
    try { this.handStream?.getTracks?.().forEach((t) => t.stop()); } catch { /* ignore */ }
    this.handStream = null;
    this.hands = null;
    if (this.elWebcamBtn) this.elWebcamBtn.textContent = 'Enable Hand Cam';
    if (this.elHandState) this.elHandState.textContent = 'Hand tracking: Off (Mouse + Keyboard active)';
  }

  _onHandResults(results) {
    const lm = results?.multiHandLandmarks?.[0];
    if (!lm) { this.hand = null; return; }
    const d = (a, b) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y, (lm[a].z || 0) - (lm[b].z || 0));
    const pinch = d(4, 8) < 0.07;
    // Open palm: every fingertip further from the wrist than its PIP joint.
    const pairs = [[8, 6], [12, 10], [16, 14], [20, 18]];
    let extended = 0;
    for (const [tip, pip] of pairs) if (d(tip, 0) > d(pip, 0) * 1.12) extended++;
    const open = extended >= 3 && !pinch;
    this.hand = { pinch, open, ts: performance.now() };
  }

  _processHandGestures() {
    if (!this.canUse()) return;
    const h = this.hand;
    if (!h) return;
    if (performance.now() - h.ts > 900) return; // stale frames: ignore
    const prev = this._handPrev || { pinch: false, open: false };
    const pinchRise = h.pinch && !prev.pinch;
    const pinchFall = !h.pinch && prev.pinch;
    const openRise = h.open && !prev.open;
    const flightGesture = this.handMode === 'flight' || (this.handMode === 'auto' && !this.held && !this.target);

    if (pinchRise && this.handMode !== 'flight') {
      if (!this.held) this.beginGrab();
    } else if (pinchFall && this.held) {
      this.primaryAction();
    }
    if (openRise && flightGesture) {
      if (this.cm.activeMode==='person') document.getElementById('mode-flight')?.click();
      this.cm.setFlight?.(true);
      if (this.elHandState) this.elHandState.textContent = 'Hand gesture: open palm → takeoff';
    }
    this._handPrev = { pinch: h.pinch, open: h.open };
  }
}
