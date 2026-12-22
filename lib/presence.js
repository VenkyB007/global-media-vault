'use strict';

/**
 * Presence — who is using the vault, and for how long.
 *
 * Every authorized request is a signal. Two kinds are told apart:
 *
 *   heartbeat  the client's background poll (/api/updates). It proves a tab is open, and
 *              nothing more — a laptop left on the library page all night is not "active".
 *   activity   anything else: browsing the library, opening a film, pulling HLS segments,
 *              saving progress. This is what accumulates as active time.
 *
 * Active time is measured as the sum of gaps between consecutive activity signals while
 * those gaps stay under IDLE_MS. A gap longer than that ends the run; the next signal
 * starts a fresh one. Watching a film produces a request every few seconds, so a whole
 * screening is counted; a viewer who walks away stops accruing within IDLE_MS.
 *
 * Totals are kept per calendar day (server-local) and for all time. The store is written
 * to disk on a short debounce so a restart loses at most a few seconds; restarts also end
 * every run, which is the honest answer — the server was not there to see it.
 */

const fsp = require('node:fs/promises');
const path = require('node:path');

// The client pings every 30 s while the person is interacting or a video is playing,
// so two missed pings is a confident "stopped". Streams also pull segments every few
// seconds, which count as activity on their own.
const IDLE_MS = 3 * 60 * 1000;          // silence this long ends an active run
const ONLINE_MS = 90 * 1000;            // any signal this recent = the tab is open
const ACTIVE_MS = 75 * 1000;            // activity this recent = "using now"
const FLUSH_DEBOUNCE_MS = 5 * 1000;
const MAX_USERS = 2000;                 // bound the file; drop the longest-unseen
const DAY_HISTORY = 45;                 // days of per-day totals kept per user

/** Paths whose requests only prove the tab is open (the ping route reports engagement itself). */
const HEARTBEAT_PATHS = new Set(['/api/updates', '/api/theatre/time', '/api/presence/ping']);

function dayKey(ms) {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function sanitizeRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
  const key = String(raw.key || '').trim();
  if (!key) return null;
  const days = {};
  if (raw.days && typeof raw.days === 'object') {
    for (const [k, v] of Object.entries(raw.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && num(v)) days[k] = num(v);
    }
  }
  return {
    key,
    email: raw.email ? String(raw.email) : null,
    ip: raw.ip ? String(raw.ip) : null,
    firstSeen: num(raw.firstSeen),
    lastSeen: num(raw.lastSeen),
    lastActive: num(raw.lastActive),
    gone: 0,
    runStart: 0,                       // runs never survive a restart
    runs: num(raw.runs),
    totalMs: num(raw.totalMs),
    days,
  };
}

