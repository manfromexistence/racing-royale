# Raw WebGPU scene integration

The two upstream projects are vendored as source and built into static ES modules
under `app/public/vendor/`. Multiverse keeps one Three.js `WebGPURenderer`, one
WebGPU device, and one visible canvas.

## webgpu-water

Connection path:

```text
Water (upstream TS + WGSL)
  -> Three-owned wave/caustics targets (solver)
  -> raw upstream color target with transparent background
  -> alpha composite onto the existing canvas after Three
```

The upstream `Pool`, `Sphere` and `Water` render classes are used directly.
The only upstream TypeScript seam is in `vendor-src/webgpu-water/src/water.ts`:
`runPipeline()`, `updateNormals()` and `updateCaustics()` accept an optional
caller-owned output texture. The simulation, normal, drop, sphere-displacement,
surface and caustics WGSL files are unchanged.

## fireplace

Connection path:

```text
LogSystem + FireSim + Renderer (upstream TS + WGSL)
  -> caller-provided GPUTexture through FrameOutput
  -> Three RenderTarget
  -> live ground-level fire pit beside the pool + full-screen location (F / Esc)
```

There is no picture panel. `F` opens the real upstream campfire scene with its
own camera; drag orbits and the wheel zooms.

The only upstream source seam is in
`vendor-src/fireplace/src/render/Renderer.ts`: the canvas context parameter is
typed as `FrameOutput { getCurrentTexture(): GPUTexture }`. A real
`GPUCanvasContext` still satisfies it. No shader or render pass is rewritten.

## Rebuild

```powershell
cd G:\Dx\multiverse\app
npm run build:vendor
```

Both vendor directories retain their upstream lockfiles and licenses.
