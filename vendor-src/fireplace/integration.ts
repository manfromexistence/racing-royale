import { Camera } from './src/camera';
import { DEFAULT_PARAMS, QUALITY, SIM_DT, type Detail, type Params } from './src/config';
import type { FireMode } from './src/layouts';
import { Renderer, type FrameOutput } from './src/render/Renderer';
import { ROOMS, type RoomKey } from './src/rooms';
import { FireSim } from './src/sim/FireSim';
import { LogPhysics } from './src/sim/LogPhysics';
import { LogSystem } from './src/sim/LogSystem';

export interface FireplaceOptions {
  room?: RoomKey;
  quality?: keyof typeof QUALITY;
  detail?: Detail;
  mode?: FireMode;
}

/** Lifecycle glue around the upstream Fireplace renderer; no WGSL is changed. */
export class FireplaceConnection {
  readonly renderer: Renderer;
  readonly camera: Camera;
  readonly logs: LogSystem;
  readonly sim: FireSim;
  readonly params: Params;
  private accumulator = 0;
  private time = 0;
  private width = 1;
  private height = 1;

  private constructor(
    renderer: Renderer,
    camera: Camera,
    logs: LogSystem,
    sim: FireSim,
    params: Params,
    width: number,
    height: number,
  ) {
    this.renderer = renderer;
    this.camera = camera;
    this.logs = logs;
    this.sim = sim;
    this.params = params;
    this.resize(width, height);
    logs.prepare(params, SIM_DT);
    sim.step(SIM_DT, params, null);
    logs.step(SIM_DT);
    this.renderer.setProps(null, logs.lighterViews());
    this.renderer.render(camera, params, 0, SIM_DT);
  }

  static async create(
    device: GPUDevice,
    outputTexture: GPUTexture,
    width: number,
    height: number,
    options: FireplaceOptions = {},
  ): Promise<FireplaceConnection> {
    const physics = await LogPhysics.load();
    const room = ROOMS[options.room ?? 'brick'];
    const logs = new LogSystem(device, physics, room);
    logs.mode = options.mode ?? 'lit';
    logs.reset();
    const sim = new FireSim(device, QUALITY[options.quality ?? 'low'], logs);
    const params: Params = { ...DEFAULT_PARAMS };
    sim.reset(params);
    const output: FrameOutput = { getCurrentTexture: () => outputTexture };
    const renderer = new Renderer(device, output, outputTexture.format, logs, options.detail ?? 'low');
    renderer.lighting = { lamps: 0, candles: true, time: 'night' };
    renderer.smoothEdges = true;
    renderer.setSim(sim);
    const camera = new Camera();
    camera.frame(room);
    return new FireplaceConnection(renderer, camera, logs, sim, params, width, height);
  }

  resize(width: number, height: number): void {
    width = Math.max(1, Math.floor(width));
    height = Math.max(1, Math.floor(height));
    this.renderer.resize(width, height);
    this.width = width;
    this.height = height;
    this.camera.update(width / height, 0);
  }

  update(dt: number): void {
    const frameDt = Math.min(Math.max(dt, 0), 0.1);
    this.time += frameDt;
    this.logs.physics.setGravity(this.params.gravity);
    this.logs.update(frameDt, this.params);
    this.logs.prepare(this.params, SIM_DT);
    this.accumulator += frameDt;
    let steps = 0;
    while (this.accumulator >= SIM_DT && steps < 3) {
      this.logs.step(SIM_DT);
      this.sim.step(SIM_DT, this.params, null);
      this.accumulator -= SIM_DT;
      steps++;
    }
    this.camera.update(this.width / this.height, frameDt);
    this.renderer.setProps(null, this.logs.lighterViews());
    this.renderer.render(this.camera, this.params, this.time, frameDt);
  }
}
