'use strict';

/**
 * Activity — what people are watching, on what, and how much it costs the vault.
 *
 * Presence (lib/presence.js) answers "who is here and for how long". This module answers
 * the Tautulli-style questions on top of it, from the requests every client already makes,
 * so the web app, the Android shell and the native TV app are all covered without any of
 * them reporting anything special:
 *
 *   stream requests  /packages/<id>/…  → packaged ABR stream (rendition from the folder name)
 *                    /hls/<id>/…       → live transcode
 *                    /media/<id>       → direct file (or a download when ?dl= is set)
 *   progress saves   position / duration of the title being watched
 *   bytes sent       every response is metered per viewer + device → live Mbps and totals
 *   player pings     the web player adds paused / speed / quality / buffer when it has them
 *
 * A "play" is one viewer device on one title. It opens on the first stream request and
 * closes after PLAY_IDLE_MS without one; closed plays go into a bounded history that feeds
 * the per-person "recently watched", the top titles and the daily charts.
 */

const fsp = require('node:fs/promises');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { dayKey } = require('./presence');

const PLAY_IDLE_MS = 75 * 1000;         // no stream request this long = the play has ended
const PAUSE_IDLE_MS = 20 * 60 * 1000;   // a paused player keeps its play open this long
const WATCH_GAP_MS = 45 * 1000;         // gaps longer than this between requests are not watch time
const RATE_WINDOW_MS = 10 * 1000;       // live bandwidth = bytes over the last 10 s
const MIN_PLAY_MS = 20 * 1000;          // shorter plays are not kept in history
const HISTORY_MAX = 3000;
const DAYS_KEPT = 60;
const FLUSH_DEBOUNCE_MS = 10 * 1000;
const DEVICE_STALE_MS = 30 * 24 * 3600 * 1000;

const ID = '([0-9a-f-]{32,36})';
const PACKAGE_RE = new RegExp(`^/packages/${ID}/(.+)$`, 'i');
const HLS_RE = new RegExp(`^/hls/${ID}/(.+)$`, 'i');
const MEDIA_RE = new RegExp(`^/media/${ID}$`, 'i');

/** Requests made by a media stack rather than the app: they say nothing about the device. */
const PLAYER_UA = /^(ExoPlayer|okhttp|Lavf|stagefright|AppleCoreMedia|VLC|libmpv|Dalvik)/i;

