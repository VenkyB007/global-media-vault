'use strict';

/**
 * Theatre — shared, host-controlled viewing rooms.
 *
 * A room is created by an admin (the *host*), identified by a short code guests type in.
 * The host picks the film and owns play / pause / seek / speed; every member receives the
 * same playback clock over Server-Sent Events and keeps its own player locked to it.
 *
 * Everything lives in memory: rooms are ephemeral by nature (a restart ends every show),
 * and that keeps the hot path — one host state update fanned out to N members — to a
 * few microseconds with no disk in the loop.
 *
 * Sync model: the host publishes `{ paused, position, rate, buffering, at }` where `at` is
 * *server* time. Members compute the expected position as
 *     position + (paused || buffering ? 0 : (serverNow - at) / 1000 * rate)
 * so a member joining an hour late lands on the right frame without the host resending
 * anything. Every SSE payload carries `serverNow`; members also sample /time with RTT to
 * pin their clock offset.
 */

const crypto = require('node:crypto');

// No 0/O/1/I — codes get read aloud and typed on phones.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const ROOM_IDLE_MS = 10 * 60 * 1000;      // no connections at all for this long → room ends
const HOST_AWAY_GRACE_MS = 60 * 1000;      // host SSE gone this long before members are told
const HEARTBEAT_MS = 20 * 1000;            // SSE comment keepalive (Cloudflare idles at 100 s)
const MEMBER_STALE_MS = 45 * 1000;         // no SSE + no presence ping → dropped from the list
const MAX_MEMBERS = 64;
const CHAT_HISTORY = 150;
const CHAT_MAX_CHARS = 600;

function randomCode() {
  const bytes = crypto.randomBytes(CODE_LENGTH);
  let out = '';
  for (let i = 0; i < CODE_LENGTH; i++) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return out;
}

function normalizeCode(raw) {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, CODE_LENGTH);
}

function isValidCode(code) {
  return typeof code === 'string' && code.length === CODE_LENGTH && [...code].every((c) => CODE_ALPHABET.includes(c));
}

function clamp(n, lo, hi) {
  const x = Number(n);
  if (!Number.isFinite(x)) return lo;
  return Math.min(hi, Math.max(lo, x));
}

/** A stable, pleasant hue per person so their avatar looks the same on every device. */
function hueFor(key) {
  let h = 0;
  for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}

