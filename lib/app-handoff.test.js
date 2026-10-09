'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createAppHandoff, challengeOf } = require('./app-handoff');

const apps = { cinewave: { scheme: 'cinewave', pkg: 'in.co.nikolatesla.cinewave', name: 'Cinewave' } };
const verifier = () => crypto.randomBytes(32).toString('base64url');

test('a code redeems once, with the right verifier', () => {
  const h = createAppHandoff({ apps });
  const v = verifier();
  const code = h.mint('a@b.co', 'cinewave', challengeOf(v));
  assert.deepEqual(h.redeem(code, v), { email: 'a@b.co', app: 'cinewave' });
  assert.equal(h.redeem(code, v), null, 'second use');
});

test('a wrong verifier fails and burns the code', () => {
  const h = createAppHandoff({ apps });
  const v = verifier();
  const code = h.mint('a@b.co', 'cinewave', challengeOf(v));
  assert.equal(h.redeem(code, verifier()), null);
  assert.equal(h.redeem(code, v), null, 'burned by the failed attempt');
});

test('junk verifiers and unknown codes are refused', () => {
  const h = createAppHandoff({ apps });
  const v = verifier();
  const code = h.mint('a@b.co', 'cinewave', challengeOf(v));
  assert.equal(h.redeem('nope', v), null);
  assert.equal(h.redeem(code, 'short'), null);
});

test('codes expire after two minutes', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_700_000_000_000 });
  const h = createAppHandoff({ apps });
  const v = verifier();
  const code = h.mint('a@b.co', 'cinewave', challengeOf(v));
  t.mock.timers.tick(2 * 60e3 + 1);
  assert.equal(h.redeem(code, v), null);
});

test('the start cookie only parses for known apps and well-formed challenges', () => {
  const h = createAppHandoff({ apps });
  const c = challengeOf(verifier());
  assert.ok(h.validChallenge(c));
  assert.ok(!h.validChallenge('x'.repeat(42)));
  assert.deepEqual(h.parse(`cinewave.${c}`), { app: 'cinewave', challenge: c });
  assert.equal(h.parse(`other.${c}`), null);
  assert.equal(h.parse('cinewave.short'), null);
  assert.match(h.startCookie('cinewave', c, { secure: true }), /SameSite=None; Secure/);
  assert.match(h.startCookie('cinewave', c, { secure: false }), /SameSite=Lax/);
});

test('the return page targets the app package and escapes nothing unsafe', () => {
  const h = createAppHandoff({ apps });
  const html = h.returnPage('cinewave', 'abc_DEF-123');
  assert.match(html, /intent:\/\/auth\?code=abc_DEF-123#Intent;scheme=cinewave;package=in\.co\.nikolatesla\.cinewave;end/);
  assert.match(html, /cinewave:\/\/auth\?code=abc_DEF-123/);
});