function parseUserAgent(ua) {
  const s = String(ua || '');
  const out = { app: 'Web', os: '', browser: '', form: 'desktop', label: '' };
  let m;
  if ((m = s.match(/CinewaveTV\/([\d.]+)/))) {
    Object.assign(out, { app: `TV app ${m[1]}`, os: 'Android TV', browser: '', form: 'tv' });
  } else if ((m = s.match(/CinewaveAndroid\/([\d.]+)/))) {
    Object.assign(out, { app: `Android app ${m[1]}`, form: 'phone' });
  } else if ((m = s.match(/CinewaveIOS\/([\d.]+)/))) {
    Object.assign(out, { app: `iOS app ${m[1]}`, form: 'phone' });
  }
  if (!out.os) {
    if ((m = s.match(/Android ([\d.]+)/))) out.os = `Android ${m[1].split('.')[0]}`;
    else if (/iPad/.test(s)) out.os = 'iPadOS';
    else if ((m = s.match(/iPhone OS ([\d_]+)/))) out.os = `iOS ${m[1].split('_')[0]}`;
    else if (/Macintosh/.test(s)) out.os = 'macOS';
    else if (/Windows NT 10/.test(s)) out.os = 'Windows';
    else if (/Windows/.test(s)) out.os = 'Windows';
    else if (/CrOS/.test(s)) out.os = 'ChromeOS';
    else if (/Linux/.test(s)) out.os = 'Linux';
  }
  if (out.form !== 'tv') {
    if (/\b(SmartTV|SMART-TV|Tizen|Web0S|webOS|AFT[A-Z]|BRAVIA|GoogleTV|Android TV|CrKey)\b/i.test(s)) out.form = 'tv';
    else if (/iPad|Tablet/i.test(s) || (/Android/.test(s) && !/Mobile/.test(s))) out.form = 'tablet';
    else if (/Mobile|iPhone|iPod/.test(s)) out.form = 'phone';
  }
  if (!out.browser && out.app === 'Web') {
    if ((m = s.match(/EdgA?\/(\d+)/))) out.browser = `Edge ${m[1]}`;
    else if ((m = s.match(/OPR\/(\d+)/))) out.browser = `Opera ${m[1]}`;
    else if ((m = s.match(/SamsungBrowser\/(\d+)/))) out.browser = `Samsung Internet ${m[1]}`;
    else if ((m = s.match(/Firefox\/(\d+)/))) out.browser = `Firefox ${m[1]}`;
    else if ((m = s.match(/CriOS\/(\d+)/))) out.browser = `Chrome ${m[1]}`;
    else if (/; wv\)/.test(s) && (m = s.match(/Chrome\/(\d+)/))) out.browser = `WebView ${m[1]}`;
    else if ((m = s.match(/Chrome\/(\d+)/))) out.browser = `Chrome ${m[1]}`;
    else if ((m = s.match(/Version\/([\d.]+).*Safari/))) out.browser = `Safari ${m[1].split('.')[0]}`;
  }
  const parts = out.app === 'Web' ? [out.browser || 'Browser', out.os] : [out.app, out.os];
  out.label = parts.filter(Boolean).join(' · ') || 'Unknown device';
  return out;
}

