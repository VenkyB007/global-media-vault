/**
 * Lists every running CSS animation and will-change on the iPhone home page, grouped
 * by element. Each will-change / animated element can become its own GPU layer on iOS,
 * and a few hundred of them is enough to get a Safari tab killed on load.
 *
 *   node tools/webkit-test/iphone-layers.js [url]
 */
const { webkit, devices } = require('playwright');

const url = process.argv.slice(2).find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:3000/';

(async () => {
  const browser = await webkit.launch();
  const context = await browser.newContext({ ...devices['iPhone 14'] });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(5000);
  const report = await page.evaluate(() => {
    const anim = {};
    const wc = {};
    for (const el of document.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      const key = `${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 2).join('.')}`;
      if (cs.animationName !== 'none') {
        const k = `${cs.animationName} x${cs.animationIterationCount} <- ${key}`;
        anim[k] = (anim[k] || 0) + 1;
      }
      if (cs.willChange !== 'auto') {
        const k = `${cs.willChange} <- ${key}`;
        wc[k] = (wc[k] || 0) + 1;
      }
    }
    return { animations: anim, willChange: wc };
  });
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
})();
