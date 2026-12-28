// Instanced debris renderer + impact event router for the WASM destruction system.
//
// One pre-allocated InstancedMesh renders every active debris chunk (max 384 bodies),
// reading matrices/colors straight from the WASM shared buffers. No per-hit mesh or
// geometry allocation happens here.

import * as THREE from 'three/webgpu';
import { attribute, uv, vec2, fract, step, mix } from 'three/tsl';

export class WasmDestructionBridge {
  constructor(physics, destructionSystem) {
    this.physics = physics;
    this.destruction = destructionSystem;
    this.capacity = physics.capacity;
    this._prevCount = -1;

    const geo = new THREE.BoxGeometry(1, 1, 1);
    // Per-instance chunk tint driven from the WASM debris color buffer.
    this.colorAttr = new THREE.InstancedBufferAttribute(new Float32Array(this.capacity * 3), 3);
    geo.setAttribute('chunkColor', this.colorAttr);
    // Per-instance facade UV offset (kept for materials that sample a tiled facade).
    this.uvAttr = new THREE.InstancedBufferAttribute(new Float32Array(this.capacity * 2), 2);
    geo.setAttribute('chunkUv', this.uvAttr);

    const mat = new THREE.MeshStandardNodeMaterial({
      roughness: 0.88,
      metalness: 0.03
    });
    // Brick/panel joint pattern so chunks read as broken masonry, not flat cubes.
    const cells = fract(uv().mul(vec2(3.0, 5.0)));
    const joint = step(0.07, cells.x).mul(step(0.09, cells.y));
    const tint = attribute('chunkColor', 'vec3');
    mat.colorNode = tint.mul(mix(0.55, 1.0, joint));

    this.mesh = new THREE.InstancedMesh(geo, mat, this.capacity);
    this.mesh.name = 'WasmDebris';
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    this.mesh.count = 0;
    this.mesh.visible = false;
    destructionSystem.group.add(this.mesh);
  }

  /** Copy the WASM debris buffers into the InstancedMesh and route impact events. */
  update() {
    const n = this.physics.debrisCount();
    if (n !== this._prevCount || n > 0) {
      if (n > 0) {
        this.mesh.instanceMatrix.array.set(this.physics.debrisMatrices);
        this.colorAttr.array.set(this.physics.debrisColors);
        this.uvAttr.array.set(this.physics.debrisUvs);
        this.mesh.instanceMatrix.needsUpdate = true;
        this.colorAttr.needsUpdate = true;
        this.uvAttr.needsUpdate = true;
      }
      this.mesh.count = n;
      this.mesh.visible = n > 0;
      this._prevCount = n;
    }

    const eventCount = this.physics.eventsCount();
    if (eventCount > 0) {
      const ev = this.physics.events;
      const stride = this.physics.eventStride;
      const ds = this.destruction;
      const colliders = this.physics.colliders;
      for (let i = 0; i < eventCount; i++) {
        const base = i * stride;
        const kind = ev[base] | 0;
        const x = ev[base + 1];
        const y = ev[base + 2];
        const z = ev[base + 3];
        const nx = ev[base + 4];
        const nz = ev[base + 5];
        const impulse = ev[base + 6];
        const colIndex = ev[base + 7] | 0;
        const col = colliders[colIndex] || null;
        if (ds && typeof ds.onWasmBuildingImpact === 'function') {
          ds.onWasmBuildingImpact(col, x, y, z, nx, nz, impulse, kind);
        } else if (ds && typeof ds.reportCollision === 'function') {
          ds.reportCollision('building', x, y, z, Math.min(140, 18 + impulse * 0.01));
        }
      }
      this.physics.clearEvents();
    }
  }

  /** Current active/sleeping debris counters (for HUD/debug). */
  stats() {
    const s = this.physics.stats;
    return {
      active: s[0] | 0,
      sleeping: s[1] | 0,
      awake: s[2] | 0,
      impacts: s[3] | 0,
      fractures: s[4] | 0,
      colliders: s[5] | 0
    };
  }
}
