/**
 * iPhone orientation test — a landscape film on an upright phone opens turned to fill
 * the screen; a vertical clip stays upright; turning the phone drops the CSS turn.
 *
 *   node tools/webkit-test/iphone-orientation.js [url] [--headed]
 *
 * WebKit on Windows cannot decode video, so the clip's real size is faked by overriding
 * videoWidth / videoHeight and dispatching loadedmetadata.
 */
const path = require('path');
const fs = require('fs');
const { webkit, devices } = require('playwright');

const args = process.argv.slice(2);
const url = args.find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:3000/';
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

const state = () => {
  const shell = document.querySelector('.nf-player');
  const b = shell.getBoundingClientRect();
  const bar = document.querySelector('.nf-progress').getBoundingClientRect();
  const offscreen = [...shell.querySelectorAll('.nf-btn')].filter((x) => !x.hidden && x.offsetParent).filter((x) => {
    const r = x.getBoundingClientRect();
    return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
  }).length;
  return {
    viewport: [innerWidth, innerHeight],
    rotated: shell.classList.contains('nf-player--rotated'),
    shellOnScreen: [b.left, b.top, b.right, b.bottom].map(Math.round),
    coversViewport: Math.abs(b.left) < 2 && Math.abs(b.top) < 2 && Math.abs(b.right - innerWidth) < 2 && Math.abs(b.bottom - innerHeight) < 2,
    localSize: [shell.offsetWidth, shell.offsetHeight],
    progressOnScreen: [bar.left, bar.top, bar.right, bar.bottom].map(Math.round),
    buttonsOffscreen: offscreen,
  };
};

