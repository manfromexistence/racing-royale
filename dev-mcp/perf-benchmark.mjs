import { chromium } from 'playwright';

const cdpUrl = process.env.CDP_URL;
const browser = cdpUrl
  ? await chromium.connectOverCDP(cdpUrl)
  : await chromium.launch({
      channel: process.env.CHROME_CHANNEL || 'chrome',
      headless: false,
      args: ['--enable-unsafe-webgpu', '--no-sandbox'],
    });
const page = cdpUrl
  ? browser.contexts()[0]?.pages()[0]
  : await browser.newPage({ viewport: { width: 1280, height: 720 } });
if (!page) throw new Error('No Multiverse page found');
const ownsBrowser = !cdpUrl;
const logs = [];
page.on('console', (message) => {
  const text = `[${message.type()}] ${message.text()}`;
  logs.push(text);
  if (message.type() === 'error' || text.includes('[perf]')) console.log(text);
});
page.on('pageerror', (error) => logs.push(`[pageerror] ${error.message}`));

try {
  if (!cdpUrl) await page.goto(process.argv[2] || 'http://127.0.0.1:1430/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__NYC_SIM__?.firstFrameRendered === true, null, { timeout: 180000 });
  await page.waitForTimeout(3000);

  const result = await page.evaluate(async () => {
    const sim = window.__NYC_SIM__;
    const renderer = sim.renderer;
    const device = renderer.backend.device;
    const water = window.__MULTIVERSE_WATER__ || null;
    const adapter = await navigator.gpu.requestAdapter();
    const originalScale = renderer.getPixelRatio();
    const originalShadows = renderer.shadowMap.enabled;
    const results = [];

    renderer.setAnimationLoop(null);
    await new Promise((resolve) => setTimeout(resolve, 100));
    await device.queue.onSubmittedWorkDone();

    async function measure(scale, shadows, waterEnabled, frames = 45) {
      renderer.setPixelRatio(scale);
      renderer.shadowMap.enabled = shadows;
      window.__DISABLE_RAW_COMPOSITE__ = !waterEnabled;
      await device.queue.onSubmittedWorkDone();

      for (let i = 0; i < 8; i++) {
        sim.renderFrame();
        if (waterEnabled) water?.renderAfter();
      }
      await device.queue.onSubmittedWorkDone();

      const started = performance.now();
      for (let i = 0; i < frames; i++) {
        sim.renderFrame();
        if (waterEnabled) water?.renderAfter();
      }
      const cpuSubmitMs = performance.now() - started;
      await device.queue.onSubmittedWorkDone();
      const totalMs = performance.now() - started;
      const perFrameMs = totalMs / frames;
      return {
        scale,
        shadows,
        waterEnabled,
        frames,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        cpuSubmitMs: Number(cpuSubmitMs.toFixed(2)),
        totalMs: Number(totalMs.toFixed(2)),
        msPerFrame: Number(perFrameMs.toFixed(3)),
        maxFps: Number((1000 / perFrameMs).toFixed(1)),
        fits120Budget: perFrameMs <= 1000 / 120,
      };
    }

    results.push(await measure(0.75, true, true));
    results.push(await measure(0.75, true, false));
    results.push(await measure(0.75, false, false));
    results.push(await measure(0.5, true, false));
    results.push(await measure(0.5, false, false));

    renderer.shadowMap.enabled = originalShadows;
    renderer.setPixelRatio(originalScale);
    window.__DISABLE_RAW_COMPOSITE__ = false;

    return {
      adapter: adapter?.info ? {
        vendor: adapter.info.vendor,
        architecture: adapter.info.architecture,
        device: adapter.info.device,
        description: adapter.info.description,
      } : null,
      budget120Ms: 1000 / 120,
      results,
    };
  });

  console.log('BENCHMARK ' + JSON.stringify(result, null, 2));
} finally {
  if (ownsBrowser) await browser.close();
}
