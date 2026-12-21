// node run-text.mjs  -> runs text.html in headless Chromium under several configs, writes results/text-*.json
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // pre-installed globally
import fs from 'node:fs';
import { serve } from './serve.mjs';
const srv = await serve(); const port = srv.address().port;
const configs = [
  { dtype: 'q8', device: 'wasm', throttle: 1 },
  { dtype: 'q8', device: 'wasm', throttle: 4 },
  { dtype: 'fp32', device: 'wasm', throttle: 1 },
  { dtype: 'q8', device: 'webgpu', throttle: 1 },
];
const browser = await chromium.launch({ args: ['--enable-unsafe-webgpu'] });
for (const c of configs) {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && console.log('  [console]', m.text().slice(0, 200)));
  if (c.throttle > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: c.throttle }); }
  const t0 = Date.now();
  await page.goto(`http://localhost:${port}/text.html?dtype=${c.dtype}&device=${c.device}`);
  await page.waitForFunction(() => window.__results, null, { timeout: 600000 });
  const r = await page.evaluate(() => window.__results);
  r.throttle = c.throttle; r.wallMs = Date.now() - t0;
  const name = `text-${c.dtype}-${c.device}-x${c.throttle}`;
  fs.writeFileSync(`results/${name}.json`, JSON.stringify(r, null, 1));
  console.log(name, r.error ? 'ERROR ' + r.error.slice(0, 300) : { load: Math.round(r.loadMs), med: r.inferMedianMs?.toFixed(1), p90: r.inferP90Ms?.toFixed(1), webgpu: r.webgpuAdapter });
  await ctx.close();
}
await browser.close(); srv.close();
