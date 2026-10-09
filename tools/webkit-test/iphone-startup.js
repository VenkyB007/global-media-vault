/**
 * iPhone startup audit: every request the home page makes in its first seconds (count,
 * bytes, biggest), plus DOM size, layer-heavy CSS and animations. Safari on iOS kills
 * a tab that spikes memory during load and reloads it — "restarts right after opening".
 *
 *   node tools/webkit-test/iphone-startup.js [url]
 */
const { webkit, devices } = require('playwright');

const url = process.argv.slice(2).find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:3000/';

(async () => {
  const browser = await webkit.launch();
  const context = await browser.newContext({ ...devices['iPhone 14'] });
  const page = await context.newPage();
  const reqs = [];
  page.on('requestfinished', async (r) => {
    try {
      const res = await r.response();
      const body = res ? await res.body().catch(() => null) : null;
      reqs.push({ url: r.url().replace(url.replace(/\/$/, ''), ''), type: r.resourceType(), bytes: body ? body.length : 0 });
    } catch { /* ignore */ }
  });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(6000);

  const dom = await page.evaluate(() => {
    const all = [...document.querySelectorAll('*')];
    const count = (sel) => document.querySelectorAll(sel).length;
    const heavy = { backdrop: 0, blur: 0, willChange: 0, animated: 0, fixed: 0 };
    for (const el of all) {
      const cs = getComputedStyle(el);
      if ((cs.webkitBackdropFilter && cs.webkitBackdropFilter !== 'none') || (cs.backdropFilter && cs.backdropFilter !== 'none')) heavy.backdrop += 1;
      if (/blur/.test(cs.filter)) heavy.blur += 1;
      if (cs.willChange && cs.willChange !== 'auto') heavy.willChange += 1;
      if (cs.animationName && cs.animationName !== 'none') heavy.animated += 1;
      if (cs.position === 'fixed') heavy.fixed += 1;
    }
    // Which containers hold the most nodes.
    const top = [...document.querySelectorAll('section, main > *, [id]')]
      .map((el) => ({ sel: el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`, n: el.querySelectorAll('*').length, hidden: el.hidden || getComputedStyle(el).display === 'none' }))
      .filter((r) => r.n > 300).sort((a, b) => b.n - a.n).slice(0, 12);
    return { nodes: all.length, imgs: count('img'), cards: count('.card, .poster-card, [data-id]'), heavy, top };
  });

  const byType = {};
  for (const r of reqs) {
    byType[r.type] = byType[r.type] || { n: 0, kb: 0 };
    byType[r.type].n += 1;
    byType[r.type].kb += Math.round(r.bytes / 1024);
  }
  console.log(JSON.stringify({
    ms: Date.now() - t0,
    requests: reqs.length,
    totalKB: Math.round(reqs.reduce((s, r) => s + r.bytes, 0) / 1024),
    byType,
    biggest: reqs.sort((a, b) => b.bytes - a.bytes).slice(0, 10).map((r) => `${Math.round(r.bytes / 1024)}KB ${r.type} ${r.url.slice(0, 90)}`),
    dom,
  }, null, 2));
  await browser.close();
})();