(async () => {
  const browser = await webkit.launch({ headless: !args.includes('--headed') });
  const context = await browser.newContext({ ...devices['iPhone 14'] });
  const page = await context.newPage();
  // Count any hand-off to WebKit's native video player (it would replace ours).
  await page.addInitScript(() => {
    window.__nativeFs = 0;
    const P = HTMLVideoElement.prototype;
    P.webkitEnterFullscreen = function () { window.__nativeFs += 1; };
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('.tile', { timeout: 20000 });
  const out = {};
  const checks = [];
  const check = (name, ok) => checks.push(`${ok ? 'PASS' : 'FAIL'}  ${name}`);

  // 1. A film, phone upright → stays upright (iOS can't turn its own status bar with a
  //    CSS turn) with a turn-the-phone hint; the rotate button turns it by hand.
  await page.evaluate(() => {
    const film = mediaItems.find((x) => !x.series && x.source === 'folder' && String(x.mime || '').startsWith('video/'));
    inlinePlayer(film);
  });
  await page.waitForSelector('.nf-player');
  await page.waitForTimeout(1200);
  out.filmUpright = await page.evaluate(state);
  out.hint = await page.evaluate(() => !document.querySelector('.nf-turn-hint').hidden);
  await page.screenshot({ path: path.join(SHOTS, 'orient-1-film-upright.png') });
  check('film on upright iPhone is not auto-turned', !out.filmUpright.rotated);
  check('upright player covers the screen', out.filmUpright.coversViewport);
  check('turn-your-phone hint shown', out.hint);
  await page.evaluate(() => document.querySelector('.nf-rotate-btn').click());
  await page.waitForTimeout(400);
  out.filmTurned = await page.evaluate(state);
  await page.screenshot({ path: path.join(SHOTS, 'orient-1b-film-turned.png') });
  check('rotate button turns it', out.filmTurned.rotated && out.filmTurned.coversViewport);
  check('turned player is landscape-shaped', out.filmTurned.localSize[0] > out.filmTurned.localSize[1]);
  check('no control is off screen', out.filmTurned.buttonsOffscreen === 0);
  check('hint gone once turned', await page.evaluate(() => document.querySelector('.nf-turn-hint').hidden));

  // 1b. Stays in our player: no native fullscreen, no fullscreen button; fit/fill toggles.
  await page.tap('.nf-tap-layer').catch(() => {});
  await page.waitForTimeout(300);
  out.player = await page.evaluate(() => {
    const shell = document.querySelector('.nf-player');
    const v = shell.querySelector('video.nf-video');
    const fit = shell.querySelector('.nf-fit-btn');
    const fsHidden = [...shell.querySelectorAll('.nf-btn')].filter((b) => /full screen/i.test(b.getAttribute('aria-label') || '')).every((b) => b.hidden);
    const before = getComputedStyle(v).objectFit;
    fit.click();
    const after = getComputedStyle(v).objectFit;
    const label = fit.getAttribute('aria-label');
    fit.click();
    return { nativeFs: window.__nativeFs, fsHidden, fitVisible: !fit.hidden && Boolean(fit.offsetParent), before, after, label, back: getComputedStyle(v).objectFit };
  });
  check('never handed to the native iOS player', out.player.nativeFs === 0);
  check('fullscreen button hidden on iPhone', out.player.fsHidden);
  check('fit/fill button visible', out.player.fitVisible);
  check('fill zooms the picture (cover), fit restores (contain)', out.player.before === 'contain' && out.player.after === 'cover' && out.player.back === 'contain');

  // 2. Scrubbing: the bar runs down the screen now; a touch 3/4 of the way down ≈ 75%.
  out.seek = await page.evaluate(() => {
    const bar = document.querySelector('.nf-progress');
    const r = bar.getBoundingClientRect();
    const at = (f) => ({ clientX: r.left + r.width / 2, clientY: r.top + r.height * f, pointerId: 1, pointerType: 'touch', bubbles: true });
    bar.setPointerCapture = () => {};
    bar.dispatchEvent(new PointerEvent('pointerdown', at(0.75)));
    const played = document.querySelector('.nf-progress-played, .nf-played');
    const knob = document.querySelector('.nf-knob, .nf-progress-knob');
    const pct = parseFloat((knob || played).style.left || played.style.width);
    bar.dispatchEvent(new PointerEvent('pointercancel', at(0.75)));
    return { pct };
  });
  check(`touch 75% along the turned bar seeks to ~75% (got ${out.seek.pct}%)`, Math.abs(out.seek.pct - 75) < 3);

  // 3. Phone turned sideways → real landscape viewport, CSS turn dropped.
  await page.setViewportSize({ width: 750, height: 340 });
  await page.waitForTimeout(600);
  out.filmSideways = await page.evaluate(state);
  check('phone turned sideways: CSS turn dropped', !out.filmSideways.rotated);
  check('…and the player still covers the screen', out.filmSideways.coversViewport);
  await page.setViewportSize({ width: 390, height: 664 });
  await page.waitForTimeout(600);
  out.filmUprightAgain = await page.evaluate(state);
  check('phone upright again: turned again', out.filmUprightAgain.rotated && out.filmUprightAgain.coversViewport);

  // 4. A vertical clip → stays upright.
  await page.evaluate(() => {
    const v = document.querySelector('video.nf-video');
    Object.defineProperty(v, 'videoWidth', { get: () => 1080, configurable: true });
    Object.defineProperty(v, 'videoHeight', { get: () => 1920, configurable: true });
    v.dispatchEvent(new Event('loadedmetadata'));
  });
  await page.waitForTimeout(400);
  out.verticalClip = await page.evaluate(state);
  await page.screenshot({ path: path.join(SHOTS, 'orient-2-vertical-clip.png') });
  check('vertical clip is not turned', !out.verticalClip.rotated);
  check('vertical clip covers the upright screen', out.verticalClip.coversViewport);

  console.log(JSON.stringify(out, null, 2));
  console.log('\n' + checks.join('\n'));
  if (errors.length) console.log('\npage errors:\n' + errors.join('\n'));
  const failed = errors.length || checks.some((c) => c.startsWith('FAIL'));
  console.log(failed ? '\nRESULT: FAIL' : '\nRESULT: PASS');
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
