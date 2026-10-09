/**
 * iPhone smoke test — drives Playwright's WebKit (Safari's engine) with an iPhone
 * profile against the local Cinewave server.
 *
 *   node tools/webkit-test/iphone-smoke.js [url] [--landscape] [--headed]
 *
 * Catches what Chrome cannot: WebKit-only JS / CSS / layout breakage, console errors,
 * and unexpected page reloads. It is NOT a real iPhone: iOS's per-tab memory limit and
 * its native video player are not reproduced here.
 *
 * Screenshots land in tools/webkit-test/shots/.
 */
const path = require('path');
const fs = require('fs');
const { webkit, devices } = require('playwright');

const args = process.argv.slice(2);
const url = args.find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:3000/';
const landscape = args.includes('--landscape');
const headed = args.includes('--headed');
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const browser = await webkit.launch({ headless: !headed });
  const context = await browser.newContext({ ...devices[landscape ? 'iPhone 14 landscape' : 'iPhone 14'] });
  const page = await context.newPage();

  const problems = [];
  let loads = 0;
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text().slice(0, 200)}`); });
  page.on('crash', () => problems.push('PAGE CRASHED'));
  page.on('load', () => { loads += 1; });
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url().replace(url, '/').slice(0, 120)}`); });
  page.on('requestfailed', (r) => {
    const u = r.url();
    if (u.startsWith(url)) problems.push(`request failed: ${u.replace(url, '/')} (${r.failure()?.errorText})`);
  });

  const shot = (name) => page.screenshot({ path: path.join(SHOTS, `${name}${landscape ? '-land' : ''}.png`) });
  const report = {};

  // Startup fetches, for the memory budget below.
  const fetches = [];
  page.on('requestfinished', async (r) => {
    if (!['fetch', 'xhr'].includes(r.resourceType())) return;
    const res = await r.response().catch(() => null);
    const bytes = res ? (await res.body().catch(() => Buffer.alloc(0))).length : 0;
    fetches.push({ url: r.url().replace(url.replace(/\/$/, ''), '').split('?')[0], bytes });
  });

  // 1. Home: loads once, stays loaded (a restart loop shows up as extra loads).
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('.tile', { timeout: 20000 });
  await page.waitForTimeout(6000); // past the hero-trailer delay
  report.home = await page.evaluate(() => ({
    ua: navigator.userAgent.slice(0, 60),
    tiles: document.querySelectorAll('.tile').length,
    trailerFrames: document.querySelectorAll('.trailer-bg iframe').length,
    trailersAllowed: typeof trailersAllowed === 'function' ? trailersAllowed() : null,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
  }));
  await shot('1-home');

  // Memory budget. WebKit here never hits iOS's per-tab limit, so police the inputs
  // that got the real iPhone tab killed on load (Sept 2026): a GPU layer pinned on every
  // poster (will-change), every tile animating at once, and a ~1 MB JSON poll.
  const layers = await page.evaluate(() => {
    let willChange = 0;
    let animated = 0;
    for (const el of document.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.willChange !== 'auto') willChange += 1;
      if (cs.animationName !== 'none') animated += 1;
    }
    return { willChange, animated, nodes: document.querySelectorAll('*').length };
  });
  const byUrl = {};
  for (const f of fetches) byUrl[f.url] = (byUrl[f.url] || 0) + 1;
  report.budget = {
    ...layers,
    biggestFetchKB: Math.round(Math.max(0, ...fetches.map((f) => f.bytes)) / 1024),
    repeatedFetches: Object.entries(byUrl).filter(([, n]) => n > 2).map(([u, n]) => `${u} x${n}`),
  };
  const BUDGET = { willChange: 20, animated: 80, fetchKB: 400 };
  if (layers.willChange > BUDGET.willChange) problems.push(`BUDGET: ${layers.willChange} will-change elements (max ${BUDGET.willChange})`);
  if (layers.animated > BUDGET.animated) problems.push(`BUDGET: ${layers.animated} animating elements on load (max ${BUDGET.animated})`);
  if (report.budget.biggestFetchKB > BUDGET.fetchKB) problems.push(`BUDGET: a ${report.budget.biggestFetchKB} KB fetch on load (max ${BUDGET.fetchKB})`);
  if (report.budget.repeatedFetches.length) problems.push(`BUDGET: polling on load: ${report.budget.repeatedFetches.join(', ')}`);

  // 2. Scroll the whole library (lazy posters decode as they come into view).
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  report.afterScroll = await page.evaluate(() => ({
    postersLoaded: [...document.images].filter((i) => i.complete && i.naturalWidth).length,
    images: document.images.length,
  }));

  // 3. Player: open a series episode, check the chrome and the new series controls.
  const opened = await page.evaluate(() => {
    const ep = mediaItems.find((x) => x.series && x.series.key);
    const item = ep || mediaItems.find((x) => String(x.mime || '').startsWith('video/'));
    if (!item) return null;
    if (ep) playEpisode(seriesGroupFor(ep.series.key), seriesGroupFor(ep.series.key).episodes[0]);
    else inlinePlayer(item);
    return { title: item.movieTitle || item.name, series: !!ep };
  });
  report.opened = opened;
  if (opened) {
    await page.waitForSelector('.nf-player', { timeout: 10000 });
    await page.waitForTimeout(2500);
    report.player = await page.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
      const v = q('video.nf-video');
      return {
        viewport: [innerWidth, innerHeight],
        controls: r(q('.nf-controls')),
        buttonsOffscreen: [...document.querySelectorAll('.nf-controls .nf-btn')].filter((b) => !b.hidden && b.offsetParent)
          .filter((b) => { const x = b.getBoundingClientRect(); return x.left < 0 || x.right > innerWidth + 1; }).length,
        nextEpVisible: !!q('.nf-next-ep-btn') && !q('.nf-next-ep-btn').hidden,
        videoSrc: (v?.currentSrc || v?.src || '').replace(location.origin, '').slice(0, 60),
        videoError: v?.error ? v.error.code : null,
        readyState: v?.readyState,
      };
    });
    await shot('2-player');

    if (opened.series) {
      await page.evaluate(() => document.querySelector('.nf-ep-btn')?.click());
      await page.waitForTimeout(1500);
      report.episodes = await page.evaluate(() => {
        const m = document.querySelector('.nf-ep-menu');
        if (!m || m.hidden) return { open: false };
        const b = m.getBoundingClientRect();
        return {
          open: true,
          rect: [b.left, b.top, b.right, b.bottom].map(Math.round),
          insideViewport: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight,
          rows: m.querySelectorAll('.nf-ep-row').length,
        };
      });
      await shot('3-episodes');
    }
  }

  report.pageLoads = loads;
  report.problems = problems;
  console.log(JSON.stringify(report, null, 2));
  const failed = loads !== 1 || problems.some((p) => /CRASHED|pageerror|BUDGET/.test(p));
  console.log(failed ? '\nRESULT: FAIL' : '\nRESULT: PASS');
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
