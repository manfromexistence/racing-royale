import { chromium } from 'playwright';

const url = process.argv[2] || 'http://127.0.0.1:1430/';
const browser = await chromium.launch({
  headless: true,
  args: [
    '--enable-unsafe-webgpu',
    '--enable-features=Vulkan,UseSkiaRenderer',
    '--use-angle=swiftshader',
    '--disable-vulkan-surface',
    '--no-sandbox',
  ],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const lines = [];
page.on('console', (msg) => lines.push(`[${msg.type()}] ${msg.text()}`));
page.on('pageerror', (error) => lines.push(`[pageerror] ${error.message}`));
page.on('requestfailed', (request) => lines.push(`[requestfailed] ${request.url()} ${request.failure()?.errorText}`));
page.on('response', (response) => { if (response.status() >= 400) lines.push(`[http ${response.status()}] ${response.url()}`); });
if (process.argv[6] === 'nocomp') {
  await page.addInitScript(() => { window.__DISABLE_RAW_COMPOSITE__ = true; });
}
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(Number(process.argv[3] || 25000));
if (process.argv[5]) {
  await page.keyboard.press(process.argv[5]);
  await page.waitForTimeout(10000);
}
await page.evaluate(() => document.getElementById('loading-overlay')?.classList.add('hidden'));
await page.screenshot({ path: process.argv[4] || 'headless-check.png', timeout: 120000 });
const info = await page.evaluate(() => ({
  gpu: !!navigator.gpu,
  status: document.getElementById('loading-status')?.textContent,
  sim: !!window.__NYC_SIM__,
  water: !!window.__MULTIVERSE_WATER__,
  fireplaceError: window.__FIREPLACE_ERROR__ || null,
  waterError: window.__MULTIVERSE_WATER__?.error || null,
  pool: window.__MULTIVERSE_WATER__?.group?.position?.toArray?.() || null,
  balls: window.__MULTIVERSE_WATER__?.orbs?.map((o) => o.position.toArray()) || null,
}));
console.log('INFO ' + JSON.stringify(info));
console.log(lines.join('\n'));
await browser.close();
