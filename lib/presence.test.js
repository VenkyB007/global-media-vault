'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fsp = require('node:fs/promises');
const { createPresence, IDLE_MS, ACTIVE_MS, ONLINE_MS } = require('./presence');

const MIN = 60 * 1000;

function clock(start = 1_700_000_000_000) {
  let t = start;
  const now = () => t;
  now.tick = (ms) => { t += ms; return t; };
  now.set = (ms) => { t = ms; return t; };
  return now;
}

test('activity within the idle window accumulates; a longer gap starts a new run', () => {
  const now = clock();
  const p = createPresence({ now });
  const me = { key: 'a@x.io', email: 'a@x.io', ip: '1.2.3.4' };

  p.touch(me, '/api/media');
  now.tick(1 * MIN);
  p.touch(me, '/hls/abc/session');
  now.tick(2 * MIN);
  p.touch(me, '/api/progress');

  let [u] = p.snapshot().users;
  assert.equal(u.status, 'active');
  assert.equal(u.totalMs, 3 * MIN);
  assert.equal(u.todayMs, 3 * MIN);
  assert.equal(u.currentRunMs, 3 * MIN);
  assert.equal(u.runs, 1);

  now.tick(IDLE_MS + 1);
  p.touch(me, '/api/media');
  [u] = p.snapshot().users;
  assert.equal(u.totalMs, 3 * MIN, 'the idle gap is not counted');
  assert.equal(u.runs, 2);
  assert.equal(u.currentRunMs, 0);
});

test('heartbeats keep a user online but never count as activity', () => {
  const now = clock();
  const p = createPresence({ now });
  const me = { key: 'b@x.io', email: 'b@x.io' };

  p.touch(me, '/api/media');
  now.tick(ACTIVE_MS + 1);
  p.touch(me, '/api/updates');

  const [u] = p.snapshot().users;
  assert.equal(u.status, 'idle');
  assert.equal(u.totalMs, 0);
  assert.equal(u.currentRunMs, 0, 'a heartbeat does not extend the run');

  now.tick(ONLINE_MS + 1);
  assert.equal(p.snapshot().users[0].status, 'offline');
});

test('snapshot orders active, then idle, then offline, newest first within a band', () => {
  const now = clock();
  const p = createPresence({ now });
  p.touch({ key: 'old@x.io', email: 'old@x.io' }, '/api/media');
  now.tick(ACTIVE_MS + ONLINE_MS + 10);
  p.touch({ key: 'idle@x.io', email: 'idle@x.io' }, '/api/media');
  now.tick(ACTIVE_MS + 1);
  p.touch({ key: 'idle@x.io', email: 'idle@x.io' }, '/api/updates');
  p.touch({ key: 'new@x.io', email: 'new@x.io' }, '/api/media');

  assert.deepEqual(p.snapshot().users.map((u) => `${u.email}:${u.status}`), [
    'new@x.io:active',
    'idle@x.io:idle',
    'old@x.io:offline',
  ]);
});

test('totals survive a round trip through disk; runs do not', async () => {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'cinewave-presence-'));
  try {
    const now = clock();
    const a = createPresence({ dataDir: dir, now, flushMs: 0 });
    await a.load();
    const me = { key: 'c@x.io', email: 'c@x.io' };
    a.touch(me, '/api/media');
    now.tick(2 * MIN);
    a.touch(me, '/api/media');
    await a.close();

    const b = createPresence({ dataDir: dir, now, flushMs: 0 });
    await b.load();
    const [u] = b.snapshot().users;
    assert.equal(u.email, 'c@x.io');
    assert.equal(u.totalMs, 2 * MIN);
    assert.equal(u.currentRunMs, 0, 'a restart ends every run');

    // Picking up again inside the idle window resumes the run from the last activity.
    now.tick(1 * MIN);
    b.touch(me, '/api/media');
    assert.equal(b.snapshot().users[0].totalMs, 3 * MIN);
    assert.equal(b.snapshot().users[0].currentRunMs, 1 * MIN);
    await b.close();
  } finally {
    await fsp.rm(dir, { recursive: true, force: true });
  }
});

test('an engaged ping counts as activity; a plain ping and a leave do not', () => {
  const now = clock();
  const p = createPresence({ now });
  const me = { key: 'd@x.io', email: 'd@x.io' };

  p.touch(me, '/api/presence/ping');
  assert.equal(p.snapshot().users[0].status, 'idle');

  p.touch(me, '/api/presence/ping', { activity: true });
  now.tick(30 * 1000);
  p.touch(me, '/api/presence/ping', { activity: true });
  let [u] = p.snapshot().users;
  assert.equal(u.status, 'active');
  assert.equal(u.totalMs, 30 * 1000);

  p.leave(me);
  [u] = p.snapshot().users;
  assert.equal(u.status, 'offline', 'pagehide is offline immediately');
  assert.equal(u.currentRunMs, 0);

  now.tick(1000);
  p.touch(me, '/api/media');
  assert.equal(p.snapshot().users[0].status, 'active', 'coming back reverses the leave');
});

test('a corrupt file is ignored rather than fatal', async () => {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'cinewave-presence-'));
  try {
    await fsp.writeFile(path.join(dir, 'presence.json'), '{not json');
    const p = createPresence({ dataDir: dir, now: clock() });
    await p.load();
    assert.equal(p.size, 0);
  } finally {
    await fsp.rm(dir, { recursive: true, force: true });
  }
});