function createTheatre({ log = () => {} } = {}) {
  /** @type {Map<string, Room>} code -> room */
  const rooms = new Map();
  /** @type {Map<string, string>} member key -> code (a person is in at most one room) */
  const membership = new Map();

  function now() { return Date.now(); }

  function serializeState(room) {
    const s = room.state;
    return {
      seq: s.seq,
      paused: s.paused,
      buffering: s.buffering,
      position: s.position,
      rate: s.rate,
      at: s.at,
      ended: s.ended,
      audio: s.audio,
      sub: s.sub,
    };
  }

  function serializeMember(m, room) {
    const connected = m.connections.size > 0;
    return {
      id: m.id,
      name: m.name,
      initials: m.initials,
      hue: m.hue,
      host: m.key === room.hostKey,
      connected,
      status: connected ? (m.status || 'idle') : 'away',
      position: m.position,
      mic: Boolean(m.mic),
      cam: Boolean(m.cam),
      joinedAt: m.joinedAt,
    };
  }

  function serializeRoom(room, forKey) {
    const members = [...room.members.values()]
      .sort((a, b) => (a.key === room.hostKey ? -1 : b.key === room.hostKey ? 1 : a.joinedAt - b.joinedAt))
      .map((m) => serializeMember(m, room));
    return {
      code: room.code,
      createdAt: room.createdAt,
      hostName: room.members.get(room.hostKey)?.name || 'Host',
      hostConnected: (room.members.get(room.hostKey)?.connections.size || 0) > 0,
      movieId: room.movieId,
      state: serializeState(room),
      members,
      messages: room.messages.slice(-CHAT_HISTORY),
      you: forKey ? {
        id: room.members.get(forKey)?.id || null,
        host: forKey === room.hostKey,
      } : null,
      serverNow: now(),
    };
  }

  function write(res, event, payload) {
    try {
      res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
      return true;
    } catch {
      return false;
    }
  }

  function broadcast(room, event, payload, { except = null } = {}) {
    const data = { ...payload, serverNow: now() };
    for (const member of room.members.values()) {
      for (const res of member.connections) {
        if (except && res === except) continue;
        if (!write(res, event, data)) detach(room, member, res);
      }
    }
  }

  function broadcastMembers(room) {
    // Coalesce bursts (several joins / presence pings in the same tick) into one frame.
    if (room.membersTimer) return;
    room.membersTimer = setTimeout(() => {
      room.membersTimer = 0;
      if (!rooms.has(room.code)) return;
      const snap = serializeRoom(room, null);
      broadcast(room, 'members', { members: snap.members, hostConnected: snap.hostConnected });
    }, 120);
  }

  function touch(room) { room.lastActivity = now(); }

  function detach(room, member, res) {
    member.connections.delete(res);
    try { res.end(); } catch { /* ignore */ }
    if (member.connections.size === 0) {
      member.disconnectedAt = now();
      if (member.key === room.hostKey) {
        clearTimeout(room.hostAwayTimer);
        room.hostAwayTimer = setTimeout(() => {
          if (!rooms.has(room.code)) return;
          const host = room.members.get(room.hostKey);
          if (host && host.connections.size === 0) broadcast(room, 'host', { connected: false });
        }, HOST_AWAY_GRACE_MS);
      }
      broadcastMembers(room);
    }
  }

  function endRoom(room, reason = 'ended') {
    if (!rooms.has(room.code)) return;
    rooms.delete(room.code);
    clearTimeout(room.membersTimer);
    clearTimeout(room.hostAwayTimer);
    for (const member of room.members.values()) {
      if (membership.get(member.key) === room.code) membership.delete(member.key);
      for (const res of member.connections) {
        write(res, 'ended', { reason, serverNow: now() });
        try { res.end(); } catch { /* ignore */ }
      }
      member.connections.clear();
    }
    log(`Theatre ${room.code} ended (${reason}); ${rooms.size} open`);
  }

  // ---- public API ------------------------------------------------------------------

  function roomFor(code) {
    const c = normalizeCode(code);
    return rooms.get(c) || null;
  }

  function roomOf(key) {
    const code = membership.get(key);
    if (!code) return null;
    const room = rooms.get(code);
    if (!room || !room.members.has(key)) { membership.delete(key); return null; }
    return room;
  }

  function create({ key, name, initials }) {
    const existing = roomOf(key);
    if (existing) {
      // Re-creating while already hosting just returns the live room; being a guest
      // elsewhere is left first so one person is never in two rooms.
      if (existing.hostKey === key) return { room: existing, resumed: true };
      leave(existing, key);
    }
    let code = randomCode();
    while (rooms.has(code)) code = randomCode();
    const room = {
      code,
      hostKey: key,
      createdAt: now(),
      lastActivity: now(),
      movieId: null,
      state: { seq: 1, paused: true, buffering: false, position: 0, rate: 1, at: now(), ended: false, audio: null, sub: null },
      members: new Map(),
      messages: [],
      membersTimer: 0,
      hostAwayTimer: 0,
    };
    addMember(room, { key, name, initials });
    rooms.set(code, room);
    log(`Theatre ${code} created by ${name}; ${rooms.size} open`);
    return { room, resumed: false };
  }

  function addMember(room, { key, name, initials }) {
    let m = room.members.get(key);
    if (!m) {
      m = {
        id: crypto.randomBytes(6).toString('hex'),
        key,
        name,
        initials,
        hue: hueFor(key),
        joinedAt: now(),
        lastSeen: now(),
        disconnectedAt: 0,
        connections: new Set(),
        status: 'idle',
        position: 0,
        mic: false,
        cam: false,
      };
      room.members.set(key, m);
    } else {
      m.name = name;
      m.initials = initials;
    }
    membership.set(key, room.code);
    touch(room);
    return m;
  }

  function join(code, { key, name, initials }) {
    const room = roomFor(code);
    if (!room) return { error: 'No theatre with that code. Check it with the host.', status: 404 };
    const current = roomOf(key);
    if (current && current !== room) {
      if (current.hostKey === key) return { error: 'You are hosting another theatre. End it first.', status: 409 };
      leave(current, key);
    }
    if (!room.members.has(key) && room.members.size >= MAX_MEMBERS) {
      return { error: 'This theatre is full.', status: 409 };
    }
    const wasMember = room.members.has(key);
    const member = addMember(room, { key, name, initials });
    if (!wasMember) {
      broadcast(room, 'joined', { member: serializeMember(member, room) });
      broadcastMembers(room);
      log(`Theatre ${room.code}: ${name} joined (${room.members.size})`);
    }
    return { room, member };
  }

  function leave(room, key) {
    const member = room.members.get(key);
    if (!member) return false;
    if (key === room.hostKey) {
      endRoom(room, 'host-left');
      return true;
    }
    for (const res of member.connections) {
      write(res, 'left', { you: true, serverNow: now() });
      try { res.end(); } catch { /* ignore */ }
    }
    member.connections.clear();
    room.members.delete(key);
    if (membership.get(key) === room.code) membership.delete(key);
    broadcast(room, 'left', { member: { id: member.id, name: member.name } });
    broadcastMembers(room);
    touch(room);
    log(`Theatre ${room.code}: ${member.name} left (${room.members.size})`);
    return true;
  }

  function end(room) { endRoom(room, 'ended'); }

  function setMovie(room, movieId) {
    room.movieId = movieId || null;
    // A new film always starts held at 0: members preload and the host's player releases
    // everyone together with its first real state report, so nobody starts early.
    room.state = {
      seq: room.state.seq + 1,
      paused: true,
      buffering: false,
      position: 0,
      rate: 1,
      at: now(),
      ended: false,
      audio: null,
      sub: null,
    };
    touch(room);
    broadcast(room, 'movie', { movieId: room.movieId, state: serializeState(room) });
    log(`Theatre ${room.code}: film ${movieId ? 'set' : 'cleared'}`);
  }

  function setState(room, patch, { except = null } = {}) {
    const prev = room.state;
    const next = {
      seq: prev.seq + 1,
      paused: patch.paused == null ? prev.paused : Boolean(patch.paused),
      buffering: patch.buffering == null ? prev.buffering : Boolean(patch.buffering),
      position: patch.position == null ? prev.position : clamp(patch.position, 0, 24 * 3600 * 7),
      rate: patch.rate == null ? prev.rate : clamp(patch.rate, 0.25, 4),
      at: now(),
      ended: Boolean(patch.ended),
      audio: patch.audio === undefined ? prev.audio : (patch.audio == null ? null : Math.trunc(Number(patch.audio))),
      sub: patch.sub === undefined ? prev.sub : (patch.sub == null ? null : Math.trunc(Number(patch.sub))),
    };
    room.state = next;
    touch(room);
    broadcast(room, 'state', { state: serializeState(room), reason: patch.reason || 'update' }, { except });
    return next;
  }

  function presence(room, key, { status, position, mic, cam } = {}) {
    const m = room.members.get(key);
    if (!m) return false;
    m.lastSeen = now();
    const allowed = ['idle', 'lobby', 'loading', 'watching', 'paused', 'buffering', 'syncing', 'blocked'];
    if (allowed.includes(status)) m.status = status;
    if (position != null) m.position = clamp(position, 0, 24 * 3600 * 7);
    if (typeof mic === 'boolean') m.mic = mic;
    if (typeof cam === 'boolean') m.cam = cam;
    touch(room);
    broadcastMembers(room);
    return true;
  }

  /** Chat: kept per room so late joiners see the conversation so far. */
  function chat(room, key, text) {
    const m = room.members.get(key);
    if (!m) return null;
    const clean = String(text || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, CHAT_MAX_CHARS);
    if (!clean) return null;
    const msg = {
      id: crypto.randomBytes(6).toString('hex'),
      from: { id: m.id, name: m.name, initials: m.initials, hue: m.hue, host: m.key === room.hostKey },
      text: clean,
      at: now(),
    };
    room.messages.push(msg);
    if (room.messages.length > CHAT_HISTORY) room.messages.splice(0, room.messages.length - CHAT_HISTORY);
    touch(room);
    broadcast(room, 'chat', { message: msg });
    return msg;
  }

  /**
   * WebRTC signalling relay: a member hands an offer / answer / ICE candidate to one other
   * member by id. The server never looks inside; it only checks both are in the room.
   */
  function signal(room, fromKey, toId, data) {
    const from = room.members.get(fromKey);
    if (!from) return false;
    const to = [...room.members.values()].find((m) => m.id === toId);
    if (!to) return false;
    const payload = { from: from.id, data, serverNow: now() };
    let delivered = false;
    for (const res of to.connections) {
      if (write(res, 'signal', payload)) delivered = true;
      else detach(room, to, res);
    }
    touch(room);
    return delivered;
  }

  /** Attach an SSE response for `key`; returns a detach function. */
  function subscribe(room, key, res) {
    const member = room.members.get(key);
    if (!member) return null;
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    // Pad the first frame so proxies that buffer small responses flush immediately.
    res.write(`:${' '.repeat(2048)}\nretry: 1500\n\n`);
    member.connections.add(res);
    member.lastSeen = now();
    member.disconnectedAt = 0;
    touch(room);
    write(res, 'hello', serializeRoom(room, key));
    if (member.key === room.hostKey) {
      clearTimeout(room.hostAwayTimer);
      broadcast(room, 'host', { connected: true }, { except: res });
    }
    broadcastMembers(room);
    const keepalive = setInterval(() => {
      try { res.write(`:ka ${now()}\n\n`); } catch { cleanup(); }
    }, HEARTBEAT_MS);
    let done = false;
    const cleanup = () => {
      if (done) return;
      done = true;
      clearInterval(keepalive);
      if (rooms.has(room.code) && room.members.has(key)) detach(room, member, res);
      else { try { res.end(); } catch { /* ignore */ } }
    };
    res.on('close', cleanup);
    res.on('error', cleanup);
    return cleanup;
  }

  // Sweeper: stale members fall off the list, abandoned rooms close.
  const sweeper = setInterval(() => {
    const t = now();
    for (const room of [...rooms.values()]) {
      let changed = false;
      for (const [key, m] of room.members) {
        if (key === room.hostKey) continue;
        if (m.connections.size === 0 && t - Math.max(m.lastSeen, m.disconnectedAt || 0) > MEMBER_STALE_MS) {
          room.members.delete(key);
          if (membership.get(key) === room.code) membership.delete(key);
          changed = true;
        }
      }
      if (changed) broadcastMembers(room);
      const anyConnected = [...room.members.values()].some((m) => m.connections.size > 0);
      if (!anyConnected && t - room.lastActivity > ROOM_IDLE_MS) endRoom(room, 'idle');
    }
  }, 15000);
  sweeper.unref?.();

  return {
    create,
    join,
    leave,
    end,
    setMovie,
    setState,
    presence,
    chat,
    signal,
    subscribe,
    roomFor,
    roomOf,
    serializeRoom,
    normalizeCode,
    isValidCode,
    count: () => rooms.size,
  };
}

module.exports = { createTheatre, normalizeCode, isValidCode, CODE_LENGTH };