/** Stream kind + rendition for a request path, or null when it is not a stream. */
function classifyStream(pathname, searchParams) {
  let m = pathname.match(PACKAGE_RE);
  if (m) {
    const rest = m[2];
    if (/^(info|rebuild)$/i.test(rest) || /\.(vtt|jpg|json)$/i.test(rest)) return null;
    const q = rest.match(/^(?:video|stream)_(\d{3,4})p\//i);
    return { itemId: m[1].toLowerCase(), mode: 'package', height: q ? Number(q[1]) : 0, media: /\.(m4s|ts|mp4|aac)$/i.test(rest) };
  }
  m = pathname.match(HLS_RE);
  if (m) {
    const rest = m[2];
    if (/^(info|session|stop)$/i.test(rest) || /\.vtt$/i.test(rest)) return null;
    return { itemId: m[1].toLowerCase(), mode: 'transcode', height: 0, media: /\.(ts|m4s)$/i.test(rest) };
  }
  m = pathname.match(MEDIA_RE);
  if (m) {
    const dl = searchParams && searchParams.has('dl');
    return { itemId: m[1].toLowerCase(), mode: dl ? 'download' : 'direct', height: 0, media: true };
  }
  return null;
}

function emptyDay() { return { plays: 0, watchMs: 0, bytes: 0, peak: 0, viewers: [] }; }

function createActivity({ dataDir, now = Date.now, flushMs = FLUSH_DEBOUNCE_MS } = {}) {
  const file = dataDir ? path.join(dataDir, 'activity.json') : null;

  /** Live plays: `${key}|${deviceId}|${itemId}` → play. */
  const plays = new Map();
  /** Devices seen per viewer: `${key}|${deviceId}` → device. */
  const devices = new Map();
  /** Rolling byte buckets per meter key (viewer|device) and for the whole server. */
  const meters = new Map();
  const serverMeter = { buckets: new Map() };
  /** Latest web-player report per viewer|device. */
  const playerReports = new Map();

  let history = [];                    // closed plays, newest last
  let days = {};                       // dayKey → { plays, watchMs, bytes, peak, viewers[] }
  let userBytes = {};                  // viewer key → { total, days: { dayKey: bytes } }
  let dirty = false;
  let flushTimer = null;
  let flushing = Promise.resolve();

  async function load() {
    if (!file) return;
    try {
      const parsed = JSON.parse(await fsp.readFile(file, 'utf8'));
      if (Array.isArray(parsed.history)) history = parsed.history.filter((p) => p && p.key && p.itemId).slice(-HISTORY_MAX);
      if (parsed.days && typeof parsed.days === 'object') days = parsed.days;
      if (parsed.userBytes && typeof parsed.userBytes === 'object') userBytes = parsed.userBytes;
    } catch (err) {
      if (err.code !== 'ENOENT') console.warn(`activity: could not read ${file}: ${err.message}`);
    }
  }

  function serialize() {
    return JSON.stringify({ version: 1, history, days, userBytes }) + '\n';
  }

  function flush() {
    if (!file || !dirty) return flushing;
    dirty = false;
    const tmp = `${file}.${process.pid}.tmp`;
    flushing = flushing
      .then(() => fsp.writeFile(tmp, serialize()))
      .then(() => fsp.rename(tmp, file))
      .catch((err) => {
        dirty = true;
        console.warn(`activity: could not write ${file}: ${err.message}`);
      });
    return flushing;
  }

  function scheduleFlush() {
    dirty = true;
    if (flushTimer || !file) return;
    flushTimer = setTimeout(() => { flushTimer = null; flush(); }, flushMs);
    if (typeof flushTimer.unref === 'function') flushTimer.unref();
  }

  function day(t) {
    const k = dayKey(t);
    if (!days[k]) {
      days[k] = emptyDay();
      const keys = Object.keys(days).sort();
      for (const old of keys.slice(0, Math.max(0, keys.length - DAYS_KEPT))) delete days[old];
    }
    return days[k];
  }

  function deviceIdFor(ua) {
    return crypto.createHash('sha1').update(String(ua || '')).digest('hex').slice(0, 10);
  }

  /**
   * Which device a request belongs to. Media-stack user agents (ExoPlayer fetching
   * segments for the TV app) are folded into the viewer's most recent app device.
   */
  function resolveDevice(who, ua, t) {
    const parsed = parseUserAgent(ua);
    // Media stacks, scripts and health checks say nothing about the device either.
    const anonymous = PLAYER_UA.test(String(ua || '')) || (parsed.app === 'Web' && !parsed.browser);
    if (anonymous) {
      let best = null;
      for (const d of devices.values()) {
        if (d.key === who.key && (!best || d.lastSeen > best.lastSeen)) best = d;
      }
      if (best) return best;
    }
    const id = deviceIdFor(ua);
    const k = `${who.key}|${id}`;
    let d = devices.get(k);
    if (!d) {
      d = { key: who.key, id, ua: String(ua || '').slice(0, 300), ...parsed, anonymous, firstSeen: t, lastSeen: t };
      devices.set(k, d);
      if (devices.size > 4000) {
        for (const [dk, dv] of devices) if (t - dv.lastSeen > DEVICE_STALE_MS) devices.delete(dk);
      }
    }
    d.lastSeen = t;
    if (who.ip) d.ip = who.ip;
    if (who.country) d.country = who.country;
    d.lan = Boolean(who.lan);
    return d;
  }

  function meterAdd(store, bytes, t) {
    const sec = Math.floor(t / 1000);
    store.buckets.set(sec, (store.buckets.get(sec) || 0) + bytes);
    if (store.buckets.size > 40) {
      const cutoff = sec - Math.ceil(RATE_WINDOW_MS / 1000) - 2;
      for (const s of store.buckets.keys()) if (s < cutoff) store.buckets.delete(s);
    }
  }

  function meterRate(store, t) {
    if (!store) return 0;
    const sec = Math.floor(t / 1000);
    const from = sec - Math.ceil(RATE_WINDOW_MS / 1000);
    let sum = 0;
    for (const [s, b] of store.buckets) if (s > from && s <= sec) sum += b;
    return (sum * 8) / (RATE_WINDOW_MS / 1000); // bits per second
  }

  function closePlay(k, play, t) {
    plays.delete(k);
    if (play.watchMs < MIN_PLAY_MS && play.mode !== 'download') return;
    history.push({
      key: play.key,
      email: play.email || null,
      itemId: play.itemId,
      mode: play.mode,
      height: play.height || 0,
      device: play.deviceLabel,
      form: play.form,
      start: play.start,
      end: play.lastAt,
      watchMs: play.watchMs,
      position: play.position || 0,
      duration: play.duration || 0,
      bytes: play.bytes || 0,
    });
    if (history.length > HISTORY_MAX) history = history.slice(-HISTORY_MAX);
    scheduleFlush();
    void t;
  }

  function sweep(t = now()) {
    for (const [k, play] of plays) {
      const report = playerReports.get(play.meterKey);
      const paused = report && report.itemId === play.itemId && report.paused && t - report.at < PAUSE_IDLE_MS;
      if (t - play.lastAt > (paused ? PAUSE_IDLE_MS : PLAY_IDLE_MS)) closePlay(k, play, t);
    }
    for (const [k, r] of playerReports) if (t - r.at > PAUSE_IDLE_MS) playerReports.delete(k);
    // Peak concurrent streams for the day.
    const live = liveStreams(t).length;
    const d = day(t);
    if (live > (d.peak || 0)) { d.peak = live; scheduleFlush(); }
  }

  function liveStreams(t) {
    const out = [];
    for (const play of plays.values()) {
      if (t - play.lastAt <= PLAY_IDLE_MS || isPausedOpen(play, t)) out.push(play);
    }
    return out;
  }

  function isPausedOpen(play, t) {
    const report = playerReports.get(play.meterKey);
    return Boolean(report && report.itemId === play.itemId && report.paused && t - report.at < PAUSE_IDLE_MS);
  }

  /**
   * Every authorized request. Returns the meter key to pass to `meter()`.
   * @param {{ key: string, email?: string|null, ip?: string|null, country?: string, lan?: boolean }} who
   */
  function noteRequest(who, req, url) {
    const key = String(who?.key || '').trim();
    if (!key) return null;
    const t = now();
    const ua = req.headers['user-agent'];
    const device = resolveDevice(who, ua, t);
    const meterKey = `${key}|${device.id}`;
    const stream = classifyStream(url.pathname, url.searchParams);
    if (stream && req.method === 'GET') {
      const pk = `${meterKey}|${stream.itemId}`;
      let play = plays.get(pk);
      if (!play) {
        // One device plays one title at a time: switching titles ends the previous play.
        for (const [k, p] of plays) if (p.meterKey === meterKey && p.mode !== 'download' && stream.mode !== 'download') closePlay(k, p, t);
        play = {
          key,
          email: who.email || null,
          meterKey,
          deviceId: device.id,
          deviceLabel: device.label,
          form: device.form,
          itemId: stream.itemId,
          mode: stream.mode,
          height: stream.height,
          start: t,
          lastAt: t,
          watchMs: 0,
          bytes: 0,
          position: 0,
          duration: 0,
        };
        plays.set(pk, play);
        const d = day(t);
        d.plays += 1;
        if (!d.viewers.includes(key)) d.viewers.push(key);
        scheduleFlush();
      } else {
        const gap = t - play.lastAt;
        const report = playerReports.get(meterKey);
        const paused = report && report.itemId === play.itemId && report.paused && t - report.at < 40000;
        if (gap > 0 && gap <= WATCH_GAP_MS && !paused && play.mode !== 'download') {
          play.watchMs += gap;
          day(t).watchMs += gap;
        }
        play.lastAt = t;
        // A package seek or ABR switch moves the rendition; a live session never says.
        if (stream.mode !== 'download') play.mode = stream.mode;
        if (stream.height) play.height = stream.height;
      }
    }
    return meterKey;
  }

  /** Count every byte the response sends, against the viewer's device and the server. */
  function meter(res, meterKey) {
    if (!meterKey || res.__cwMetered) return;
    res.__cwMetered = true;
    const key = meterKey.split('|')[0];
    const count = (chunk, encoding) => {
      if (!chunk) return;
      const n = typeof chunk === 'string' ? Buffer.byteLength(chunk, typeof encoding === 'string' ? encoding : 'utf8') : (chunk.length || 0);
      if (!n) return;
      const t = now();
      let m = meters.get(meterKey);
      if (!m) { m = { buckets: new Map() }; meters.set(meterKey, m); }
      meterAdd(m, n, t);
      meterAdd(serverMeter, n, t);
      const dk = dayKey(t);
      day(t).bytes += n;
      const u = userBytes[key] || (userBytes[key] = { total: 0, days: {} });
      u.total += n;
      u.days[dk] = (u.days[dk] || 0) + n;
      const keys = Object.keys(u.days);
      if (keys.length > DAYS_KEPT) for (const old of keys.sort().slice(0, keys.length - DAYS_KEPT)) delete u.days[old];
      for (const play of plays.values()) if (play.meterKey === meterKey && t - play.lastAt < 5000) { play.bytes += n; break; }
      dirty = true;
    };
    const write = res.write;
    const end = res.end;
    res.write = function meteredWrite(chunk, encoding, cb) {
      count(chunk, encoding);
      return write.call(this, chunk, encoding, cb);
    };
    res.end = function meteredEnd(chunk, encoding, cb) {
      if (chunk && typeof chunk !== 'function') count(chunk, encoding);
      scheduleFlush();
      return end.call(this, chunk, encoding, cb);
    };
  }

  /** A resume-point save: where in the title the viewer is. */
  function noteProgress(meterKey, itemId, position, duration) {
    const id = String(itemId || '').toLowerCase();
    const play = plays.get(`${meterKey}|${id}`);
    if (!play) return;
    play.position = Math.max(0, Number(position) || 0);
    play.duration = Math.max(0, Number(duration) || 0);
    play.positionAt = now();
  }

  /** The web player's own report (paused, speed, rendition, buffer, audio/subs). */
  function notePlayer(meterKey, info) {
    if (!meterKey || !info || typeof info !== 'object') return;
    const t = now();
    const itemId = String(info.itemId || '').toLowerCase();
    if (!/^[0-9a-f-]{32,36}$/.test(itemId)) return;
    const num = (v, max) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(max, Number(v))) : 0);
    const str = (v, n = 60) => (v == null ? '' : String(v).slice(0, n));
    const report = {
      at: t,
      itemId,
      paused: Boolean(info.paused),
      speed: num(info.speed, 16) || 1,
      position: num(info.position, 1e6),
      duration: num(info.duration, 1e6),
      height: num(info.height, 4320),
      width: num(info.width, 7680),
      bitrate: num(info.bitrate, 1e9),
      buffer: num(info.buffer, 3600),
      dropped: num(info.dropped, 1e7),
      audio: str(info.audio),
      subtitle: str(info.subtitle),
      mode: ['package', 'transcode', 'direct'].includes(info.mode) ? info.mode : '',
      fullscreen: Boolean(info.fullscreen),
      screen: str(info.screen, 20),
    };
    playerReports.set(meterKey, report);
    const play = plays.get(`${meterKey}|${itemId}`);
    if (play) {
      play.position = report.position || play.position;
      play.duration = report.duration || play.duration;
      play.positionAt = t;
      if (report.paused) play.lastAt = Math.max(play.lastAt, t - PLAY_IDLE_MS + 30000);
    }
  }

  /** Live picture for the Activity panel. Titles are resolved by the caller. */
  function snapshot() {
    const t = now();
    sweep(t);
    const streams = liveStreams(t).map((p) => {
      const report = playerReports.get(p.meterKey);
      const r = report && report.itemId === p.itemId ? report : null;
      const device = devices.get(p.meterKey) || {};
      // Extrapolate the position between saves so the bar moves smoothly.
      let position = p.position || 0;
      const speed = r?.speed || 1;
      const playing = !(r && r.paused) && t - p.lastAt < 20000;
      if (playing && p.positionAt && p.mode !== 'download') position += ((t - p.positionAt) / 1000) * speed;
      if (p.duration) position = Math.min(position, p.duration);
      return {
        key: p.key,
        email: p.email,
        itemId: p.itemId,
        mode: p.mode,
        state: p.mode === 'download' ? 'downloading' : (r && r.paused ? 'paused' : (t - p.lastAt > 20000 ? 'buffering' : 'playing')),
        startedAt: p.start,
        watchMs: p.watchMs,
        position,
        duration: p.duration || r?.duration || 0,
        height: r?.height || p.height || 0,
        width: r?.width || 0,
        bitrate: r?.bitrate || 0,
        speed,
        buffer: r?.buffer || 0,
        dropped: r?.dropped || 0,
        audio: r?.audio || '',
        subtitle: r?.subtitle || '',
        fullscreen: Boolean(r?.fullscreen),
        bandwidth: meterRate(meters.get(p.meterKey), t),
        bytes: p.bytes,
        device: {
          label: device.label || p.deviceLabel,
          app: device.app || '',
          os: device.os || '',
          browser: device.browser || '',
          form: device.form || p.form,
          ip: device.ip || '',
          country: device.country || '',
          lan: Boolean(device.lan),
          screen: r?.screen || '',
        },
      };
    });
    return {
      now: t,
      streams,
      bandwidth: meterRate(serverMeter, t),
    };
  }

  /** Closed plays plus the ones still running (as they stand right now). */
  function allPlays() {
    const live = [];
    for (const p of plays.values()) {
      if (p.watchMs < MIN_PLAY_MS && p.mode !== 'download') continue;
      live.push({ key: p.key, itemId: p.itemId, mode: p.mode, height: p.height, device: p.deviceLabel, form: p.form, start: p.start, end: p.lastAt, watchMs: p.watchMs, position: p.position, duration: p.duration, bytes: p.bytes, live: true });
    }
    return live.length ? history.concat(live) : history;
  }

  /** Per-viewer details: devices, bytes, recent titles, 14-day watch time. */
  function viewerDetails(key, t = now()) {
    const devs = [];
    for (const d of devices.values()) {
      if (d.key !== key || d.anonymous) continue;
      devs.push({ label: d.label, app: d.app, os: d.os, browser: d.browser, form: d.form, ip: d.ip || '', country: d.country || '', lan: Boolean(d.lan), lastSeen: d.lastSeen, firstSeen: d.firstSeen });
    }
    devs.sort((a, b) => b.lastSeen - a.lastSeen);
    const mine = allPlays().filter((h) => h.key === key);
    const weekAgo = t - 7 * 86400000;
    const recent = mine.slice(-8).reverse().map((h) => ({ itemId: h.itemId, end: h.end, watchMs: h.watchMs, mode: h.mode, device: h.device, position: h.position, duration: h.duration }));
    const daily = [];
    for (let i = 13; i >= 0; i -= 1) {
      const dk = dayKey(t - i * 86400000);
      daily.push({ day: dk, watchMs: 0 });
    }
    const byDay = new Map(daily.map((d) => [d.day, d]));
    for (const h of mine) {
      const d = byDay.get(dayKey(h.end));
      if (d) d.watchMs += h.watchMs;
    }
    const ub = userBytes[key] || { total: 0, days: {} };
    let weekBytes = 0;
    for (const [dk, b] of Object.entries(ub.days)) if (dk >= dayKey(weekAgo)) weekBytes += b;
    const titles = new Set(mine.map((h) => h.itemId));
    const watchTotal = mine.reduce((s, h) => s + h.watchMs, 0);
    const modes = { package: 0, transcode: 0, direct: 0, download: 0 };
    for (const h of mine) modes[h.mode] = (modes[h.mode] || 0) + 1;
    return {
      devices: devs.slice(0, 6),
      recent,
      daily,
      plays: mine.length,
      titles: titles.size,
      watchMs: watchTotal,
      weekWatchMs: mine.filter((h) => h.end >= weekAgo).reduce((s, h) => s + h.watchMs, 0),
      bytesToday: ub.days[dayKey(t)] || 0,
      bytesWeek: weekBytes,
      bytesTotal: ub.total || 0,
      modes,
    };
  }

  /** Library-wide stats: daily chart, top titles, platforms, stream types. */
  function stats(t = now(), span = 14) {
    const daily = [];
    for (let i = span - 1; i >= 0; i -= 1) {
      const dk = dayKey(t - i * 86400000);
      const d = days[dk] || emptyDay();
      daily.push({ day: dk, plays: d.plays || 0, watchMs: d.watchMs || 0, bytes: d.bytes || 0, peak: d.peak || 0, viewers: (d.viewers || []).length });
    }
    const since = t - 7 * 86400000;
    const week = allPlays().filter((h) => h.end >= since);
    const titleMap = new Map();
    for (const h of week) {
      const e = titleMap.get(h.itemId) || { itemId: h.itemId, plays: 0, watchMs: 0, viewers: new Set() };
      e.plays += 1;
      e.watchMs += h.watchMs;
      e.viewers.add(h.key);
      titleMap.set(h.itemId, e);
    }
    const topTitles = [...titleMap.values()]
      .sort((a, b) => b.viewers.size - a.viewers.size || b.watchMs - a.watchMs)
      .slice(0, 8)
      .map((e) => ({ itemId: e.itemId, plays: e.plays, watchMs: e.watchMs, viewers: e.viewers.size }));
    const tally = (pick) => {
      const m = new Map();
      for (const h of week) {
        const k = pick(h);
        if (!k) continue;
        m.set(k, (m.get(k) || 0) + h.watchMs);
      }
      return [...m.entries()].map(([label, watchMs]) => ({ label, watchMs })).sort((a, b) => b.watchMs - a.watchMs);
    };
    // Completion: of the titles each person started (since history began), how many
    // they got to 90% of — across sessions, so finishing a film over two nights counts.
    const reach = new Map();
    for (const h of allPlays()) {
      if (h.mode === 'download' || !(h.duration > 0)) continue;
      const k = `${h.key}|${h.itemId}`;
      const f = Math.min(1, (h.position || 0) / h.duration);
      if (f > (reach.get(k) || 0)) reach.set(k, f);
    }
    const finished = [...reach.values()].filter((f) => f >= 0.9).length;
    const weekViewers = new Set(week.filter((h) => h.mode !== 'download').map((h) => h.key)).size;
    const hours = new Array(24).fill(0);
    for (const h of week) hours[new Date(h.start).getHours()] += h.watchMs;
    return {
      daily,
      topTitles,
      forms: tally((h) => h.form || 'desktop'),
      modes: tally((h) => h.mode),
      hours,
      weekPlays: week.length,
      weekWatchMs: week.reduce((s, h) => s + h.watchMs, 0),
      weekViewers,
      completion: { started: reach.size, finished, rate: reach.size ? finished / reach.size : null },
      historySince: history.length ? history[0].start : null,
    };
  }

  async function close() {
    if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
    for (const [k, p] of plays) closePlay(k, p, now());
    dirty = true;
    await flush();
  }

  function closeSync() {
    if (!file) return;
    for (const [k, p] of plays) closePlay(k, p, now());
    try { fs.writeFileSync(file, serialize()); dirty = false; } catch { /* on the way out */ }
  }

  const sweeper = setInterval(() => sweep(), 10000);
  if (typeof sweeper.unref === 'function') sweeper.unref();

  return { load, noteRequest, meter, noteProgress, notePlayer, snapshot, viewerDetails, stats, flush, close, closeSync };
}

module.exports = { createActivity, parseUserAgent, classifyStream };
