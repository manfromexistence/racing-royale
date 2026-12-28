# Multiverse dev MCP

Native-window E2E tools for the WebGPU resort pool. The Windows backend reads a
small JSON beacon from Tauri, controls the real window, and returns screenshots
or MP4 recordings. It does not start a second renderer or WebGL canvas.

## Run

```powershell
cd G:\Dx\multiverse\app
$env:CARGO_HOME = 'G:\Dx\multiverse\cargo-home'
npx tauri dev
```

In a second terminal:

```powershell
cd G:\Dx\multiverse\app\dev-mcp
npm install
npm start
```

The HTTP API listens on `http://127.0.0.1:9012`. Each server run creates
`dev-token.json`; requests must send that value in `x-dev-token`.

For an MCP client, launch:

```powershell
npm run start-mcp
```

The bridge speaks newline-delimited MCP JSON-RPC over stdio and exposes these
tools:

| Tool | Purpose |
| --- | --- |
| `multiverse_state` | Return readiness, FPS, ball positions, screen coordinates, and errors. |
| `multiverse_screenshot` | Capture the native window to `artifacts/<name>.png`. |
| `multiverse_drag_ball` | Drag ball `0` or `1`, release it, and verify movement. |
| `multiverse_drag_water` | Drag across the pool and verify splash impulses. |
| `multiverse_wave_sample` | Read simulated wave heights on demand and return min/max/RMS. |
| `multiverse_record_video` | Record the window with one FFmpeg process. |

## JSON examples

```json
{
  "index": 0,
  "dx": 100,
  "dy": -90
}
```

```json
{
  "name": "pool-motion",
  "duration": 4000,
  "fps": 20
}
```

Recording duration is clamped to `500..10000` ms and frame rate to `5..30`.
Only one capture operation runs at a time. Artifacts are limited to 30 MiB per
recording, and names are restricted to letters, numbers, `_`, and `-`.

## Requirements

| Dependency | Use |
| --- | --- |
| Windows PowerShell 5.1+ | Window focus, DPI-aware input, and `PrintWindow` screenshots. |
| FFmpeg with `gdigrab` and `libx264` | MP4 recording. |
| Node.js 20+ | HTTP API and MCP stdio bridge. |
| Playwright Chromium | Optional `npm run start:browser` backend only. |

The default Windows backend is preferred for WebGPU verification because it
tests the same Tauri/WebView2 process and GPU path as the application.

MIT OR Apache-2.0
