// node run-text.mjs [filter]  -> runs the text pages in headless Chromium, writes results/text-*.json
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); // pre-installed globally
const configs = [
  { name: 'minilm-q8-wasm', url: 'text.html?dtype=q8&device=wasm', throttle: 1 },
  { name: 'minilm-q8-wasm', url: 'text.html?dtype=q8&device=wasm', throttle: 4 },
  { name: 'minilm-fp32-wasm', url: 'text.html?dtype=fp32&device=wasm', throttle: 1 },
  { name: 'minilm-q8-webgpu', url: 'text.html?dtype=q8&device=webgpu', throttle: 1 },
  { name: 'use-wasm', url: 'use.html?backend=wasm', throttle: 1 },
  { name: 'use-wasm', url: 'use.html?backend=wasm', throttle: 4 },
  { name: 'useq8-wasm', url: 'use.html?backend=wasm&q8=1', throttle: 1 },
  { name: 'useq8-wasm', url: 'use.html?backend=wasm&q8=1', throttle: 4 },
  { name: 'use-webgl', url: 'use.html?backend=webgl', throttle: 1 },
];
const only = process.argv[2];
const srv = await serve(); const port = srv.address().port;
fs.mkdirSync('results', { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-webgpu'] });
for (const c of configs.filter((c) => !only || c.name.includes(only))) {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  const urls = new Set(); page.on('request', (q) => urls.add(new URL(q.url()).pathname));
  page.on('pageerror', (e) => console.log('  [pageerror]', String(e).slice(0, 200)));
  if (c.throttle > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: c.throttle }); }
  const t0 = Date.now();
  await page.goto(`http://localhost:${port}/${c.url}`);
  await page.waitForFunction(() => window.__results, null, { timeout: 600000 });
  const r = await page.evaluate(() => window.__results);
  r.throttle = c.throttle; r.wallMs = Date.now() - t0;
  r.files = [...urls].map((u) => [u, fs.existsSync('.' + u) ? fs.statSync('.' + u).size : 0]);
  r.downloadMB = +(r.files.reduce((s, f) => s + f[1], 0) / 1e6).toFixed(1);
  const name = `text-${c.name}-x${c.throttle}`;
  fs.writeFileSync(`results/${name}.json`, JSON.stringify(r, null, 1));
  console.log(name, r.error ? 'ERROR ' + r.error.slice(0, 300) : { load: Math.round(r.loadMs), med: r.inferMedianMs?.toFixed(1), MB: r.downloadMB, p90: r.inferP90Ms?.toFixed(1), webgpu: r.webgpuAdapter });
  await ctx.close();
}
await browser.close(); srv.close();
