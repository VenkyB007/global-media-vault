/**
 * Phone auto-fullscreen check in real Edge (Chromium) with Android phone emulation:
 * tapping Play must put the player in real fullscreen, and leaving fullscreen closes it.
 *   node tools/webkit-test/android-autofs.js [url]
 */
const { chromium, devices } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:3000/';
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: false });
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await page.goto(url);
  const play = page.locator('button:has-text("Play")').first();
  await play.waitFor({ timeout: 20000 });
  await play.tap();
  await page.waitForSelector('.nf-player', { timeout: 10000 });
  await page.waitForTimeout(2500);
  const st = await page.evaluate(() => ({
    fs: Boolean(document.fullscreenElement),
    fsEl: document.fullscreenElement?.id || document.fullscreenElement?.className || null,
    rotated: document.querySelector('.nf-player')?.classList.contains('nf-player--rotated'),
    paused: document.querySelector('video.nf-video')?.paused,
  }));
  console.log('after tap:', JSON.stringify(st));
  await page.evaluate(() => document.exitFullscreen());
  await page.waitForTimeout(1500);
  console.log('after leaving fullscreen, player open:', await page.locator('.nf-player').count() > 0);
  await browser.close();
  process.exit(st.fs ? 0 : 1);
})();
