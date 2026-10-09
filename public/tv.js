/* ——————————————————————————————————————————————————————————————
   TV mode — D-pad (remote) navigation for smart-TV browsers.

   This layer is INERT unless the device is detected as a TV (or forced with
   ?tv=1). On a phone or laptop nothing here runs: no arrow-key hijacking, no
   changed tab order, no visual changes beyond the standard :focus-visible ring
   (which only shows for keyboard users anyway). So current users are untouched.

   What it adds on a TV:
     • Arrow keys move a focus highlight to the nearest thing in that direction.
     • OK / Enter activates the focused item (plays a film, opens a sheet, etc.).
     • Focus is scoped to the top-most layer (a dialog, the theatre lobby, or the
       library) so the remote never "escapes" behind an open panel.
     • Inside the video player the arrows keep their player meaning (seek / volume)
       — we defer to the player there, and only map OK → play/pause.
   —————————————————————————————————————————————————————————————— */

(function () {
  'use strict';

  // ——— detection ———
  const forceParam = new URLSearchParams(location.search).get('tv');
  const stored = (() => { try { return localStorage.getItem('cinewave-tv'); } catch { return null; } })();
  function looksLikeTv() {
    const ua = navigator.userAgent || '';
    // Specific smart-TV / streaming-box tokens first, then a cautious generic "TV".
    if (/(SmartTV|Smart-TV|GoogleTV|Google TV|Android ?TV|AndroidTV|\bAFT[A-Za-z0-9]+|Tizen|Web0S|WebOS|webOS|HbbTV|BRAVIA|AQUOS|NetCast|NETTV|VIDAA|Viera|SonyCEBrowser|Philips.*TV|Hisense|InettvBrowser|POV_TV|DTV|Roku|CrKey)/i.test(ua)) return true;
    if (/\bTV\b/.test(ua)) return true;
    return false;
  }
  const isTv = forceParam === '1' || (forceParam !== '0' && (stored === '1' || (stored !== '0' && looksLikeTv())));
  if (forceParam === '1' || forceParam === '0') { try { localStorage.setItem('cinewave-tv', forceParam); } catch { /* ignore */ } }
  if (!isTv) return;

  document.documentElement.dataset.tv = '1';
  const onReady = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, { once: true }) : fn());
  onReady(() => { try { document.body.classList.add('tv-mode'); } catch { /* ignore */ } });

  // ——— focusable candidates ———
  const FOCUSABLE = [
    'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])', 'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])', '[role="button"]:not([disabled])',
    '[role="option"]', '[role="menuitem"]', '[role="tab"]',
    '.tile', '.th-film', '.th-chip', '.album-chip',
  ].join(',');

  const isVisible = (el) => {
    if (!el || el.disabled || el.hidden) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    if (r.bottom < -40 || r.top > (window.innerHeight + 40) || r.right < -40 || r.left > (window.innerWidth + 40)) {
      // Off-screen is still a candidate (we scroll to it), but fully-collapsed isn't.
    }
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.pointerEvents !== 'none';
  };

  // The element the remote should highlight. Library tiles aren't natively focusable,
  // so give them a programmatic tabindex the first time we see them (does not change
  // Tab order for anyone — only TV mode runs this, and -1 keeps them out of Tab).
  const ensureFocusable = (el) => {
    if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    return el;
  };

  // ——— scope: the top-most layer the remote may move within ———
  function currentScope() {
    const confirm = document.querySelector('.th-confirm');
    if (confirm) return { root: confirm, kind: 'overlay' };
    const player = document.querySelector('.nf-player');
    if (player) {
      const chat = player.querySelector('.th-chat.is-open');
      if (chat) return { root: chat, kind: 'overlay' };
      const panel = player.querySelector('.th-panel');
      if (panel) return { root: panel, kind: 'overlay' };
      return { root: player, kind: 'player' }; // arrows belong to the player itself
    }
    const dlg = [...document.querySelectorAll('dialog[open], .sheet[open]')].pop();
    if (dlg) return { root: dlg, kind: 'overlay' };
    const stage = document.querySelector('.th-stage:not(.is-behind)');
    if (stage) return { root: stage, kind: 'stage' };
    return { root: document.body, kind: 'page' };
  }

  const candidatesIn = (root) => [...root.querySelectorAll(FOCUSABLE)]
    .filter(isVisible)
    // A library tile holds its own buttons (menu, play badge, votes). Navigate to the
    // whole poster, not the specks inside it.
    .filter((el) => el.classList.contains('tile') || !el.closest('.tile'))
    .map(ensureFocusable);

  // In the library / lobby, start on the first film rather than the top-bar brand.
  const preferredFirst = (root, list) => root.querySelector('.tile, .th-film') && list.find((el) => el.matches('.tile, .th-film')) || list[0];

  // ——— geometry: nearest candidate in a direction ———
  const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  function pick(dir, fromRect, list) {
    const from = center(fromRect);
    let best = null; let bestScore = Infinity;
    for (const el of list) {
      const r = el.getBoundingClientRect();
      const c = center(r);
      const dx = c.x - from.x; const dy = c.y - from.y;
      let primary; let cross;
      if (dir === 'left') { if (dx > -6) continue; primary = -dx; cross = Math.abs(dy); }
      else if (dir === 'right') { if (dx < 6) continue; primary = dx; cross = Math.abs(dy); }
      else if (dir === 'up') { if (dy > -6) continue; primary = -dy; cross = Math.abs(dx); }
      else { if (dy < 6) continue; primary = dy; cross = Math.abs(dx); }
      // Favour close-in-line moves; the cross-axis is penalised harder so the D-pad
      // tracks along rows/columns rather than leaping diagonally.
      const score = primary + cross * 2.2;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    return best;
  }

  const focusedEl = () => {
    const a = document.activeElement;
    if (a && a !== document.body && isVisible(a)) return a;
    return null;
  };

  function moveFocus(dir) {
    const scope = currentScope();
    if (scope.kind === 'player') return false; // let the player's own arrow handling run
    const list = candidatesIn(scope.root);
    if (!list.length) return false;
    let cur = focusedEl();
    if (!cur || !scope.root.contains(cur)) {
      // Nothing focused in this layer yet — land on the first sensible item.
      const first = preferredFirst(scope.root, list);
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      return true;
    }
    const next = pick(dir, cur.getBoundingClientRect(), list.filter((el) => el !== cur));
    if (!next) return false;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', inline: 'center' });
    return true;
  }

  // ——— activation (OK / Enter) ———
  function activate(el) {
    if (!el) return false;
    if (el.matches('a,button,input,select,textarea,[role="button"],[role="menuitem"],[role="option"],[role="tab"]')) {
      el.click();
      return true;
    }
    // A library tile: the click handler lives on the poster wrapper inside .preview.
    const inner = el.querySelector('.preview > *, .video-thumb, .image-preview, [data-url], button, a');
    (inner || el).click();
    return true;
  }

  // ——— key handling ———
  const DIRS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    const typing = t && ((/^(INPUT|TEXTAREA|SELECT)$/).test(t.tagName) || t.isContentEditable);

    if (DIRS[e.key]) {
      if (typing) return;                     // let the field use the arrows
      const scope = currentScope();
      if (scope.kind === 'player') return;    // player owns seek/volume
      if (moveFocus(DIRS[e.key])) e.preventDefault();
      return;
    }

    if (e.key === 'Enter' || e.key === 'OK' || e.key === 'Select') {
      if (typing) return;
      const scope = currentScope();
      const cur = focusedEl();
      if (scope.kind === 'player') {
        // Only intercept OK when the picture (not a specific control) is focused.
        if (!cur || cur === document.body || cur.classList.contains('nf-video') || cur.classList.contains('nf-player')) {
          const shell = document.querySelector('.nf-player');
          const playBtn = shell && shell.querySelector('.nf-play');
          if (playBtn && !playBtn.hidden) { playBtn.click(); e.preventDefault(); }
        }
        return; // a focused control gets its native Enter→click
      }
      if (cur && activate(cur)) e.preventDefault();
    }
  }, true); // capture: seed focus before the app's own bubble-phase handlers

  // ——— keep a sensible starting focus as views change ———
  let seedTimer = 0;
  const seedFocus = () => {
    if (focusedEl()) return;
    const scope = currentScope();
    if (scope.kind === 'player') return;
    const list = candidatesIn(scope.root);
    if (list.length) { const f = preferredFirst(scope.root, list); f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'nearest' }); }
  };
  const scheduleSeed = () => { clearTimeout(seedTimer); seedTimer = setTimeout(seedFocus, 400); };

  onReady(() => {
    const gallery = document.querySelector('#gallery');
    if (gallery) new MutationObserver(scheduleSeed).observe(gallery, { childList: true });
    // New overlays (sheets, theatre stage, player) appear at the body level.
    new MutationObserver((records) => {
      for (const r of records) {
        for (const n of r.addedNodes) {
          if (n.nodeType !== 1 || !n.matches) continue;
          if (n.matches('.nf-player')) {
            // In the player the remote means seek / volume / OK=play-pause / Back=exit.
            // Clear the auto-focused Back button so the first OK doesn't close the player.
            setTimeout(() => { try { const a = document.activeElement; if (a && n.contains(a)) a.blur(); } catch { /* ignore */ } }, 60);
            return;
          }
          if (n.matches('.th-stage, dialog, .th-confirm')) { scheduleSeed(); return; }
        }
      }
    }).observe(document.body, { childList: true });
    scheduleSeed();
  });
})();
