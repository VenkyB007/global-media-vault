/**
 * Checks index.html's crash-loop guard: fakes "the previous load died" (an unfinished
 * boot record with one crash already counted) and expects the page to report a
 * crash-reload to /api/client-diag and switch to lite mode — and still render tiles.
 *
 *   node tools/webkit-test/iphone-crashguard.js [url]
 */
const { webkit, devices } = require('playwright');

const url = process.argv.slice(2).find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:3000/';

(async () => {
  const browser = await webkit.launch();
  const context = await browser.newContext({ ...devices['iPhone 14'] });
  await context.addInitScript(() => {
    sessionStorage.setItem('cinewave-boot', JSON.stringify({ t: Date.now() - 3000, clean: false, crashes: 1, lite: false }));
  });
  const page = await context.newPage();
  const beacons = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/client-diag')) beacons.push(r.postData());
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('.tile', { timeout: 20000 });
  await page.waitForTimeout(3000);
  const state = await page.evaluate(() => ({
    lite: document.documentElement.classList.contains('lite'),
    tiles: document.querySelectorAll('.tile').length,
    visibleTiles: [...document.querySelectorAll('.tile')].slice(0, 5).map((t) => getComputedStyle(t).opacity),
    animated: [...document.querySelectorAll('*')].filter((el) => getComputedStyle(el).animationName !== 'none').length,
    introVisible: (() => { const i = document.querySelector('#intro'); return !!i && getComputedStyle(i).display !== 'none' && getComputedStyle(i).visibility !== 'hidden' && getComputedStyle(i).opacity !== '0'; })(),
  }));
  const ok = state.lite && state.tiles > 0 && state.visibleTiles.every((o) => o === '1') && beacons.length > 0;
  console.log(JSON.stringify({ ...state, beacons }, null, 2));
  console.log(ok ? '\nRESULT: PASS' : '\nRESULT: FAIL');
  await browser.close();
  process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
