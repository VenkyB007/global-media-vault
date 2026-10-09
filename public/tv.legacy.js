(function() {
  "use strict";
  const forceParam = new URLSearchParams(location.search).get("tv");
  const stored = (() => {
    try {
      return localStorage.getItem("cinewave-tv");
    } catch (e) {
      return null;
    }
  })();
  function looksLikeTv() {
    const ua = navigator.userAgent || "";
    if (/(SmartTV|Smart-TV|GoogleTV|Google TV|Android ?TV|AndroidTV|\bAFT[A-Za-z0-9]+|Tizen|Web0S|WebOS|webOS|HbbTV|BRAVIA|AQUOS|NetCast|NETTV|VIDAA|Viera|SonyCEBrowser|Philips.*TV|Hisense|InettvBrowser|POV_TV|DTV|Roku|CrKey)/i.test(ua)) return true;
    if (/\bTV\b/.test(ua)) return true;
    return false;
  }
  const isTv = forceParam === "1" || forceParam !== "0" && (stored === "1" || stored !== "0" && looksLikeTv());
  if (forceParam === "1" || forceParam === "0") {
    try {
      localStorage.setItem("cinewave-tv", forceParam);
    } catch (e) {
    }
  }
  if (!isTv) return;
  document.documentElement.dataset.tv = "1";
  const onReady = (fn) => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn, { once: true }) : fn();
  onReady(() => {
    try {
      document.body.classList.add("tv-mode");
    } catch (e) {
    }
  });
  const FOCUSABLE = [
    "a[href]",
    "button:not([disabled])",
    'input:not([disabled]):not([type="hidden"])',
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
    '[role="button"]:not([disabled])',
    '[role="option"]',
    '[role="menuitem"]',
    '[role="tab"]',
    ".tile",
    ".th-film",
    ".th-chip",
    ".album-chip"
  ].join(",");
  const isVisible = (el) => {
    if (!el || el.disabled || el.hidden) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    if (r.bottom < -40 || r.top > window.innerHeight + 40 || r.right < -40 || r.left > window.innerWidth + 40) {
    }
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none" && cs.pointerEvents !== "none";
  };
  const ensureFocusable = (el) => {
    if (el.tabIndex < 0 && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    return el;
  };
  function currentScope() {
    const confirm = document.querySelector(".th-confirm");
    if (confirm) return { root: confirm, kind: "overlay" };
    const player = document.querySelector(".nf-player");
    if (player) {
      const chat = player.querySelector(".th-chat.is-open");
      if (chat) return { root: chat, kind: "overlay" };
      const panel = player.querySelector(".th-panel");
      if (panel) return { root: panel, kind: "overlay" };
      return { root: player, kind: "player" };
    }
    const dlg = [...document.querySelectorAll("dialog[open], .sheet[open]")].pop();
    if (dlg) return { root: dlg, kind: "overlay" };
    const stage = document.querySelector(".th-stage:not(.is-behind)");
    if (stage) return { root: stage, kind: "stage" };
    return { root: document.body, kind: "page" };
  }
  const candidatesIn = (root) => [...root.querySelectorAll(FOCUSABLE)].filter(isVisible).filter((el) => el.classList.contains("tile") || !el.closest(".tile")).map(ensureFocusable);
  const preferredFirst = (root, list) => root.querySelector(".tile, .th-film") && list.find((el) => el.matches(".tile, .th-film")) || list[0];
  const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  function pick(dir, fromRect, list) {
    const from = center(fromRect);
    let best = null;
    let bestScore = Infinity;
    for (const el of list) {
      const r = el.getBoundingClientRect();
      const c = center(r);
      const dx = c.x - from.x;
      const dy = c.y - from.y;
      let primary;
      let cross;
      if (dir === "left") {
        if (dx > -6) continue;
        primary = -dx;
        cross = Math.abs(dy);
      } else if (dir === "right") {
        if (dx < 6) continue;
        primary = dx;
        cross = Math.abs(dy);
      } else if (dir === "up") {
        if (dy > -6) continue;
        primary = -dy;
        cross = Math.abs(dx);
      } else {
        if (dy < 6) continue;
        primary = dy;
        cross = Math.abs(dx);
      }
      const score = primary + cross * 2.2;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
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
    if (scope.kind === "player") return false;
    const list = candidatesIn(scope.root);
    if (!list.length) return false;
    let cur = focusedEl();
    if (!cur || !scope.root.contains(cur)) {
      const first = preferredFirst(scope.root, list);
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: "nearest", inline: "nearest" });
      return true;
    }
    const next = pick(dir, cur.getBoundingClientRect(), list.filter((el) => el !== cur));
    if (!next) return false;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: "nearest", inline: "center" });
    return true;
  }
  function activate(el) {
    if (!el) return false;
    if (el.matches('a,button,input,select,textarea,[role="button"],[role="menuitem"],[role="option"],[role="tab"]')) {
      el.click();
      return true;
    }
    const inner = el.querySelector(".preview > *, .video-thumb, .image-preview, [data-url], button, a");
    (inner || el).click();
    return true;
  }
  const DIRS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    const typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if (DIRS[e.key]) {
      if (typing) return;
      const scope = currentScope();
      if (scope.kind === "player") return;
      if (moveFocus(DIRS[e.key])) e.preventDefault();
      return;
    }
    if (e.key === "Enter" || e.key === "OK" || e.key === "Select") {
      if (typing) return;
      const scope = currentScope();
      const cur = focusedEl();
      if (scope.kind === "player") {
        if (!cur || cur === document.body || cur.classList.contains("nf-video") || cur.classList.contains("nf-player")) {
          const shell = document.querySelector(".nf-player");
          const playBtn = shell && shell.querySelector(".nf-play");
          if (playBtn && !playBtn.hidden) {
            playBtn.click();
            e.preventDefault();
          }
        }
        return;
      }
      if (cur && activate(cur)) e.preventDefault();
    }
  }, true);
  let seedTimer = 0;
  const seedFocus = () => {
    if (focusedEl()) return;
    const scope = currentScope();
    if (scope.kind === "player") return;
    const list = candidatesIn(scope.root);
    if (list.length) {
      const f = preferredFirst(scope.root, list);
      f.focus({ preventScroll: true });
      f.scrollIntoView({ block: "nearest" });
    }
  };
  const scheduleSeed = () => {
    clearTimeout(seedTimer);
    seedTimer = setTimeout(seedFocus, 400);
  };
  onReady(() => {
    const gallery = document.querySelector("#gallery");
    if (gallery) new MutationObserver(scheduleSeed).observe(gallery, { childList: true });
    new MutationObserver((records) => {
      for (const r of records) {
        for (const n of r.addedNodes) {
          if (n.nodeType !== 1 || !n.matches) continue;
          if (n.matches(".nf-player")) {
            setTimeout(() => {
              try {
                const a = document.activeElement;
                if (a && n.contains(a)) a.blur();
              } catch (e) {
              }
            }, 60);
            return;
          }
          if (n.matches(".th-stage, dialog, .th-confirm")) {
            scheduleSeed();
            return;
          }
        }
      }
    }).observe(document.body, { childList: true });
    scheduleSeed();
  });
})();
