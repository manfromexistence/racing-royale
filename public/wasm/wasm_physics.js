/* @ts-self-types="./wasm_physics.d.ts" */

export class PhysicsWorld {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        PhysicsWorldFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_physicsworld_free(ptr, 0);
    }
    clear_events() {
        wasm.physicsworld_clear_events(this.__wbg_ptr);
    }
    /**
     * @returns {number}
     */
    collider_count() {
        const ret = wasm.physicsworld_collider_count(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    debris_capacity() {
        const ret = wasm.physicsworld_debris_capacity(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    debris_colors_ptr() {
        const ret = wasm.physicsworld_debris_colors_ptr(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    debris_count() {
        const ret = wasm.physicsworld_debris_count(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    debris_matrices_ptr() {
        const ret = wasm.physicsworld_debris_matrices_ptr(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    debris_uvs_ptr() {
        const ret = wasm.physicsworld_debris_uvs_ptr(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {number}
     */
    debug_cell_count(x, z) {
        const ret = wasm.physicsworld_debug_cell_count(this.__wbg_ptr, x, z);
        return ret >>> 0;
    }
    /**
     * @param {number} id
     * @returns {boolean}
     */
    debug_has_id(id) {
        const ret = wasm.physicsworld_debug_has_id(this.__wbg_ptr, id);
        return ret !== 0;
    }
    /**
     * Read-only diagnostic: run the same swept query as the collision solver.
     * @param {number} px
     * @param {number} pz
     * @param {number} cx
     * @param {number} cz
     * @returns {Float32Array}
     */
    debug_sweep(px, pz, cx, cz) {
        const ret = wasm.physicsworld_debug_sweep(this.__wbg_ptr, px, pz, cx, cz);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {number}
     */
    events_count() {
        const ret = wasm.physicsworld_events_count(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    events_ptr() {
        const ret = wasm.physicsworld_events_ptr(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    events_stride() {
        const ret = wasm.physicsworld_events_stride(this.__wbg_ptr);
        return ret >>> 0;
    }
    constructor() {
        const ret = wasm.physicsworld_new();
        this.__wbg_ptr = ret;
        PhysicsWorldFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @param {number} heading
     */
    reset_vehicle(x, z, heading) {
        wasm.physicsworld_reset_vehicle(this.__wbg_ptr, x, z, heading);
    }
    /**
     * @param {number} wheelbase
     * @param {number} track
     * @param {number} count
     */
    set_axles(wheelbase, track, count) {
        wasm.physicsworld_set_axles(this.__wbg_ptr, wheelbase, track, count);
    }
    /**
     * data = [minX, maxX, minZ, maxZ, minY, maxY, id, flags] repeated per collider.
     * flags bit 0 = destructible building.
     * @param {Float32Array | number[]} data
     * @returns {number}
     */
    set_colliders(data) {
        const ptr0 = passArrayF32ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.physicsworld_set_colliders(this.__wbg_ptr, ptr0, len0);
        return ret >>> 0;
    }
    /**
     * @param {number} throttle
     * @param {number} steer
     * @param {number} handbrake
     */
    set_input(throttle, steer, handbrake) {
        wasm.physicsworld_set_input(this.__wbg_ptr, throttle, steer, handbrake);
    }
    /**
     * Sync the HUD speed preset: top speed cap (m/s) and braking/power scale.
     * @param {number} cap_ms
     * @param {number} accel
     * @param {number} brake
     */
    set_speed_cap(cap_ms, accel, brake) {
        wasm.physicsworld_set_speed_cap(this.__wbg_ptr, cap_ms, accel, brake);
    }
    /**
     * @param {boolean} wrecked
     */
    set_wrecked(wrecked) {
        wasm.physicsworld_set_wrecked(this.__wbg_ptr, wrecked);
    }
    /**
     * @returns {number}
     */
    stats_len() {
        const ret = wasm.physicsworld_stats_len(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    stats_ptr() {
        const ret = wasm.physicsworld_stats_ptr(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Advance the simulation by `dt` seconds of real time. Internally fixed 120 Hz.
     * @param {number} dt
     */
    step(dt) {
        wasm.physicsworld_step(this.__wbg_ptr, dt);
    }
    /**
     * Move the vehicle without changing its velocity (used when JS clamps it at a boundary).
     * @param {number} x
     * @param {number} z
     * @param {number} heading
     */
    sync_pose(x, z, heading) {
        wasm.physicsworld_sync_pose(this.__wbg_ptr, x, z, heading);
    }
    /**
     * @returns {number}
     */
    vehicle_state_len() {
        const ret = wasm.physicsworld_vehicle_state_len(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @returns {number}
     */
    vehicle_state_ptr() {
        const ret = wasm.physicsworld_vehicle_state_ptr(this.__wbg_ptr);
        return ret >>> 0;
    }
}
if (Symbol.dispose) PhysicsWorld.prototype[Symbol.dispose] = PhysicsWorld.prototype.free;
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_throw_a69a1cfc42edeaa0: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./wasm_physics_bg.js": import0,
    };
}

const PhysicsWorldFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_physicsworld_free(ptr, 1));

function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    if (len <= 12) {
        const mem = getUint8ArrayMemory0();
        const end = ptr + len;
        let str = '';
        let i = ptr;
        for (; i + 4 <= end; i += 4) {
            const a = mem[i], b = mem[i + 1], c = mem[i + 2], d = mem[i + 3];
            if ((a | b | c | d) > 0x7F) break;
            str += String.fromCharCode(a, b, c, d);
        }
        for (; i < end; i++) {
            if (mem[i] > 0x7F) break;
            str += String.fromCharCode(mem[i]);
        }
        if (i === end) return str;
    }
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function passArrayF32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getFloat32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedFloat32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('wasm_physics_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
