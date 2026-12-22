/**
 * iOS first-crash guard check. Safari gives up after its second crash, so on iOS the page
 * must go lite after ONE crashed load and stay lite in a newly opened tab.
 *
 *   node tools/webkit-test/iphone-firstcrash.js [url]
 *
 * Also saves a screenshot of /explore (phone header layout) to shots/explore-iphone.png.
 */
const path = require('path');
const { webkit, devices } = require('playwright');

const base = (process.argv.slice(2).find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:3000/').replace(/\/$/, '');

(async () => {
  const browser = await webkit.launch();
  const context = await browser.newContext({ ...devices['iPhone 14'] });

  // Tab 1: the previous load of this tab died two seconds ago (first crash).
  const first = await context.newPage();
  await first.addInitScript(() => {
    if (sessionStorage.getItem('cinewave-boot')) return;
    sessionStorage.setItem('cinewave-boot', JSON.stringify({ t: Date.now() - 2000, clean: false, crashes: 0, lite: false }));
  });
  await first.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await first.waitForTimeout(2500);
  const a = await first.evaluate(() => ({
    lite: document.documentElement.classList.contains('lite'),
    until: Number(localStorage.getItem('cinewave-lite-until')) || 0,
    tiles: document.querySelectorAll('.tile').length,
  }));

  // Tab 2: opened by hand afterwards, so sessionStorage is empty.
  const second = await context.newPage();
  await second.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await second.waitForTimeout(1500);
  const b = await second.evaluate(() => document.documentElement.classList.contains('lite'));

  // Escape hatch.
  await second.goto(base + '/?lite=0', { waitUntil: 'domcontentloaded' });
  const c = await second.evaluate(() => ({
    lite: document.documentElement.classList.contains('lite'),
    until: localStorage.getItem('cinewave-lite-until'),
  }));

  const explore = await context.newPage();
  await explore.goto(base + '/explore', { waitUntil: 'networkidle' });
  await explore.waitForTimeout(1500);
  const header = await explore.evaluate(() => {
    const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    return { back: r('.back'), tabs: r('.tabs'), search: r('.search'), overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  await explore.screenshot({ path: path.join(__dirname, 'shots', 'explore-iphone.png') });

  const result = { firstCrashTab: a, newTabLite: b, afterLite0: c, exploreHeader: header };
  console.log(JSON.stringify(result, null, 2));
  const ok = a.lite && a.until > Date.now() && b && !c.lite && !c.until
    && header.search[1] >= header.tabs[3] + 4 && !header.overflowX;
  console.log(ok ? '\nRESULT: PASS' : '\nRESULT: FAIL');
  await browser.close();
  process.exit(ok ? 0 : 1);
})();
