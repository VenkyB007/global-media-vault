'use strict';

/**
 * App sign-in handoff — how the Android WebView shells sign in with Google.
 *
 * Google refuses OAuth inside embedded WebViews, so the shells send Google sign-in out
 * to a Chrome Custom Tab. But the session cookie then lands in Chrome, not in the app,
 * and the app stays stuck on its login page. This closes the loop (PKCE-style):
 *
 *   1. App: random `verifier`, opens a Custom Tab on
 *        /app-auth/start?app=<id>&challenge=<base64url(sha256(verifier))>
 *      The server remembers {app, challenge} in a short-lived cookie in that browser.
 *   2. Browser: normal sign-in (Google or password). Afterwards /app-auth/finish mints a
 *      single-use code (2 min) bound to the email + challenge and sends the browser to
 *        intent://auth?code=…#Intent;scheme=<app scheme>;package=<app package>;end
 *   3. App: receives the code and POSTs code + verifier to /app-auth/exchange from inside
 *      the WebView. The server checks sha256(verifier) against the challenge and sets
 *      the session cookie in the WebView itself.
 *
 * Another app that registers the same URL scheme can catch the code but can't use it
 * without the verifier, which never leaves the real app. A code is burned on its first
 * redemption attempt, right or wrong.
 *
 * Shared file: the same module lives in cinewave/lib and passport/lib. Keep them identical.
 */

const crypto = require('crypto');

const COOKIE = 'app_handoff';
const CODE_TTL_MS = 2 * 60e3;
const HANDOFF_TTL_SEC = 10 * 60;
const CHALLENGE_RE = /^[A-Za-z0-9_-]{43}$/;
const VERIFIER_RE = /^[A-Za-z0-9_-]{43,128}$/;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function challengeOf(verifier) {
  return crypto.createHash('sha256').update(String(verifier)).digest('base64url');
}

/**
 * @param {{ apps: Record<string, { scheme: string, pkg: string, name: string }> }} opts
 *   The apps allowed to use the handoff, by id.
 */
function createAppHandoff({ apps }) {
  const codes = new Map(); // code -> { email, app, challenge, exp }

  const appFor = (id) => (Object.prototype.hasOwnProperty.call(apps, id) ? apps[id] : null);

  function sweep() {
    const now = Date.now();
    for (const [k, v] of codes) if (v.exp <= now) codes.delete(k);
    if (codes.size > 1000) codes.clear();
  }

  return {
    COOKIE,
    appFor,
    validChallenge: (c) => CHALLENGE_RE.test(String(c || '')),

    /** Set-Cookie value remembering the pending handoff in the sign-in browser. */
    startCookie(appId, challenge, { secure }) {
      // SameSite=None: Google's redirect-mode sign-in POSTs back cross-site, and the
      // server needs this cookie on that POST to know where to send the browser next.
      return [`${COOKIE}=${appId}.${challenge}`, 'Path=/', 'HttpOnly', secure ? 'SameSite=None' : 'SameSite=Lax',
        ...(secure ? ['Secure'] : []), `Max-Age=${HANDOFF_TTL_SEC}`].join('; ');
    },
    clearCookie({ secure }) {
      return [`${COOKIE}=`, 'Path=/', 'HttpOnly', secure ? 'SameSite=None' : 'SameSite=Lax', ...(secure ? ['Secure'] : []), 'Max-Age=0'].join('; ');
    },
    /** The pending handoff from the cookie value, or null. */
    parse(value) {
      const m = /^([a-z0-9-]+)\.([A-Za-z0-9_-]{43})$/.exec(String(value || ''));
      return m && appFor(m[1]) ? { app: m[1], challenge: m[2] } : null;
    },

    mint(email, app, challenge) {
      sweep();
      const code = crypto.randomBytes(32).toString('base64url');
      codes.set(code, { email, app, challenge, exp: Date.now() + CODE_TTL_MS });
      return code;
    },

    /** { email, app } for a good code + verifier; null otherwise. Burns the code either way. */
    redeem(code, verifier) {
      const key = String(code || '');
      const rec = codes.get(key);
      if (!rec) return null;
      codes.delete(key);
      if (rec.exp <= Date.now() || !VERIFIER_RE.test(String(verifier || ''))) return null;
      const a = Buffer.from(challengeOf(verifier));
      const b = Buffer.from(rec.challenge);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
      return { email: rec.email, app: rec.app };
    },

    /** Page shown in the browser after sign-in: jumps back into the app with the code. */
    returnPage(appId, code) {
      const app = appFor(appId);
      const q = `auth?code=${encodeURIComponent(code)}`;
      const intent = `intent://${q}#Intent;scheme=${app.scheme};package=${app.pkg};end`;
      const plain = `${app.scheme}://${q}`;
      // Chrome may block an automatic jump into an app; the button is the reliable path.
      return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer"><title>Back to ${esc(app.name)}</title>
<style>html{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:-apple-system,"Segoe UI",Roboto,sans-serif;background:#0b0b0d;color:#f5f5f7}
main{max-width:420px;padding:32px;text-align:center}h1{font-size:22px;margin:0 0 8px}p{opacity:.7;line-height:1.5;margin:0 0 24px}
a.btn{display:inline-block;padding:14px 28px;border-radius:999px;background:#fff;color:#0b0b0d;font-weight:600;text-decoration:none}</style></head>
<body><main><h1>You're signed in</h1><p>Returning to the ${esc(app.name)} app…</p>
<a class="btn" id="go" href="${esc(intent)}">Open ${esc(app.name)}</a></main>
<script>
  (function () {
    var intent = ${JSON.stringify(intent)};
    var plain = ${JSON.stringify(plain)};
    var isAndroidChrome = /Android/.test(navigator.userAgent) && /Chrome\\//.test(navigator.userAgent);
    if (!isAndroidChrome) document.getElementById('go').href = plain;
    setTimeout(function () { location.href = isAndroidChrome ? intent : plain; }, 50);
  })();
</script></body></html>`;
    },
  };
}

module.exports = { createAppHandoff, challengeOf };
