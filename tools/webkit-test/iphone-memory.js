/**
 * iPhone memory audit — estimates what the page holds in decoded image memory, the
 * thing that gets a Safari tab killed on iOS ("A problem repeatedly occurred" /
 * endless reload). WebKit-on-Windows never hits the iOS limit, so this measures the
 * inputs instead: decoded pixels of every loaded <img> and CSS background, layers
 * with backdrop-filter, iframes and media elements.
 *
 *   node tools/webkit-test/iphone-memory.js [url] [--scroll]
 *
 * Rule of thumb: iOS kills a tab somewhere around 1–1.5 GB total; decoded images are
 * 4 bytes/pixel. Keep decoded images well under ~300 MB.
 */
const { webkit, devices } = require('playwright');

const args = process.argv.slice(2);
const url = args.find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:3000/';
const scroll = args.includes('--scroll');

(async () => {
  const browser = await webkit.launch();
  const context = await browser.newContext({ ...devices['iPhone 14'] });
  const page = await context.newPage();
  let loads = 0;
  page.on('load', () => { loads += 1; });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  if (scroll) {
    for (let i = 0; i < 40; i++) {
      await page.evaluate(() => window.scrollBy(0, 900));
      await page.waitForTimeout(250);
    }
    await page.waitForTimeout(2000);
  }

  const report = await page.evaluate(async () => {
    const imgs = [...document.images].filter((i) => i.complete && i.naturalWidth);
    const byUrl = new Map();
    for (const i of imgs) {
      const key = i.currentSrc || i.src;
      const px = i.naturalWidth * i.naturalHeight;
      const rec = byUrl.get(key) || { px, w: i.naturalWidth, h: i.naturalHeight, count: 0, shown: [i.clientWidth, i.clientHeight] };
      rec.count += 1;
      byUrl.set(key, rec);
    }
    // CSS background images: decode size is unknown from the DOM, so load each one.
    const bgUrls = new Set();
    for (const el of document.querySelectorAll('*')) {
      const bg = getComputedStyle(el).backgroundImage;
      const m = bg && bg.match(/url\("?([^")]+)"?\)/g);
      if (m) m.forEach((u) => bgUrls.add(u.replace(/^url\("?|"?\)$/g, '')));
    }
    const bgs = [];
    await Promise.all([...bgUrls].map((u) => new Promise((resolve) => {
      const im = new Image();
      im.onload = () => { bgs.push({ url: u, px: im.naturalWidth * im.naturalHeight, w: im.naturalWidth, h: im.naturalHeight }); resolve(); };
      im.onerror = resolve;
      im.src = u;
    })));
    const blur = [...document.querySelectorAll('*')].filter((el) => {
      const cs = getComputedStyle(el);
      return (cs.backdropFilter && cs.backdropFilter !== 'none') || (cs.webkitBackdropFilter && cs.webkitBackdropFilter !== 'none')
        || (cs.filter && /blur/.test(cs.filter));
    }).map((el) => ({ tag: el.tagName, cls: String(el.className).slice(0, 40), w: el.clientWidth, h: el.clientHeight }));
    const imgList = [...byUrl.entries()].map(([u, r]) => ({ url: u.replace(location.origin, '').slice(0, 90), ...r }));
    const sum = (a) => a.reduce((s, r) => s + r.px, 0);
    return {
      imgCount: imgList.length,
      imgDecodedMB: +(sum(imgList) * 4 / 1048576).toFixed(1),
      bgCount: bgs.length,
      bgDecodedMB: +(sum(bgs) * 4 / 1048576).toFixed(1),
      biggestImgs: imgList.sort((a, b) => b.px - a.px).slice(0, 8),
      biggestBgs: bgs.sort((a, b) => b.px - a.px).slice(0, 5).map((b) => ({ ...b, url: b.url.replace(location.origin, '').slice(0, 90) })),
      blurLayers: blur.length,
      blurSample: blur.slice(0, 8),
      iframes: [...document.querySelectorAll('iframe')].map((f) => f.src.slice(0, 80)),
      videos: document.querySelectorAll('video').length,
      domNodes: document.querySelectorAll('*').length,
      jsHeapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null,
    };
  });
  report.pageLoads = loads;
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})();