function createPresence({ dataDir, now = Date.now, idleMs = IDLE_MS, flushMs = FLUSH_DEBOUNCE_MS } = {}) {
  const file = dataDir ? path.join(dataDir, 'presence.json') : null;
  /** @type {Map<string, ReturnType<typeof sanitizeRecord>>} */
  const users = new Map();
  let dirty = false;
  let flushTimer = null;
  let flushing = Promise.resolve();

  async function load() {
    if (!file) return;
    let parsed;
    try {
      parsed = JSON.parse(await fsp.readFile(file, 'utf8'));
    } catch (err) {
      if (err.code !== 'ENOENT') console.warn(`presence: could not read ${file}: ${err.message}`);
      return;
    }
    const list = Array.isArray(parsed?.users) ? parsed.users : [];
    for (const raw of list) {
      const rec = sanitizeRecord(raw);
      if (rec) users.set(rec.key, rec);
    }
  }

  function serialize() {
    return JSON.stringify({ version: 1, users: [...users.values()] }, null, 2) + '\n';
  }

  function flush() {
    if (!file || !dirty) return flushing;
    dirty = false;
    // Write to a sibling and rename so a crash mid-write never leaves a torn file.
    const tmp = `${file}.${process.pid}.tmp`;
    flushing = flushing
      .then(() => fsp.writeFile(tmp, serialize()))
      .then(() => fsp.rename(tmp, file))
      .catch((err) => {
        dirty = true;
        console.warn(`presence: could not write ${file}: ${err.message}`);
      });
    return flushing;
  }

  function scheduleFlush() {
    dirty = true;
    if (flushTimer || !file) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      flush();
    }, flushMs);
    if (typeof flushTimer.unref === 'function') flushTimer.unref();
  }

  function prune() {
    if (users.size <= MAX_USERS) return;
    const victims = [...users.values()]
      .sort((a, b) => a.lastSeen - b.lastSeen)
      .slice(0, users.size - MAX_USERS);
    for (const v of victims) users.delete(v.key);
  }

  function pruneDays(rec, today) {
    const keys = Object.keys(rec.days);
    if (keys.length <= DAY_HISTORY) return;
    keys.sort();
    for (const k of keys.slice(0, keys.length - DAY_HISTORY)) {
      if (k !== today) delete rec.days[k];
    }
  }

  /**
   * Record a signal from an authorized request.
   * @param {{ key: string, email?: string|null, ip?: string|null }} who
   * @param {string} pathname
   * @param {{ heartbeat?: boolean, activity?: boolean }} [opts] force how the signal counts
   */
  function touch(who, pathname, opts = {}) {
    const key = String(who?.key || '').trim();
    if (!key) return;
    const t = now();
    let rec = users.get(key);
    if (!rec) {
      rec = {
        key,
        email: who.email || null,
        ip: who.ip || null,
        firstSeen: t,
        lastSeen: 0,
        lastActive: 0,
        gone: 0,
        runStart: 0,
        runs: 0,
        totalMs: 0,
        days: {},
      };
      users.set(key, rec);
      prune();
    }
    if (who.email) rec.email = who.email;
    if (who.ip) rec.ip = who.ip;
    rec.lastSeen = t;
    rec.gone = 0;

    const heartbeat = opts.activity ? false : (opts.heartbeat || HEARTBEAT_PATHS.has(pathname));
    if (heartbeat) {
      scheduleFlush();
      return;
    }

    if (rec.lastActive && t - rec.lastActive <= idleMs) {
      const delta = t - rec.lastActive;
      if (delta > 0) {
        rec.totalMs += delta;
        const today = dayKey(t);
        rec.days[today] = (rec.days[today] || 0) + delta;
        pruneDays(rec, today);
      }
      if (!rec.runStart) rec.runStart = rec.lastActive; // first signal after a restart
    } else {
      rec.runStart = t;
      rec.runs += 1;
    }
    rec.lastActive = t;
    scheduleFlush();
  }

  /** The page told us it is going away (pagehide): offline at once, no waiting out the windows. */
  function leave(who) {
    const rec = users.get(String(who?.key || '').trim());
    if (!rec) return;
    rec.gone = now();
    scheduleFlush();
  }

  function statusOf(rec, t) {
    if (rec.gone && rec.gone >= rec.lastSeen) return 'offline';
    if (rec.lastActive && t - rec.lastActive <= ACTIVE_MS) return 'active';
    if (rec.lastSeen && t - rec.lastSeen <= ONLINE_MS) return 'idle';
    return 'offline';
  }

  const STATUS_RANK = { active: 0, idle: 1, offline: 2 };

  /**
   * Everyone the vault has seen, most relevant first: active, then idle, then by last
   * activity. `currentRunMs` is the observed span of the current run (last activity minus
   * its start) for anyone whose run has not gone idle.
   */
  function snapshot() {
    const t = now();
    const today = dayKey(t);
    const list = [];
    for (const rec of users.values()) {
      const status = statusOf(rec, t);
      const runLive = rec.runStart && rec.lastActive && t - rec.lastActive <= idleMs
        && !(rec.gone && rec.gone >= rec.lastSeen);
      list.push({
        key: rec.key,
        email: rec.email,
        ip: rec.ip,
        status,
        firstSeen: rec.firstSeen || null,
        lastSeen: rec.lastSeen || null,
        lastActive: rec.lastActive || null,
        runStart: runLive ? rec.runStart : null,
        currentRunMs: runLive ? rec.lastActive - rec.runStart : 0,
        todayMs: rec.days[today] || 0,
        totalMs: rec.totalMs,
        runs: rec.runs,
        days: { ...rec.days },
      });
    }
    list.sort((a, b) => {
      const r = STATUS_RANK[a.status] - STATUS_RANK[b.status];
      if (r) return r;
      return (b.lastActive || b.lastSeen || 0) - (a.lastActive || a.lastSeen || 0);
    });
    return { now: t, idleMs, activeMs: ACTIVE_MS, onlineMs: ONLINE_MS, users: list };
  }

  /** Persist immediately (shutdown). Best effort; never throws. */
  async function close() {
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    await flush();
  }

  /** Synchronous last-chance write for process signal handlers. */
  function closeSync() {
    if (!file || !dirty) return;
    try {
      require('node:fs').writeFileSync(file, serialize());
      dirty = false;
    } catch { /* nothing left to do on the way out */ }
  }

  return { load, touch, leave, snapshot, flush, close, closeSync, get size() { return users.size; } };
}

module.exports = { createPresence, IDLE_MS, ACTIVE_MS, ONLINE_MS, HEARTBEAT_PATHS, dayKey };
