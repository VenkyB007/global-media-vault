// Phone check for Settings → Add to Cinewave → OTT releases: cards, the film info sheet
// (Add instead of Play) and swipe-down to close, with real touch events (Edge, iPhone size).
//   node tools/webkit-test/ott-sheet.js [url]
// Screenshots land in tools/webkit-test/shots/ott-*.png. Never taps Add (that queues a download).
const path = require('path');
const { chromium, webkit, devices } = require('playwright');

const url = process.argv[2] || 'http://127.0.0.1:3000/';
const shot = (name) => path.join(__dirname, 'shots', `ott-${name}.png`);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function openOtt(page) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await wait(2500);
  await page.evaluate(() => {
    const p = document.querySelector('#downloads-panel');
    (document.querySelector('.topbar-upload-label')?.closest('button,a') || p)?.click?.();
  });
  await wait(1200);
  await page.click('.add-mode [data-mode="ott"]');
  await page.click('#ott-prev'); // last week: more films than a half-finished one
  await page.waitForSelector('.ott-card', { timeout: 30000 });
}

(async () => {
  const fail = [];
  // Layout in WebKit as an iPhone.
  {
    const browser = await webkit.launch();
    const page = await (await browser.newContext({ ...devices['iPhone 14'] })).newPage();
    page.on('pageerror', (e) => fail.push(`webkit page error: ${e.message}`));
    await openOtt(page);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    if (wide) fail.push('page scrolls sideways on iPhone');
    await page.locator('.ott-shelf').first().screenshot({ path: shot('iphone-shelf') });
    await page.locator('.ott-open').first().click();
    await page.waitForSelector('dialog.info-sheet[open] .info-actions .info-play', { timeout: 20000 });
    await wait(800);
    await page.screenshot({ path: shot('iphone-sheet') });
    const action = await page.textContent('dialog.info-sheet .info-actions');
    if (!/Add|In library|In queue|Downloaded|Try again/.test(action)) fail.push(`sheet action is "${action.trim()}"`);
    if (/Play/.test(action)) fail.push('sheet still shows Play');
    await browser.close();
  }
  // Swipe-down to close with real touches (Chromium's CDP touch input).
  {
    const browser = await chromium.launch({ channel: 'msedge' });
    const ctx = await browser.newContext({ ...devices['iPhone 14'], userAgent: devices['Pixel 7'].userAgent });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => fail.push(`edge page error: ${e.message}`));
    await openOtt(page);
    await page.locator('.ott-open').first().tap();
    await page.waitForSelector('dialog.info-sheet[open]', { timeout: 20000 });
    await wait(700);
    const box = await page.locator('dialog.info-sheet').boundingBox();
    const cdp = await ctx.newCDPSession(page);
    const x = box.x + box.width / 2;
    let y = box.y + 40;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 0; i < 12; i += 1) {
      y += 30;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
      await wait(12);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await wait(900);
    const open = await page.evaluate(() => document.querySelector('dialog.info-sheet')?.open);
    if (open) fail.push('swipe down did not close the info sheet');
    const settingsOpen = await page.evaluate(() => Boolean(document.querySelector('#ott-view') && !document.querySelector('#ott-view').hidden
      && document.querySelector('#ott-view').getBoundingClientRect().height > 0));
    if (!settingsOpen) fail.push('closing the info sheet also closed the OTT list');
    await page.screenshot({ path: shot('edge-after-swipe') });
    await browser.close();
  }
  console.log(fail.length ? `FAIL\n- ${fail.join('\n- ')}` : 'PASS: iPhone layout, info sheet with Add, swipe-down closes it');
  process.exit(fail.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
