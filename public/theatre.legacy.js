var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
const Theatre = (() => {
  "use strict";
  const SESSION_KEY = "cinewave-theatre-code";
  const PRESENCE_MS = 5e3;
  const HOST_BEAT_MS = 2e3;
  const SYNC_TICK_MS = 400;
  const DRIFT_SOFT = 0.12;
  const DRIFT_MED = 0.6;
  const DRIFT_HARD = 2;
  const HOLD_SNAP = 0.5;
  const SEEK_LEAD = 0.12;
  const HARD_SEEK_COOLDOWN = 2500;
  const ICONS = {
    theatre: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3.25 5A1.75 1.75 0 0 1 5 3.25h10A1.75 1.75 0 0 1 16.75 5v7A1.75 1.75 0 0 1 15 13.75H5A1.75 1.75 0 0 1 3.25 12V5ZM5 4.75a.25.25 0 0 0-.25.25v7c0 .138.112.25.25.25h10a.25.25 0 0 0 .25-.25V5a.25.25 0 0 0-.25-.25H5Z"/><path fill="currentColor" d="M8.5 6.6a.5.5 0 0 1 .76-.43l3.2 1.9a.5.5 0 0 1 0 .86l-3.2 1.9a.5.5 0 0 1-.76-.43V6.6ZM5.5 16.25a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1-.75-.75Z"/></svg>',
    close: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L8.94 10l-4.72 4.72a.75.75 0 1 0 1.06 1.06L10 11.06l4.72 4.72a.75.75 0 1 0 1.06-1.06L11.06 10l4.72-4.72a.75.75 0 0 0-1.06-1.06L10 8.94 5.28 4.22Z"/></svg>',
    copy: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 3.25A1.75 1.75 0 0 0 5.25 5v.25H5A1.75 1.75 0 0 0 3.25 7v8c0 .966.784 1.75 1.75 1.75h7A1.75 1.75 0 0 0 13.75 15v-.25H14A1.75 1.75 0 0 0 15.75 13V5A1.75 1.75 0 0 0 14 3.25H7ZM12.25 5v8a.25.25 0 0 1-.25.25H5a.25.25 0 0 1-.25-.25V7c0-.138.112-.25.25-.25h7c.138 0 .25.112.25.25V5ZM6.75 5c0-.138.112-.25.25-.25h7c.138 0 .25.112.25.25v8a.25.25 0 0 1-.25.25h-.25V7A1.75 1.75 0 0 0 12 5.25H6.75V5Z"/></svg>',
    link: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8.75 6.5a.75.75 0 0 0 0 1.5h.5a2 2 0 1 1 0 4h-2a2 2 0 0 1-1.84-2.79.75.75 0 1 0-1.38-.59A3.5 3.5 0 0 0 7.25 13.5h2a3.5 3.5 0 1 0 0-7h-.5Z"/><path fill="currentColor" d="M11.25 13.5a.75.75 0 0 0 0-1.5h-.5a2 2 0 1 1 0-4h2a2 2 0 0 1 1.84 2.79.75.75 0 1 0 1.38.59A3.5 3.5 0 0 0 12.75 6.5h-2a3.5 3.5 0 1 0 0 7h.5Z"/></svg>',
    check: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M16.28 5.22a.75.75 0 0 1 0 1.06l-7.5 7.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 1 1 1.06-1.06L8.25 12.19l6.97-6.97a.75.75 0 0 1 1.06 0Z"/></svg>',
    crown: '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path fill="currentColor" d="M2 5.5 4.8 8 8 3.5 11.2 8 14 5.5 12.8 12H3.2L2 5.5Z"/></svg>',
    search: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8.5 3a5.5 5.5 0 0 1 4.38 8.82l3.65 3.65a.75.75 0 1 1-1.06 1.06l-3.65-3.65A5.5 5.5 0 1 1 8.5 3Zm0 1.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7L8 5z"/></svg>',
    people: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0-1.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM13.5 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0-1.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2ZM2.25 15.25A4.25 4.25 0 0 1 6.5 11h1a4.25 4.25 0 0 1 4.25 4.25.75.75 0 0 1-.75.75h-8a.75.75 0 0 1-.75-.75Zm1.6-.75h6.3A2.75 2.75 0 0 0 7.5 12.5h-1a2.75 2.75 0 0 0-2.65 2ZM12.6 16a.75.75 0 0 0 .65-.75V15c0-.9-.24-1.76-.66-2.5h.91a3.25 3.25 0 0 1 3.25 3.25.75.75 0 0 1-.75.75H12.6Z"/></svg>'
  };
  let room = null;
  let me = { id: null, host: false };
  let canHost = false;
  let es = null;
  let connState = "idle";
  let clockOffset = 0;
  let clockRtt = Infinity;
  let clockTimer = 0;
  let stage = null;
  let stageRefs = {};
  let player = null;
  let syncTimer = 0;
  let presenceTimer = 0;
  let hostBeatTimer = 0;
  let lastPresence = { status: "", at: 0 };
  let lastHardSeekAt = 0;
  let guestBuffering = false;
  let autoplayBlocked = false;
  let hostBuffering = false;
  let hostWaitTimer = 0;
  let publishQueue = null;
  let publishTimer = 0;
  let openingMovie = null;
  let lastStateSeq = 0;
  let hostNameCache = "Host";
  let confirmOpen = null;
  let syncQuality = "live";
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const serverNow = () => Date.now() + clockOffset;
  const active = () => Boolean(room) && connState !== "ended";
  const formatCode = (code) => {
    const c = String(code || "").toUpperCase();
    return c.length === 6 ? `${c.slice(0, 3)} ${c.slice(3)}` : c;
  };
  const shareLink = () => `${location.origin}${location.pathname}#theatre=${(room == null ? void 0 : room.code) || ""}`;
  const api = (_0, ..._1) => __async(null, [_0, ..._1], function* (path, { method = "GET", body = null, keepalive = false } = {}) {
    const init2 = { method, headers: {}, keepalive };
    if (body != null) {
      init2.headers["Content-Type"] = "application/json";
      init2.body = JSON.stringify(body);
    }
    const res = yield fetch(path, init2);
    const data = yield res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error((data == null ? void 0 : data.error) || `Request failed (${res.status})`);
      err.status = res.status;
      err.ended = Boolean(data == null ? void 0 : data.ended);
      throw err;
    }
    return data;
  });
  const copyText = (text) => __async(null, null, function* () {
    try {
      yield navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.append(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (e2) {
        return false;
      }
    }
  });
  const flashButton = (btn, label) => {
    if (!btn) return;
    const original = btn.dataset.label || btn.innerHTML;
    btn.dataset.label = original;
    btn.classList.add("is-done");
    btn.innerHTML = `${ICONS.check}<span>${label}</span>`;
    clearTimeout(btn._flashTimer);
    btn._flashTimer = setTimeout(() => {
      btn.classList.remove("is-done");
      btn.innerHTML = original;
    }, 1600);
  };
  const toast = (msg, ms = 2400) => {
    try {
      showPlayerToast(msg, { ms });
    } catch (e) {
    }
  };
  const sampleClock = (samples = 3) => __async(null, null, function* () {
    let best = null;
    for (let i = 0; i < samples; i++) {
      const t0 = performance.now();
      const wall0 = Date.now();
      try {
        const r = yield fetch("/api/theatre/time", { cache: "no-store" });
        const data = yield r.json();
        const rtt = performance.now() - t0;
        const offset = Number(data.now) - (wall0 + rtt / 2);
        if (!best || rtt < best.rtt) best = { rtt, offset };
      } catch (e) {
      }
    }
    if (best && best.rtt <= clockRtt * 1.5 + 50) {
      clockOffset = best.offset;
      clockRtt = best.rtt;
    }
  });
  const startClock = () => {
    clearInterval(clockTimer);
    sampleClock(3);
    clockTimer = setInterval(() => sampleClock(2), 45e3);
  };
  const stopClock = () => {
    clearInterval(clockTimer);
    clockTimer = 0;
  };
  const expectedPosition = (state = room == null ? void 0 : room.state) => {
    if (!state) return 0;
    if (state.paused || state.buffering) return state.position;
    return state.position + Math.max(0, (serverNow() - state.at) / 1e3) * (state.rate || 1);
  };
  const holdPlayback = () => !me.host && Boolean((room == null ? void 0 : room.state) && (room.state.paused || room.state.buffering));
  const remember = (code) => {
    try {
      sessionStorage.setItem(SESSION_KEY, code);
    } catch (e) {
    }
  };
  const forget = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {
    }
  };
  const remembered = () => {
    try {
      return sessionStorage.getItem(SESSION_KEY) || "";
    } catch (e) {
      return "";
    }
  };
  const confirm = ({ title, message, actions, icon = "" }) => new Promise((resolve) => {
    var _a;
    if (confirmOpen) {
      confirmOpen.remove();
      confirmOpen = null;
    }
    const scrim = el("div", "th-confirm");
    scrim.setAttribute("role", "dialog");
    scrim.setAttribute("aria-modal", "true");
    scrim.setAttribute("aria-label", title);
    const card = el("div", "th-confirm-card");
    if (icon) card.append(el("div", "th-confirm-icon", icon));
    card.append(el("h3", "th-confirm-title", escapeHtml(title)));
    if (message) card.append(el("p", "th-confirm-msg", escapeHtml(message)));
    const row = el("div", "th-confirm-actions");
    let first = null;
    for (const a of actions) {
      const b = el("button", `th-confirm-btn ${a.kind || ""}`.trim(), escapeHtml(a.label));
      b.type = "button";
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        done(a.value);
      });
      if (a.autofocus) first = b;
      row.append(b);
    }
    card.append(row);
    scrim.append(card);
    const done = (value) => {
      document.removeEventListener("keydown", onKey, true);
      scrim.classList.add("is-leaving");
      setTimeout(() => scrim.remove(), 160);
      if (confirmOpen === scrim) confirmOpen = null;
      resolve(value);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        done(null);
      }
    };
    document.addEventListener("keydown", onKey, true);
    scrim.addEventListener("click", (e) => {
      if (e.target === scrim) done(null);
    });
    scrim.addEventListener("pointerdown", (e) => e.stopPropagation(), true);
    scrim.addEventListener("pointerup", (e) => e.stopPropagation(), true);
    (document.fullscreenElement || document.webkitFullscreenElement || document.body).append(scrim);
    confirmOpen = scrim;
    requestAnimationFrame(() => scrim.classList.add("is-open"));
    (_a = first || row.querySelector("button")) == null ? void 0 : _a.focus({ preventScroll: true });
  });
  const sheet = $("#theatre-sheet");
  const sheetHostBlock = $("#theatre-host-block");
  const sheetCodeInput = $("#theatre-code-input");
  const sheetJoinBtn = $("#theatre-join-btn");
  const sheetCreateBtn = $("#theatre-create-btn");
  const sheetStatus = $("#theatre-sheet-status");
  const topbarBtn = $("#theatre-btn");
  const setSheetStatus = (msg, kind = "") => {
    if (!sheetStatus) return;
    sheetStatus.textContent = msg || "";
    sheetStatus.className = `th-sheet-status${kind ? ` is-${kind}` : ""}`;
    sheetStatus.hidden = !msg;
  };
  const openEntry = ({ code = "" } = {}) => {
    if (!sheet) return;
    if (sheetHostBlock) sheetHostBlock.hidden = !canHost;
    setSheetStatus("");
    if (sheetCodeInput) {
      sheetCodeInput.value = formatCode(code);
      syncJoinEnabled();
    }
    if (typeof sheet.showModal === "function" && !sheet.open) sheet.showModal();
    else sheet.setAttribute("open", "");
    document.body.classList.add("sheet-open");
    setTimeout(() => {
      if (code && sheetJoinBtn) sheetJoinBtn.focus();
      else if (canHost && sheetCreateBtn) sheetCreateBtn.focus();
      else sheetCodeInput == null ? void 0 : sheetCodeInput.focus();
    }, 40);
  };
  const closeEntry = () => {
    if (!sheet) return;
    if (sheet.open) sheet.close();
    document.body.classList.remove("sheet-open");
  };
  const rawCode = () => String((sheetCodeInput == null ? void 0 : sheetCodeInput.value) || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const syncJoinEnabled = () => {
    if (sheetJoinBtn) sheetJoinBtn.disabled = rawCode().length !== 6;
  };
  const bindEntry = () => {
    var _a;
    if (!sheet) return;
    (_a = $("#close-theatre-sheet")) == null ? void 0 : _a.addEventListener("click", closeEntry);
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet) closeEntry();
    });
    sheet.addEventListener("close", () => document.body.classList.remove("sheet-open"));
    if (sheetCodeInput) {
      sheetCodeInput.addEventListener("input", () => {
        const pos = sheetCodeInput.selectionStart || 0;
        const before = sheetCodeInput.value;
        const next = formatCode(rawCode());
        sheetCodeInput.value = next;
        const delta = next.length - before.length;
        try {
          sheetCodeInput.setSelectionRange(pos + (delta > 0 ? delta : 0), pos + (delta > 0 ? delta : 0));
        } catch (e) {
        }
        setSheetStatus("");
        syncJoinEnabled();
      });
      sheetCodeInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && rawCode().length === 6) {
          e.preventDefault();
          joinFromSheet();
        }
      });
      sheetCodeInput.addEventListener("paste", (e) => {
        var _a2;
        const text = ((_a2 = e.clipboardData || window.clipboardData) == null ? void 0 : _a2.getData("text")) || "";
        const m = text.match(/theatre=([A-Za-z0-9]{6})/);
        if (m) {
          e.preventDefault();
          sheetCodeInput.value = formatCode(m[1]);
          syncJoinEnabled();
        }
      });
    }
    sheetJoinBtn == null ? void 0 : sheetJoinBtn.addEventListener("click", joinFromSheet);
    sheetCreateBtn == null ? void 0 : sheetCreateBtn.addEventListener("click", createFromSheet);
    topbarBtn == null ? void 0 : topbarBtn.addEventListener("click", () => {
      if (active()) {
        showStage();
        return;
      }
      openEntry();
    });
  };
  const busy = (btn, on) => {
    if (!btn) return;
    btn.disabled = on;
    btn.classList.toggle("is-busy", on);
  };
  const joinFromSheet = () => __async(null, null, function* () {
    const code = rawCode();
    if (code.length !== 6) return;
    busy(sheetJoinBtn, true);
    setSheetStatus("Joining…");
    try {
      const data = yield api("/api/theatre/join", { method: "POST", body: { code } });
      closeEntry();
      yield enter(data.room);
    } catch (err) {
      setSheetStatus(err.message || "Could not join.", "error");
      sheetCodeInput == null ? void 0 : sheetCodeInput.focus();
      sheetCodeInput == null ? void 0 : sheetCodeInput.select();
    } finally {
      busy(sheetJoinBtn, false);
      syncJoinEnabled();
    }
  });
  const createFromSheet = () => __async(null, null, function* () {
    busy(sheetCreateBtn, true);
    setSheetStatus("Opening your theatre…");
    try {
      const data = yield api("/api/theatre", { method: "POST" });
      closeEntry();
      yield enter(data.room);
    } catch (err) {
      setSheetStatus(err.message || "Could not open a theatre.", "error");
    } finally {
      busy(sheetCreateBtn, false);
    }
  });
  const enter = (snapshot) => __async(null, null, function* () {
    var _a, _b, _c;
    room = snapshot;
    me = { id: ((_a = snapshot.you) == null ? void 0 : _a.id) || null, host: Boolean((_b = snapshot.you) == null ? void 0 : _b.host) };
    hostNameCache = snapshot.hostName || "Host";
    connState = "connecting";
    lastStateSeq = ((_c = snapshot.state) == null ? void 0 : _c.seq) || 0;
    remember(room.code);
    syncTopbar();
    try {
      if (String(location.hash || "").startsWith("#theatre=")) history.replaceState(history.state, "", `${location.pathname}${location.search}`);
    } catch (e) {
    }
    mountStage();
    loadMessages(snapshot.messages);
    mountOverlays();
    startClock();
    connect();
    startPresence();
    if (room.movieId) openMovie(room.movieId);
  });
  const connect = () => {
    if (!room) return;
    if (es) {
      try {
        es.close();
      } catch (e) {
      }
      es = null;
    }
    const src = new EventSource(`/api/theatre/${room.code}/events`);
    es = src;
    const onJson = (fn) => (e) => {
      if (src !== es) return;
      let data = null;
      try {
        data = JSON.parse(e.data);
      } catch (e2) {
        return;
      }
      if (data && Number.isFinite(data.serverNow) && !(clockRtt < 400)) {
        clockOffset = data.serverNow - Date.now();
      }
      fn(data);
    };
    src.addEventListener("hello", onJson((data) => {
      connState = "live";
      applySnapshot(data);
      renderStage();
      renderHud();
    }));
    src.addEventListener("state", onJson((data) => {
      if (!room || !data.state) return;
      if (data.state.seq <= lastStateSeq) return;
      const prev = room.state;
      lastStateSeq = data.state.seq;
      room.state = data.state;
      if (!me.host) onGuestState(prev, data.state, data.reason);
      renderHud();
    }));
    src.addEventListener("movie", onJson((data) => {
      if (!room) return;
      room.movieId = data.movieId || null;
      if (data.state) {
        room.state = data.state;
        lastStateSeq = data.state.seq;
      }
      if (room.movieId) openMovie(room.movieId);
      else closePlayer({ reason: "lobby" });
      renderStage();
      renderHud();
    }));
    src.addEventListener("members", onJson((data) => {
      if (!room) return;
      room.members = data.members || room.members;
      if (typeof data.hostConnected === "boolean") room.hostConnected = data.hostConnected;
      renderMembers();
      renderHud();
      reconcilePeers();
    }));
    src.addEventListener("joined", onJson((data) => {
      if (!room || !data.member || data.member.id === me.id) return;
      if (player) toast(`${data.member.name} joined`, 2200);
      systemLine(`${data.member.name} joined`);
    }));
    src.addEventListener("left", onJson((data) => {
      if (!room) return;
      if (data.you) {
        onEnded("left");
        return;
      }
      if (player && data.member) toast(`${data.member.name} left`, 2200);
      if (data.member) {
        systemLine(`${data.member.name} left`);
        closePeer(data.member.id, { silentBye: true });
      }
    }));
    src.addEventListener("signal", onJson((data) => {
      onSignal(data);
    }));
    src.addEventListener("chat", onJson((data) => {
      onChat(data.message);
    }));
    src.addEventListener("host", onJson((data) => {
      if (!room) return;
      room.hostConnected = Boolean(data.connected);
      if (!me.host) {
        if (!data.connected) toast(`${hostNameCache} lost connection — holding the film`, 4e3);
        else toast(`${hostNameCache} is back`, 2e3);
      }
      renderStage();
      renderHud();
    }));
    src.addEventListener("ended", onJson((data) => onEnded((data == null ? void 0 : data.reason) || "ended")));
    src.onopen = () => {
      if (src !== es) return;
      if (connState === "reconnecting") {
      }
    };
    src.onerror = () => __async(null, null, function* () {
      if (src !== es || !room) return;
      if (src.readyState === EventSource.CLOSED) {
        try {
          yield api(`/api/theatre/${room.code}`);
          setTimeout(() => {
            if (src === es) connect();
          }, 1500);
        } catch (err) {
          if (err.status === 404 || err.status === 403 || err.ended) onEnded("ended");
          else setTimeout(() => {
            if (src === es) connect();
          }, 3e3);
        }
        return;
      }
      connState = "reconnecting";
      renderHud();
      renderStage();
    });
  };
  const applySnapshot = (snap) => {
    if (!snap) return;
    const prev = room;
    room = __spreadValues(__spreadValues({}, prev || {}), snap);
    if (snap.you) me = { id: snap.you.id || me.id, host: Boolean(snap.you.host) };
    hostNameCache = room.hostName || hostNameCache;
    if (snap.state) {
      lastStateSeq = snap.state.seq;
      if (!me.host && (prev == null ? void 0 : prev.state)) onGuestState(prev.state, snap.state, "resync");
    }
    if (room.movieId && (!player || player.itemId !== room.movieId)) openMovie(room.movieId);
    if (!room.movieId && player) closePlayer({ reason: "lobby" });
    if (Array.isArray(snap.messages)) loadMessages(snap.messages);
    mountOverlays();
    reconcilePeers();
    syncTopbar();
  };
  const leave = (..._0) => __async(null, [..._0], function* ({ silent = false } = {}) {
    if (!room) return;
    const code = room.code;
    teardown();
    try {
      yield api(`/api/theatre/${code}/leave`, { method: "POST", keepalive: true });
    } catch (e) {
    }
    if (!silent) toast("You left the theatre", 2200);
  });
  const endShow = () => __async(null, null, function* () {
    if (!room) return;
    const code = room.code;
    teardown();
    try {
      yield api(`/api/theatre/${code}`, { method: "DELETE", keepalive: true });
    } catch (e) {
    }
  });
  const onEnded = (reason) => {
    if (!room) return;
    const wasHost = me.host;
    const hostName = hostNameCache;
    closePlayer({ reason: "ended", silent: true });
    teardown({ keepStage: true });
    connState = "ended";
    renderEnded(reason, { wasHost, hostName });
  };
  const teardown = ({ keepStage = false } = {}) => {
    rtcTeardown();
    if (es) {
      try {
        es.close();
      } catch (e) {
      }
      es = null;
    }
    stopClock();
    stopPresence();
    stopHostBeat();
    stopSync();
    closePlayer({ reason: "teardown", silent: true });
    forget();
    room = null;
    me = { id: null, host: false };
    connState = "idle";
    if (!keepStage) unmountStage();
    syncTopbar();
  };
  const currentStatus = () => {
    if (!(player == null ? void 0 : player.ctrl)) return "lobby";
    if (autoplayBlocked) return "blocked";
    if (!player.ctrl.isReady()) return "loading";
    if (guestBuffering) return "buffering";
    if (player.ctrl.video.paused) return "paused";
    if (!me.host && syncQuality === "syncing") return "syncing";
    return "watching";
  };
  const sendPresence = (force = false) => {
    if (!room) return;
    const status = currentStatus();
    const now = Date.now();
    if (!force && status === lastPresence.status && now - lastPresence.at < PRESENCE_MS - 200) return;
    lastPresence = { status, at: now };
    const position = (player == null ? void 0 : player.ctrl) ? Math.floor(player.ctrl.mediaTime()) : 0;
    fetch(`/api/theatre/${room.code}/presence`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, position, mic: micOn, cam: camOn }),
      keepalive: true
    }).catch(() => {
    });
  };
  const startPresence = () => {
    stopPresence();
    sendPresence(true);
    presenceTimer = setInterval(() => sendPresence(true), PRESENCE_MS);
  };
  const stopPresence = () => {
    clearInterval(presenceTimer);
    presenceTimer = 0;
  };
  const publish = (patch, reason) => {
    if (!room || !me.host) return;
    publishQueue = __spreadProps(__spreadValues(__spreadValues({}, publishQueue || {}), patch), { reason });
    if (publishTimer) return;
    publishTimer = setTimeout(flushPublish, 60);
  };
  const flushPublish = () => {
    publishTimer = 0;
    if (!room || !me.host || !publishQueue) return;
    const body = publishQueue;
    publishQueue = null;
    fetch(`/api/theatre/${room.code}/state`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true
    }).then((r) => r.ok ? r.json() : null).then((data) => {
      if ((data == null ? void 0 : data.state) && room) {
        room.state = data.state;
        lastStateSeq = Math.max(lastStateSeq, data.state.seq);
      }
    }).catch(() => {
    });
  };
  const hostSnapshot = (extra = {}) => {
    const c = player == null ? void 0 : player.ctrl;
    if (!c) return null;
    return __spreadValues({
      paused: c.video.paused || c.video.ended,
      position: c.mediaTime(),
      rate: c.getRate(),
      buffering: hostBuffering,
      audio: c.getAudio ? c.getAudio() : void 0,
      sub: c.getSub ? c.getSub() : void 0
    }, extra);
  };
  const hostPublishNow = (reason, extra = {}) => {
    const snap = hostSnapshot(extra);
    if (snap) publish(snap, reason);
  };
  const startHostBeat = () => {
    stopHostBeat();
    hostBeatTimer = setInterval(() => {
      const c = player == null ? void 0 : player.ctrl;
      if (!c || c.isDestroyed() || !c.isReady()) return;
      if (c.isTransient()) return;
      hostPublishNow("beat");
    }, HOST_BEAT_MS);
  };
  const stopHostBeat = () => {
    clearInterval(hostBeatTimer);
    hostBeatTimer = 0;
    clearTimeout(hostWaitTimer);
    hostWaitTimer = 0;
    hostBuffering = false;
  };
  const bindHostVideo = (ctrl) => {
    const v = ctrl.video;
    const onPlaying = () => {
      clearTimeout(hostWaitTimer);
      hostWaitTimer = 0;
      if (hostBuffering) {
        hostBuffering = false;
      }
      hostPublishNow("play");
    };
    const onPause = () => {
      if (ctrl.isTransient()) return;
      hostPublishNow("pause");
    };
    const onWaiting = () => {
      clearTimeout(hostWaitTimer);
      hostWaitTimer = setTimeout(() => {
        hostWaitTimer = 0;
        if (ctrl.isDestroyed() || !v.paused && v.readyState >= 3) return;
        hostBuffering = true;
        hostPublishNow("buffering");
      }, 700);
    };
    const onSeeked = () => {
      if (!ctrl.isTransient()) hostPublishNow("seek");
    };
    const onRate = () => {
      if (!ctrl.isTransient()) hostPublishNow("rate");
    };
    v.addEventListener("playing", onPlaying);
    v.addEventListener("pause", onPause);
    v.addEventListener("waiting", onWaiting);
    v.addEventListener("seeked", onSeeked);
    v.addEventListener("ratechange", onRate);
    v.addEventListener("ended", () => publish({ paused: true, position: ctrl.mediaTime(), ended: true }, "ended"));
    startHostBeat();
  };
  const onHostIntent = (e) => {
    const c = player == null ? void 0 : player.ctrl;
    if (!c) return;
    setTimeout(() => {
      if (!player || player.ctrl !== c || c.isDestroyed()) return;
      const transient = c.isTransient();
      if (e.type === "play") publish({ paused: false, position: e.position, rate: c.getRate(), buffering: transient }, "play");
      else if (e.type === "pause") publish({ paused: true, position: e.position, rate: c.getRate(), buffering: false }, "pause");
      else if (e.type === "seek") publish({ position: e.position, paused: c.video.paused, rate: c.getRate(), buffering: transient }, "seek");
      else if (e.type === "rate") publish({ rate: e.rate, position: c.mediaTime(), paused: c.video.paused }, "rate");
      else if (e.type === "audio") publish({ audio: e.audio, position: c.mediaTime(), paused: c.video.paused }, "audio");
      else if (e.type === "sub") publish({ sub: e.sub, position: c.mediaTime(), paused: c.video.paused }, "sub");
      else if (e.type === "ended") publish({ paused: true, position: e.position, ended: true }, "ended");
    }, 0);
  };
  const onGuestState = (prev, next, reason) => {
    if (!(player == null ? void 0 : player.ctrl)) return;
    if (reason === "pause" && !(prev == null ? void 0 : prev.paused) && next.paused) toast(`${hostNameCache} paused`, 1800);
    else if (reason === "play" && (prev == null ? void 0 : prev.paused) && !next.paused) toast(`${hostNameCache} resumed`, 1600);
    else if (reason === "seek" && Math.abs((next.position || 0) - expectedPosition(prev)) > 3) toast(`${hostNameCache} skipped to ${formatPlayerTime(next.position)}`, 2200);
    else if (reason === "rate" && prev && prev.rate !== next.rate) toast(next.rate === 1 ? "Normal speed" : `Speed ${next.rate}×`, 1600);
    else if (reason === "audio") toast(`${hostNameCache} changed the audio`, 1800);
    else if (reason === "sub") toast(next.sub === -1 ? `${hostNameCache} turned subtitles off` : `${hostNameCache} changed subtitles`, 1800);
    applyHostTracks(next);
    syncTick(reason !== "beat");
  };
  const applyHostTracks = (state) => {
    const c = player == null ? void 0 : player.ctrl;
    if (!c || me.host || !state) return;
    if (state.audio != null && c.getAudio && c.getAudio() !== state.audio && (!c.availableAudio || c.availableAudio().includes(state.audio))) {
      c.setAudio(state.audio);
    }
    if (state.sub != null && c.getSub && c.getSub() !== state.sub && (state.sub === -1 || !c.availableSubs || c.availableSubs().includes(state.sub))) {
      c.setSub(state.sub);
    }
  };
  const startSync = () => {
    stopSync();
    syncTimer = setInterval(() => syncTick(false), SYNC_TICK_MS);
  };
  const stopSync = () => {
    clearInterval(syncTimer);
    syncTimer = 0;
  };
  const setSyncQuality = (q) => {
    if (syncQuality === q) return;
    syncQuality = q;
    renderHud();
    sendPresence(false);
  };
  const syncTick = (fromEvent) => {
    const c = player == null ? void 0 : player.ctrl;
    if (!c || c.isDestroyed() || !(room == null ? void 0 : room.state) || me.host) return;
    const v = c.video;
    if (!c.isReady()) {
      setSyncQuality("syncing");
      return;
    }
    if (c.isTransient()) return;
    const st = room.state;
    const hold = st.paused || st.buffering;
    const now = Date.now();
    if (hold) {
      if (!v.paused) c.pause();
      c.nudgeRate(1);
      const drift2 = c.mediaTime() - st.position;
      if (Math.abs(drift2) > HOLD_SNAP && now - lastHardSeekAt > 800) {
        lastHardSeekAt = now;
        c.seekTo(st.position);
      }
      setSyncQuality("paused");
      return;
    }
    if (c.getRate() !== st.rate && Number.isFinite(st.rate)) c.setRate(st.rate);
    const expected = expectedPosition(st);
    const drift = c.mediaTime() - expected;
    if (v.paused && !autoplayBlocked) {
      const p = v.play();
      if (p && p.catch) {
        p.catch((err) => {
          if (err && (err.name === "NotAllowedError" || /gesture|interact/i.test(String(err.message || "")))) {
            autoplayBlocked = true;
            showTapOverlay();
            setSyncQuality("blocked");
          }
        });
      }
    }
    if (autoplayBlocked) {
      setSyncQuality("blocked");
      return;
    }
    if (guestBuffering && v.readyState < 3) {
      setSyncQuality("buffering");
      return;
    }
    const abs = Math.abs(drift);
    if (abs > DRIFT_HARD) {
      if (now - lastHardSeekAt > HARD_SEEK_COOLDOWN || fromEvent) {
        lastHardSeekAt = now;
        c.nudgeRate(1);
        c.seekTo(expected + SEEK_LEAD);
      }
      setSyncQuality("syncing");
    } else if (abs > DRIFT_MED) {
      c.nudgeRate(drift > 0 ? 0.9 : 1.1);
      setSyncQuality("syncing");
    } else if (abs > DRIFT_SOFT) {
      c.nudgeRate(drift > 0 ? 0.96 : 1.04);
      setSyncQuality("live");
    } else {
      c.nudgeRate(1);
      setSyncQuality("live");
    }
  };
  const bindGuestVideo = (ctrl) => {
    const v = ctrl.video;
    if (room == null ? void 0 : room.state) applyHostTracks(room.state);
    v.addEventListener("waiting", () => {
      guestBuffering = true;
      setSyncQuality("buffering");
    });
    v.addEventListener("playing", () => {
      guestBuffering = false;
      autoplayBlocked = false;
      hideTapOverlay();
      syncTick(true);
    });
    v.addEventListener("canplay", () => {
      guestBuffering = false;
    });
    v.addEventListener("play", () => {
      if (holdPlayback()) setTimeout(() => {
        if (holdPlayback() && !v.paused) ctrl.pause();
      }, 0);
    });
    v.addEventListener("pause", () => {
      if (!holdPlayback() && !ctrl.isTransient()) setTimeout(() => syncTick(true), 50);
    });
    startSync();
  };
  const findItem = (movieId) => __async(null, null, function* () {
    let item = (typeof mediaItems !== "undefined" ? mediaItems : []).find((x) => x.id === movieId);
    if (item) return item;
    try {
      const r = yield fetch("/api/media");
      if (r.ok) {
        const list = yield r.json();
        item = list.find((x) => x.id === movieId) || null;
      }
    } catch (e) {
    }
    return item;
  });
  const openMovie = (movieId) => __async(null, null, function* () {
    var _a, _b, _c;
    if (!room) return;
    if (player && player.itemId === movieId && !((_b = (_a = player.ctrl) == null ? void 0 : _a.isDestroyed) == null ? void 0 : _b.call(_a))) return;
    if (openingMovie === movieId) return;
    openingMovie = movieId;
    closePlayer({ reason: "switch", silent: true });
    const item = yield findItem(movieId);
    if (openingMovie !== movieId) return;
    openingMovie = null;
    if (!room || room.movieId !== movieId) return;
    if (!item) {
      toast("That film is not in your library yet");
      return;
    }
    const stray = document.querySelector(".nf-player:not(.nf-player--party)");
    if (stray) {
      try {
        (_c = stray.querySelector(".nf-back")) == null ? void 0 : _c.click();
      } catch (e) {
      }
    }
    autoplayBlocked = false;
    guestBuffering = false;
    hostBuffering = false;
    lastHardSeekAt = 0;
    syncQuality = "live";
    const hudPill = buildHudPill();
    const hudWrap = el("div", "th-hud");
    hudWrap.append(hudPill);
    const handle = { ctrl: null, itemId: movieId, hudPill, panel: null, tapOverlay: null, shell: null };
    player = handle;
    const party = {
      locked: !me.host,
      hud: hudWrap,
      startAt: () => expectedPosition(),
      startAudio: () => (room == null ? void 0 : room.state) ? room.state.audio : null,
      startSub: () => (room == null ? void 0 : room.state) ? room.state.sub : null,
      holdPlayback,
      onIntent: me.host ? onHostIntent : null,
      onAutoplayBlocked: () => {
        autoplayBlocked = true;
        showTapOverlay();
        setSyncQuality("blocked");
      },
      beforeClose: () => onPlayerBackPressed(),
      onReady: (ctrl) => {
        handle.ctrl = ctrl;
        if (me.host) bindHostVideo(ctrl);
        else bindGuestVideo(ctrl);
        sendPresence(true);
      }
    };
    const shell = inlinePlayer(item, () => {
      if (player === handle) {
        player = null;
        stopSync();
        stopHostBeat();
        mountOverlays();
        sendPresence(true);
        if (room && !me.host && room.movieId === movieId && connState !== "ended") {
          renderStage();
        }
      }
    }, { party });
    handle.shell = shell;
    if (stage) stage.classList.add("is-behind");
    mountOverlays();
    renderStage();
    renderHud();
  });
  const closePlayer = ({ reason = "", silent = false } = {}) => {
    var _a;
    if (!player) return;
    const p = player;
    player = null;
    stopSync();
    stopHostBeat();
    hideTapOverlay(p);
    if (p.panel) {
      p.panel.remove();
      p.panel = null;
    }
    try {
      (_a = p.ctrl) == null ? void 0 : _a.destroy();
    } catch (e) {
    }
    if (!p.ctrl && p.shell) {
      try {
        p.shell.remove();
        document.body.classList.remove("nf-player-open");
      } catch (e) {
      }
    }
    if (stage) stage.classList.remove("is-behind");
    mountOverlays();
    if (!silent && reason === "lobby" && !me.host) toast(`${hostNameCache} went back to the lobby`, 2400);
    renderStage();
  };
  const onPlayerBackPressed = () => __async(null, null, function* () {
    if (!room) return true;
    if (me.host) {
      const choice2 = yield confirm({
        title: "Leave the film?",
        message: "Everyone in the theatre follows you.",
        actions: [
          { label: "Back to lobby", value: "lobby", kind: "is-primary", autofocus: true },
          { label: "End theatre", value: "end", kind: "is-danger" },
          { label: "Keep watching", value: null }
        ]
      });
      if (choice2 === "lobby") {
        try {
          yield api(`/api/theatre/${room.code}/movie`, { method: "POST", body: { movieId: null } });
        } catch (e) {
          closePlayer({ reason: "lobby", silent: true });
        }
        return false;
      }
      if (choice2 === "end") {
        yield endShow();
        return false;
      }
      return false;
    }
    const choice = yield confirm({
      title: "Leave the theatre?",
      message: "You can rejoin any time with the code.",
      actions: [
        { label: "Leave", value: "leave", kind: "is-danger" },
        { label: "Stay", value: null, kind: "is-primary", autofocus: true }
      ]
    });
    if (choice === "leave") {
      yield leave();
      return false;
    }
    return false;
  });
  const showTapOverlay = () => {
    const p = player;
    if (!p || p.tapOverlay) return;
    const shell = p.shell || document.querySelector(".nf-player--party");
    if (!shell) return;
    const o = el("div", "th-tap");
    o.innerHTML = `<button type="button" class="th-tap-btn">${ICONS.play}<span>Tap to join the show</span></button>`;
    const start = (e) => {
      var _a;
      e.preventDefault();
      e.stopPropagation();
      autoplayBlocked = false;
      const v = (_a = p.ctrl) == null ? void 0 : _a.video;
      if (v) {
        const pr = v.play();
        if (pr && pr.catch) pr.catch(() => {
          autoplayBlocked = true;
        });
      }
      hideTapOverlay(p);
      setTimeout(() => syncTick(true), 50);
    };
    o.addEventListener("click", start);
    o.addEventListener("pointerdown", (e) => e.stopPropagation(), true);
    o.addEventListener("pointerup", (e) => e.stopPropagation(), true);
    shell.append(o);
    p.tapOverlay = o;
    requestAnimationFrame(() => o.classList.add("is-on"));
  };
  const hideTapOverlay = (p = player) => {
    if (!(p == null ? void 0 : p.tapOverlay)) return;
    const o = p.tapOverlay;
    p.tapOverlay = null;
    o.classList.remove("is-on");
    setTimeout(() => o.remove(), 200);
  };
  const avatar = (m, cls = "") => {
    var _a;
    const a = el("span", `th-avatar ${cls}`.trim());
    a.style.setProperty("--h", String((_a = m.hue) != null ? _a : 210));
    a.textContent = m.initials || "?";
    a.title = m.name || "";
    if (m.host) a.classList.add("is-host");
    if (m.connected === false) a.classList.add("is-away");
    return a;
  };
  const buildHudPill = () => {
    const pill = el("button", "th-pill");
    pill.type = "button";
    pill.setAttribute("aria-haspopup", "dialog");
    pill.setAttribute("aria-expanded", "false");
    pill.setAttribute("aria-label", "Theatre");
    pill.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      togglePanel();
    });
    pill.addEventListener("pointerdown", (e) => e.stopPropagation());
    return pill;
  };
  const qualityLabel = () => {
    if (me.host) return connState === "reconnecting" ? "Reconnecting…" : "Hosting";
    if (connState === "reconnecting") return "Reconnecting…";
    switch (syncQuality) {
      case "live":
        return "In sync";
      case "syncing":
        return "Catching up…";
      case "buffering":
        return "Buffering…";
      case "paused":
        return "Paused by host";
      case "blocked":
        return "Tap to play";
      default:
        return "";
    }
  };
  const renderHud = () => {
    const p = player;
    if (!(p == null ? void 0 : p.hudPill) || !room) return;
    const members = room.members || [];
    const connected = members.filter((m) => m.connected !== false);
    const pill = p.hudPill;
    pill.replaceChildren();
    const stack = el("span", "th-pill-stack");
    connected.slice(0, 3).forEach((m) => stack.append(avatar(m, "is-sm")));
    pill.append(stack);
    const count = el("span", "th-pill-count", String(connected.length));
    pill.append(count);
    const dot = el("span", "th-pill-dot");
    dot.dataset.q = me.host ? connState === "reconnecting" ? "warn" : "live" : connState === "reconnecting" ? "warn" : syncQuality === "live" ? "live" : syncQuality === "paused" ? "idle" : syncQuality === "blocked" ? "warn" : "sync";
    pill.append(dot);
    pill.title = `Theatre ${formatCode(room.code)} · ${qualityLabel()}`;
    if (p.panel) renderPanel();
  };
  const togglePanel = () => {
    var _a;
    const p = player;
    if (!p) return;
    if (p.panel) {
      closePanel();
      return;
    }
    const shell = p.shell || document.querySelector(".nf-player--party");
    if (!shell) return;
    const panel = el("div", "th-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Theatre");
    panel.addEventListener("click", (e) => e.stopPropagation());
    panel.addEventListener("pointerdown", (e) => e.stopPropagation(), true);
    panel.addEventListener("pointerup", (e) => e.stopPropagation(), true);
    panel.addEventListener("mousemove", (e) => e.stopPropagation());
    shell.append(panel);
    p.panel = panel;
    (_a = p.hudPill) == null ? void 0 : _a.setAttribute("aria-expanded", "true");
    renderPanel();
    requestAnimationFrame(() => panel.classList.add("is-open"));
    p.panelKeepAlive = setInterval(() => {
      var _a2;
      try {
        (_a2 = p.ctrl) == null ? void 0 : _a2.showControls();
      } catch (e) {
      }
    }, 900);
    const onDoc = (e) => {
      if (!p.panel) {
        document.removeEventListener("click", onDoc, true);
        return;
      }
      if (e.target.closest(".th-panel") || e.target.closest(".th-pill")) return;
      closePanel();
    };
    const onKey = (e) => {
      if (e.key === "Escape" && p.panel) {
        e.stopPropagation();
        closePanel();
      }
    };
    p.panelDoc = onDoc;
    p.panelKey = onKey;
    setTimeout(() => {
      document.addEventListener("click", onDoc, true);
      document.addEventListener("keydown", onKey, true);
    }, 0);
  };
  const closePanel = () => {
    var _a;
    const p = player;
    if (!(p == null ? void 0 : p.panel)) return;
    const panel = p.panel;
    p.panel = null;
    clearInterval(p.panelKeepAlive);
    if (p.panelDoc) document.removeEventListener("click", p.panelDoc, true);
    if (p.panelKey) document.removeEventListener("keydown", p.panelKey, true);
    (_a = p.hudPill) == null ? void 0 : _a.setAttribute("aria-expanded", "false");
    panel.classList.remove("is-open");
    setTimeout(() => panel.remove(), 180);
  };
  const statusText = (m) => {
    if (m.connected === false) return "Away";
    switch (m.status) {
      case "watching":
        return "Watching";
      case "paused":
        return "Paused";
      case "buffering":
        return "Buffering…";
      case "syncing":
        return "Catching up…";
      case "loading":
        return "Loading…";
      case "lobby":
        return "In lobby";
      case "blocked":
        return "Needs a tap to play";
      default:
        return "";
    }
  };
  const memberRow = (m) => {
    const row = el("li", "th-member");
    row.append(avatar(m));
    const txt = el("div", "th-member-text");
    const name = el("div", "th-member-name");
    name.textContent = m.name + (m.id === me.id ? " (you)" : "");
    if (m.host) name.append(el("span", "th-host-tag", `${ICONS.crown}<span>Host</span>`));
    const sub = el("div", "th-member-status");
    sub.textContent = statusText(m);
    sub.dataset.s = m.connected === false ? "away" : m.status || "";
    txt.append(name, sub);
    row.append(txt);
    if (m.mic || m.cam) {
      const av2 = el("span", "th-member-av", `${m.mic ? AV_ICONS.mic : ""}${m.cam ? AV_ICONS.cam : ""}`);
      av2.title = [m.mic ? "On mic" : "", m.cam ? "Camera on" : ""].filter(Boolean).join(" · ");
      row.append(av2);
    }
    return row;
  };
  const renderPanel = () => {
    var _a, _b;
    const p = player;
    if (!(p == null ? void 0 : p.panel) || !room) return;
    const panel = p.panel;
    panel.replaceChildren();
    const head = el("div", "th-panel-head");
    head.append(el("div", "th-panel-title", `<span class="th-live-dot" data-q="${connState === "reconnecting" ? "warn" : "live"}"></span>Theatre`));
    const codeBtn = el("button", "th-panel-code", `<span>${formatCode(room.code)}</span>${ICONS.copy}`);
    codeBtn.type = "button";
    codeBtn.title = "Copy invite link";
    codeBtn.addEventListener("click", () => __async(null, null, function* () {
      const ok = yield copyText(shareLink());
      toast(ok ? "Invite link copied" : "Could not copy — the code is " + formatCode(room.code), 2e3);
    }));
    head.append(codeBtn);
    panel.append(head);
    const q = el("div", "th-panel-quality");
    q.innerHTML = `<span class="th-live-dot" data-q="${((_b = (_a = p.hudPill) == null ? void 0 : _a.querySelector(".th-pill-dot")) == null ? void 0 : _b.dataset.q) || "live"}"></span>${escapeHtml(qualityLabel())}`;
    panel.append(q);
    const list = el("ul", "th-member-list");
    (room.members || []).forEach((m) => list.append(memberRow(m)));
    panel.append(list);
    const foot = el("div", "th-panel-actions");
    if (me.host) {
      const change = el("button", "th-panel-btn", "Change film");
      change.type = "button";
      change.addEventListener("click", () => __async(null, null, function* () {
        closePanel();
        try {
          yield api(`/api/theatre/${room.code}/movie`, { method: "POST", body: { movieId: null } });
        } catch (err) {
          toast(err.message || "Could not change the film");
        }
      }));
      const end = el("button", "th-panel-btn is-danger", "End theatre");
      end.type = "button";
      end.addEventListener("click", () => __async(null, null, function* () {
        const ok = yield confirm({
          title: "End the theatre?",
          message: "The film stops for everyone and the code stops working.",
          actions: [
            { label: "End theatre", value: "end", kind: "is-danger" },
            { label: "Cancel", value: null, kind: "is-primary", autofocus: true }
          ]
        });
        if (ok === "end") {
          closePanel();
          yield endShow();
        }
      }));
      foot.append(change, end);
    } else {
      const lv = el("button", "th-panel-btn is-danger", "Leave theatre");
      lv.type = "button";
      lv.addEventListener("click", () => __async(null, null, function* () {
        const ok = yield confirm({
          title: "Leave the theatre?",
          message: "You can rejoin any time with the code.",
          actions: [
            { label: "Leave", value: "leave", kind: "is-danger" },
            { label: "Stay", value: null, kind: "is-primary", autofocus: true }
          ]
        });
        if (ok === "leave") {
          closePanel();
          yield leave();
        }
      }));
      foot.append(lv);
    }
    panel.append(foot);
  };
  const mountStage = () => {
    if (stage) {
      renderStage();
      return;
    }
    stage = el("div", "th-stage");
    stage.setAttribute("role", "dialog");
    stage.setAttribute("aria-label", "Theatre");
    stage.innerHTML = `
      <div class="th-stage-bg" aria-hidden="true"></div>
      <div class="th-stage-inner">
        <header class="th-stage-top">
          <button type="button" class="th-stage-close icon-btn" aria-label="Close"></button>
          <div class="th-stage-brand"><span class="th-live-dot" data-q="live"></span><span>Theatre</span></div>
          <div class="th-stage-right">
            <div class="th-stage-avatars" aria-hidden="true"></div>
            <div class="th-stage-dock"></div>
          </div>
        </header>
        <div class="th-stage-scroll">
          <section class="th-hero">
            <p class="th-eyebrow">Theatre code</p>
            <button type="button" class="th-code" title="Copy invite link"></button>
            <p class="th-hero-sub"></p>
            <div class="th-hero-actions">
              <button type="button" class="secondary th-copy-link">${ICONS.link}<span>Copy invite link</span></button>
              <button type="button" class="secondary th-copy-code">${ICONS.copy}<span>Copy code</span></button>
            </div>
          </section>
          <section class="th-people" aria-label="People here">
            <h3 class="th-section-title">${ICONS.people}<span>Here now</span><span class="th-people-count"></span></h3>
            <ul class="th-people-list"></ul>
          </section>
          <section class="th-picker" hidden>
            <div class="th-picker-head">
              <h3 class="th-section-title"><span>Choose a film</span></h3>
              <label class="th-picker-search">${ICONS.search}<input type="search" placeholder="Search titles…" aria-label="Search films" autocomplete="off"></label>
            </div>
            <div class="th-picker-grid" role="list"></div>
            <p class="th-picker-empty" hidden>No films match.</p>
          </section>
          <section class="th-waiting" hidden>
            <div class="th-waiting-orb" aria-hidden="true"><span></span><span></span><span></span></div>
            <p class="th-waiting-text"></p>
          </section>
          <section class="th-now-playing" hidden>
            <p class="th-eyebrow">Now showing</p>
            <div class="th-now-card">
              <img class="th-now-poster" alt="">
              <div class="th-now-text">
                <div class="th-now-title"></div>
                <div class="th-now-sub"></div>
              </div>
              <button type="button" class="primary th-rejoin">Rejoin</button>
            </div>
          </section>
        </div>
        <footer class="th-stage-foot">
          <button type="button" class="ghost th-foot-action"></button>
        </footer>
      </div>`;
    stageRefs = {
      close: $(".th-stage-close", stage),
      avatars: $(".th-stage-avatars", stage),
      code: $(".th-code", stage),
      heroSub: $(".th-hero-sub", stage),
      copyLink: $(".th-copy-link", stage),
      copyCode: $(".th-copy-code", stage),
      people: $(".th-people-list", stage),
      peopleCount: $(".th-people-count", stage),
      picker: $(".th-picker", stage),
      pickerSearch: $(".th-picker-search input", stage),
      pickerGrid: $(".th-picker-grid", stage),
      pickerEmpty: $(".th-picker-empty", stage),
      waiting: $(".th-waiting", stage),
      waitingText: $(".th-waiting-text", stage),
      nowPlaying: $(".th-now-playing", stage),
      nowPoster: $(".th-now-poster", stage),
      nowTitle: $(".th-now-title", stage),
      nowSub: $(".th-now-sub", stage),
      rejoin: $(".th-rejoin", stage),
      footAction: $(".th-foot-action", stage),
      brandDot: $(".th-stage-brand .th-live-dot", stage)
    };
    stageRefs.close.innerHTML = ICONS.close;
    stageRefs.close.addEventListener("click", () => onStageClose());
    stageRefs.code.addEventListener("click", () => __async(null, null, function* () {
      const ok = yield copyText(shareLink());
      flashButton(stageRefs.copyLink, ok ? "Link copied" : "Copy failed");
    }));
    stageRefs.copyLink.addEventListener("click", () => __async(null, null, function* () {
      const ok = yield copyText(shareLink());
      flashButton(stageRefs.copyLink, ok ? "Link copied" : "Copy failed");
    }));
    stageRefs.copyCode.addEventListener("click", () => __async(null, null, function* () {
      const ok = yield copyText((room == null ? void 0 : room.code) || "");
      flashButton(stageRefs.copyCode, ok ? "Code copied" : "Copy failed");
    }));
    stageRefs.pickerSearch.addEventListener("input", () => renderPicker());
    stageRefs.rejoin.addEventListener("click", () => {
      if (room == null ? void 0 : room.movieId) openMovie(room.movieId);
    });
    stageRefs.footAction.addEventListener("click", () => onStageClose());
    document.body.append(stage);
    document.body.classList.add("th-stage-open");
    requestAnimationFrame(() => stage.classList.add("is-open"));
    renderStage();
    mountOverlays();
  };
  const unmountStage = () => {
    if (!stage) return;
    const s = stage;
    stage = null;
    stageRefs = {};
    s.classList.remove("is-open");
    document.body.classList.remove("th-stage-open");
    setTimeout(() => s.remove(), 220);
  };
  const showStage = () => {
    if (stage) stage.classList.remove("is-behind");
  };
  const onStageClose = () => __async(null, null, function* () {
    if (!room) {
      unmountStage();
      return;
    }
    if (me.host) {
      const choice2 = yield confirm({
        title: "End the theatre?",
        message: "The code stops working and everyone is sent back to their library.",
        actions: [
          { label: "End theatre", value: "end", kind: "is-danger" },
          { label: "Keep it open", value: null, kind: "is-primary", autofocus: true }
        ]
      });
      if (choice2 === "end") yield endShow();
      return;
    }
    const choice = yield confirm({
      title: "Leave the theatre?",
      message: "You can rejoin any time with the code.",
      actions: [
        { label: "Leave", value: "leave", kind: "is-danger" },
        { label: "Stay", value: null, kind: "is-primary", autofocus: true }
      ]
    });
    if (choice === "leave") yield leave();
  });
  const renderStage = () => {
    var _a, _b, _c;
    if (!stage || !stageRefs.code) return;
    if (!room) return;
    const r = stageRefs;
    const hostName = room.hostName || hostNameCache;
    r.code.textContent = formatCode(room.code);
    r.code.setAttribute("aria-label", `Theatre code ${room.code.split("").join(" ")}. Copy invite link.`);
    r.brandDot.dataset.q = connState === "reconnecting" ? "warn" : "live";
    const showing = Boolean(room.movieId);
    if (me.host) {
      r.heroSub.textContent = showing ? "Your film is showing. Pick another to switch everyone." : "Share the code. Anyone signed in to Cinewave can join, and everyone watches in sync.";
      r.picker.hidden = false;
      r.waiting.hidden = true;
      r.footAction.textContent = "End theatre";
      r.footAction.className = "ghost th-foot-action is-danger";
      renderPicker();
    } else {
      r.heroSub.textContent = `${hostName}'s theatre`;
      r.picker.hidden = true;
      r.waiting.hidden = showing;
      r.waitingText.textContent = room.hostConnected === false ? `${hostName} is away — the show resumes when they are back` : `Waiting for ${hostName} to choose a film…`;
      r.footAction.textContent = "Leave theatre";
      r.footAction.className = "ghost th-foot-action";
    }
    const playerOpen = Boolean(player && !((_b = (_a = player.ctrl) == null ? void 0 : _a.isDestroyed) == null ? void 0 : _b.call(_a)));
    r.nowPlaying.hidden = !(showing && !playerOpen);
    if (showing) {
      const item = (typeof mediaItems !== "undefined" ? mediaItems : []).find((x) => x.id === room.movieId);
      r.nowTitle.textContent = item ? item.movieTitle || item.name : "Film";
      r.nowSub.textContent = ((_c = room.state) == null ? void 0 : _c.paused) ? "Paused" : "Playing now";
      r.nowPoster.src = `/thumb/${room.movieId}`;
    }
    renderMembers();
  };
  const renderMembers = () => {
    if (!stage || !stageRefs.people || !room) return;
    const members = room.members || [];
    const connected = members.filter((m) => m.connected !== false);
    stageRefs.avatars.replaceChildren();
    connected.slice(0, 5).forEach((m) => stageRefs.avatars.append(avatar(m, "is-sm")));
    stageRefs.peopleCount.textContent = connected.length ? `· ${connected.length}` : "";
    stageRefs.people.replaceChildren();
    members.forEach((m) => {
      const chip = el("li", "th-chip");
      if (m.connected === false) chip.classList.add("is-away");
      chip.append(avatar(m));
      const t = el("span", "th-chip-text");
      const n = el("span", "th-chip-name");
      n.textContent = m.name + (m.id === me.id ? " (you)" : "");
      t.append(n);
      if (m.host) t.append(el("span", "th-host-tag", `${ICONS.crown}<span>Host</span>`));
      const s = statusText(m);
      if (s) {
        const st = el("span", "th-chip-status");
        st.textContent = s;
        st.dataset.s = m.connected === false ? "away" : m.status || "";
        t.append(st);
      }
      chip.append(t);
      stageRefs.people.append(chip);
    });
  };
  const renderPicker = () => {
    if (!stage || !stageRefs.pickerGrid || !me.host) return;
    const q = String(stageRefs.pickerSearch.value || "").trim().toLowerCase();
    const all = (typeof mediaItems !== "undefined" ? mediaItems : []).filter((x) => String(x.mime || "").startsWith("video/"));
    const list = (q ? all.filter((x) => `${x.movieTitle || ""} ${x.name || ""}`.toLowerCase().includes(q)) : all).sort((a, b) => String(a.movieTitle || a.name).localeCompare(String(b.movieTitle || b.name)));
    const grid = stageRefs.pickerGrid;
    grid.replaceChildren();
    stageRefs.pickerEmpty.hidden = list.length > 0;
    list.forEach((item, i) => {
      const card = el("button", "th-film");
      card.type = "button";
      card.setAttribute("role", "listitem");
      card.style.animationDelay = `${Math.min(i, 14) * 22}ms`;
      if ((room == null ? void 0 : room.movieId) === item.id) card.classList.add("is-showing");
      const img = el("img", "th-film-poster");
      img.src = `/thumb/${item.id}?v=${encodeURIComponent(item.thumbStyle || "frame")}`;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      const title = el("span", "th-film-title");
      title.textContent = item.movieTitle || item.name;
      const lang = typeof languageLabel === "function" ? languageLabel(item) : "";
      const badge = el("span", "th-film-badge", (room == null ? void 0 : room.movieId) === item.id ? "Showing" : `${ICONS.play.replace(/width="36" height="36"/, 'width="18" height="18"')}`);
      card.append(img, badge, title);
      if (lang) {
        const langEl = el("small", "th-film-lang");
        langEl.textContent = lang;
        card.append(langEl);
      }
      card.addEventListener("click", () => pickFilm(item, card));
      grid.append(card);
    });
  };
  const pickFilm = (item, card) => __async(null, null, function* () {
    if (!room || !me.host) return;
    if (room.movieId === item.id) {
      openMovie(item.id);
      return;
    }
    card == null ? void 0 : card.classList.add("is-busy");
    try {
      yield api(`/api/theatre/${room.code}/movie`, { method: "POST", body: { movieId: item.id } });
    } catch (err) {
      toast(err.message || "Could not start the film");
    } finally {
      card == null ? void 0 : card.classList.remove("is-busy");
    }
  });
  const renderEnded = (reason, { wasHost, hostName }) => {
    var _a, _b;
    if (!stage) mountStage();
    const inner = $(".th-stage-inner", stage);
    if (!inner) return;
    const title = wasHost ? "Theatre closed" : reason === "left" ? "You left the theatre" : "The show is over";
    const msg = wasHost ? "Your theatre has ended. Open a new one any time." : reason === "host-left" ? `${hostName} left, so the theatre closed.` : reason === "idle" ? "The theatre closed after a while with nobody in it." : reason === "left" ? "Join again any time with the code." : `${hostName} ended the theatre.`;
    inner.innerHTML = `
      <div class="th-ended">
        <div class="th-ended-mark">${ICONS.theatre}</div>
        <h2 class="th-ended-title">${escapeHtml(title)}</h2>
        <p class="th-ended-msg">${escapeHtml(msg)}</p>
        <button type="button" class="primary th-ended-done">Done</button>
      </div>`;
    (_a = $(".th-ended-done", stage)) == null ? void 0 : _a.addEventListener("click", () => {
      unmountStage();
      connState = "idle";
      syncTopbar();
    });
    (_b = $(".th-ended-done", stage)) == null ? void 0 : _b.focus({ preventScroll: true });
  };
  const syncTopbar = () => {
    if (!topbarBtn) return;
    topbarBtn.classList.toggle("is-live", active());
    topbarBtn.setAttribute("aria-pressed", active() ? "true" : "false");
    topbarBtn.title = active() ? `Back to your theatre (${formatCode(room.code)})` : "Watch together with a code";
  };
  const showRejoinBanner = (snap) => {
    var _a, _b;
    if ($("#theatre-banner")) return;
    const b = el("div", "th-banner");
    b.id = "theatre-banner";
    const who = ((_a = snap.you) == null ? void 0 : _a.host) ? "Your theatre" : `${snap.hostName}'s theatre`;
    b.innerHTML = `
      <span class="th-live-dot" data-q="live"></span>
      <span class="th-banner-text"><strong>${escapeHtml(who)}</strong> is still open · ${formatCode(snap.code)}</span>
      <span class="th-banner-actions">
        <button type="button" class="primary th-banner-rejoin">Rejoin</button>
        <button type="button" class="ghost th-banner-leave">${((_b = snap.you) == null ? void 0 : _b.host) ? "End" : "Leave"}</button>
      </span>`;
    $(".th-banner-rejoin", b).addEventListener("click", () => __async(null, null, function* () {
      b.remove();
      try {
        const data = yield api("/api/theatre/current");
        if (data.room) yield enter(data.room);
        else toast("That theatre has ended");
      } catch (e) {
        toast("That theatre has ended");
      }
    }));
    $(".th-banner-leave", b).addEventListener("click", () => __async(null, null, function* () {
      var _a2;
      b.remove();
      try {
        if ((_a2 = snap.you) == null ? void 0 : _a2.host) yield api(`/api/theatre/${snap.code}`, { method: "DELETE" });
        else yield api(`/api/theatre/${snap.code}/leave`, { method: "POST" });
      } catch (e) {
      }
    }));
    const main = document.querySelector("main");
    if (main) main.prepend(b);
    else document.body.prepend(b);
    requestAnimationFrame(() => b.classList.add("is-open"));
  };
  let iceServers = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
  let localStream = null;
  let micOn = false;
  let camOn = false;
  let mediaBusy = false;
  const peers = /* @__PURE__ */ new Map();
  let messages = [];
  let chatOpen = false;
  let unread = 0;
  let stripCollapsed = false;
  let audioCtx = null;
  let speakTimer = 0;
  let av = null;
  let avUnlocked = false;
  const AV_ICONS = {
    mic: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 2.25A2.75 2.75 0 0 0 7.25 5v5a2.75 2.75 0 1 0 5.5 0V5A2.75 2.75 0 0 0 10 2.25Zm-1.25 2.75a1.25 1.25 0 1 1 2.5 0v5a1.25 1.25 0 1 1-2.5 0V5Z"/><path fill="currentColor" d="M5.5 9.25a.75.75 0 0 0-1.5 0 6 6 0 0 0 5.25 5.95v1.55H7.5a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5h-1.75V15.2A6 6 0 0 0 16 9.25a.75.75 0 0 0-1.5 0 4.5 4.5 0 1 1-9 0Z"/></svg>',
    micOff: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3.22 3.22a.75.75 0 0 1 1.06 0l12.5 12.5a.75.75 0 1 1-1.06 1.06l-2.5-2.5a5.97 5.97 0 0 1-2.47 1.02v1.45H12.5a.75.75 0 0 1 0 1.5h-5a.75.75 0 0 1 0-1.5h1.75V15.2A6 6 0 0 1 4 9.25a.75.75 0 0 1 1.5 0 4.5 4.5 0 0 0 6.54 4.02l-1.1-1.1A2.75 2.75 0 0 1 7.25 10V8.06L3.22 4.28a.75.75 0 0 1 0-1.06Z"/><path fill="currentColor" d="M12.75 10c0 .2-.02.4-.06.58l1.2 1.2c.23-.54.36-1.14.36-1.78V5a2.75 2.75 0 0 0-5.5 0v.44l4 4V10Z"/><path fill="currentColor" d="M16 9.25a.75.75 0 0 0-1.5 0c0 .5-.08.98-.23 1.43l1.16 1.16c.37-.79.57-1.67.57-2.59Z"/></svg>',
    cam: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3.25 6.5A2.25 2.25 0 0 1 5.5 4.25h6A2.25 2.25 0 0 1 13.75 6.5v.9l2.6-1.56A.75.75 0 0 1 17.5 6.5v7a.75.75 0 0 1-1.15.64l-2.6-1.56v.92A2.25 2.25 0 0 1 11.5 15.75h-6A2.25 2.25 0 0 1 3.25 13.5v-7Zm2.25-.75a.75.75 0 0 0-.75.75v7c0 .414.336.75.75.75h6a.75.75 0 0 0 .75-.75v-7a.75.75 0 0 0-.75-.75h-6ZM13.75 9.15v1.7L16 12.2V7.8l-2.25 1.35Z"/></svg>',
    camOff: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3.22 3.22a.75.75 0 0 1 1.06 0l12.5 12.5a.75.75 0 1 1-1.06 1.06l-1.1-1.1c-.34.04-.7.07-1.12.07h-8A2.25 2.25 0 0 1 3.25 13.5v-7c0-.6.23-1.14.62-1.55l-.65-.67a.75.75 0 0 1 0-1.06Zm1.66 3.72a.75.75 0 0 0-.13.41v6.15c0 .414.336.75.75.75h6.9L4.88 6.94Z"/><path fill="currentColor" d="M13.75 7.4v3.5l-1.5-1.5V6.5a.75.75 0 0 0-.75-.75H8.4l-1.5-1.5h4.6a2.25 2.25 0 0 1 2.25 2.25v.9l2.6-1.56A.75.75 0 0 1 17.5 6.5v7c0 .2-.08.38-.2.52l-1.3-1.3V7.8l-2.25 1.35v-1.2l-.35-.35.35-.2Z"/></svg>',
    chat: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 3.25c-3.9 0-7 2.6-7 5.95 0 1.6.7 3.05 1.86 4.12-.1.78-.44 1.75-1.26 2.62a.5.5 0 0 0 .42.84c1.7-.12 3-.75 3.86-1.36.67.17 1.38.27 2.12.27 3.9 0 7-2.6 7-5.95s-3.1-6.49-7-6.49Zm0 1.5c3.15 0 5.5 2.13 5.5 4.99 0 2.42-2.35 4.45-5.5 4.45-.74 0-1.45-.12-2.1-.33a.75.75 0 0 0-.68.13c-.45.36-1.1.76-1.98.98.37-.66.55-1.3.6-1.86a.75.75 0 0 0-.26-.66A4.48 4.48 0 0 1 4.5 9.74c0-2.86 2.35-4.99 5.5-4.99Z"/></svg>',
    send: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3.1 3.3a.75.75 0 0 1 .8-.15l13 5.5a.75.75 0 0 1 0 1.38l-13 5.5A.75.75 0 0 1 2.9 14.6l1.64-4.1H9a.75.75 0 0 0 0-1.5H4.54L2.9 4.9a.75.75 0 0 1 .2-.8Z"/></svg>',
    chevron: '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M5.22 7.72a.75.75 0 0 1 1.06 0L10 11.44l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.78a.75.75 0 0 1 0-1.06Z"/></svg>'
  };
  const myMediaOn = () => micOn || camOn;
  const voiceDiag = (extra) => {
    var _a;
    try {
      const body = JSON.stringify({ kind: "theatre-voice", url: (room == null ? void 0 : room.code) || "", ua: navigator.userAgent, extra });
      (_a = navigator.sendBeacon) == null ? void 0 : _a.call(navigator, "/api/client-diag", new Blob([body], { type: "application/json" }));
    } catch (e) {
    }
  };
  const memberById = (id) => ((room == null ? void 0 : room.members) || []).find((m) => m.id === id) || null;
  const canUseMedia = () => {
    var _a;
    return Boolean(((_a = navigator.mediaDevices) == null ? void 0 : _a.getUserMedia) && window.RTCPeerConnection && window.isSecureContext);
  };
  const overlayRoot = () => {
    const shell = player == null ? void 0 : player.shell;
    if (shell && shell.isConnected) return shell;
    if (stage) return stage;
    return null;
  };
  const dockHost = () => {
    var _a, _b;
    if ((_b = (_a = player == null ? void 0 : player.hudPill) == null ? void 0 : _a.parentElement) == null ? void 0 : _b.classList.contains("th-hud")) return player.hudPill.parentElement;
    return (stage == null ? void 0 : stage.querySelector(".th-stage-dock")) || null;
  };
  const ensureAv = () => {
    if (av) return av;
    const dock = el("div", "th-dock");
    const mkBtn = (cls, label) => {
      const b = el("button", `th-dock-btn ${cls}`);
      b.type = "button";
      b.setAttribute("aria-label", label);
      b.title = label;
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
      return b;
    };
    const micBtn = mkBtn("th-dock-mic", "Microphone");
    const camBtn = mkBtn("th-dock-cam", "Camera");
    const chatBtn = mkBtn("th-dock-chat", "Chat");
    micBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMic();
    });
    camBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleCam();
    });
    chatBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleChat();
    });
    dock.append(micBtn, camBtn, chatBtn);
    const strip = el("div", "th-strip");
    strip.setAttribute("aria-label", "People on camera");
    const stripToggle = el("button", "th-strip-toggle", AV_ICONS.chevron);
    stripToggle.type = "button";
    stripToggle.title = "Hide faces";
    stripToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      stripCollapsed = !stripCollapsed;
      renderStrip();
    });
    const tiles = el("div", "th-tiles");
    strip.append(stripToggle, tiles);
    const chat = el("aside", "th-chat");
    chat.setAttribute("role", "complementary");
    chat.setAttribute("aria-label", "Theatre chat");
    chat.innerHTML = `
      <header class="th-chat-head">
        <div class="th-chat-title">Chat</div>
        <button type="button" class="th-chat-close icon-btn" aria-label="Close chat">${ICONS.close}</button>
      </header>
      <div class="th-chat-list" role="log" aria-live="polite"></div>
      <form class="th-chat-compose">
        <textarea class="th-chat-input" rows="1" placeholder="Message…" maxlength="600" aria-label="Message" enterkeyhint="send"></textarea>
        <button type="submit" class="th-chat-send" aria-label="Send">${AV_ICONS.send}</button>
      </form>`;
    const list = $(".th-chat-list", chat);
    const input = $(".th-chat-input", chat);
    const sendBtn = $(".th-chat-send", chat);
    $(".th-chat-close", chat).addEventListener("click", () => toggleChat(false));
    $(".th-chat-compose", chat).addEventListener("submit", (e) => {
      e.preventDefault();
      sendChat();
    });
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendChat();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        toggleChat(false);
      }
    });
    input.addEventListener("keyup", (e) => e.stopPropagation());
    input.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height = `${Math.min(120, input.scrollHeight)}px`;
      sendBtn.disabled = !input.value.trim();
    });
    for (const node of [dock, strip, chat]) {
      for (const type of ["pointerdown", "pointerup", "click", "dblclick", "touchstart", "touchend", "wheel"]) {
        node.addEventListener(type, (e) => e.stopPropagation(), { passive: type === "wheel" || type.startsWith("touch") });
      }
      node.addEventListener("mousemove", (e) => e.stopPropagation());
      node.addEventListener("keydown", (e) => e.stopPropagation());
    }
    av = { dock, strip, tiles, chat, list, input, sendBtn, micBtn, camBtn, chatBtn };
    document.addEventListener("pointerdown", unlockRemoteAudio, { capture: true });
    return av;
  };
  const mountOverlays = () => {
    if (!room) return;
    const a = ensureAv();
    const root = overlayRoot();
    const host = dockHost();
    if (host && a.dock.parentElement !== host) host.append(a.dock);
    if (root) {
      if (a.strip.parentElement !== root) root.append(a.strip);
      if (a.chat.parentElement !== root) root.append(a.chat);
    }
    a.dock.classList.toggle("is-in-player", Boolean(player));
    a.strip.classList.toggle("is-in-player", Boolean(player));
    a.chat.classList.toggle("is-in-player", Boolean(player));
    if (!canUseMedia()) {
      a.micBtn.disabled = true;
      a.camBtn.disabled = true;
      a.micBtn.title = window.isSecureContext ? "Voice needs a browser with WebRTC" : "Voice and camera need HTTPS";
      a.camBtn.title = a.micBtn.title;
    }
    renderDock();
    renderStrip();
    renderChat();
  };
  const unmountOverlays = () => {
    if (!av) return;
    for (const n of [av.dock, av.strip, av.chat]) n.remove();
  };
  const renderDock = () => {
    if (!av) return;
    av.micBtn.innerHTML = micOn ? AV_ICONS.mic : AV_ICONS.micOff;
    av.micBtn.classList.toggle("is-on", micOn);
    av.micBtn.classList.toggle("is-busy-soft", mediaBusy);
    av.micBtn.setAttribute("aria-pressed", micOn ? "true" : "false");
    av.micBtn.title = micOn ? "Mute microphone" : "Unmute microphone";
    av.camBtn.innerHTML = camOn ? AV_ICONS.cam : AV_ICONS.camOff;
    av.camBtn.classList.toggle("is-on", camOn);
    av.camBtn.setAttribute("aria-pressed", camOn ? "true" : "false");
    av.camBtn.title = camOn ? "Turn camera off" : "Turn camera on";
    av.chatBtn.innerHTML = `${AV_ICONS.chat}${unread > 0 ? `<span class="th-dock-badge">${unread > 99 ? "99+" : unread}</span>` : ""}`;
    av.chatBtn.classList.toggle("is-on", chatOpen);
    av.chatBtn.setAttribute("aria-pressed", chatOpen ? "true" : "false");
  };
  const ensureAudioCtx = () => {
    if (audioCtx) return audioCtx;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      audioCtx = null;
    }
    return audioCtx;
  };
  const acquire = (kind) => __async(null, null, function* () {
    const constraints = kind === "audio" ? { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } } : { video: { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 24, max: 30 }, facingMode: "user" } };
    const s = yield navigator.mediaDevices.getUserMedia(constraints);
    const track = kind === "audio" ? s.getAudioTracks()[0] : s.getVideoTracks()[0];
    if (!localStream) localStream = new MediaStream();
    localStream.addTrack(track);
    track.addEventListener("mute", () => voiceDiag(`local ${kind} muted`));
    track.addEventListener("unmute", () => voiceDiag(`local ${kind} unmuted`));
    track.addEventListener("ended", () => __async(null, null, function* () {
      voiceDiag(`local ${kind} ended`);
      if (kind === "audio" && micOn) {
        yield setMic(false, { silent: true });
        setMic(true, { silent: true });
      }
      if (kind === "video" && camOn) setCam(false, { silent: true });
    }));
    return track;
  });
  const dropTrack = (kind) => {
    if (!localStream) return;
    for (const t of kind === "audio" ? localStream.getAudioTracks() : localStream.getVideoTracks()) {
      try {
        t.stop();
      } catch (e) {
      }
      localStream.removeTrack(t);
    }
  };
  const syncSenders = () => {
    const wanted = localStream ? localStream.getTracks() : [];
    for (const [, p] of peers) {
      const pc = p.pc;
      if (!pc || pc.signalingState === "closed") continue;
      for (const sender of pc.getSenders()) {
        if (sender.track && !wanted.includes(sender.track)) {
          try {
            pc.removeTrack(sender);
          } catch (e) {
          }
        }
      }
      const have = pc.getSenders().map((s) => s.track).filter(Boolean);
      for (const t of wanted) {
        if (!have.includes(t)) {
          try {
            pc.addTrack(t, localStream);
          } catch (e) {
          }
        }
      }
    }
  };
  const explainMediaError = (err, kind) => {
    const name = (err == null ? void 0 : err.name) || "";
    if (name === "NotAllowedError" || name === "SecurityError") return `${kind === "audio" ? "Microphone" : "Camera"} access was blocked — allow it in the address bar and try again`;
    if (name === "NotFoundError" || name === "OverconstrainedError") return `No ${kind === "audio" ? "microphone" : "camera"} found`;
    if (name === "NotReadableError") return `${kind === "audio" ? "Microphone" : "Camera"} is in use by another app`;
    return `Could not start the ${kind === "audio" ? "microphone" : "camera"}`;
  };
  const setMic = (_0, ..._1) => __async(null, [_0, ..._1], function* (on, { silent = false } = {}) {
    if (mediaBusy) voiceDiag("mic toggle ignored: busy");
    if (!canUseMedia() || mediaBusy) return;
    mediaBusy = true;
    renderDock();
    try {
      if (on) {
        yield acquire("audio");
        ensureAudioCtx();
      } else dropTrack("audio");
      micOn = on;
      avUnlocked = true;
      if (on) {
        for (const [id, p] of [...peers]) if (["failed", "disconnected"].includes(p.pc.iceConnectionState)) closePeer(id, { silentBye: true });
      }
      syncSenders();
      reconcilePeers();
      if (!silent) toast(on ? "Microphone on" : "Microphone off", 1400);
    } catch (err) {
      micOn = false;
      voiceDiag(`mic failed: ${(err == null ? void 0 : err.name) || err}`);
      toast(explainMediaError(err, "audio"), 4e3);
    } finally {
      mediaBusy = false;
      renderDock();
      renderStrip();
      sendPresence(true);
      renderHud();
    }
  });
  const setCam = (_0, ..._1) => __async(null, [_0, ..._1], function* (on, { silent = false } = {}) {
    if (!canUseMedia() || mediaBusy) return;
    mediaBusy = true;
    renderDock();
    try {
      if (on) {
        yield acquire("video");
        ensureAudioCtx();
      } else dropTrack("video");
      camOn = on;
      avUnlocked = true;
      syncSenders();
      reconcilePeers();
      if (!silent) toast(on ? "Camera on" : "Camera off", 1400);
    } catch (err) {
      camOn = false;
      toast(explainMediaError(err, "video"), 4e3);
    } finally {
      mediaBusy = false;
      renderDock();
      renderStrip();
      sendPresence(true);
      renderHud();
    }
  });
  const toggleMic = () => setMic(!micOn);
  const toggleCam = () => setCam(!camOn);
  const PEER_RECOVER_MS = 2e4;
  let lastSid = 0;
  const isIceUp = (pc) => pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed";
  const sendSignal = (to, data) => {
    if (!room) return;
    fetch(`/api/theatre/${room.code}/signal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, data }),
      keepalive: true
    }).catch(() => {
    });
  };
  const peerFor = (id, sameSid = 0) => {
    let p = peers.get(id);
    if (p && p.pc && p.pc.signalingState !== "closed") return p;
    if (p) closePeer(id, { silentBye: true });
    const pc = new RTCPeerConnection({ iceServers });
    p = {
      id,
      pc,
      sid: sameSid || (lastSid = Math.max(Date.now(), lastSid + 1)),
      remoteSid: 0,
      // the other side's connection this one is paired with
      recoverTimer: 0,
      polite: String(me.id || "") < String(id),
      // the lexically-smaller id yields on glare
      makingOffer: false,
      ignoreOffer: false,
      stream: new MediaStream(),
      pendingCandidates: [],
      tile: null,
      level: 0
    };
    peers.set(id, p);
    const armRecovery = () => {
      if (isIceUp(pc)) {
        clearTimeout(p.recoverTimer);
        p.recoverTimer = 0;
        return;
      }
      if (p.recoverTimer) return;
      p.recoverTimer = setTimeout(() => {
        p.recoverTimer = 0;
        if (peers.get(id) !== p || isIceUp(pc)) return;
        voiceDiag(`peer ${id}: rebuilding after ${pc.iceConnectionState}`);
        closePeer(id, { silentBye: true });
        if (myMediaOn()) peerFor(id);
      }, p.polite ? PEER_RECOVER_MS * 2 : PEER_RECOVER_MS);
    };
    armRecovery();
    pc.onicecandidate = ({ candidate }) => {
      if (candidate) sendSignal(id, { sid: p.sid, candidate });
    };
    pc.onnegotiationneeded = () => __async(null, null, function* () {
      try {
        p.makingOffer = true;
        yield pc.setLocalDescription();
        sendSignal(id, { sid: p.sid, description: pc.localDescription });
      } catch (err) {
        console.warn("Theatre: offer failed", err);
      } finally {
        p.makingOffer = false;
      }
    });
    pc.ontrack = ({ track, streams }) => {
      const s = streams && streams[0];
      if (s) {
        p.stream = s;
      } else if (!p.stream.getTracks().includes(track)) {
        p.stream.addTrack(track);
      }
      track.addEventListener("mute", renderStrip);
      track.addEventListener("unmute", renderStrip);
      track.addEventListener("ended", renderStrip);
      renderStrip();
    };
    pc.oniceconnectionstatechange = () => {
      const st = pc.iceConnectionState;
      if (st !== "new") voiceDiag(`peer ${id}: ice ${st}`);
      if (st === "failed") {
        try {
          pc.restartIce();
        } catch (e) {
        }
      }
      armRecovery();
      renderStrip();
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "closed") closePeer(id, { silentBye: true });
      renderStrip();
    };
    if (localStream) for (const t of localStream.getTracks()) {
      try {
        pc.addTrack(t, localStream);
      } catch (e) {
      }
    }
    return p;
  };
  const closePeer = (id, { silentBye = false } = {}) => {
    const p = peers.get(id);
    if (!p) return;
    peers.delete(id);
    clearTimeout(p.recoverTimer);
    if (!silentBye) sendSignal(id, { sid: p.sid, bye: true });
    try {
      p.pc.ontrack = null;
      p.pc.onicecandidate = null;
      p.pc.onnegotiationneeded = null;
      p.pc.close();
    } catch (e) {
    }
    if (p.analyser) {
      try {
        p.analyser.source.disconnect();
      } catch (e) {
      }
    }
    renderStrip();
  };
  const onSignal = (_0) => __async(null, [_0], function* ({ from, data }) {
    var _a;
    if (!room || !from || !data || from === me.id) return;
    const sid = Number(data.sid) || 0;
    if (data.bye) {
      if (!(sid && sid < (((_a = peers.get(from)) == null ? void 0 : _a.remoteSid) || 0))) closePeer(from, { silentBye: true });
      return;
    }
    let p = peerFor(from);
    if (sid && sid < p.remoteSid) return;
    if (sid && p.remoteSid && sid > p.remoteSid) {
      voiceDiag(`peer ${from}: replaced by the other side`);
      closePeer(from, { silentBye: true });
      p = peerFor(from);
    }
    if (sid) p.remoteSid = sid;
    let pc = p.pc;
    try {
      if (data.description) {
        const desc = data.description;
        const collision = desc.type === "offer" && (p.makingOffer || pc.signalingState !== "stable");
        p.ignoreOffer = !p.polite && collision;
        if (p.ignoreOffer) return;
        if (collision && !pc.currentRemoteDescription) {
          const { sid: keep, remoteSid } = p;
          closePeer(from, { silentBye: true });
          p = peerFor(from, keep);
          p.remoteSid = remoteSid;
          pc = p.pc;
        }
        yield pc.setRemoteDescription(desc);
        for (const c of p.pendingCandidates.splice(0)) {
          try {
            yield pc.addIceCandidate(c);
          } catch (e) {
          }
        }
        if (desc.type === "offer") {
          yield pc.setLocalDescription();
          sendSignal(from, { sid: p.sid, description: pc.localDescription });
        }
      } else if (data.candidate) {
        if (!pc.remoteDescription) {
          p.pendingCandidates.push(data.candidate);
          return;
        }
        try {
          yield pc.addIceCandidate(data.candidate);
        } catch (err) {
          if (!p.ignoreOffer) throw err;
        }
      }
    } catch (err) {
      console.warn("Theatre: signal failed", err);
      voiceDiag(`signal failed: ${(err == null ? void 0 : err.message) || err}`);
    }
  });
  const reconcilePeers = () => {
    if (!room || !me.id) return;
    const live = /* @__PURE__ */ new Set();
    for (const m of room.members || []) {
      if (m.id === me.id) continue;
      if (peers.has(m.id)) {
        live.add(m.id);
        continue;
      }
      if (m.connected !== false && myMediaOn()) {
        live.add(m.id);
        peerFor(m.id);
      }
    }
    for (const id of [...peers.keys()]) if (!live.has(id)) closePeer(id);
    renderStrip();
  };
  const rtcTeardown = () => {
    for (const id of [...peers.keys()]) closePeer(id);
    dropTrack("audio");
    dropTrack("video");
    localStream = null;
    micOn = false;
    camOn = false;
    clearInterval(speakTimer);
    speakTimer = 0;
    messages = [];
    unread = 0;
    chatOpen = false;
    stripCollapsed = false;
    unmountOverlays();
    if (av) {
      av.list.replaceChildren();
      av.input.value = "";
    }
    renderDock();
  };
  const unlockRemoteAudio = () => {
    var _a;
    avUnlocked = true;
    if (!av) return;
    for (const v of av.tiles.querySelectorAll("video")) {
      const pr = (_a = v.play) == null ? void 0 : _a.call(v);
      if (pr && pr.catch) pr.catch(() => {
      });
    }
  };
  const tileFor = (id) => av && av.tiles.querySelector(`.th-tile[data-id="${id}"]`);
  const buildTile = (m, { local = false } = {}) => {
    const t = el("div", "th-tile");
    t.dataset.id = m.id;
    const video = document.createElement("video");
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.muted = local;
    video.disablePictureInPicture = true;
    const ava = avatar(m, "th-tile-avatar");
    const name = el("span", "th-tile-name");
    name.textContent = local ? "You" : m.name;
    const micIcon = el("span", "th-tile-mic", AV_ICONS.micOff);
    t.append(video, ava, name, micIcon);
    if (local) t.classList.add("is-local");
    return t;
  };
  const renderStrip = () => {
    if (!av || !room) return;
    const strip = av.strip;
    const rows = [];
    if (myMediaOn()) rows.push({ id: me.id, local: true, stream: localStream, mic: micOn, cam: camOn, member: memberById(me.id) || { id: me.id, name: "You", initials: "Me", hue: 210 } });
    for (const [id, p] of peers) {
      const m = memberById(id);
      if (!m) continue;
      const hasTracks = p.stream && p.stream.getTracks().some((t) => t.readyState === "live");
      if (!(m.mic || m.cam || hasTracks)) continue;
      rows.push({ id, local: false, stream: p.stream, mic: m.mic, cam: m.cam, member: m, peer: p });
    }
    strip.hidden = rows.length === 0;
    strip.classList.toggle("is-collapsed", stripCollapsed);
    av.strip.querySelector(".th-strip-toggle").title = stripCollapsed ? "Show faces" : "Hide faces";
    const seen = /* @__PURE__ */ new Set();
    rows.forEach((r, i) => {
      var _a, _b, _c, _d;
      seen.add(r.id);
      let tile = tileFor(r.id);
      if (!tile) {
        tile = buildTile(r.member, { local: r.local });
        av.tiles.append(tile);
      }
      const video = tile.querySelector("video");
      if (video.srcObject !== r.stream && r.stream) {
        video.srcObject = r.stream;
        const pr = (_a = video.play) == null ? void 0 : _a.call(video);
        if (pr && pr.catch) pr.catch(() => {
        });
      } else if (video.paused && r.stream) {
        const pr = (_b = video.play) == null ? void 0 : _b.call(video);
        if (pr && pr.catch) pr.catch(() => {
        });
      }
      const videoLive = Boolean(r.stream && r.stream.getVideoTracks().some((t) => t.readyState === "live" && !t.muted)) && (r.local ? camOn : r.cam !== false);
      tile.classList.toggle("has-video", videoLive);
      tile.classList.toggle("is-muted", !r.mic);
      tile.querySelector(".th-tile-name").textContent = r.local ? "You" : r.member.name;
      tile.style.order = String(i);
      const st = (_d = (_c = r.peer) == null ? void 0 : _c.pc) == null ? void 0 : _d.connectionState;
      tile.classList.toggle("is-connecting", Boolean(r.peer) && st !== "connected" && st !== "completed");
    });
    for (const t of [...av.tiles.children]) {
      if (!seen.has(t.dataset.id)) {
        const v = t.querySelector("video");
        if (v) v.srcObject = null;
        t.remove();
      }
    }
    startSpeakingMeter();
  };
  const startSpeakingMeter = () => {
    const ctx = ensureAudioCtx();
    if (!ctx || speakTimer) return;
    speakTimer = setInterval(() => {
      if (!av || !room) return;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      const check = (id, stream, tile) => {
        if (!stream || !tile) return;
        const at = stream.getAudioTracks()[0];
        if (!at || at.readyState !== "live") {
          tile.classList.remove("is-speaking");
          return;
        }
        let meter = tile._meter;
        if (!meter || meter.track !== at) {
          try {
            const src = ctx.createMediaStreamSource(new MediaStream([at]));
            const an = ctx.createAnalyser();
            an.fftSize = 256;
            src.connect(an);
            meter = { track: at, an, src, buf: new Uint8Array(an.frequencyBinCount) };
            tile._meter = meter;
          } catch (e) {
            return;
          }
        }
        meter.an.getByteTimeDomainData(meter.buf);
        let sum = 0;
        for (let i = 0; i < meter.buf.length; i++) {
          const d = (meter.buf[i] - 128) / 128;
          sum += d * d;
        }
        const rms = Math.sqrt(sum / meter.buf.length);
        tile.classList.toggle("is-speaking", rms > 0.045);
      };
      if (myMediaOn()) check(me.id, localStream, tileFor(me.id));
      for (const [id, p] of peers) check(id, p.stream, tileFor(id));
    }, 160);
  };
  const toggleChat = (force) => {
    chatOpen = typeof force === "boolean" ? force : !chatOpen;
    if (!av) ensureAv();
    if (chatOpen) {
      unread = 0;
    }
    renderDock();
    renderChat();
    if (chatOpen) setTimeout(() => {
      av.input.focus({ preventScroll: true });
      scrollChat(true);
    }, 60);
  };
  const scrollChat = (force = false) => {
    if (!av) return;
    const l = av.list;
    const nearBottom = l.scrollHeight - l.scrollTop - l.clientHeight < 80;
    if (force || nearBottom) l.scrollTop = l.scrollHeight;
  };
  const fmtTime = (ms) => {
    try {
      return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  };
  const appendMessage = (msg, { system = false } = {}) => {
    var _a, _b, _c, _d;
    if (!av) ensureAv();
    const l = av.list;
    if (system) {
      const row2 = el("div", "th-msg-sys");
      row2.textContent = msg.text;
      l.append(row2);
      scrollChat();
      return;
    }
    const mine = ((_a = msg.from) == null ? void 0 : _a.id) === me.id;
    const prev = l.lastElementChild;
    const grouped = prev && prev.classList.contains("th-msg") && prev.dataset.from === ((_b = msg.from) == null ? void 0 : _b.id) && msg.at - Number(prev.dataset.at || 0) < 4 * 60 * 1e3;
    const row = el("div", `th-msg ${mine ? "is-mine" : ""} ${grouped ? "is-grouped" : ""}`.trim());
    row.dataset.from = ((_c = msg.from) == null ? void 0 : _c.id) || "";
    row.dataset.at = String(msg.at || 0);
    if (!mine && !grouped) {
      row.append(avatar(msg.from || {}, "is-sm th-msg-avatar"));
      const who = el("div", "th-msg-who");
      who.textContent = ((_d = msg.from) == null ? void 0 : _d.name) || "Someone";
      row.append(who);
    }
    const bubble = el("div", "th-msg-bubble");
    bubble.textContent = msg.text;
    bubble.title = fmtTime(msg.at);
    row.append(bubble);
    l.append(row);
    scrollChat(mine);
  };
  const renderChat = () => {
    if (!av) return;
    if (stage) stage.classList.toggle("th-chat-open", chatOpen && !player);
    av.chat.classList.toggle("is-open", chatOpen);
    av.chat.setAttribute("aria-hidden", chatOpen ? "false" : "true");
    av.sendBtn.disabled = !av.input.value.trim();
  };
  const loadMessages = (list) => {
    messages = Array.isArray(list) ? list.slice() : [];
    if (!av) ensureAv();
    av.list.replaceChildren();
    if (!messages.length) {
      const hint = el("div", "th-msg-sys th-msg-hint");
      hint.textContent = "Say hi — only people in this theatre can see the chat.";
      av.list.append(hint);
    }
    for (const m of messages) appendMessage(m);
    scrollChat(true);
  };
  const onChat = (msg) => {
    var _a, _b, _c;
    if (!msg) return;
    if (messages.some((m) => m.id === msg.id)) return;
    messages.push(msg);
    appendMessage(msg);
    if (((_a = msg.from) == null ? void 0 : _a.id) !== me.id && !chatOpen) {
      unread += 1;
      renderDock();
    }
    if (((_b = msg.from) == null ? void 0 : _b.id) !== me.id && (!chatOpen || document.visibilityState === "hidden") && player) {
      toast(`${((_c = msg.from) == null ? void 0 : _c.name) || "Someone"}: ${msg.text.length > 80 ? msg.text.slice(0, 80) + "…" : msg.text}`, 3200);
    }
  };
  const systemLine = (text) => {
    if (!av) ensureAv();
    appendMessage({ text }, { system: true });
  };
  const sendChat = () => __async(null, null, function* () {
    if (!av || !room) return;
    const text = av.input.value.trim();
    if (!text) return;
    av.input.value = "";
    av.input.style.height = "auto";
    av.sendBtn.disabled = true;
    try {
      yield api(`/api/theatre/${room.code}/chat`, { method: "POST", body: { text } });
    } catch (err) {
      av.input.value = text;
      av.sendBtn.disabled = false;
      toast(err.message || "Message not sent", 2400);
    }
    av.input.focus({ preventScroll: true });
  });
  let readyResolve = () => {
  };
  const ready = new Promise((resolve) => {
    readyResolve = resolve;
  });
  const init = () => __async(null, null, function* () {
    try {
      yield initInner();
    } finally {
      readyResolve();
    }
  });
  const initInner = () => __async(null, null, function* () {
    bindEntry();
    if (topbarBtn) topbarBtn.hidden = false;
    let current = null;
    try {
      current = yield api("/api/theatre/current");
    } catch (e) {
      current = null;
    }
    canHost = Boolean(current == null ? void 0 : current.canHost) || typeof isAdmin !== "undefined" && isAdmin;
    if (Array.isArray(current == null ? void 0 : current.iceServers) && current.iceServers.length) iceServers = current.iceServers;
    const hashCode = (String(location.hash || "").match(/^#theatre=([A-Za-z0-9]{6})$/i) || [])[1] || "";
    if (current == null ? void 0 : current.room) {
      const same = remembered() === current.room.code;
      if (same || hashCode && hashCode.toUpperCase() === current.room.code) {
        yield enter(current.room);
        return;
      }
      showRejoinBanner(current.room);
    }
    if (hashCode && !active()) {
      openEntry({ code: hashCode.toUpperCase() });
    }
  });
  window.addEventListener("hashchange", () => {
    const code = (String(location.hash || "").match(/^#theatre=([A-Za-z0-9]{6})$/i) || [])[1];
    if (code && !active()) openEntry({ code: code.toUpperCase() });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !room) return;
    renderStrip();
    const t = localStream == null ? void 0 : localStream.getAudioTracks()[0];
    if (micOn && t && t.muted) setMic(false, { silent: true }).then(() => setMic(true, { silent: true }));
  });
  window.addEventListener("pagehide", () => {
    var _a, _b;
    for (const id of [...peers.keys()]) {
      try {
        (_a = navigator.sendBeacon) == null ? void 0 : _a.call(navigator, `/api/theatre/${room == null ? void 0 : room.code}/signal`, new Blob([JSON.stringify({ to: id, data: { bye: true } })], { type: "application/json" }));
      } catch (e) {
      }
    }
    if (room && !me.host) {
      try {
        (_b = navigator.sendBeacon) == null ? void 0 : _b.call(navigator, `/api/theatre/${room.code}/presence`, new Blob([JSON.stringify({ status: "idle" })], { type: "application/json" }));
      } catch (e) {
      }
    }
  });
  return {
    init,
    ready,
    active,
    open: () => active() ? showStage() : openEntry(),
    refreshPicker: () => renderPicker(),
    refreshStage: () => renderStage()
  };
})();
