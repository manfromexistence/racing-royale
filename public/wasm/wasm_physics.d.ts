/* tslint:disable */
/* eslint-disable */

export class PhysicsWorld {
    free(): void;
    [Symbol.dispose](): void;
    clear_events(): void;
    collider_count(): number;
    debris_capacity(): number;
    debris_colors_ptr(): number;
    debris_count(): number;
    debris_matrices_ptr(): number;
    debris_uvs_ptr(): number;
    debug_cell_count(x: number, z: number): number;
    debug_has_id(id: number): boolean;
    /**
     * Read-only diagnostic: run the same swept query as the collision solver.
     */
    debug_sweep(px: number, pz: number, cx: number, cz: number): Float32Array;
    events_count(): number;
    events_ptr(): number;
    events_stride(): number;
    constructor();
    reset_vehicle(x: number, z: number, heading: number): void;
    set_axles(wheelbase: number, track: number, count: number): void;
    /**
     * data = [minX, maxX, minZ, maxZ, minY, maxY, id, flags] repeated per collider.
     * flags bit 0 = destructible building.
     */
    set_colliders(data: Float32Array | number[]): number;
    set_input(throttle: number, steer: number, handbrake: number): void;
    /**
     * Sync the HUD speed preset: top speed cap (m/s) and braking/power scale.
     */
    set_speed_cap(cap_ms: number, accel: number, brake: number): void;
    set_wrecked(wrecked: boolean): void;
    stats_len(): number;
    stats_ptr(): number;
    /**
     * Advance the simulation by `dt` seconds of real time. Internally fixed 120 Hz.
     */
    step(dt: number): void;
    /**
     * Move the vehicle without changing its velocity (used when JS clamps it at a boundary).
     */
    sync_pose(x: number, z: number, heading: number): void;
    vehicle_state_len(): number;
    vehicle_state_ptr(): number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_physicsworld_free: (a: number, b: number) => void;
    readonly physicsworld_clear_events: (a: number) => void;
    readonly physicsworld_collider_count: (a: number) => number;
    readonly physicsworld_debris_capacity: (a: number) => number;
    readonly physicsworld_debris_colors_ptr: (a: number) => number;
    readonly physicsworld_debris_count: (a: number) => number;
    readonly physicsworld_debris_matrices_ptr: (a: number) => number;
    readonly physicsworld_debris_uvs_ptr: (a: number) => number;
    readonly physicsworld_debug_cell_count: (a: number, b: number, c: number) => number;
    readonly physicsworld_debug_has_id: (a: number, b: number) => number;
    readonly physicsworld_debug_sweep: (a: number, b: number, c: number, d: number, e: number) => [number, number];
    readonly physicsworld_events_count: (a: number) => number;
    readonly physicsworld_events_ptr: (a: number) => number;
    readonly physicsworld_events_stride: (a: number) => number;
    readonly physicsworld_new: () => number;
    readonly physicsworld_reset_vehicle: (a: number, b: number, c: number, d: number) => void;
    readonly physicsworld_set_axles: (a: number, b: number, c: number, d: number) => void;
    readonly physicsworld_set_colliders: (a: number, b: number, c: number) => number;
    readonly physicsworld_set_input: (a: number, b: number, c: number, d: number) => void;
    readonly physicsworld_set_speed_cap: (a: number, b: number, c: number, d: number) => void;
    readonly physicsworld_set_wrecked: (a: number, b: number) => void;
    readonly physicsworld_stats_len: (a: number) => number;
    readonly physicsworld_stats_ptr: (a: number) => number;
    readonly physicsworld_step: (a: number, b: number) => void;
    readonly physicsworld_sync_pose: (a: number, b: number, c: number, d: number) => void;
    readonly physicsworld_vehicle_state_len: (a: number) => number;
    readonly physicsworld_vehicle_state_ptr: (a: number) => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
