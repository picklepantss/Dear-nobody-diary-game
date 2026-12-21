// node run-doodle.mjs -> runs doodle.html in headless Chromium per backend / throttle, writes results/doodle-*.json
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const configs = [['webgl', 1], ['wasm', 1], ['wasm', 4], ['webgl', 4], ['cpu', 1]].flatMap(([b, t]) => ['doodlenet', 'own'].map((m) => [b, t, m]))
  .filter(([b, t, m]) => !process.argv[2] || process.argv[2].split(',').includes(`${m}-${b}-x${t}`));
const srv = await serve(); const port = srv.address().port;
fs.mkdirSync('results', { recursive: true });
const browser = await chromium.launch();
for (const [backend, throttle, model] of configs) {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('  [pageerror]', String(e).slice(0, 300)));
  if (throttle > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle }); }
  await page.goto(`http://localhost:${port}/doodle.html?backend=${backend}&model=${model}`);
  await page.waitForFunction(() => window.__results, null, { timeout: 900000 });
  const r = await page.evaluate(() => window.__results); r.throttle = throttle;
  fs.writeFileSync(`results/doodle-${model}-${backend}-x${throttle}.json`, JSON.stringify(r));
  console.log(model, backend, throttle, r.error ? 'ERROR ' + r.error.slice(0, 400) : { actual: r.backendActual, load: Math.round(r.loadMs), med: r.inferMedianMs?.toFixed(1), p90: r.inferP90Ms?.toFixed(1) });
  await ctx.close();
}
await browser.close(); srv.close();
