const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const { execFile } = require('node:child_process');
const { ZipArchive } = require('archiver');
const telegramBot = require('./telegram-bot');

const ROOT = __dirname;
const DATA = path.join(ROOT, 'data');
const UPLOADS = path.join(DATA, 'uploads');
const ALBUM_FILES = path.join(UPLOADS, 'albums');
const THUMBS = path.join(DATA, 'thumbs');
const SEEK_PREVIEWS = path.join(DATA, 'seek-previews');
const DB = path.join(DATA, 'media.json');
const ALBUMS_DB = path.join(DATA, 'albums.json');
const SETTINGS = path.join(DATA, 'settings.json');
const ENGAGEMENT = path.join(DATA, 'engagement.json');
const KNOWN_MOVIES = path.join(DATA, 'known-movies.json');
const ALLOWLIST = path.join(ROOT, 'allowed-ips.json');
const ADMINLIST = path.join(ROOT, 'admin-ips.json');
const ACCESS_DB = path.join(DATA, 'access.json');
const ACCESS_FEATURES = ['delete', 'folder', 'email', 'telegram'];
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_BYTES = Number(process.env.MAX_UPLOAD_MB || 250) * 1024 * 1024;
const MAX_ZIP_BYTES = Number(process.env.MAX_ZIP_MB || 2048) * 1024 * 1024;
const MAX_ZIP_FILES = 200;
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';
/** `ip` = allowlist; `cloudflare` = Access JWT; `password` = in-app email + password. */
function parseAuthMode(raw) {
  const mode = String(raw || 'ip').toLowerCase();
  if (mode === 'cloudflare') return 'cloudflare';
  if (mode === 'password' || mode === 'local') return 'password';
  return 'ip';
}
const AUTH_MODE = parseAuthMode(process.env.AUTH_MODE);
const CF_ACCESS_TEAM_DOMAIN = String(process.env.CF_ACCESS_TEAM_DOMAIN || '').trim().replace(/\/$/, '');
const CF_ACCESS_AUD = String(process.env.CF_ACCESS_AUD || '').trim();
const SESSION_COOKIE = 'cinewave_session';
const SESSION_TTL_SEC = 14 * 24 * 60 * 60;
const MIN_PASSWORD_LENGTH = 8;
const SESSION_SECRET_FILE = path.join(DATA, 'session-secret');
let sessionSecretCache = String(process.env.SESSION_SECRET || '').trim();
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
/** Max concurrent on-demand HLS ffmpeg jobs (home vault default: 1). */
const HLS_MAX_SESSIONS = Math.max(1, Number(process.env.HLS_MAX_SESSIONS || 1) || 1);
/** Optional force: copy | libx264 | h264_nvenc | h264_amf | h264_qsv */
const HLS_VIDEO_ENCODER = String(process.env.HLS_VIDEO_ENCODER || '').trim().toLowerCase();
/** Netflix-style storyboard: seek-sampled tiles packed into one JPEG sprite sheet. */
const SEEK_SPRITE_TARGET = 60;
const SEEK_SPRITE_COLS = 10;
const SEEK_SPRITE_TILE_W = 160;
const SEEK_SPRITE_TILE_H = 90;
const SEEK_SPRITE_MIN_INTERVAL = 10; // seconds between tiles
const SEEK_FRAME_INTERVAL = 2; // on-demand hover frame bucket (seconds)
const SEEK_FRAME_CONCURRENCY = 3;
const ACCEPTED = new Set([
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'image/heic-sequence',
  'video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v', 'video/3gpp', 'video/3gpp2',
  'video/x-matroska', 'video/x-msvideo',
  'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/x-m4a', 'audio/aac', 'audio/x-caf',
  'application/pdf',
]);
const EXTENSIONS = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp',
  'image/heic': '.heic', 'image/heif': '.heif', 'image/heic-sequence': '.heic',
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/x-matroska': '.mkv', 'video/quicktime': '.mov',
  'video/x-msvideo': '.avi', 'video/x-m4v': '.m4v', 'video/3gpp': '.3gp', 'video/3gpp2': '.3g2',
  'audio/mpeg': '.mp3', 'audio/mp4': '.m4a', 'audio/wav': '.wav', 'audio/ogg': '.ogg',
  'audio/x-m4a': '.m4a', 'audio/aac': '.aac', 'audio/x-caf': '.caf',
  'application/pdf': '.pdf',
};
const EXT_TO_MIME = {
  ...Object.fromEntries(Object.entries(EXTENSIONS).map(([mime, ext]) => [ext, mime])),
  // Prefer primary types when multiple mimes share an extension.
  '.heic': 'image/heic',
  '.heif': 'image/heif',
  '.m4a': 'audio/mp4',
  '.3gp': 'video/3gpp',
};
const HLS_DIR = path.join(DATA, 'hls');
const thumbJobs = new Map();
const seekSpriteJobs = new Map();
const seekFrameJobs = new Map();
let ffmpegAvailable = null;

async function ensureData() {
  await fsp.mkdir(UPLOADS, { recursive: true });
  await fsp.mkdir(ALBUM_FILES, { recursive: true });
  await fsp.mkdir(THUMBS, { recursive: true });
  await fsp.mkdir(SEEK_PREVIEWS, { recursive: true });
  await fsp.mkdir(HLS_DIR, { recursive: true });
  try { await fsp.access(DB); } catch { await fsp.writeFile(DB, '[]\n'); }
  try { await fsp.access(ALBUMS_DB); } catch { await fsp.writeFile(ALBUMS_DB, '[]\n'); }
  try { await fsp.access(SETTINGS); } catch { await fsp.writeFile(SETTINGS, '{"sharedFolder":""}\n'); }
  try { await fsp.access(ENGAGEMENT); } catch { await fsp.writeFile(ENGAGEMENT, '{}\n'); }
  try { await fsp.access(ACCESS_DB); } catch { await fsp.writeFile(ACCESS_DB, '{"admins":[],"guests":[],"pending":[],"grants":{},"passwords":{}}\n'); }
  if (AUTH_MODE === 'password') await getSessionSecret();
}
async function getMedia() { return JSON.parse(await fsp.readFile(DB, 'utf8')); }
async function saveMedia(media) { await fsp.writeFile(DB, JSON.stringify(media, null, 2) + '\n'); }
async function getAlbums() { return JSON.parse(await fsp.readFile(ALBUMS_DB, 'utf8')); }
async function saveAlbums(albums) { await fsp.writeFile(ALBUMS_DB, JSON.stringify(albums, null, 2) + '\n'); }
function mergeNotifyEmail(current, incoming) {
  if (incoming === null) return undefined;
  if (incoming === undefined) return current;
  const cur = current && typeof current === 'object' ? current : {};
  const next = { ...cur, ...incoming };
  if (incoming.smtp && typeof incoming.smtp === 'object') {
    next.smtp = { ...(cur.smtp || {}), ...incoming.smtp };
    const pass = incoming.smtp.pass;
    if (pass === undefined || pass === null || String(pass).trim() === '') {
      next.smtp.pass = cur.smtp?.pass || '';
    }
  }
  if (typeof incoming.to === 'string') {
    next.to = incoming.to.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
  } else if (Array.isArray(incoming.to)) {
    next.to = incoming.to.map((s) => String(s).trim()).filter(Boolean);
  }
  next.enabled = Boolean(next.enabled);
  return next;
}

function publicAdminSettings(settings) {
  const out = { ...settings };
  if (out.notifyEmail?.smtp) {
    const hasPass = Boolean(out.notifyEmail.smtp.pass || process.env.SMTP_PASS || process.env.SMTP_PASSWORD);
    out.notifyEmail = {
      ...out.notifyEmail,
      smtp: {
        ...out.notifyEmail.smtp,
        pass: '',
        hasPass,
      },
    };
  } else if (out.notifyEmail) {
    out.notifyEmail = {
      ...out.notifyEmail,
      smtp: {
        ...(out.notifyEmail.smtp || {}),
        pass: '',
        hasPass: Boolean(process.env.SMTP_PASS || process.env.SMTP_PASSWORD),
      },
    };
  }
  return out;
}

async function getSettings() { return JSON.parse(await fsp.readFile(SETTINGS, 'utf8')); }
async function saveSettings(settings) { await fsp.writeFile(SETTINGS, JSON.stringify(settings, null, 2) + '\n'); }
async function getEngagement() {
  try { return JSON.parse(await fsp.readFile(ENGAGEMENT, 'utf8')); }
  catch { return {}; }
}
async function saveEngagement(data) {
  await fsp.writeFile(ENGAGEMENT, JSON.stringify(data, null, 2) + '\n');
}
function engagementEntry(store, id) {
  if (!store[id]) store[id] = { views: 0, likes: [], dislikes: [] };
  if (!Array.isArray(store[id].likes)) store[id].likes = [];
  if (!Array.isArray(store[id].dislikes)) store[id].dislikes = [];
  if (typeof store[id].views !== 'number') store[id].views = 0;
  return store[id];
}
function summarizeEngagement(entry, viewerKey) {
  const likes = entry?.likes || [];
  const dislikes = entry?.dislikes || [];
  let myVote = null;
  if (likes.includes(viewerKey)) myVote = 'like';
  else if (dislikes.includes(viewerKey)) myVote = 'dislike';
  return {
    views: entry?.views || 0,
    likes: likes.length,
    dislikes: dislikes.length,
    myVote,
  };
}
async function recordView(id, viewerKey, rangeHeader) {
  // Only count a new open — not mid-file seeks / continued range requests.
  if (rangeHeader) {
    const m = String(rangeHeader).match(/bytes=(\d*)-/);
    if (m && m[1] !== '' && Number(m[1]) > 0) return null;
  }
  const store = await getEngagement();
  const entry = engagementEntry(store, id);
  entry.views += 1;
  await saveEngagement(store);
  return summarizeEngagement(entry, viewerKey);
}
async function castVote(id, viewerKey, vote) {
  const store = await getEngagement();
  const entry = engagementEntry(store, id);
  entry.likes = entry.likes.filter((x) => x !== viewerKey);
  entry.dislikes = entry.dislikes.filter((x) => x !== viewerKey);
  if (vote === 'like') entry.likes.push(viewerKey);
  if (vote === 'dislike') entry.dislikes.push(viewerKey);
  await saveEngagement(store);
  return summarizeEngagement(entry, viewerKey);
}
function normalizedIp(value) { return (value || '').replace(/^::ffff:/, '').split('%')[0]; }
function requestIp(req) {
  if (TRUST_PROXY) {
    const cfIp = req.headers['cf-connecting-ip'];
    if (cfIp) return normalizedIp(String(cfIp).split(',')[0].trim());
    const xff = req.headers['x-forwarded-for'];
    if (xff) return normalizedIp(String(xff).split(',')[0].trim());
  }
  return normalizedIp(req.socket.remoteAddress);
}
function ipv4Number(ip) {
  const p = ip.split('.');
  if (p.length !== 4 || p.some(x => !/^\d+$/.test(x) || Number(x) > 255)) return null;
  return p.reduce((n, x) => ((n << 8) >>> 0) + Number(x), 0);
}
function matchesRule(ip, rule) {
  rule = String(rule).trim();
  if (ip === rule) return true;
  const m = rule.match(/^(.+)\/(\d{1,2})$/);
  if (!m) return false;
  const address = ipv4Number(ip), network = ipv4Number(m[1]), bits = Number(m[2]);
  if (address === null || network === null || bits > 32) return false;
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return (address & mask) === (network & mask);
}
function allowed(ip) {
  try {
    const rules = getAllowlistSync();
    return Array.isArray(rules) && rules.some((rule) => matchesRule(ip, rule));
  } catch { return false; }
}

function getAllowlistSync() {
  const rules = JSON.parse(fs.readFileSync(ALLOWLIST, 'utf8'));
  return Array.isArray(rules) ? rules.map((rule) => String(rule).trim()).filter(Boolean) : [];
}

async function getAllowlist() {
  try {
    return getAllowlistSync();
  } catch {
    return [];
  }
}

async function saveAllowlist(rules) {
  await fsp.writeFile(ALLOWLIST, JSON.stringify(rules, null, 2) + '\n');
}

function isValidAllowRule(rule) {
  const value = String(rule || '').trim();
  if (!value) return false;
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(value)) return ipv4Number(value) !== null;
  const cidr = value.match(/^((\d{1,3}\.){3}\d{1,3})\/(\d{1,2})$/);
  if (cidr) {
    const bits = Number(cidr[3]);
    return ipv4Number(cidr[1]) !== null && bits >= 0 && bits <= 32;
  }
  // IPv6 / Tailscale-style addresses (and optional CIDR)
  if (value.includes(':')) {
    return /^[0-9a-fA-F:.]+(?:\/\d{1,3})?$/.test(value);
  }
  return false;
}

function parseAllowlistInput(raw) {
  const list = Array.isArray(raw)
    ? raw
    : String(raw || '').split(/[\n,;]+/);
  const rules = [];
  const seen = new Set();
  for (const entry of list) {
    const rule = String(entry).trim();
    if (!rule || seen.has(rule)) continue;
    if (!isValidAllowRule(rule)) {
      return { error: `Invalid IP or CIDR: ${rule}` };
    }
    seen.add(rule);
    rules.push(rule);
  }
  return { rules };
}

function configuredAdminIps() {
  try {
    const rules = JSON.parse(fs.readFileSync(ADMINLIST, 'utf8'));
    return Array.isArray(rules) ? rules.map((rule) => String(rule).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function normalizeIp(ip) {
  return String(ip || '').replace(/^::ffff:/i, '').split('%')[0];
}

function isLocalMachine(ip) { return ip === '127.0.0.1' || ip === '::1'; }

/** Superadmin host = this machine’s own addresses. */
function hostAddresses() {
  const addrs = new Set(['127.0.0.1', '::1']);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) {
      if (!net?.address || net.internal) continue;
      const raw = String(net.address);
      addrs.add(raw);
      if (raw.includes('%')) addrs.add(raw.split('%')[0]);
    }
  }
  return addrs;
}

/** True when the request comes from the vault PC itself (not a phone / other device). */
function isHostClient(ip) {
  const normalized = normalizeIp(ip);
  const hosts = hostAddresses();
  return hosts.has(ip) || hosts.has(normalized) || isLocalMachine(normalized);
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(value));
}

function normalizeSubject(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (raw.includes('@')) return normalizeEmail(raw);
  return normalizeIp(raw);
}

function isCloudflareAuth() {
  return AUTH_MODE === 'cloudflare';
}

function isPasswordAuth() {
  return AUTH_MODE === 'password';
}

/** Email-keyed Manage Access (Cloudflare Access JWT or in-app password). */
function isEmailAuth() {
  return isCloudflareAuth() || isPasswordAuth();
}

async function getSessionSecret() {
  if (sessionSecretCache) return sessionSecretCache;
  try {
    const existing = String(await fsp.readFile(SESSION_SECRET_FILE, 'utf8')).trim();
    if (existing) {
      sessionSecretCache = existing;
      return sessionSecretCache;
    }
  } catch {
    /* create below */
  }
  const generated = crypto.randomBytes(32).toString('hex');
  await fsp.mkdir(DATA, { recursive: true });
  await fsp.writeFile(SESSION_SECRET_FILE, `${generated}\n`, { mode: 0o600 });
  sessionSecretCache = generated;
  console.log('Generated data/session-secret for signed login cookies.');
  return sessionSecretCache;
}

function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  const out = {};
  for (const part of String(header).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
}

function appendSetCookie(res, value) {
  const prev = res.getHeader('Set-Cookie');
  if (!prev) {
    res.setHeader('Set-Cookie', value);
    return;
  }
  const list = Array.isArray(prev) ? prev.slice() : [String(prev)];
  list.push(value);
  res.setHeader('Set-Cookie', list);
}

function sessionCookieOptions(maxAgeSec) {
  const parts = ['Path=/', 'HttpOnly', 'SameSite=Lax'];
  if (TRUST_PROXY) parts.push('Secure');
  if (Number.isFinite(maxAgeSec)) parts.push(`Max-Age=${Math.max(0, Math.floor(maxAgeSec))}`);
  return parts.join('; ');
}

async function signSessionPayload(payload) {
  const secret = await getSessionSecret();
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

async function verifySessionToken(token) {
  if (!token || !String(token).includes('.')) return null;
  const [body, sig] = String(token).split('.');
  if (!body || !sig) return null;
  const secret = await getSessionSecret();
  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!payload || typeof payload !== 'object') return null;
  const email = normalizeEmail(payload.email);
  if (!isValidEmail(email)) return null;
  const exp = Number(payload.exp);
  if (!Number.isFinite(exp) || Math.floor(Date.now() / 1000) >= exp) return null;
  return { email, exp };
}

async function createSessionToken(email) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  return signSessionPayload({ email: normalizeEmail(email), exp });
}

function setSessionCookie(res, token) {
  appendSetCookie(res, `${SESSION_COOKIE}=${encodeURIComponent(token)}; ${sessionCookieOptions(SESSION_TTL_SEC)}`);
}

function clearSessionCookie(res) {
  appendSetCookie(res, `${SESSION_COOKIE}=; ${sessionCookieOptions(0)}`);
}

function scryptHashPassword(password) {
  const N = 16384;
  const r = 8;
  const p = 1;
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, 32, { N, r, p });
  return `scrypt$${N}$${r}$${p}$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

function verifyPasswordHash(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (![N, r, p].every((n) => Number.isFinite(n) && n > 0)) return false;
  let salt;
  let expected;
  try {
    salt = Buffer.from(parts[4], 'base64url');
    expected = Buffer.from(parts[5], 'base64url');
  } catch {
    return false;
  }
  if (!salt.length || !expected.length) return false;
  let actual;
  try {
    actual = crypto.scryptSync(String(password), salt, expected.length, { N, r, p });
  } catch {
    return false;
  }
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function validatePasswordStrength(password) {
  const value = String(password || '');
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (value.length > 200) return 'Password is too long.';
  return '';
}

function accessTeamOrigin() {
  if (!CF_ACCESS_TEAM_DOMAIN) return '';
  if (/^https?:\/\//i.test(CF_ACCESS_TEAM_DOMAIN)) return CF_ACCESS_TEAM_DOMAIN.replace(/\/$/, '');
  return `https://${CF_ACCESS_TEAM_DOMAIN}`;
}

let accessCertsCache = { fetchedAt: 0, keysByKid: new Map() };

function base64UrlToBuffer(value) {
  const padded = String(value || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
  return Buffer.from(padded + pad, 'base64');
}

async function getAccessPublicKeys() {
  const origin = accessTeamOrigin();
  if (!origin) throw new Error('CF_ACCESS_TEAM_DOMAIN is not configured.');
  const now = Date.now();
  if (accessCertsCache.keysByKid.size && now - accessCertsCache.fetchedAt < 60 * 60 * 1000) {
    return accessCertsCache.keysByKid;
  }
  const res = await fetch(`${origin}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`Could not fetch Access certs (${res.status}).`);
  const body = await res.json();
  const keysByKid = new Map();
  for (const jwk of body.keys || []) {
    if (!jwk?.kid) continue;
    try {
      keysByKid.set(jwk.kid, crypto.createPublicKey({ key: jwk, format: 'jwk' }));
    } catch {
      /* skip unusable key */
    }
  }
  if (!keysByKid.size) throw new Error('Access certs response contained no usable keys.');
  accessCertsCache = { fetchedAt: now, keysByKid };
  return keysByKid;
}

async function verifyAccessJwt(token) {
  if (!token || !CF_ACCESS_AUD) return null;
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, signatureB64] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(base64UrlToBuffer(headerB64).toString('utf8'));
    payload = JSON.parse(base64UrlToBuffer(payloadB64).toString('utf8'));
  } catch {
    return null;
  }
  if (header.alg !== 'RS256' || !header.kid) return null;

  let keysByKid;
  try {
    keysByKid = await getAccessPublicKeys();
  } catch (err) {
    console.warn(`Access JWT cert fetch failed: ${err.message}`);
    return null;
  }
  const key = keysByKid.get(header.kid);
  if (!key) {
    accessCertsCache = { fetchedAt: 0, keysByKid: new Map() };
    try {
      keysByKid = await getAccessPublicKeys();
    } catch {
      return null;
    }
  }
  const verifyKey = keysByKid.get(header.kid);
  if (!verifyKey) return null;

  const ok = crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${headerB64}.${payloadB64}`),
    verifyKey,
    base64UrlToBuffer(signatureB64),
  );
  if (!ok) return null;

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === 'number' && now >= payload.exp) return null;
  if (typeof payload.nbf === 'number' && now < payload.nbf) return null;

  const issuer = accessTeamOrigin();
  if (payload.iss && issuer && String(payload.iss).replace(/\/$/, '') !== issuer) return null;

  const aud = payload.aud;
  const audOk = Array.isArray(aud) ? aud.includes(CF_ACCESS_AUD) : aud === CF_ACCESS_AUD;
  if (!audOk) return null;

  return payload;
}

/**
 * @returns {Promise<{ kind: 'email'|'ip'|'denied', id?: string, email?: string|null, ip: string, host: boolean, reason?: string }>}
 */
async function resolveIdentity(req) {
  const ip = normalizeIp(requestIp(req));
  const host = isHostClient(ip);

  if (isPasswordAuth()) {
    if (host) {
      return { kind: 'ip', id: ip, email: null, ip, host: true };
    }
    const token = parseCookies(req)[SESSION_COOKIE];
    if (!token) {
      return { kind: 'denied', ip, host: false, reason: 'need_login' };
    }
    const session = await verifySessionToken(token);
    if (!session) {
      return { kind: 'denied', ip, host: false, reason: 'bad_session' };
    }
    return { kind: 'email', id: session.email, email: session.email, ip, host: false };
  }

  if (isCloudflareAuth()) {
    if (host) {
      return { kind: 'ip', id: ip, email: null, ip, host: true };
    }
    if (!CF_ACCESS_TEAM_DOMAIN || !CF_ACCESS_AUD) {
      return { kind: 'denied', ip, host: false, reason: 'cloudflare_access_not_configured' };
    }
    const token = req.headers['cf-access-jwt-assertion'];
    if (!token) {
      return { kind: 'denied', ip, host: false, reason: 'missing_access_jwt' };
    }
    const claims = await verifyAccessJwt(token);
    if (!claims) {
      return { kind: 'denied', ip, host: false, reason: 'invalid_access_jwt' };
    }
    const email = normalizeEmail(claims.email);
    if (!isValidEmail(email)) {
      return { kind: 'denied', ip, host: false, reason: 'missing_email' };
    }
    return { kind: 'email', id: email, email, ip, host: false };
  }

  return { kind: 'ip', id: ip, email: null, ip, host };
}

function viewerKey(identity) {
  if (!identity) return '';
  if (identity.email) return identity.email;
  return identity.ip || identity.id || '';
}

function emptyAccess() {
  return { admins: [], guests: [], pending: [], grants: {}, passwords: {} };
}

function normalizePasswordMap(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [key, value] of Object.entries(raw)) {
    const email = normalizeEmail(key);
    if (!isValidEmail(email)) continue;
    const hash = typeof value === 'string' ? value : value?.hash;
    if (!hash || typeof hash !== 'string') continue;
    out[email] = { hash };
  }
  return out;
}

function normalizePendingList(raw) {
  const out = [];
  const seen = new Set();
  if (!Array.isArray(raw)) return out;
  for (const item of raw) {
    const email = normalizeEmail(typeof item === 'string' ? item : item?.email);
    if (!isValidEmail(email) || seen.has(email)) continue;
    seen.add(email);
    const requestedAtRaw = typeof item === 'object' && item?.requestedAt ? String(item.requestedAt) : '';
    const requestedAt = Number.isFinite(Date.parse(requestedAtRaw))
      ? new Date(requestedAtRaw).toISOString()
      : new Date().toISOString();
    out.push({ email, requestedAt });
  }
  return out;
}

function isPendingEmail(email, access = getAccessSync()) {
  const key = normalizeEmail(email);
  return (access.pending || []).some((p) => p.email === key);
}

function upsertPendingRequest(access, email) {
  const key = normalizeEmail(email);
  if (!Array.isArray(access.pending)) access.pending = [];
  const existing = access.pending.find((p) => normalizeEmail(p.email || p) === key);
  if (existing) {
    if (typeof existing === 'object') existing.requestedAt = new Date().toISOString();
    return;
  }
  access.pending.push({ email: key, requestedAt: new Date().toISOString() });
}

function removePendingEmail(access, email) {
  const key = normalizeEmail(email);
  access.pending = (access.pending || []).filter((p) => normalizeEmail(p.email || p) !== key);
}

function getAccessSync() {
  try {
    const raw = JSON.parse(fs.readFileSync(ACCESS_DB, 'utf8'));
    const admins = Array.isArray(raw?.admins)
      ? raw.admins.map((x) => normalizeSubject(x)).filter(Boolean)
      : [];
    const guests = Array.isArray(raw?.guests)
      ? raw.guests.map((x) => normalizeSubject(x)).filter(Boolean)
      : [];
    const pending = normalizePendingList(raw?.pending);
    const grants = raw?.grants && typeof raw.grants === 'object' ? raw.grants : {};
    const passwords = normalizePasswordMap(raw?.passwords);
    return { admins: [...new Set(admins)], guests: [...new Set(guests)], pending, grants, passwords };
  } catch {
    return emptyAccess();
  }
}

async function getAccess() {
  return getAccessSync();
}

async function saveAccess(access) {
  const passwords = normalizePasswordMap(access.passwords);
  const clean = {
    admins: [...new Set((access.admins || []).map((x) => normalizeSubject(x)).filter(Boolean))],
    guests: [...new Set((access.guests || []).map((x) => normalizeSubject(x)).filter(Boolean))],
    pending: normalizePendingList(access.pending),
    grants: access.grants && typeof access.grants === 'object' ? access.grants : {},
    passwords,
  };
  // Guests should not also be listed as admins.
  clean.guests = clean.guests.filter((g) => !clean.admins.includes(g));
  // Approved / admin emails should not linger in pending.
  clean.pending = clean.pending.filter((p) => !clean.admins.includes(p.email) && !clean.guests.includes(p.email));
  // Keep password hashes for admins, guests, and pending requests.
  const keep = new Set([
    ...clean.admins,
    ...clean.guests,
    ...clean.pending.map((p) => p.email),
  ]);
  for (const email of Object.keys(clean.passwords)) {
    if (!keep.has(email)) delete clean.passwords[email];
  }
  await fsp.writeFile(ACCESS_DB, JSON.stringify(clean, null, 2) + '\n');
  return clean;
}

function hasStoredPassword(email, access = getAccessSync()) {
  const key = normalizeEmail(email);
  return Boolean(access.passwords?.[key]?.hash);
}

function setStoredPassword(access, email, password) {
  const key = normalizeEmail(email);
  if (!access.passwords || typeof access.passwords !== 'object') access.passwords = {};
  access.passwords[key] = { hash: scryptHashPassword(password) };
}

function ipMatchesAny(ip, rules) {
  const normalized = normalizeIp(ip);
  return (rules || []).some((rule) => matchesRule(normalized, rule) || matchesRule(ip, rule));
}

function isSuperadminIp(ip) {
  const normalized = normalizeIp(ip);
  const hosts = hostAddresses();
  if (hosts.has(ip) || hosts.has(normalized) || isLocalMachine(normalized)) return true;
  return ipMatchesAny(normalized, configuredAdminIps());
}

function isSuperadmin(identity) {
  if (!identity || identity.kind === 'denied') return false;
  if (identity.host) return true;
  return isSuperadminIp(identity.ip);
}

function isPromotedAdmin(identity) {
  if (!identity || identity.kind === 'denied') return false;
  const access = getAccessSync();
  if (isEmailAuth() && identity.email) {
    return access.admins.includes(identity.email);
  }
  const normalized = normalizeIp(identity.ip);
  return access.admins.some((adminId) => adminId === normalized || matchesRule(normalized, adminId));
}

function isListedGuest(identity) {
  if (!identity || identity.kind === 'denied') return false;
  const access = getAccessSync();
  if (isEmailAuth() && identity.email) {
    // Strict: only emails explicitly on the guest list may enter the app.
    // Pending requests and grants-only leftovers must not grant access.
    return access.guests.includes(identity.email);
  }
  return allowed(identity.ip);
}

function isAuthorized(identity) {
  if (!identity || identity.kind === 'denied') return false;
  if (isSuperadmin(identity)) return true;
  if (isPromotedAdmin(identity)) return true;
  return isListedGuest(identity);
}

/** 'superadmin' | 'admin' | 'guest' | null */
function getRole(identity) {
  if (!identity || identity.kind === 'denied') return null;
  if (isSuperadmin(identity)) return 'superadmin';
  if (isPromotedAdmin(identity)) return 'admin';
  if (isListedGuest(identity)) return 'guest';
  return null;
}

/** Back-compat: elevated roles (superadmin or admin). */
function isAdmin(identity) {
  const role = getRole(identity);
  return role === 'superadmin' || role === 'admin';
}

function canManageAccess(identity) {
  return isAdmin(identity);
}

function canManageAdmins(identity) {
  return isSuperadmin(identity);
}

function grantValueActive(value, role) {
  if (value === true) return role === 'admin' || role === 'superadmin';
  if (typeof value === 'string' && value) {
    const until = Date.parse(value);
    return Number.isFinite(until) && until > Date.now();
  }
  return false;
}

function subjectKey(identity) {
  if (!identity) return '';
  if (isEmailAuth() && identity.email) return identity.email;
  return normalizeIp(identity.ip);
}

function hasPermission(identity, feature) {
  if (!ACCESS_FEATURES.includes(feature)) return false;
  const role = getRole(identity);
  if (role === 'superadmin') return true;
  if (role !== 'admin' && role !== 'guest') return false;
  const key = subjectKey(identity);
  const access = getAccessSync();
  const grants = access.grants[key] || {};
  return grantValueActive(grants[feature], role);
}

function permissionsFor(identity) {
  return Object.fromEntries(ACCESS_FEATURES.map((f) => [f, hasPermission(identity, f)]));
}

function publicGrantEntry(value, role) {
  if (role === 'admin') {
    return { enabled: value === true, until: null };
  }
  if (typeof value === 'string' && value) {
    const until = Date.parse(value);
    const active = Number.isFinite(until) && until > Date.now();
    return { enabled: active, until: active ? new Date(until).toISOString() : null };
  }
  return { enabled: false, until: null };
}

function publicGrantsForSubject(subject, role) {
  const key = normalizeSubject(subject);
  const access = getAccessSync();
  const raw = access.grants[key] || {};
  const out = {};
  for (const f of ACCESS_FEATURES) {
    out[f] = publicGrantEntry(raw[f], role);
  }
  return out;
}

function classifyAccessSubjects() {
  const access = getAccessSync();

  if (isEmailAuth()) {
    const adminSet = new Set(access.admins.filter((a) => a.includes('@')));
    const guests = [];
    for (const email of access.guests) {
      if (!email.includes('@') || adminSet.has(email)) continue;
      guests.push(email);
    }
    return {
      allowlist: [],
      admins: [...adminSet],
      guests,
      remainingForAdmin: guests.slice(),
    };
  }

  const allow = getAllowlistSync();
  const adminSet = new Set(access.admins.map(normalizeIp));
  const guests = [];
  for (const rule of allow) {
    const n = normalizeIp(rule);
    if (!n) continue;
    if (adminSet.has(n)) continue;
    if (isLocalMachine(n)) continue;
    if (configuredAdminIps().some((r) => normalizeIp(r) === n)) continue;
    guests.push(n);
  }
  const admins = access.admins
    .map(normalizeIp)
    .filter((a) => allow.some((rule) => matchesRule(a, rule) || normalizeIp(rule) === a));

  return {
    allowlist: allow,
    admins,
    guests,
    remainingForAdmin: guests.slice(),
  };
}

function subjectEntry(id, role) {
  const entry = {
    id,
    grants: publicGrantsForSubject(id, role),
  };
  if (id.includes('@')) {
    entry.email = id;
  } else {
    entry.ip = id;
  }
  // Back-compat for UI that still reads `.ip`
  if (!entry.ip) entry.ip = id;
  return entry;
}

async function buildAccessPayload(viewer) {
  const role = getRole(viewer);
  const lists = classifyAccessSubjects();
  const access = getAccessSync();
  const payload = {
    role,
    authMode: AUTH_MODE,
    yourIp: normalizeIp(viewer.ip),
    yourEmail: viewer.email || null,
    features: ACCESS_FEATURES,
    guests: lists.guests.map((id) => subjectEntry(id, 'guest')),
    pending: isEmailAuth()
      ? (access.pending || []).map((p) => ({
        email: p.email,
        id: p.email,
        requestedAt: p.requestedAt || null,
      }))
      : [],
  };
  if (role === 'superadmin') {
    payload.admins = lists.admins.map((id) => subjectEntry(id, 'admin'));
    payload.remainingForAdmin = lists.remainingForAdmin;
  }
  return payload;
}

function denyMessage(identity) {
  if (!identity || identity.kind !== 'denied') {
    const pending = isEmailAuth() && identity?.email && isPendingEmail(identity.email);
    return {
      error: pending
        ? 'Your access request is pending approval. An admin must approve you before you can use the vault.'
        : isEmailAuth()
          ? 'Your email is not on the guest or admin list.'
          : 'This IP address is not allowlisted.',
      ip: identity?.ip,
      email: identity?.email || null,
      authMode: AUTH_MODE,
      pendingApproval: Boolean(pending),
    };
  }
  const map = {
    cloudflare_access_not_configured: 'Cloudflare Access is not configured on the server (set CF_ACCESS_TEAM_DOMAIN and CF_ACCESS_AUD).',
    missing_access_jwt: 'Missing Cloudflare Access token. Open the vault through your Cloudflare hostname.',
    invalid_access_jwt: 'Invalid or expired Cloudflare Access token.',
    missing_email: 'Cloudflare Access token did not include an email.',
    need_login: 'Sign in with your email and password.',
    bad_session: 'Your session expired. Sign in again.',
  };
  return {
    error: map[identity.reason] || 'Access denied.',
    ip: identity.ip,
    authMode: AUTH_MODE,
    reason: identity.reason,
    needLogin: isPasswordAuth() && (identity.reason === 'need_login' || identity.reason === 'bad_session'),
  };
}

function sendRedirect(res, location) {
  res.writeHead(302, {
    Location: location,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end();
}

function wantsHtml(req) {
  const accept = String(req.headers.accept || '');
  return accept.includes('text/html');
}

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  res.end(Buffer.isBuffer(body) || typeof body === 'string' ? body : JSON.stringify(body));
}
function contentType(file) { return { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' }[path.extname(file)] || 'application/octet-stream'; }
async function serveFile(res, filename) { const content = await fsp.readFile(path.join(ROOT, 'public', filename)); send(res, 200, content, contentType(filename)); }

async function folderItems(folder) {
  if (!folder) return [];
  const root = path.resolve(folder); const found = [];
  async function walk(directory) {
    for (const entry of await fsp.readdir(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase(); const mime = EXT_TO_MIME[ext];
        if (mime) { const stat = await fsp.stat(full); found.push({ id: crypto.createHash('sha256').update(full).digest('hex').slice(0, 32), source: 'folder', file: full, name: path.relative(root, full), mime, size: stat.size, createdAt: stat.birthtime.toISOString() }); }
      }
    }
  }
  try { await walk(root); } catch (error) { console.warn(`Cannot read shared folder: ${error.message}`); }
  return found;
}
/** Drop upload/album DB rows whose files were deleted from disk. */
async function pruneMissingUploads() {
  const media = await getMedia();
  const kept = [];
  let removed = 0;
  for (const item of media) {
    try {
      await fsp.access(mediaFilePath(item));
      kept.push(item);
    } catch {
      removed += 1;
    }
  }
  if (removed) await saveMedia(kept);

  const albums = await getAlbums();
  const alive = [];
  let albumsRemoved = 0;
  for (const album of albums) {
    try {
      await fsp.access(path.join(ALBUM_FILES, album.id));
      alive.push(album);
    } catch {
      albumsRemoved += 1;
    }
  }
  if (albumsRemoved) await saveAlbums(alive);

  return kept;
}

async function pruneDeletedKnownMovies(currentIds) {
  const known = await getKnownMovies();
  if (!known.seeded) return;
  const set = new Set(currentIds);
  const before = known.ids || [];
  const surviving = before.filter((id) => set.has(id));
  if (surviving.length === before.length) return;
  await saveKnownMovies({ ids: surviving, seeded: true });
  console.log(`Pruned ${before.length - surviving.length} deleted movie(s) from known-movies.json`);
}

async function allMedia() {
  const settings = await getSettings();
  const folder = await folderItems(settings.sharedFolder);
  // Drop known-movies.json entries when files are deleted from the shared folder.
  pruneDeletedKnownMovies(folder.map((item) => item.id)).catch(() => {});
  return [...folder, ...await pruneMissingUploads()];
}

async function getKnownMovies() {
  try { return JSON.parse(await fsp.readFile(KNOWN_MOVIES, 'utf8')); }
  catch { return { ids: [], seeded: false }; }
}

async function saveKnownMovies(data) {
  await fsp.writeFile(KNOWN_MOVIES, JSON.stringify(data, null, 2) + '\n');
}

function movieDisplayName(item) {
  const parsed = parseMovieName(item.name);
  if (parsed?.title) return parsed.year ? `${parsed.title} (${parsed.year})` : parsed.title;
  return path.basename(item.name, path.extname(item.name));
}

const PASSWORD_RESETS_DB = path.join(DATA, 'password-resets.json');
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;
const forgotPasswordRate = new Map(); // email -> last request ms

function publicVaultOrigin(req) {
  try {
    const settings = JSON.parse(fs.readFileSync(SETTINGS, 'utf8'));
    const configured = String(settings?.notifyEmail?.vaultUrl || '').trim().replace(/\/$/, '');
    if (configured) return configured;
  } catch {
    /* ignore */
  }
  if (req?.headers?.host) {
    const proto = TRUST_PROXY || String(req.headers['x-forwarded-proto'] || '').includes('https')
      ? 'https'
      : 'http';
    return `${proto}://${req.headers.host}`.replace(/\/$/, '');
  }
  return `http://127.0.0.1:${PORT}`;
}

function emailTransportConfigured(notify) {
  const n = notify || {};
  if (process.env.RESEND_API_KEY || n.resendApiKey) return true;
  const smtp = n.smtp || {};
  const smtpUser = process.env.SMTP_USER || smtp.user || '';
  const smtpPass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || smtp.pass || '';
  return Boolean(smtp.host && smtpUser && smtpPass);
}

async function sendAppEmail({ to, subject, text, html, notify }) {
  const recipients = (Array.isArray(to) ? to : [to])
    .map((s) => String(s).trim())
    .filter(Boolean);
  if (!recipients.length) throw new Error('No email recipients.');

  const settings = notify ? { notifyEmail: notify } : await getSettings();
  const cfg = settings.notifyEmail || {};
  const resendApiKey = process.env.RESEND_API_KEY || cfg.resendApiKey || '';

  if (resendApiKey) {
    const from = cfg.from || 'Cinewave <onboarding@resend.dev>';
    for (const recipient of recipients) {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [recipient],
          subject,
          text,
          html,
        }),
      });
      if (!r.ok) {
        const body = await r.text();
        throw new Error(`Resend failed (${r.status}): ${body}`);
      }
    }
    return { via: 'resend', count: recipients.length };
  }

  const smtp = cfg.smtp || {};
  const smtpUser = process.env.SMTP_USER || smtp.user || '';
  const smtpPass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || smtp.pass || '';
  if (!smtp.host || !smtpUser || !smtpPass) {
    throw new Error('Email is not configured (set Resend or SMTP in Movie email alerts).');
  }

  let nodemailer;
  try {
    nodemailer = require('nodemailer');
  } catch {
    throw new Error('nodemailer is required for SMTP. Run: npm install');
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: Number(smtp.port || 587),
    secure: Boolean(smtp.secure),
    auth: { user: smtpUser, pass: smtpPass },
  });
  const from = cfg.from || smtpUser;
  for (const recipient of recipients) {
    await transporter.sendMail({
      from,
      to: recipient,
      subject,
      text,
      html,
    });
  }
  return { via: 'smtp', count: recipients.length };
}

async function getPasswordResets() {
  try {
    const raw = JSON.parse(await fsp.readFile(PASSWORD_RESETS_DB, 'utf8'));
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

async function savePasswordResets(map) {
  await fsp.writeFile(PASSWORD_RESETS_DB, JSON.stringify(map, null, 2) + '\n');
}

async function purgeExpiredPasswordResets(map) {
  const now = Date.now();
  let changed = false;
  for (const [tokenHash, entry] of Object.entries(map)) {
    if (!entry?.exp || entry.exp <= now) {
      delete map[tokenHash];
      changed = true;
    }
  }
  if (changed) await savePasswordResets(map);
  return map;
}

function hashResetToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

async function createPasswordResetToken(email) {
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashResetToken(token);
  const map = await purgeExpiredPasswordResets(await getPasswordResets());
  // One active reset per email.
  for (const [hash, entry] of Object.entries(map)) {
    if (entry?.email === email) delete map[hash];
  }
  map[tokenHash] = {
    email: normalizeEmail(email),
    exp: Date.now() + PASSWORD_RESET_TTL_MS,
  };
  await savePasswordResets(map);
  return token;
}

async function consumePasswordResetToken(token) {
  const tokenHash = hashResetToken(token);
  const map = await purgeExpiredPasswordResets(await getPasswordResets());
  const entry = map[tokenHash];
  if (!entry?.email) return null;
  delete map[tokenHash];
  await savePasswordResets(map);
  return normalizeEmail(entry.email);
}

async function sendMovieEmails(notify, movies) {
  const recipients = (Array.isArray(notify.to) ? notify.to : String(notify.to || '').split(','))
    .map((s) => String(s).trim())
    .filter(Boolean);
  if (!recipients.length) {
    console.warn('notifyEmail.to is empty — skipping movie email.');
    return;
  }

  const titles = movies.map(movieDisplayName);
  const subject = movies.length === 1
    ? `New movie: ${titles[0]}`
    : `${movies.length} new movies in Cinewave`;
  const vaultUrl = notify.vaultUrl || `http://127.0.0.1:${PORT}`;
  const text = [
    movies.length === 1 ? 'A new movie was added to Cinewave:' : 'New movies were added to Cinewave:',
    '',
    ...titles.map((t) => `• ${t}`),
    '',
    `Open the vault: ${vaultUrl}`,
  ].join('\n');
  const html = `
    <p>${movies.length === 1 ? 'A new movie was added to Cinewave:' : 'New movies were added to Cinewave:'}</p>
    <ul>${titles.map((t) => `<li>${t.replace(/</g, '&lt;')}</li>`).join('')}</ul>
    <p><a href="${vaultUrl}">Open Cinewave</a></p>
  `;

  try {
    const result = await sendAppEmail({
      to: recipients,
      subject,
      text,
      html,
      notify,
    });
    console.log(`Movie email sent via ${result.via} to ${result.count} recipient(s)`);
  } catch (err) {
    if (String(err.message || '').includes('not configured')) {
      console.warn('notifyEmail enabled but no SMTP password found (SMTP_PASS env or smtp.pass in settings).');
      return;
    }
    throw err;
  }
}

async function checkNewMoviesAndNotify() {
  try {
    const settings = await getSettings();
    const folder = settings.sharedFolder;
    if (!folder) return;

    const movies = await folderItems(folder);
    // Skip files that are still being downloaded (partial files from the Telegram bot).
    const completeMovies = movies.filter((item) => !telegramBot.isActiveDownloadPath(item.file));
    const currentIds = completeMovies.map((item) => item.id);
    const currentSet = new Set(currentIds);
    const known = await getKnownMovies();

    // First run: remember current library without emailing everyone.
    if (!known.seeded) {
      await saveKnownMovies({ ids: currentIds, seeded: true });
      console.log(`Movie email watcher seeded with ${currentIds.length} existing movie(s).`);
      return;
    }

    // Drop references for movies removed from the shared folder.
    const survivingKnown = (known.ids || []).filter((id) => currentSet.has(id));
    const knownSet = new Set(survivingKnown);
    const fresh = completeMovies.filter((item) => !knownSet.has(item.id));
    const removed = (known.ids || []).length - survivingKnown.length;
    if (removed > 0) {
      console.log(`Pruned ${removed} deleted movie(s) from known-movies.json`);
    }

    if (!fresh.length) {
      await saveKnownMovies({ ids: currentIds, seeded: true });
      return;
    }

    const notify = settings.notifyEmail || {};
    if (!notify.enabled) {
      console.log(`Detected ${fresh.length} new movie(s); email notify is disabled in settings.`);
      await saveKnownMovies({ ids: currentIds, seeded: true });
      return;
    }

    try {
      await sendMovieEmails(notify, fresh);
      await saveKnownMovies({ ids: currentIds, seeded: true });
    } catch (error) {
      // Keep deleted IDs pruned, but leave brand-new IDs unknown so email can retry.
      await saveKnownMovies({ ids: survivingKnown, seeded: true });
      throw error;
    }
  } catch (error) {
    console.warn(`Movie email notify failed: ${error.message}`);
  }
}

function startMovieEmailWatcher() {
  const minutes = Number(process.env.MOVIE_NOTIFY_MINUTES || 2);
  const ms = Math.max(1, minutes) * 60 * 1000;
  checkNewMoviesAndNotify().catch(() => {});
  setInterval(() => checkNewMoviesAndNotify().catch(() => {}), ms);
}

function cleanTitle(value) {
  return String(value || '')
    .replace(/[._]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Release-style movie names → { title, year }. Phone/camera clips return null. */
function parseMovieName(filename) {
  const base = path.basename(String(filename || ''), path.extname(filename));
  if (!base) return null;
  if (/^(VID_|IMG_|DSC_|MOV_|PXL_|RV_|Trim_|Screen[_-]?Recording|WhatsApp|Record_|YTDown)/i.test(base)) return null;

  let match = base.match(/^(.*?)[\s._-]*\((\d{4})\)/);
  if (match && cleanTitle(match[1]).length >= 2) {
    return { title: cleanTitle(match[1]), year: Number(match[2]) };
  }

  match = base.match(/^(.*?)[.\s_-](19\d{2}|20\d{2})(?=[.\s_-]|$)/);
  if (match && cleanTitle(match[1]).length >= 2) {
    const releaseHints = /[.\s_-](720p|1080p|1440p|2160p|4k|480p|bluray|blu-ray|bdrip|webrip|web-dl|webdl|hdtv|hdrip|dvdrip|x264|x265|h\.?264|h\.?265|hevc|hdr10|hdr|dv|remux|proper|repack|extended|directors?\.?cut|imax|atmos|dts|aac|10bit|web-rip|nf\.|amzn|dsnp)/i;
    const dotted = base.includes('.') && /[.\s_-](19\d{2}|20\d{2})[.\s_-]/.test(base);
    if (releaseHints.test(base) || dotted) {
      return { title: cleanTitle(match[1]), year: Number(match[2]) };
    }
  }

  // Anime / festival rips often omit the year but keep quality tags.
  if (/[.\s_-](720p|1080p|2160p|4k|webrip|web-dl|bluray|x265|x264|hevc)/i.test(base) && base.length > 24) {
    const stripped = sanitizeMovieTitle(cleanTitle(base
      .replace(/\[.*?\]/g, ' ')
      .replace(/[.\s_-](720p|1080p|1440p|2160p|4k|480p|bluray|blu-ray|bdrip|webrip|web-dl|webdl|web-rip|hdtv|hdrip|dvdrip|x264|x265|h\.?264|h\.?265|hevc|hdr10|hdr|dv|remux|proper|repack|extended|directors?\.?cut|imax|atmos|e-?ac3|ddp?5\.1|aac|10bit|dual|multi|eng|hindi|telugu).*$/i, '')));
    if (stripped.length >= 3) return { title: stripped, year: null };
  }

  // Theatrical anime / franchise files without scene tags (e.g. Demon Slayer Infinity Castle).
  if (/\b(demon\s*slayer|kimetsu|gekijouba|gekijouban|infinity\s*castle|jujutsu\s*kaisen|suzume|your\s*name)\b/i.test(base)) {
    return { title: sanitizeMovieTitle(cleanTitle(base)), year: null };
  }

  return null;
}

function sanitizeMovieTitle(title) {
  let t = String(title || '')
    .replace(/\bAKA\b.*$/i, '')
    .replace(/\bGekijouban?\b/gi, '')
    .replace(/\bGekijouba\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  // Stronger TMDB query for this franchise naming.
  if (/demon\s*slayer/i.test(t) && /infinity\s*castle/i.test(t)) {
    return 'Demon Slayer Kimetsu no Yaiba Infinity Castle';
  }
  return t;
}

function isMovieLike(name) {
  return Boolean(parseMovieName(name));
}

function runFfmpeg(args, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    execFile('ffmpeg', args, { windowsHide: true, timeout: timeoutMs }, (error, _stdout, stderr) => {
      if (error) {
        error.stderr = stderr;
        reject(error);
      } else resolve();
    });
  });
}

function runFfprobe(args) {
  return new Promise((resolve, reject) => {
    execFile('ffprobe', args, { windowsHide: true, timeout: 60000 }, (error, stdout) => {
      if (error) reject(error);
      else resolve(stdout);
    });
  });
}

async function hasFfmpeg() {
  if (ffmpegAvailable !== null) return ffmpegAvailable;
  try {
    await new Promise((resolve, reject) => {
      execFile('ffmpeg', ['-version'], { windowsHide: true, timeout: 10000 }, (error) => error ? reject(error) : resolve());
    });
    ffmpegAvailable = true;
  } catch {
    ffmpegAvailable = false;
    console.warn('ffmpeg not found — video thumbnails disabled.');
  }
  return ffmpegAvailable;
}

function mediaFilePath(item) {
  if (item.source === 'folder') return item.file;
  if (item.albumId) return path.join(ALBUM_FILES, item.albumId, item.stored);
  return path.join(UPLOADS, item.stored);
}

function resolveMime(filename, headerMime) {
  const raw = String(headerMime || '').trim().toLowerCase();
  if (ACCEPTED.has(raw) && EXTENSIONS[raw]) return raw;
  const fromName = EXT_TO_MIME[path.extname(filename).toLowerCase()];
  if (fromName && ACCEPTED.has(fromName)) return fromName;
  // iOS / phones sometimes send empty or generic types — trust the extension.
  if (raw === 'image/jpg') return 'image/jpeg';
  if (raw === 'audio/x-m4a' || raw === 'audio/m4a') return 'audio/mp4';
  if ((!raw || raw === 'application/octet-stream' || raw === 'binary/octet-stream') && fromName) {
    return fromName;
  }
  return ACCEPTED.has(raw) ? raw : fromName || raw;
}

function normalizeAlbumName(name) {
  const cleaned = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  if (!cleaned) throw new Error('Folder name is required.');
  return cleaned;
}

async function createAlbum(name) {
  const albums = await getAlbums();
  const album = {
    id: crypto.randomUUID(),
    name: normalizeAlbumName(name),
    createdAt: new Date().toISOString(),
  };
  await fsp.mkdir(path.join(ALBUM_FILES, album.id), { recursive: true });
  albums.unshift(album);
  await saveAlbums(albums);
  return album;
}

async function albumStats() {
  await pruneMissingUploads();
  const albums = await getAlbums();
  const media = await getMedia();
  return albums.map((album) => ({
    ...album,
    count: media.filter((item) => item.albumId === album.id).length,
  }));
}

function thumbPathFor(id) {
  return path.join(THUMBS, `${id}.jpg`);
}

function thumbMetaPath(id) {
  return path.join(THUMBS, `${id}.meta.json`);
}

async function readThumbMeta(id) {
  try { return JSON.parse(await fsp.readFile(thumbMetaPath(id), 'utf8')); }
  catch { return null; }
}

async function writeThumbMeta(id, meta) {
  await fsp.writeFile(thumbMetaPath(id), JSON.stringify(meta, null, 2) + '\n');
}

async function findSidecarPoster(videoPath) {
  const dir = path.dirname(videoPath);
  const parent = path.dirname(dir);
  const base = path.basename(videoPath, path.extname(videoPath));
  const names = [
    'poster.jpg', 'poster.jpeg', 'poster.png', 'poster.webp',
    'cover.jpg', 'cover.jpeg', 'cover.png',
    'folder.jpg', 'Folder.jpg',
    `${base}-poster.jpg`, `${base}-poster.png`, `${base}.jpg`, `${base}-cover.jpg`,
  ];
  const dirs = [dir];
  // Plex/Jellyfin style: Movie Name (2024)/video.mkv + poster.jpg in same folder,
  // or sometimes assets one level up when files sit in a season/extras subfolder.
  if (parent && parent !== dir) dirs.push(parent);

  for (const folder of dirs) {
    for (const name of names) {
      // Avoid matching the video itself when looking for `${base}.jpg` only.
      if (name === `${base}.jpg` && folder !== dir) continue;
      const full = path.join(folder, name);
      try {
        const stat = await fsp.stat(full);
        if (stat.isFile() && stat.size > 512) return full;
      } catch { /* next */ }
    }
  }
  return null;
}

async function copyImageToThumb(sourcePath, dest) {
  const ext = path.extname(sourcePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') {
    await fsp.copyFile(sourcePath, dest);
    return true;
  }
  if (!(await hasFfmpeg())) return false;
  await runFfmpeg(['-y', '-i', sourcePath, '-frames:v', '1', '-q:v', '3', dest]);
  await fsp.access(dest);
  return true;
}

async function extractEmbeddedCover(source, dest) {
  if (!(await hasFfmpeg())) return false;
  try {
    const raw = await runFfprobe([
      '-v', 'quiet', '-print_format', 'json',
      '-show_streams', '-select_streams', 'v', source,
    ]);
    const data = JSON.parse(raw);
    const cover = (data.streams || []).find((s) => s.disposition && Number(s.disposition.attached_pic) === 1);
    if (!cover || cover.index === undefined) return false;
    await runFfmpeg(['-y', '-i', source, '-map', `0:${cover.index}`, '-frames:v', '1', '-q:v', '2', dest]);
    await fsp.access(dest);
    return true;
  } catch {
    return false;
  }
}

async function getTmdbKey() {
  if (TMDB_API_KEY) return TMDB_API_KEY;
  try {
    const settings = await getSettings();
    return String(settings.tmdbApiKey || '').trim();
  } catch {
    return '';
  }
}

async function fetchTmdbPoster(title, year) {
  const key = await getTmdbKey();
  if (!key || !title) return null;
  const queries = [sanitizeMovieTitle(title)];
  // Extra fallback: drop subtitle after colon / dash for stubborn filenames.
  const short = sanitizeMovieTitle(title).split(/[:\-–—]/)[0].trim();
  if (short && short.length >= 3 && short !== queries[0]) queries.push(short);

  try {
    for (const query of queries) {
      const search = new URL('https://api.themoviedb.org/3/search/movie');
      search.searchParams.set('api_key', key);
      search.searchParams.set('query', query);
      if (year) search.searchParams.set('year', String(year));
      let res = await fetch(search);
      if (!res.ok) continue;
      let data = await res.json();
      let hit = (data.results || []).find((r) => r.poster_path) || null;
      if (!hit && year) {
        search.searchParams.delete('year');
        res = await fetch(search);
        if (res.ok) {
          data = await res.json();
          hit = (data.results || []).find((r) => r.poster_path) || null;
        }
      }
      if (!hit) continue;
      const imgRes = await fetch(`https://image.tmdb.org/t/p/w500${hit.poster_path}`);
      if (!imgRes.ok) continue;
      return Buffer.from(await imgRes.arrayBuffer());
    }
    return null;
  } catch (error) {
    console.warn(`TMDB poster lookup failed for "${title}": ${error.message}`);
    return null;
  }
}

async function generateFrameThumb(source, dest) {
  if (!(await hasFfmpeg())) return false;
  const attempts = [
    ['-y', '-ss', '3', '-i', source, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '4', dest],
    ['-y', '-ss', '1', '-i', source, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '4', dest],
    ['-y', '-i', source, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '4', dest],
  ];
  for (const args of attempts) {
    try {
      await runFfmpeg(args);
      await fsp.access(dest);
      return true;
    } catch { /* try next */ }
  }
  return false;
}

async function tryMoviePoster(item, source, dest) {
  const parsed = parseMovieName(item.name);
  if (!parsed) return null;

  // 1) Explicit local poster files (Plex/Jellyfin style) win.
  const sidecar = await findSidecarPoster(source);
  if (sidecar) {
    try {
      if (await copyImageToThumb(sidecar, dest)) {
        return { style: 'poster', source: 'sidecar', title: parsed.title, year: parsed.year };
      }
    } catch { /* fall through */ }
  }

  // 2) Official artwork from TMDB (preferred over embedded covers —
  //    MKV "covers" are often release-group logos, not movie posters).
  const buffer = await fetchTmdbPoster(parsed.title, parsed.year);
  if (buffer && buffer.length > 512) {
    await fsp.writeFile(dest, buffer);
    return { style: 'poster', source: 'tmdb', title: parsed.title, year: parsed.year };
  }

  // 3) Embedded cover art only if TMDB has nothing.
  if (await extractEmbeddedCover(source, dest)) {
    return { style: 'poster', source: 'embedded', title: parsed.title, year: parsed.year };
  }

  return null;
}

async function generateThumb(item) {
  if (!item.mime.startsWith('video/')) return null;
  const source = mediaFilePath(item);
  const dest = thumbPathFor(item.id);
  const meta = await readThumbMeta(item.id);
  const movie = isMovieLike(item.name);

  try { await fsp.access(source); } catch { return null; }

  // Already have a real movie poster (skip release-group embeds if TMDB can replace them).
  if (meta?.style === 'poster') {
    const upgradeEmbedded = meta.source === 'embedded' && !meta.tmdbTried && Boolean(await getTmdbKey());
    if (!upgradeEmbedded) {
      try { await fsp.access(dest); return dest; } catch { /* regenerate */ }
    }
  }

  // Movie: try poster sources once (retry TMDB later if a key appears).
  const tmdbKey = await getTmdbKey();
  const shouldTryPoster = movie && meta?.style !== 'poster' && (
    !meta?.posterAttempted || (Boolean(tmdbKey) && !meta?.tmdbTried)
  );

  if (shouldTryPoster) {
    const posterMeta = await tryMoviePoster(item, source, dest);
    if (posterMeta) {
      await writeThumbMeta(item.id, { ...posterMeta, tmdbTried: Boolean(tmdbKey) });
      return dest;
    }
    // Remember we tried, then fall through to a frame grab.
    let keptFrame = false;
    try { await fsp.access(dest); keptFrame = true; } catch { /* none */ }
    if (!keptFrame) {
      if (await generateFrameThumb(source, dest)) {
        await writeThumbMeta(item.id, { style: 'frame', source: 'ffmpeg', posterAttempted: true, tmdbTried: Boolean(tmdbKey) });
        return dest;
      }
      await writeThumbMeta(item.id, { style: 'frame', source: 'none', posterAttempted: true, tmdbTried: Boolean(tmdbKey) });
      return null;
    }
    await writeThumbMeta(item.id, { style: 'frame', source: 'ffmpeg', posterAttempted: true, tmdbTried: Boolean(tmdbKey) });
    return dest;
  }

  try { await fsp.access(dest); return dest; } catch { /* generate frame */ }

  if (await generateFrameThumb(source, dest)) {
    await writeThumbMeta(item.id, { style: 'frame', source: 'ffmpeg', posterAttempted: movie });
    return dest;
  }
  console.warn(`Thumbnail failed for ${item.name}`);
  return null;
}

function ensureThumb(item) {
  if (!item?.mime) return Promise.resolve(null);
  const isVideo = item.mime.startsWith('video/');
  const isHeic = item.mime === 'image/heic' || item.mime === 'image/heif' || item.mime === 'image/heic-sequence';
  if (!isVideo && !isHeic) return Promise.resolve(null);
  if (thumbJobs.has(item.id)) return thumbJobs.get(item.id);
  const job = (async () => {
    if (isHeic) {
      const source = mediaFilePath(item);
      const dest = thumbPathFor(item.id);
      try { await fsp.access(dest); return dest; } catch { /* generate */ }
      if (!(await hasFfmpeg())) return null;
      try {
        await runFfmpeg(['-y', '-i', source, '-frames:v', '1', '-q:v', '3', dest]);
        await fsp.access(dest);
        await writeThumbMeta(item.id, { style: 'frame', source: 'ffmpeg-heic' });
        return dest;
      } catch {
        return null;
      }
    }
    return generateThumb(item);
  })().finally(() => thumbJobs.delete(item.id));
  thumbJobs.set(item.id, job);
  return job;
}

async function publicMediaItem(item, viewerKeyValue) {
  const store = await getEngagement();
  const out = {
    id: item.id,
    name: item.name,
    mime: item.mime,
    size: item.size,
    createdAt: item.createdAt,
    source: item.source === 'folder' ? 'folder' : 'upload',
    albumId: item.albumId || null,
    albumName: item.albumName || null,
    ...summarizeEngagement(store[item.id], viewerKeyValue),
  };
  if (item.mime.startsWith('video/')) {
    const meta = await readThumbMeta(item.id);
    const parsed = parseMovieName(item.name);
    if (meta?.style === 'poster') out.thumbStyle = 'poster';
    else if (meta?.posterAttempted) out.thumbStyle = 'frame';
    else out.thumbStyle = parsed ? 'poster' : 'frame';
    out.movieTitle = meta?.title || parsed?.title || undefined;
  }
  if (item.mime === 'image/heic' || item.mime === 'image/heif' || item.mime === 'image/heic-sequence') {
    out.thumbStyle = 'frame';
    out.needsThumb = true;
  }
  return out;
}

async function serveThumb(req, res, id) {
  const item = (await allMedia()).find((x) => x.id === id);
  if (!item) return send(res, 404, { error: 'Thumbnail not found.' });
  const dest = await ensureThumb(item);
  if (!dest) return send(res, 404, { error: 'Thumbnail unavailable.' });
  const meta = await readThumbMeta(item.id);
  const content = await fsp.readFile(dest);
  res.writeHead(200, {
    'Content-Type': 'image/jpeg',
    'Content-Length': content.length,
    'X-Content-Type-Options': 'nosniff',
    'X-Thumb-Style': meta?.style || 'frame',
    'Cache-Control': 'public, max-age=86400',
  });
  res.end(content);
}

function seekSpriteDir(id) {
  return path.join(SEEK_PREVIEWS, id);
}

function seekSpriteSheetPath(id) {
  return path.join(seekSpriteDir(id), 'sheet.jpg');
}

function seekSpriteMetaPath(id) {
  return path.join(seekSpriteDir(id), 'sprite.json');
}

async function readSeekSpriteMeta(id) {
  try {
    return JSON.parse(await fsp.readFile(seekSpriteMetaPath(id), 'utf8'));
  } catch {
    return null;
  }
}

async function writeSeekSpriteMeta(id, meta) {
  await fsp.mkdir(seekSpriteDir(id), { recursive: true });
  await fsp.writeFile(seekSpriteMetaPath(id), JSON.stringify(meta, null, 2) + '\n');
}

function publicSeekSpriteMeta(meta, id) {
  if (!meta?.ready) {
    return {
      ready: false,
      generating: Boolean(meta?.generating || seekSpriteJobs.has(id)),
      error: meta?.error || null,
    };
  }
  return {
    ready: true,
    generating: false,
    interval: meta.interval,
    columns: meta.columns,
    rows: meta.rows,
    tileWidth: meta.tileWidth,
    tileHeight: meta.tileHeight,
    count: meta.count,
    duration: meta.duration,
    url: `/seek-preview/${id}/sheet.jpg`,
  };
}

async function generateSeekSprite(item) {
  if (!item?.mime?.startsWith('video/')) return null;
  if (!(await hasFfmpeg())) return null;

  const source = mediaFilePath(item);
  let sourceStat;
  try { sourceStat = await fsp.stat(source); } catch { return null; }

  const existing = await readSeekSpriteMeta(item.id);
  const sheet = seekSpriteSheetPath(item.id);
  if (existing?.ready && existing.sourceMtime === sourceStat.mtimeMs) {
    try {
      await fsp.access(sheet);
      return existing;
    } catch { /* regenerate */ }
  }

  const tracks = await probeMediaTracks(source);
  const duration = Number(tracks.duration) || 0;
  if (!(duration > 1)) {
    const failed = { ready: false, generating: false, error: 'Unknown duration.' };
    await writeSeekSpriteMeta(item.id, failed);
    return failed;
  }

  const interval = Math.max(
    SEEK_SPRITE_MIN_INTERVAL,
    Math.ceil(duration / SEEK_SPRITE_TARGET),
  );
  const count = Math.max(1, Math.ceil(duration / interval));
  const columns = SEEK_SPRITE_COLS;
  const rows = Math.max(1, Math.ceil(count / columns));
  const tileW = SEEK_SPRITE_TILE_W;
  const tileH = SEEK_SPRITE_TILE_H;
  const dir = seekSpriteDir(item.id);
  const framesDir = path.join(dir, 'frames');

  await fsp.mkdir(framesDir, { recursive: true });
  await writeSeekSpriteMeta(item.id, {
    ready: false,
    generating: true,
    interval,
    columns,
    rows,
    tileWidth: tileW,
    tileHeight: tileH,
    count,
    duration,
    sourceMtime: sourceStat.mtimeMs,
  });

  const scaleVf = [
    `scale=${tileW}:${tileH}:force_original_aspect_ratio=decrease`,
    `pad=${tileW}:${tileH}:(ow-iw)/2:(oh-ih)/2`,
    'setsar=1',
  ].join(',');

  // Keyframe seeks (-ss before -i) — orders of magnitude faster than decoding the whole film.
  const extractOne = async (i) => {
    const t = Math.min(Math.max(0, duration - 0.25), i * interval);
    const framePath = path.join(framesDir, `f${String(i).padStart(4, '0')}.jpg`);
    try {
      await fsp.access(framePath);
      return framePath;
    } catch { /* generate */ }
    await runFfmpeg([
      '-y',
      '-ss', String(t),
      '-i', source,
      '-an', '-sn',
      '-frames:v', '1',
      '-vf', scaleVf,
      '-q:v', '5',
      framePath,
    ], 90000);
    await fsp.access(framePath);
    return framePath;
  };

  try {
    let next = 0;
    const workers = Array.from({ length: Math.min(SEEK_FRAME_CONCURRENCY, count) }, async () => {
      while (next < count) {
        const i = next;
        next += 1;
        await extractOne(i);
      }
    });
    await Promise.all(workers);

    await runFfmpeg([
      '-y',
      '-framerate', '1',
      '-i', path.join(framesDir, 'f%04d.jpg'),
      '-vf', `tile=${columns}x${rows}:padding=0:margin=0`,
      '-frames:v', '1',
      '-q:v', '5',
      sheet,
    ], 180000);
    await fsp.access(sheet);

    // Frames are only needed to build the sheet.
    try { await fsp.rm(framesDir, { recursive: true, force: true }); } catch { /* ignore */ }

    const meta = {
      ready: true,
      generating: false,
      interval,
      columns,
      rows,
      tileWidth: tileW,
      tileHeight: tileH,
      count,
      duration,
      sourceMtime: sourceStat.mtimeMs,
      createdAt: new Date().toISOString(),
    };
    await writeSeekSpriteMeta(item.id, meta);
    return meta;
  } catch (err) {
    const failed = {
      ready: false,
      generating: false,
      error: err?.message || 'Sprite generation failed.',
    };
    await writeSeekSpriteMeta(item.id, failed).catch(() => {});
    return failed;
  }
}

function ensureSeekSprite(item) {
  if (!item?.id || !item?.mime?.startsWith('video/')) return Promise.resolve(null);
  if (seekSpriteJobs.has(item.id)) return seekSpriteJobs.get(item.id);
  const job = generateSeekSprite(item).finally(() => seekSpriteJobs.delete(item.id));
  seekSpriteJobs.set(item.id, job);
  return job;
}

function seekFrameBucket(t) {
  const sec = Math.max(0, Number(t) || 0);
  return Math.floor(sec / SEEK_FRAME_INTERVAL) * SEEK_FRAME_INTERVAL;
}

function seekFramePath(id, bucket) {
  return path.join(SEEK_PREVIEWS, id, 'live', `${bucket}.jpg`);
}

async function ensureSeekPreviewFrame(item, t) {
  if (!item?.mime?.startsWith('video/')) return null;
  if (!(await hasFfmpeg())) return null;
  const bucket = seekFrameBucket(t);
  const key = `${item.id}:f:${bucket}`;
  if (seekFrameJobs.has(key)) return seekFrameJobs.get(key);

  const job = (async () => {
    const dest = seekFramePath(item.id, bucket);
    try {
      await fsp.access(dest);
      return dest;
    } catch { /* generate */ }

    const source = mediaFilePath(item);
    try { await fsp.access(source); } catch { return null; }
    await fsp.mkdir(path.dirname(dest), { recursive: true });

    const attempts = [
      ['-y', '-ss', String(bucket), '-i', source, '-an', '-sn', '-frames:v', '1', '-vf', 'scale=320:-2', '-q:v', '5', dest],
      ['-y', '-ss', String(Math.max(0, bucket - 1)), '-i', source, '-an', '-sn', '-frames:v', '1', '-vf', 'scale=320:-2', '-q:v', '5', dest],
    ];
    for (const args of attempts) {
      try {
        await runFfmpeg(args, 90000);
        await fsp.access(dest);
        return dest;
      } catch { /* try next */ }
    }
    return null;
  })().finally(() => seekFrameJobs.delete(key));

  seekFrameJobs.set(key, job);
  return job;
}

async function serveSeekPreviewMeta(req, res, id) {
  const item = (await allMedia()).find((x) => x.id === id);
  if (!item || !item.mime?.startsWith('video/')) {
    return send(res, 404, { error: 'Preview not found.' });
  }

  let meta = await readSeekSpriteMeta(id);
  const sheet = seekSpriteSheetPath(id);
  if (meta?.ready) {
    try {
      await fsp.access(sheet);
      return send(res, 200, publicSeekSpriteMeta(meta, id));
    } catch {
      meta = null;
    }
  }

  // Kick off background build (same model as Netflix: build once, scrub from cache forever).
  ensureSeekSprite(item).catch(() => {});
  meta = await readSeekSpriteMeta(id);
  return send(res, 200, publicSeekSpriteMeta(meta || { ready: false, generating: true }, id));
}

async function serveSeekPreviewSheet(req, res, id) {
  const item = (await allMedia()).find((x) => x.id === id);
  if (!item || !item.mime?.startsWith('video/')) {
    return send(res, 404, { error: 'Preview not found.' });
  }

  let meta = await readSeekSpriteMeta(id);
  const sheet = seekSpriteSheetPath(id);
  if (!meta?.ready) {
    meta = await ensureSeekSprite(item);
  }
  if (!meta?.ready) return send(res, 404, { error: 'Preview sheet not ready.' });

  try { await fsp.access(sheet); } catch {
    return send(res, 404, { error: 'Preview sheet missing.' });
  }

  const content = await fsp.readFile(sheet);
  res.writeHead(200, {
    'Content-Type': 'image/jpeg',
    'Content-Length': content.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=604800, immutable',
  });
  res.end(content);
}

async function serveSeekPreviewFrame(req, res, id) {
  const item = (await allMedia()).find((x) => x.id === id);
  if (!item || !item.mime?.startsWith('video/')) {
    return send(res, 404, { error: 'Preview not found.' });
  }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const t = Number(url.searchParams.get('t'));
  if (!Number.isFinite(t) || t < 0) return send(res, 400, { error: 'Invalid time.' });

  const dest = await ensureSeekPreviewFrame(item, t);
  if (!dest) return send(res, 404, { error: 'Preview unavailable.' });

  const content = await fsp.readFile(dest);
  res.writeHead(200, {
    'Content-Type': 'image/jpeg',
    'Content-Length': content.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=604800, immutable',
  });
  res.end(content);
}

function chooseFolder() {
  // Folder dialog runs on the Windows desktop that hosts node — not inside the browser.
  // Chrome/Edge on the same PC often keep focus, so the dialog opens behind the browser;
  // a TopMost owner + foreground nudge makes it visible (mobile clicks don't fight the PC browser).
  const script = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class MvFocus {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  public static void Force(IntPtr h) {
    ShowWindow(h, 9); // SW_RESTORE
    SetForegroundWindow(h);
  }
}
"@

$owner = New-Object System.Windows.Forms.Form
$owner.Text = 'Cinewave'
$owner.TopMost = $true
$owner.ShowInTaskbar = $true
$owner.FormBorderStyle = 'FixedDialog'
$owner.StartPosition = 'CenterScreen'
$owner.Size = New-Object System.Drawing.Size(420, 120)
$owner.MinimizeBox = $false
$owner.MaximizeBox = $false
$label = New-Object System.Windows.Forms.Label
$label.Text = 'Choose a folder in the next dialog…'
$label.AutoSize = $false
$label.Dock = 'Fill'
$label.TextAlign = 'MiddleCenter'
$label.Font = New-Object System.Drawing.Font('Segoe UI', 11)
$owner.Controls.Add($label)
$owner.Show()
$owner.Activate()
[MvFocus]::Force($owner.Handle)
Start-Sleep -Milliseconds 200

$dialog = New-Object System.Windows.Forms.FolderBrowserDialog
$dialog.Description = 'Choose the folder Cinewave should share'
$dialog.ShowNewFolderButton = $true
try { $dialog.UseDescriptionForTitle = $true } catch {}
$result = $dialog.ShowDialog($owner)
$path = ''
if ($result -eq [System.Windows.Forms.DialogResult]::OK -and $dialog.SelectedPath) {
  $path = $dialog.SelectedPath
}
$owner.Close()
$owner.Dispose()
if ($path) { [Console]::Out.Write($path) }
`;
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Normal', '-Command', script],
      { windowsHide: false, timeout: 180000 },
      (error, stdout, stderr) => {
        if (error) {
          const detail = String(stderr || error.message || 'Folder dialog failed').trim();
          reject(new Error(detail));
          return;
        }
        resolve(String(stdout || '').trim());
      },
    );
  });
}

function parseMultipart(req, buffer) {
  const match = (req.headers['content-type'] || '').match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  if (!match) throw new Error('Expected multipart form data.');
  const boundary = Buffer.from('--' + (match[1] || match[2]));
  const parts = []; let cursor = buffer.indexOf(boundary) + boundary.length + 2;
  while (cursor > boundary.length + 1 && cursor < buffer.length) {
    const next = buffer.indexOf(boundary, cursor); if (next < 0) break;
    const part = buffer.subarray(cursor, next - 2); const sep = part.indexOf(Buffer.from('\r\n\r\n'));
    if (sep > 0) parts.push({ headers: part.subarray(0, sep).toString('utf8'), data: part.subarray(sep + 4) });
    cursor = next + boundary.length + 2;
  }
  const file = parts.find(p => /name="file"/i.test(p.headers));
  const title = parts.find(p => /name="title"/i.test(p.headers));
  const albumId = parts.find(p => /name="albumId"/i.test(p.headers));
  if (!file) throw new Error('Choose a file to upload.');
  const filename = (file.headers.match(/filename="([^"]*)"/i) || [])[1] || 'upload';
  const headerMime = (file.headers.match(/Content-Type:\s*([^\r\n]+)/i) || [])[1] || 'application/octet-stream';
  return {
    file,
    filename: path.basename(filename),
    mime: resolveMime(filename, headerMime),
    title: title ? title.data.toString('utf8').trim().slice(0, 120) : '',
    albumId: albumId ? albumId.data.toString('utf8').trim() : '',
  };
}
async function readBody(req) { const chunks = []; let total = 0; for await (const c of req) { total += c.length; if (total > MAX_BYTES) throw new Error('Upload exceeds the configured size limit.'); chunks.push(c); } return Buffer.concat(chunks); }
async function upload(req, res, identity) {
  const parsed = parseMultipart(req, await readBody(req));
  if (!ACCEPTED.has(parsed.mime) || !EXTENSIONS[parsed.mime]) {
    return send(res, 415, { error: 'This file type is not allowed. Photos, videos, audio, and PDF from phones are supported.' });
  }
  if (!parsed.file.data.length) return send(res, 400, { error: 'The uploaded file is empty.' });

  let album = null;
  if (parsed.albumId) {
    album = (await getAlbums()).find((a) => a.id === parsed.albumId) || null;
    if (!album) return send(res, 400, { error: 'That folder was not found. Create it again and retry.' });
  }

  const id = crypto.randomUUID();
  const stored = id + EXTENSIONS[parsed.mime];
  const destDir = album ? path.join(ALBUM_FILES, album.id) : UPLOADS;
  await fsp.mkdir(destDir, { recursive: true });
  await fsp.writeFile(path.join(destDir, stored), parsed.file.data, { flag: 'wx' });

  const items = await getMedia();
  const item = {
    id,
    stored,
    name: parsed.title || parsed.filename,
    mime: parsed.mime,
    size: parsed.file.data.length,
    createdAt: new Date().toISOString(),
    albumId: album ? album.id : null,
    albumName: album ? album.name : null,
  };
  items.unshift(item);
  await saveMedia(items);
  ensureThumb(item).catch(() => {});
  send(res, 201, await publicMediaItem(item, viewerKey(identity)));
}
function safeFilename(name) {
  return String(name || 'file').replace(/["\\]/g, '').replace(/[/\\]/g, '_').trim() || 'file';
}

function uniqueZipName(name, used) {
  let finalName = safeFilename(name);
  if (!used.has(finalName)) {
    used.add(finalName);
    return finalName;
  }
  const ext = path.extname(finalName);
  const base = path.basename(finalName, ext) || 'file';
  let i = 1;
  while (used.has(`${base} (${i})${ext}`)) i += 1;
  finalName = `${base} (${i})${ext}`;
  used.add(finalName);
  return finalName;
}

async function serveDownloadZip(req, res) {
  const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
  const ids = Array.isArray(body.ids) ? body.ids.map(String).filter(Boolean) : [];
  if (!ids.length) return send(res, 400, { error: 'No files selected.' });
  if (ids.length > MAX_ZIP_FILES) {
    return send(res, 400, { error: `Too many files (max ${MAX_ZIP_FILES}).` });
  }

  const all = await allMedia();
  const items = [];
  for (const id of ids) {
    const item = all.find((x) => x.id === id);
    if (!item) return send(res, 404, { error: 'One or more files were not found.' });
    if (item.source === 'folder') return send(res, 403, { error: 'Movies cannot be downloaded.' });
    items.push(item);
  }

  let totalSize = 0;
  for (const item of items) {
    try {
      const stat = await fsp.stat(mediaFilePath(item));
      totalSize += stat.size;
    } catch {
      return send(res, 404, { error: `File unavailable: ${item.name}` });
    }
  }
  if (totalSize > MAX_ZIP_BYTES) {
    return send(res, 413, { error: 'Selection is too large for a ZIP download.' });
  }

  const zipLabel = safeFilename(body.name || 'cinewave').replace(/\s+/g, '-');
  const archive = new ZipArchive({ zlib: { level: 5 } });
  archive.on('error', (err) => {
    console.error('ZIP error:', err);
    if (!res.headersSent) send(res, 500, { error: 'Could not create ZIP.' });
    else res.destroy();
  });

  res.writeHead(200, {
    'Content-Type': 'application/zip',
    'Content-Disposition': `attachment; filename="${zipLabel}.zip"`,
    'X-Content-Type-Options': 'nosniff',
  });
  archive.pipe(res);

  const usedNames = new Set();
  for (const item of items) {
    archive.file(mediaFilePath(item), { name: uniqueZipName(item.name, usedNames) });
  }
  await archive.finalize();
}

// ---------- HLS transcoding (VLC-like browser playback) ----------
// Prefers stream-copy for H.264, GPU encode when re-encode is needed, soft libx264 fallback.
// Audio track is selectable via ?audio=N; subtitles are extracted as WebVTT.
const hlsSessions = new Map(); // `${itemId}:a${audioIndex}:s${start}` -> session
let hlsCleanupStarted = false;
let hlsVideoEncoder = null; // resolved encoder name or 'copy' preference handled per-file

async function ensureHlsDir() {
  await fsp.mkdir(HLS_DIR, { recursive: true });
}

function hlsSessionKey(itemId, audioIndex, startSec = 0) {
  const start = Math.max(0, Math.floor(Number(startSec) || 0));
  return `${itemId}:a${Number(audioIndex) || 0}:s${start}`;
}

async function listFfmpegEncoders() {
  return new Promise((resolve) => {
    execFile('ffmpeg', ['-hide_banner', '-encoders'], { windowsHide: true, timeout: 15000 }, (error, stdout) => {
      if (error) return resolve('');
      resolve(String(stdout || ''));
    });
  });
}

/** True when ffmpeg can actually open this encoder (listed ≠ working — e.g. outdated NVIDIA driver). */
async function probeVideoEncoder(encoderName) {
  if (!encoderName || encoderName === 'copy') return true;
  if (encoderName === 'libx264') return true;
  const args = [
    '-hide_banner',
    '-loglevel', 'error',
    '-f', 'lavfi',
    '-i', 'color=c=black:s=256x144:d=0.2',
    '-frames:v', '1',
    ...videoEncodeArgs(encoderName),
    '-f', 'null',
    '-',
  ];
  return new Promise((resolve) => {
    execFile('ffmpeg', args, { windowsHide: true, timeout: 25000 }, (error, _stdout, stderr) => {
      if (error) {
        const detail = String(stderr || error.message || '').split('\n').filter(Boolean).slice(-3).join(' | ');
        console.warn(`HLS encoder probe failed for ${encoderName}: ${detail || error.message}`);
        return resolve(false);
      }
      resolve(true);
    });
  });
}

async function detectHlsVideoEncoder() {
  if (hlsVideoEncoder !== null) return hlsVideoEncoder;
  if (HLS_VIDEO_ENCODER === 'libx264' || HLS_VIDEO_ENCODER === 'copy') {
    hlsVideoEncoder = 'libx264';
    return hlsVideoEncoder;
  }
  const preferred = ['h264_nvenc', 'h264_amf', 'h264_qsv'];
  if (HLS_VIDEO_ENCODER && preferred.includes(HLS_VIDEO_ENCODER)) {
    if (await probeVideoEncoder(HLS_VIDEO_ENCODER)) {
      hlsVideoEncoder = HLS_VIDEO_ENCODER;
      console.log(`HLS video encoder forced: ${hlsVideoEncoder}`);
      return hlsVideoEncoder;
    }
    console.warn(`Forced HLS_VIDEO_ENCODER=${HLS_VIDEO_ENCODER} is not usable; trying other encoders.`);
  }
  const listing = await listFfmpegEncoders();
  for (const name of preferred) {
    // ffmpeg -encoders lines look like " V..... h264_nvenc ..."
    if (!new RegExp(`\\b${name}\\b`).test(listing)) continue;
    if (await probeVideoEncoder(name)) {
      hlsVideoEncoder = name;
      console.log(`HLS video encoder: ${hlsVideoEncoder} (hardware)`);
      return hlsVideoEncoder;
    }
  }
  hlsVideoEncoder = 'libx264';
  console.log('HLS video encoder: libx264 (software, thread-capped)');
  return hlsVideoEncoder;
}

function markHlsEncoderBroken(encoderName, reason = '') {
  if (!encoderName || encoderName === 'libx264' || encoderName === 'copy') return;
  if (hlsVideoEncoder === encoderName) {
    hlsVideoEncoder = 'libx264';
    console.warn(`HLS encoder ${encoderName} failed at runtime${reason ? ` (${reason})` : ''}; falling back to libx264.`);
  }
}

function canCopyH264(codec) {
  return /^(h264|avc1|avc)$/i.test(String(codec || ''));
}

function canCopyAacStereo(track) {
  if (!track) return false;
  if (!/^(aac|mp4a)$/i.test(String(track.codec || ''))) return false;
  const ch = Number(track.channels) || 0;
  return ch > 0 && ch <= 2;
}

/**
 * AAC stereo encode filter. Avoid pan `<` renormalization: its coefficient sum
 * attenuates even true stereo (~-11 dB) and crushes 5.1 dialogue vs streaming apps.
 * Surround uses fixed ATSC/Dolby-style coeffs + soft limiter for peak safety.
 */
function buildAacStereoAudioFilter(track) {
  const ch = Number(track?.channels) || 0;
  if (ch <= 2) return null;
  return [
    'pan=stereo',
    'FL=FL+0.707*FC+0.707*BL+0.707*SL+0.5*LFE',
    'FR=FR+0.707*FC+0.707*BR+0.707*SR+0.5*LFE',
  ].join('|') + ',alimiter=limit=0.98:level=false:attack=5:release=50';
}

function isHdrVideo(video) {
  if (!video) return false;
  const trc = String(video.colorTransfer || '').toLowerCase();
  const prim = String(video.colorPrimaries || '').toLowerCase();
  const space = String(video.colorSpace || '').toLowerCase();
  const pix = String(video.pixFmt || '').toLowerCase();
  const is10bit = /p10|p012|p016|yuv420p10|yuv422p10|yuv444p10/.test(pix);
  if (/smpte2084|arib-std-b67|smpte428/.test(trc)) return true;
  // BT.2020 alone can still be SDR — only treat as HDR when paired with 10-bit.
  if (is10bit && (/bt2020/.test(prim) || /bt2020/.test(space))) return true;
  // Untagged UHD 10-bit remuxes are almost always HDR10.
  if ((Number(video.height) || 0) >= 2160 && is10bit) return true;
  return false;
}

/**
 * Browser HLS is SDR H.264. HDR sources must be tonemapped or colors look muddy/sepia.
 * Also cap at 1080p so a ~6–8 Mbps encode stays watchable.
 */
function buildVideoFilterChain(video) {
  const filters = [];
  const w = Number(video?.width) || 0;
  const h = Number(video?.height) || 0;
  const needsScale = w > 1920 || h > 1080;
  if (isHdrVideo(video)) {
    // Tonemap before downscale — resizing PQ/HLG first makes the picture look dim/muddy.
    // Reinhard keeps midtones brighter than hable+peak=100 on typical SDR displays.
    filters.push(
      'zscale=t=linear:npl=100',
      'format=gbrpf32le',
      'zscale=p=bt709',
      'tonemap=tonemap=reinhard:desat=0',
      'zscale=t=bt709:m=bt709:r=tv',
    );
  }
  if (needsScale) {
    filters.push("scale=w='min(1920,iw)':h='min(1080,ih)':force_original_aspect_ratio=decrease:flags=lanczos");
  }
  filters.push('format=yuv420p');
  return filters.join(',');
}

function videoEncodeArgs(encoderName, video = null) {
  const vf = buildVideoFilterChain(video);
  const commonOut = [
    '-vf', vf,
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-colorspace', 'bt709',
    // Keyframe every ~4s so HLS independent segments don't flicker/glitch.
    '-force_key_frames', 'expr:gte(t,n_forced*4)',
    '-g', '96',
    '-keyint_min', '96',
  ];

  if (encoderName === 'h264_nvenc') {
    return [
      '-c:v', 'h264_nvenc',
      '-preset', 'p5',
      '-rc', 'vbr',
      '-cq', '19',
      '-b:v', '0',
      '-maxrate', '8000k',
      '-bufsize', '16000k',
      '-profile:v', 'high',
      ...commonOut,
    ];
  }
  if (encoderName === 'h264_amf') {
    return [
      '-c:v', 'h264_amf',
      '-quality', 'quality',
      '-rc', 'vbr_latency',
      '-qp_i', '18',
      '-qp_p', '20',
      '-b:v', '6000k',
      '-maxrate', '8000k',
      '-bufsize', '16000k',
      '-profile:v', 'high',
      ...commonOut,
    ];
  }
  if (encoderName === 'h264_qsv') {
    return [
      '-c:v', 'h264_qsv',
      '-preset', 'medium',
      '-global_quality', '19',
      '-maxrate', '8000k',
      '-bufsize', '16000k',
      '-profile:v', 'high',
      ...commonOut,
    ];
  }
  // Software fallback — keep CPU from pinning all cores.
  return [
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '20',
    '-maxrate', '8000k',
    '-bufsize', '16000k',
    '-profile:v', 'high',
    '-level', '4.1',
    '-tune', 'film',
    '-x264-params', 'scenecut=0:keyint=96:min-keyint=96',
    '-threads', '2',
    ...commonOut,
  ];
}

async function enforceHlsSessionLimit(keepKey) {
  while (hlsSessions.size >= HLS_MAX_SESSIONS) {
    let victimKey = null;
    let oldest = Infinity;
    for (const [k, sess] of hlsSessions) {
      if (k === keepKey) continue;
      const stamp = sess.lastActive || sess.startedAt || 0;
      if (stamp < oldest) {
        oldest = stamp;
        victimKey = k;
      }
    }
    if (!victimKey) break;
    const sess = hlsSessions.get(victimKey);
    hlsSessions.delete(victimKey);
    if (!sess) continue;
    try { sess.child.kill(); } catch { /* ignore */ }
    fsp.rm(sess.dir, { recursive: true, force: true }).catch(() => {});
  }
}

const TRACK_LANG_NAMES = {
  eng: 'English', en: 'English',
  hin: 'Hindi', hi: 'Hindi',
  tel: 'Telugu', te: 'Telugu',
  tam: 'Tamil', ta: 'Tamil',
  kan: 'Kannada', kn: 'Kannada',
  mal: 'Malayalam', ml: 'Malayalam',
  mar: 'Marathi', mr: 'Marathi',
  ben: 'Bengali', bn: 'Bengali',
  spa: 'Spanish', es: 'Spanish',
  fre: 'French', fra: 'French', fr: 'French',
  ger: 'German', deu: 'German', de: 'German',
  ita: 'Italian', it: 'Italian',
  por: 'Portuguese', pt: 'Portuguese',
  rus: 'Russian', ru: 'Russian',
  jpn: 'Japanese', ja: 'Japanese',
  kor: 'Korean', ko: 'Korean',
  chi: 'Chinese', zho: 'Chinese', zh: 'Chinese',
  ara: 'Arabic', ar: 'Arabic',
  und: 'Unknown',
};

function trackLangName(code) {
  const key = String(code || '').trim().toLowerCase();
  if (!key || key === 'und') return '';
  return TRACK_LANG_NAMES[key] || key.toUpperCase();
}

function channelLayoutLabel(channels, layout) {
  const n = Number(channels) || 0;
  const lay = String(layout || '').toLowerCase();
  if (lay.includes('7.1') || n === 8) return '7.1';
  if (lay.includes('5.1') || n === 6) return '5.1';
  if (n === 1) return 'Mono';
  if (n === 2) return 'Stereo';
  if (n > 2) return `${n}ch`;
  return '';
}

function friendlyAudioLabel(stream, aIdx, isDefault) {
  const tags = stream.tags || {};
  const lang = trackLangName(tags.language || tags.LANGUAGE || '');
  const title = String(tags.title || tags.TITLE || '').trim();
  const layout = channelLayoutLabel(stream.channels, stream.channel_layout);
  let base = lang;
  if (!base) {
    const hit = title.match(/\b(English|Hindi|Telugu|Tamil|Kannada|Malayalam|Spanish|French|German|Japanese|Korean|Chinese|Arabic)\b/i);
    base = hit ? hit[1] : (title ? title.split(/[~\-|]/)[0].trim().slice(0, 40) : `Audio ${aIdx + 1}`);
  }
  if (isDefault) base = `${base} [Original]`;
  return layout ? `${base} · ${layout}` : base;
}

function friendlySubLabel(stream, sIdx) {
  const tags = stream.tags || {};
  const lang = trackLangName(tags.language || tags.LANGUAGE || '');
  const title = String(tags.title || tags.TITLE || '').trim();
  if (lang && title && !new RegExp(lang, 'i').test(title) && title.length < 40) {
    return `${lang} · ${title}`;
  }
  if (lang) {
    if (/sdh|hearing/i.test(title)) return `${lang} (SDH)`;
    if (/forced/i.test(title)) return `${lang} (Forced)`;
    return lang;
  }
  return title || `Subtitle ${sIdx + 1}`;
}

function probeMediaTracks(source) {
  return new Promise((resolve) => {
    const args = [
      '-v', 'quiet', '-print_format', 'json',
      '-show_format', '-show_streams', source,
    ];
    execFile('ffprobe', args, { windowsHide: true, timeout: 20000 }, (error, stdout) => {
      if (error) return resolve({ audio: [], subtitles: [], duration: 0, video: null });
      try {
        const data = JSON.parse(stdout);
        const streams = data.streams || [];
        const audio = [];
        const subtitles = [];
        let video = null;
        let aIdx = 0;
        let sIdx = 0;
        let duration = Number(data.format?.duration) || 0;
        for (const s of streams) {
          const streamDur = Number(s.duration) || 0;
          if (streamDur > duration) duration = streamDur;
          if (s.codec_type === 'video' && !video && String(s.disposition?.attached_pic || '0') !== '1') {
            video = {
              codec: s.codec_name || '',
              width: Number(s.width) || 0,
              height: Number(s.height) || 0,
              pixFmt: s.pix_fmt || '',
              colorTransfer: s.color_transfer || s.color_transfer_name || '',
              colorPrimaries: s.color_primaries || '',
              colorSpace: s.color_space || '',
            };
          } else if (s.codec_type === 'audio') {
            const tags = s.tags || {};
            const lang = tags.language || tags.LANGUAGE || '';
            const label = friendlyAudioLabel(s, aIdx, aIdx === 0);
            audio.push({
              index: aIdx,
              label,
              language: lang,
              codec: s.codec_name || '',
              channels: s.channels || 0,
            });
            aIdx += 1;
          } else if (s.codec_type === 'subtitle') {
            // Skip image-based subs (PGS/VobSub) — browsers need text (WebVTT).
            const codec = String(s.codec_name || '').toLowerCase();
            if (/hdmv_pgs|dvd_subtitle|dvdsub|pgssub|xsub/.test(codec)) {
              sIdx += 1;
              continue;
            }
            const tags = s.tags || {};
            const lang = tags.language || tags.LANGUAGE || '';
            const label = friendlySubLabel(s, sIdx);
            subtitles.push({ index: sIdx, label, language: lang, codec });
            sIdx += 1;
          }
        }
        resolve({ audio, subtitles, duration: Number.isFinite(duration) ? duration : 0, video });
      } catch {
        resolve({ audio: [], subtitles: [], duration: 0, video: null });
      }
    });
  });
}

function startHlsCleanupTimer() {
  if (hlsCleanupStarted) return;
  hlsCleanupStarted = true;
  setInterval(() => {
    const now = Date.now();
    for (const [key, sess] of hlsSessions) {
      if (now - sess.lastActive > 5 * 60 * 1000) {
        try { sess.child.kill(); } catch { /* ignore */ }
        // Must attach .catch — bare try/catch does not catch async rm failures (Windows ENOTEMPTY).
        fsp.rm(sess.dir, { recursive: true, force: true }).catch(() => {});
        hlsSessions.delete(key);
      }
    }
  }, 60000);
}

async function extractSubtitles(source, dir, subtitleTracks) {
  // Extract each text subtitle stream to a WebVTT file for the HTML5 <track> API.
  for (const sub of subtitleTracks) {
    const out = path.join(dir, `sub${sub.index}.vtt`);
    try {
      await new Promise((resolve, reject) => {
        execFile('ffmpeg', [
          '-y', '-i', source,
          '-map', `0:s:${sub.index}`,
          '-c:s', 'webvtt',
          out,
        ], { windowsHide: true, timeout: 120000 }, (error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    } catch (err) {
      console.warn(`Subtitle extract failed (stream ${sub.index}): ${err.message}`);
    }
  }
}

async function startHlsSession(item, audioIndex = 0, startSec = 0, options = {}) {
  const id = item.id;
  const aIdx = Math.max(0, Number(audioIndex) || 0);
  const start = Math.max(0, Math.floor(Number(startSec) || 0));
  const key = hlsSessionKey(id, aIdx, start);
  const old = hlsSessions.get(key);
  if (old) {
    old.lastActive = Date.now();
    return old;
  }

  // Stop other sessions for the same item to free CPU.
  for (const [k, sess] of hlsSessions) {
    if (k.startsWith(`${id}:`) && k !== key) {
      try { sess.child.kill(); } catch { /* ignore */ }
      try { await fsp.rm(sess.dir, { recursive: true, force: true }); } catch { /* ignore */ }
      hlsSessions.delete(k);
    }
  }

  await enforceHlsSessionLimit(key);

  await ensureHlsDir();
  const dir = path.join(HLS_DIR, `${id}_a${aIdx}_s${start}`);
  try { await fsp.rm(dir, { recursive: true, force: true }); } catch { /* ignore */ }
  await fsp.mkdir(dir, { recursive: true });

  const source = mediaFilePath(item);
  const tracks = await probeMediaTracks(source);
  const selectedAudio = tracks.audio.find((a) => a.index === aIdx) || tracks.audio[0] || null;
  const copyVideo = HLS_VIDEO_ENCODER !== 'libx264'
    && HLS_VIDEO_ENCODER !== 'h264_nvenc'
    && HLS_VIDEO_ENCODER !== 'h264_amf'
    && HLS_VIDEO_ENCODER !== 'h264_qsv'
    && canCopyH264(tracks.video?.codec);
  const copyAudio = canCopyAacStereo(selectedAudio);
  let encoder = 'copy';
  if (!copyVideo) {
    if (options.forceEncoder) encoder = options.forceEncoder;
    else encoder = await detectHlsVideoEncoder();
  }

  // Extract subtitles once (shared path under item id for all audio sessions).
  const subDir = path.join(HLS_DIR, `${id}_subs`);
  try {
    await fsp.access(subDir);
  } catch {
    await fsp.mkdir(subDir, { recursive: true });
    if (tracks.subtitles.length) {
      extractSubtitles(source, subDir, tracks.subtitles).catch(() => {});
    }
  }

  // Single-variant HLS for hls.js. Prefer -c:v copy for H.264; otherwise GPU/soft encode.
  const args = [
    '-hide_banner',
    '-y',
    '-fflags', '+genpts',
  ];
  if (start > 0) {
    args.push('-ss', String(start));
  }
  args.push(
    '-i', source,
    '-map', '0:v:0',
    '-map', `0:a:${aIdx}?`,
    '-sn',
    '-dn',
  );

  if (copyVideo) {
    args.push('-c:v', 'copy', '-bsf:v', 'h264_mp4toannexb');
  } else {
    args.push(...videoEncodeArgs(encoder, tracks.video));
  }

  if (copyAudio) {
    args.push('-c:a', 'copy');
  } else {
    const audioAf = buildAacStereoAudioFilter(selectedAudio);
    args.push(
      '-c:a', 'aac',
      '-b:a', '320k',
      '-profile:a', 'aac_low',
      '-ar', '48000',
      '-ac', '2',
      '-sample_fmt', 'fltp',
    );
    if (audioAf) args.push('-af', audioAf);
  }

  args.push(
    '-f', 'hls',
    '-hls_time', '4',
    '-hls_list_size', '0',
    '-hls_playlist_type', 'event',
    '-hls_flags', 'independent_segments+append_list',
    '-hls_segment_filename', path.join(dir, 'seg%05d.ts'),
    path.join(dir, 'index.m3u8'),
  );

  const modeLabel = copyVideo
    ? (copyAudio ? 'copy+copy' : 'copy+aac')
    : `${encoder}${copyAudio ? '+copy' : '+aac'}${isHdrVideo(tracks.video) ? '+tonemap' : ''}${(tracks.video?.height || 0) > 1080 ? '+1080p' : ''}`;
  console.log(`HLS start ${item.name} audio=${aIdx} start=${start}s mode=${modeLabel}`);

  const child = execFile('ffmpeg', args, {
    windowsHide: true,
    maxBuffer: 1024 * 1024 * 20,
  }, (error) => {
    if (error && error.killed !== true && error.signal !== 'SIGTERM') {
      console.warn(`HLS transcode ended for ${item.name} (audio ${aIdx}, start ${start}): ${error.message}`);
      if (!copyVideo) markHlsEncoderBroken(encoder, error.message);
    }
    if (hlsSessions.get(key)?.child === child) hlsSessions.delete(key);
  });

  child.stderr?.on('data', () => { /* suppress ffmpeg noise */ });

  const session = {
    child,
    dir,
    subDir,
    itemId: id,
    audioIndex: aIdx,
    startSec: start,
    tracks,
    mode: modeLabel,
    encoder: copyVideo ? 'copy' : encoder,
    copyVideo,
    duration: tracks.duration || 0,
    startedAt: Date.now(),
    lastActive: Date.now(),
    failed: false,
  };
  child.on('exit', (code, signal) => {
    if (session.child !== child) return;
    if (signal === 'SIGTERM' || child.killed) return;
    if (code && code !== 0) {
      session.failed = true;
      if (!copyVideo) markHlsEncoderBroken(encoder, `exit ${code}`);
    }
  });
  hlsSessions.set(key, session);
  startHlsCleanupTimer();
  return session;
}

async function serveHlsInfo(req, res, itemId) {
  const item = (await allMedia()).find((x) => x.id === itemId);
  if (!item) return send(res, 404, { error: 'Media not found.' });
  if (!item.mime.startsWith('video/')) return send(res, 400, { error: 'Not a video file.' });
  if (!(await hasFfmpeg())) {
    return send(res, 503, { error: 'ffmpeg is required for in-browser playback of all formats. Install ffmpeg and restart the server.' });
  }
  const tracks = await probeMediaTracks(mediaFilePath(item));
  return send(res, 200, {
    id: itemId,
    name: item.name,
    duration: tracks.duration || 0,
    audio: tracks.audio.length ? tracks.audio : [{ index: 0, label: 'Default', language: '', codec: '' }],
    subtitles: tracks.subtitles,
  });
}

async function serveHlsPlaylist(req, res, itemId) {
  const item = (await allMedia()).find((x) => x.id === itemId);
  if (!item) return send(res, 404, { error: 'Media not found.' });
  if (!item.mime.startsWith('video/')) return send(res, 400, { error: 'Not a video file.' });
  if (!(await hasFfmpeg())) {
    return send(res, 503, { error: 'ffmpeg is required for in-browser playback.' });
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const audioIndex = Number(url.searchParams.get('audio') || 0) || 0;
  const startSec = Math.max(0, Math.floor(Number(url.searchParams.get('start') || 0) || 0));

  let session = await startHlsSession(item, audioIndex, startSec);
  session.lastActive = Date.now();

  const waitForPlaylist = async (sess) => {
    const playlistPath = path.join(sess.dir, 'index.m3u8');
    for (let i = 0; i < 150; i++) {
      if (sess.failed || sess.child?.exitCode != null && sess.child.exitCode !== 0) {
        return null;
      }
      try {
        const content = await fsp.readFile(playlistPath, 'utf8');
        // Need at least one segment listed before handing to the player.
        if (!content.includes('.ts')) {
          await new Promise((r) => setTimeout(r, 100));
          continue;
        }
        return content;
      } catch {
        await new Promise((r) => setTimeout(r, 100));
      }
    }
    return null;
  };

  let content = await waitForPlaylist(session);
  // Hardware encode sometimes looks available but dies immediately (driver mismatch).
  // Retry once with software libx264 so HEVC movies still play.
  if (!content && session.encoder && session.encoder !== 'libx264' && session.encoder !== 'copy') {
    console.warn(`HLS playlist missing for ${item.name} with ${session.encoder}; retrying with libx264.`);
    markHlsEncoderBroken(session.encoder, 'no playlist');
    try { session.child.kill(); } catch { /* ignore */ }
    hlsSessions.delete(hlsSessionKey(item.id, audioIndex, startSec));
    try { await fsp.rm(session.dir, { recursive: true, force: true }); } catch { /* ignore */ }
    session = await startHlsSession(item, audioIndex, startSec, { forceEncoder: 'libx264' });
    session.lastActive = Date.now();
    content = await waitForPlaylist(session);
  }

  if (content) {
    res.writeHead(200, {
      'Content-Type': 'application/vnd.apple.mpegurl',
      'Cache-Control': 'no-cache, no-store',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(content);
    return;
  }
  return send(res, 504, { error: 'Transcoder did not produce a playlist in time. The file may be unsupported or still buffering.' });
}

async function serveHlsSegment(req, res, itemId, filename) {
  if (!/^[A-Za-z0-9._-]+\.(ts|m3u8|vtt)$/.test(filename)) {
    return send(res, 400, { error: 'Invalid segment name.' });
  }

  // Subtitle files live in the shared sub dir.
  if (filename.endsWith('.vtt')) {
    const subPath = path.join(HLS_DIR, `${itemId}_subs`, filename);
    try {
      const content = await fsp.readFile(subPath);
      res.writeHead(200, {
        'Content-Type': 'text/vtt; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(content);
      return;
    } catch {
      return send(res, 404, { error: 'Subtitle not ready yet.' });
    }
  }

  // Find any active session for this item (any audio track).
  let session = null;
  for (const [key, sess] of hlsSessions) {
    if (key.startsWith(`${itemId}:`)) {
      session = sess;
      break;
    }
  }
  if (!session) return send(res, 404, { error: 'HLS session not found. Restart playback.' });
  session.lastActive = Date.now();

  const filePath = path.join(session.dir, filename);
  // Segments may not exist yet — wait briefly for the transcoder.
  for (let i = 0; i < 40; i++) {
    try {
      const content = await fsp.readFile(filePath);
      const ext = path.extname(filename).toLowerCase();
      const type = ext === '.ts' ? 'video/mp2t' : 'application/vnd.apple.mpegurl';
      res.writeHead(200, {
        'Content-Type': type,
        'Cache-Control': 'no-cache, no-store',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(content);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  return send(res, 404, { error: 'Segment not found yet. The transcoder may still be buffering.' });
}

async function stopHlsSession(itemId) {
  let stopped = false;
  for (const [key, session] of hlsSessions) {
    if (key.startsWith(`${itemId}:`)) {
      try { session.child.kill(); } catch { /* ignore */ }
      try { await fsp.rm(session.dir, { recursive: true, force: true }); } catch { /* ignore */ }
      hlsSessions.delete(key);
      stopped = true;
    }
  }
  return stopped;
}

async function serveMedia(req, res, id, identity) {
  const item = (await allMedia()).find(x => x.id === id); if (!item) return send(res, 404, { error: 'Media not found.' });
  recordView(id, viewerKey(identity), req.headers.range).catch(() => {});
  const file = mediaFilePath(item); let stat; try { stat = await fsp.stat(file); } catch { return send(res, 404, { error: 'Media file is unavailable.' }); }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const asAttachment = url.searchParams.get('download') === '1';
  const disposition = asAttachment ? 'attachment' : 'inline';
  const range = req.headers.range; const headers = { 'Content-Type': item.mime, 'Content-Disposition': `${disposition}; filename="${safeFilename(item.name)}"`, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
  if (range) { const m = range.match(/bytes=(\d*)-(\d*)/); const start = m && m[1] ? Number(m[1]) : 0; const end = m && m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1; if (!m || start > end || end >= stat.size) return send(res, 416, 'Range Not Satisfiable', 'text/plain'); headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`; headers['Content-Length'] = end - start + 1; res.writeHead(206, headers); return fs.createReadStream(file, { start, end }).pipe(res); }
  headers['Content-Length'] = stat.size; res.writeHead(200, headers); fs.createReadStream(file).pipe(res);
}

async function removeThumbFiles(id) {
  for (const name of [`${id}.jpg`, `${id}.meta.json`, `${id}.json`]) {
    try { await fsp.unlink(path.join(THUMBS, name)); } catch { /* ignore */ }
  }
  try { await fsp.rm(path.join(SEEK_PREVIEWS, id), { recursive: true, force: true }); } catch { /* ignore */ }
}

async function deleteUploadedMedia(id) {
  const items = await getMedia();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return { error: 'Media not found.', status: 404 };
  const item = items[index];
  if (item.source === 'folder') {
    return { error: 'Shared folder movies cannot be deleted here. Remove them from the shared folder on disk.', status: 400 };
  }
  try { await fsp.unlink(mediaFilePath(item)); } catch { /* already gone */ }
  await removeThumbFiles(item.id);
  items.splice(index, 1);
  await saveMedia(items);

  const engagement = await getEngagement();
  if (engagement[item.id]) {
    delete engagement[item.id];
    await saveEngagement(engagement);
  }
  return { ok: true, item };
}

async function deleteAlbum(albumId) {
  const albums = await getAlbums();
  const album = albums.find((a) => a.id === albumId);
  if (!album) return { error: 'Folder not found.', status: 404 };

  const items = await getMedia();
  const remaining = [];
  const engagement = await getEngagement();
  let touchedEngagement = false;
  for (const item of items) {
    if (item.albumId !== albumId) {
      remaining.push(item);
      continue;
    }
    try { await fsp.unlink(mediaFilePath(item)); } catch { /* ignore */ }
    await removeThumbFiles(item.id);
    if (engagement[item.id]) {
      delete engagement[item.id];
      touchedEngagement = true;
    }
  }
  await saveMedia(remaining);
  if (touchedEngagement) await saveEngagement(engagement);

  try { await fsp.rm(path.join(ALBUM_FILES, albumId), { recursive: true, force: true }); } catch { /* ignore */ }
  await saveAlbums(albums.filter((a) => a.id !== albumId));
  return { ok: true, album };
}
async function route(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  // Public assets / auth endpoints (password mode login page).
  if (req.method === 'GET' && ['/style.css', '/login.js'].includes(url.pathname)) {
    return serveFile(res, url.pathname.slice(1));
  }
  if (req.method === 'GET' && (url.pathname === '/login' || url.pathname === '/login.html')) {
    if (isPasswordAuth()) {
      const early = await resolveIdentity(req);
      if (isAuthorized(early)) return sendRedirect(res, '/');
    }
    return serveFile(res, 'login.html');
  }
  if (req.method === 'POST' && url.pathname === '/api/login') {
    if (!isPasswordAuth()) {
      return send(res, 400, { error: 'Password login is disabled. Set AUTH_MODE=password.' });
    }
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');
    if (!isValidEmail(email)) return send(res, 400, { error: 'Enter a valid email.' });
    if (!password) return send(res, 400, { error: 'Enter your password.' });

    const access = getAccessSync();
    const listed = access.admins.includes(email) || access.guests.includes(email);
    const pending = isPendingEmail(email, access);
    const stored = access.passwords?.[email]?.hash;

    if (pending && !listed) {
      if (!stored || !verifyPasswordHash(password, stored)) {
        return send(res, 403, { error: 'Incorrect email or password.' });
      }
      return send(res, 403, {
        error: 'Your access request is pending approval. An admin must approve you before you can sign in.',
        pendingApproval: true,
        email,
      });
    }
    if (!listed) {
      return send(res, 403, {
        error: 'No account for this email. Create one with Request access.',
      });
    }
    if (!stored || !verifyPasswordHash(password, stored)) {
      return send(res, 403, { error: 'Incorrect email or password.' });
    }
    const token = await createSessionToken(email);
    setSessionCookie(res, token);
    return send(res, 200, { ok: true, email });
  }
  if (req.method === 'POST' && url.pathname === '/api/signup') {
    if (!isPasswordAuth()) {
      return send(res, 400, { error: 'Sign up is disabled. Set AUTH_MODE=password.' });
    }
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');
    const confirm = body.confirm != null ? String(body.confirm) : password;
    if (!isValidEmail(email)) return send(res, 400, { error: 'Enter a valid email.' });
    const strengthError = validatePasswordStrength(password);
    if (strengthError) return send(res, 400, { error: strengthError });
    if (password !== confirm) return send(res, 400, { error: 'Passwords do not match.' });

    const access = await getAccess();
    const isAdmin = access.admins.includes(email);
    const isGuest = access.guests.includes(email);
    const isPending = isPendingEmail(email, access);

    if (hasStoredPassword(email, access)) {
      if (isPending && !isAdmin && !isGuest) {
        return send(res, 409, {
          error: 'Access already requested for this email. Wait for an admin to approve you, then sign in.',
          pendingApproval: true,
        });
      }
      return send(res, 409, { error: 'An account already exists for this email. Sign in instead.' });
    }

    // Pre-listed admin (invited) may claim a password and sign in.
    if (isAdmin) {
      setStoredPassword(access, email, password);
      removePendingEmail(access, email);
      await saveAccess(access);
      const token = await createSessionToken(email);
      setSessionCookie(res, token);
      return send(res, 201, { ok: true, email, role: 'admin' });
    }

    // Pre-listed guest (explicitly approved/invited by admin) may claim a password and sign in.
    if (isGuest) {
      if (!access.grants[email]) access.grants[email] = {};
      setStoredPassword(access, email, password);
      removePendingEmail(access, email);
      await saveAccess(access);
      const token = await createSessionToken(email);
      setSessionCookie(res, token);
      return send(res, 201, { ok: true, email, role: 'guest' });
    }

    // Everyone else must wait for admin/superadmin approval — never auto-add to guests.
    upsertPendingRequest(access, email);
    setStoredPassword(access, email, password);
    // Do not create grants or guest membership until approved.
    delete access.grants[email];
    access.guests = (access.guests || []).filter((g) => g !== email);
    await saveAccess(access);
    clearSessionCookie(res);
    console.log(`Access requested (pending approval): ${email}`);
    return send(res, 201, {
      ok: true,
      email,
      role: 'pending',
      pending: true,
      pendingApproval: true,
      message: 'Access requested. An admin must approve your email before you can use the vault.',
    });
  }
  if (req.method === 'POST' && url.pathname === '/api/forgot-password') {
    if (!isPasswordAuth()) {
      return send(res, 400, { error: 'Password reset is disabled. Set AUTH_MODE=password.' });
    }
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const email = normalizeEmail(body.email);
    if (!isValidEmail(email)) return send(res, 400, { error: 'Enter a valid email.' });

    const settings = await getSettings();
    const notify = settings.notifyEmail || {};
    if (!emailTransportConfigured(notify)) {
      return send(res, 503, {
        error: 'Password reset email is not set up yet. Ask an admin to reset your password in Manage Access, or configure Movie email alerts (SMTP/Resend).',
      });
    }

    const generic = {
      ok: true,
      message: 'If an account exists for that email, a reset link is on its way. Check your inbox.',
    };

    const now = Date.now();
    const last = forgotPasswordRate.get(email) || 0;
    if (now - last < 60 * 1000) {
      return send(res, 200, generic);
    }
    forgotPasswordRate.set(email, now);

    const access = getAccessSync();
    const listed = access.admins.includes(email)
      || access.guests.includes(email)
      || isPendingEmail(email, access);
    if (!listed) {
      return send(res, 200, generic);
    }

    try {
      const token = await createPasswordResetToken(email);
      const origin = publicVaultOrigin(req);
      const resetUrl = `${origin}/login?reset=${encodeURIComponent(token)}`;
      const subject = 'Reset your Cinewave password';
      const text = [
        'Reset your Cinewave password using this link (expires in 1 hour):',
        '',
        resetUrl,
        '',
        'If you did not ask for this, you can ignore this email.',
      ].join('\n');
      const html = `
        <p>Reset your Cinewave password with this link (expires in 1 hour):</p>
        <p><a href="${resetUrl}">${resetUrl.replace(/</g, '&lt;')}</a></p>
        <p>If you did not ask for this, you can ignore this email.</p>
      `;
      await sendAppEmail({ to: email, subject, text, html, notify });
      console.log(`Password reset email sent to ${email}`);
    } catch (err) {
      console.warn(`Password reset email failed: ${err.message}`);
      return send(res, 503, {
        error: 'Could not send the reset email. Ask an admin to reset your password in Manage Access.',
      });
    }
    return send(res, 200, generic);
  }
  if (req.method === 'POST' && url.pathname === '/api/reset-password') {
    if (!isPasswordAuth()) {
      return send(res, 400, { error: 'Password reset is disabled. Set AUTH_MODE=password.' });
    }
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const token = String(body.token || '').trim();
    const password = String(body.password || '');
    const confirm = body.confirm != null ? String(body.confirm) : password;
    if (!token) return send(res, 400, { error: 'Reset link is missing or invalid.' });
    const strengthError = validatePasswordStrength(password);
    if (strengthError) return send(res, 400, { error: strengthError });
    if (password !== confirm) return send(res, 400, { error: 'Passwords do not match.' });

    const email = await consumePasswordResetToken(token);
    if (!email) {
      return send(res, 400, { error: 'This reset link is invalid or has expired. Request a new one.' });
    }

    const access = await getAccess();
    const listed = access.admins.includes(email)
      || access.guests.includes(email)
      || isPendingEmail(email, access);
    if (!listed) {
      return send(res, 400, { error: 'This account is no longer on the guest, pending, or admin list.' });
    }
    setStoredPassword(access, email, password);
    await saveAccess(access);
    if (isPendingEmail(email, access) && !access.admins.includes(email) && !access.guests.includes(email)) {
      // Pending users can reset a password, but still cannot enter the app.
      clearSessionCookie(res);
      return send(res, 200, {
        ok: true,
        email,
        pending: true,
        pendingApproval: true,
        message: 'Password updated. An admin still needs to approve your access before you can sign in.',
      });
    }
    const session = await createSessionToken(email);
    setSessionCookie(res, session);
    return send(res, 200, { ok: true, email });
  }
  if (req.method === 'POST' && url.pathname === '/api/logout') {
    clearSessionCookie(res);
    return send(res, 200, { ok: true });
  }

  const identity = await resolveIdentity(req);
  const ip = identity.ip;
  const meKey = viewerKey(identity);
  if (!isAuthorized(identity)) {
    if (isPasswordAuth() && (identity.reason === 'need_login' || identity.reason === 'bad_session')) {
      if (identity.reason === 'bad_session') clearSessionCookie(res);
      if (req.method === 'GET' && (url.pathname === '/' || wantsHtml(req))) {
        return sendRedirect(res, '/login');
      }
      return send(res, 401, denyMessage(identity));
    }
    return send(res, 403, denyMessage(identity));
  }
  if (req.method === 'GET' && url.pathname === '/') return serveFile(res, 'index.html');
  if (req.method === 'GET' && url.pathname === '/app.js') return serveFile(res, 'app.js');
  if (req.method === 'GET' && url.pathname === '/style.css') return serveFile(res, 'style.css');
  if (req.method === 'GET' && url.pathname === '/api/media') {
    const list = await allMedia();
    for (const item of list) {
      if (item.mime.startsWith('video/') || item.mime?.includes('heic') || item.mime?.includes('heif')) ensureThumb(item).catch(() => {});
    }
    return send(res, 200, await Promise.all(list.map((item) => publicMediaItem(item, meKey))));
  }
  if (req.method === 'GET' && url.pathname === '/api/updates') {
    const list = await allMedia();
    let latestAt = '';
    for (const item of list) {
      const at = item.createdAt || '';
      if (at > latestAt) latestAt = at;
    }
    const newest = [...list]
      .filter((item) => item.createdAt)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 8)
      .map((item) => ({
        id: item.id,
        name: item.movieTitle || item.name,
        albumName: item.albumName || null,
        createdAt: item.createdAt,
        source: item.source === 'folder' ? 'folder' : 'upload',
      }));
    return send(res, 200, { latestAt, count: list.length, newest });
  }
  if (req.method === 'GET' && url.pathname === '/api/albums') {
    return send(res, 200, await albumStats());
  }
  if (req.method === 'POST' && url.pathname === '/api/albums') {
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    try {
      const album = await createAlbum(body.name);
      return send(res, 201, { ...album, count: 0 });
    } catch (error) {
      return send(res, 400, { error: error.message || 'Could not create folder.' });
    }
  }
  const deleteAlbumMatch = url.pathname.match(/^\/api\/albums\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'DELETE' && deleteAlbumMatch) {
    if (!hasPermission(identity, 'delete')) return send(res, 403, { error: 'You do not have permission to delete folders.' });
    const result = await deleteAlbum(deleteAlbumMatch[1]);
    if (result.error) return send(res, result.status || 400, { error: result.error });
    return send(res, 200, { ok: true, id: result.album.id });
  }
  const deleteMedia = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'DELETE' && deleteMedia) {
    if (!hasPermission(identity, 'delete')) return send(res, 403, { error: 'You do not have permission to delete media.' });
    const result = await deleteUploadedMedia(deleteMedia[1]);
    if (result.error) return send(res, result.status || 400, { error: result.error });
    return send(res, 200, { ok: true, id: result.item.id });
  }
  const vote = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/vote$/i);
  if (req.method === 'POST' && vote) {
    const item = (await allMedia()).find((x) => x.id === vote[1]);
    if (!item) return send(res, 404, { error: 'Media not found.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const choice = body.vote;
    if (!['like', 'dislike', 'none'].includes(choice)) return send(res, 400, { error: 'vote must be like, dislike, or none.' });
    return send(res, 200, await castVote(vote[1], meKey, choice === 'none' ? null : choice));
  }
  if (req.method === 'GET' && url.pathname === '/api/whoami') {
    const role = getRole(identity);
    return send(res, 200, {
      role,
      authMode: AUTH_MODE,
      admin: role === 'superadmin' || role === 'admin',
      superadmin: role === 'superadmin',
      host: Boolean(identity.host),
      ip: normalizeIp(ip),
      email: identity.email || null,
      permissions: permissionsFor(identity),
      canManageAccess: canManageAccess(identity),
      canManageAdmins: canManageAdmins(identity),
    });
  }

  // ---- Manage Access ----
  if (req.method === 'GET' && url.pathname === '/api/access') {
    if (!canManageAccess(identity)) return send(res, 403, { error: 'Only admins can manage access.' });
    return send(res, 200, await buildAccessPayload(identity));
  }

  if (req.method === 'PUT' && url.pathname === '/api/access/admins') {
    if (!canManageAdmins(identity)) {
      return send(res, 403, {
        error: isEmailAuth()
          ? 'Only the superadmin can manage admins.'
          : 'Only the superadmin can manage admin IPs.',
      });
    }
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const action = String(body.action || '').toLowerCase();
    const target = normalizeSubject(body.email || body.ip || body.id);

    if (isEmailAuth()) {
      if (!isValidEmail(target)) return send(res, 400, { error: 'A valid email is required.' });
      const access = await getAccess();
      if (action === 'add') {
        const listed = access.guests.includes(target)
          || access.admins.includes(target)
          || isPendingEmail(target, access);
        if (!listed) {
          return send(res, 400, { error: 'Promote an email that is already a guest (add as guest first).' });
        }
        if (!access.admins.includes(target)) access.admins.push(target);
        access.guests = (access.guests || []).filter((g) => g !== target);
        removePendingEmail(access, target);
        access.grants[target] = {};
        await saveAccess(access);
        return send(res, 200, await buildAccessPayload(identity));
      }
      if (action === 'remove') {
        access.admins = access.admins.filter((a) => a !== target);
        if (!access.guests.includes(target)) access.guests.push(target);
        await saveAccess(access);
        return send(res, 200, await buildAccessPayload(identity));
      }
      return send(res, 400, { error: 'action must be add or remove.' });
    }

    if (!target || !isValidAllowRule(target)) return send(res, 400, { error: 'A valid IP is required.' });
    if (isLocalMachine(target) || configuredAdminIps().some((r) => normalizeIp(r) === target)) {
      return send(res, 400, { error: 'That IP is already a superadmin.' });
    }

    const allow = await getAllowlist();
    const access = await getAccess();
    if (action === 'add') {
      if (!allow.some((rule) => matchesRule(target, rule) || normalizeIp(rule) === target)) {
        return send(res, 400, { error: 'Promote an IP that is already on the allowlist (add as guest first).' });
      }
      if (!access.admins.includes(target)) access.admins.push(target);
      access.grants[target] = {};
      await saveAccess(access);
      return send(res, 200, await buildAccessPayload(identity));
    }
    if (action === 'remove') {
      access.admins = access.admins.filter((a) => a !== target);
      await saveAccess(access);
      return send(res, 200, await buildAccessPayload(identity));
    }
    return send(res, 400, { error: 'action must be add or remove.' });
  }

  if (req.method === 'PUT' && url.pathname === '/api/access/guests') {
    if (!canManageAccess(identity)) {
      return send(res, 403, {
        error: isEmailAuth()
          ? 'Only admins can manage guest emails.'
          : 'Only admins can manage guest IPs.',
      });
    }
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const action = String(body.action || '').toLowerCase();
    const target = normalizeSubject(body.email || body.ip || body.id);

    if (isEmailAuth()) {
      if (!isValidEmail(target)) return send(res, 400, { error: 'A valid email is required.' });
      const access = await getAccess();
      const yourEmail = identity.email || '';

      if (action === 'add' || action === 'approve') {
        if (access.admins.includes(target)) {
          return send(res, 400, { error: 'That email is already an admin. Remove them from Admin first.' });
        }
        if (!access.guests.includes(target)) access.guests.push(target);
        if (!access.grants[target]) access.grants[target] = {};
        removePendingEmail(access, target);
        await saveAccess(access);
        return send(res, 200, await buildAccessPayload(identity));
      }
      if (action === 'reject') {
        if (!isPendingEmail(target, access)) {
          return send(res, 400, { error: 'That email is not waiting for approval.' });
        }
        removePendingEmail(access, target);
        delete access.grants[target];
        if (access.passwords) delete access.passwords[target];
        await saveAccess(access);
        return send(res, 200, await buildAccessPayload(identity));
      }
      if (action === 'remove') {
        if (yourEmail && target === yourEmail) {
          return send(res, 400, { error: 'You cannot remove your own email.' });
        }
        access.admins = access.admins.filter((a) => a !== target);
        access.guests = (access.guests || []).filter((g) => g !== target);
        removePendingEmail(access, target);
        delete access.grants[target];
        if (access.passwords) delete access.passwords[target];
        await saveAccess(access);
        return send(res, 200, await buildAccessPayload(identity));
      }
      return send(res, 400, { error: 'action must be add, approve, reject, or remove.' });
    }

    if (!target || !isValidAllowRule(target)) return send(res, 400, { error: 'A valid IP is required.' });

    const yourIp = normalizeIp(ip);
    let allow = await getAllowlist();
    const access = await getAccess();

    if (action === 'add') {
      if (isLocalMachine(target) || configuredAdminIps().some((r) => normalizeIp(r) === target)) {
        return send(res, 400, { error: 'That IP is a superadmin.' });
      }
      if (access.admins.includes(target)) {
        return send(res, 400, { error: 'That IP is already an admin. Remove them from Admin first.' });
      }
      if (!allow.some((rule) => matchesRule(target, rule) || normalizeIp(rule) === target)) {
        allow.push(target);
        await saveAllowlist(allow);
      }
      if (!access.grants[target]) {
        access.grants[target] = {};
        await saveAccess(access);
      }
      return send(res, 200, await buildAccessPayload(identity));
    }
    if (action === 'remove') {
      if (target === yourIp || matchesRule(yourIp, target)) {
        return send(res, 400, { error: 'You cannot remove your own IP.' });
      }
      access.admins = access.admins.filter((a) => a !== target);
      delete access.grants[target];
      await saveAccess(access);

      const nextAllow = allow.filter((rule) => normalizeIp(rule) !== target);
      if (!nextAllow.length) {
        return send(res, 400, { error: 'Add at least one IP address.' });
      }
      const coversSelf = nextAllow.some((rule) => matchesRule(yourIp, rule) || matchesRule(ip, rule));
      if (!coversSelf && !identity.host && !isSuperadmin(identity)) {
        return send(res, 400, {
          error: `Your current IP (${yourIp}) would no longer be allowlisted.`,
          yourIp,
        });
      }
      await saveAllowlist(nextAllow);
      return send(res, 200, await buildAccessPayload(identity));
    }
    return send(res, 400, { error: 'action must be add or remove.' });
  }

  if (req.method === 'PUT' && url.pathname === '/api/access/grants') {
    if (!canManageAccess(identity)) return send(res, 403, { error: 'Only admins can change feature grants.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const target = normalizeSubject(body.email || body.ip || body.id);
    const feature = String(body.feature || '');
    const enabled = Boolean(body.enabled);
    if (!target) {
      return send(res, 400, {
        error: isEmailAuth() ? 'email is required.' : 'ip is required.',
      });
    }
    if (!ACCESS_FEATURES.includes(feature)) return send(res, 400, { error: 'Invalid feature.' });

    const access = await getAccess();
    const isTargetAdmin = access.admins.includes(target);

    if (isEmailAuth()) {
      if (!isValidEmail(target)) return send(res, 400, { error: 'A valid email is required.' });
      const onList = access.guests.includes(target) || isTargetAdmin || Boolean(access.grants[target]);
      if (!onList) return send(res, 400, { error: 'Email is not on the guest or admin list.' });
    } else {
      const allow = await getAllowlist();
      const onAllow = allow.some((rule) => matchesRule(target, rule) || normalizeIp(rule) === target);
      if (!onAllow) return send(res, 400, { error: 'IP is not on the allowlist.' });
    }

    if (isTargetAdmin) {
      if (!canManageAdmins(identity)) return send(res, 403, { error: 'Only the superadmin can change admin grants.' });
      if (!access.grants[target]) access.grants[target] = {};
      access.grants[target][feature] = enabled;
      await saveAccess(access);
      return send(res, 200, await buildAccessPayload(identity));
    }

    if (!access.grants[target]) access.grants[target] = {};
    if (!enabled) {
      delete access.grants[target][feature];
      await saveAccess(access);
      return send(res, 200, await buildAccessPayload(identity));
    }
    const hours = Number(body.hours);
    if (!Number.isFinite(hours) || hours < 1 || hours > 24) {
      return send(res, 400, { error: 'Guest feature grants require hours between 1 and 24.' });
    }
    const until = new Date(Date.now() + hours * 3600 * 1000).toISOString();
    access.grants[target][feature] = until;
    await saveAccess(access);
    return send(res, 200, await buildAccessPayload(identity));
  }

  if (req.method === 'GET' && url.pathname === '/api/allowlist') {
    if (!canManageAccess(identity)) return send(res, 403, { error: 'Allowlist can only be viewed by admins.' });
    return send(res, 200, { ips: await getAllowlist(), yourIp: normalizeIp(ip), authMode: AUTH_MODE });
  }
  if (req.method === 'PUT' && url.pathname === '/api/allowlist') {
    if (isEmailAuth()) {
      return send(res, 400, {
        error: isPasswordAuth()
          ? 'IP allowlist edits are disabled in password mode. Use Manage Access emails.'
          : 'IP allowlist edits are disabled in Cloudflare mode. Use Manage Access emails.',
      });
    }
    if (!canManageAdmins(identity)) return send(res, 403, { error: 'Bulk allowlist edits are superadmin-only. Use Manage Access.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const parsed = parseAllowlistInput(body.ips !== undefined ? body.ips : body.allowedIps);
    if (parsed.error) return send(res, 400, { error: parsed.error });
    if (!parsed.rules.length) return send(res, 400, { error: 'Add at least one IP address.' });

    const yourIp = normalizeIp(ip);
    const coversSelf = parsed.rules.some((rule) => matchesRule(yourIp, rule) || matchesRule(ip, rule));
    if (!coversSelf && !identity.host) {
      return send(res, 400, {
        error: `Your current IP (${yourIp}) is not in the list. Add it first so you do not lock yourself out.`,
        yourIp,
      });
    }

    await saveAllowlist(parsed.rules);
    return send(res, 200, { ips: parsed.rules, yourIp });
  }
  if (req.method === 'GET' && url.pathname === '/api/settings') {
    if (!hasPermission(identity, 'folder') && !hasPermission(identity, 'email')) {
      return send(res, 403, { error: 'You do not have permission to view settings.' });
    }
    return send(res, 200, publicAdminSettings(await getSettings()));
  }
  if (req.method === 'POST' && url.pathname === '/api/choose-folder') {
    if (!hasPermission(identity, 'folder')) return send(res, 403, { error: 'You do not have permission to choose a folder.' });
    // Never open a Windows dialog for remote devices — it would appear on the vault PC.
    if (!identity.host) {
      return send(res, 409, {
        error: 'Folder Browse is only available on the vault PC. On phones and other devices, type the path (e.g. D:\\Movies) and tap Use this folder.',
        code: 'browse_host_only',
      });
    }
    try {
      const selected = await chooseFolder();
      return send(res, 200, { sharedFolder: selected });
    } catch (error) {
      return send(res, 500, {
        error: error.message || 'Could not open the folder dialog. Type the path instead (e.g. D:\\Movies).',
      });
    }
  }
  if (req.method === 'PUT' && url.pathname === '/api/settings') {
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const folder = body.sharedFolder !== undefined ? String(body.sharedFolder || '').trim() : undefined;
    const wantsFolder = folder !== undefined;
    const wantsEmail = body.notifyEmail !== undefined;
    if (wantsFolder && !hasPermission(identity, 'folder')) {
      return send(res, 403, { error: 'You do not have permission to change folder settings.' });
    }
    if (wantsEmail && !hasPermission(identity, 'email')) {
      return send(res, 403, { error: 'You do not have permission to change email settings.' });
    }
    if (!wantsFolder && !wantsEmail) {
      return send(res, 400, { error: 'Nothing to update.' });
    }
    if (folder) {
      const stat = await fsp.stat(path.resolve(folder));
      if (!stat.isDirectory()) return send(res, 400, { error: 'That path is not a folder.' });
    }
    const current = await getSettings();
    const next = {
      ...current,
      tmdbApiKey: current.tmdbApiKey || '',
    };
    if (folder !== undefined) next.sharedFolder = folder ? path.resolve(folder) : '';
    if (body.notifyEmail !== undefined) next.notifyEmail = mergeNotifyEmail(current.notifyEmail, body.notifyEmail);
    await saveSettings(next);
    // Keep known-movies.json aligned after folder changes.
    checkNewMoviesAndNotify().catch(() => {});
    return send(res, 200, publicAdminSettings(next));
  }
  if (req.method === 'POST' && url.pathname === '/api/download/zip') return serveDownloadZip(req, res);
  if (req.method === 'POST' && url.pathname === '/api/media') return upload(req, res, identity);
  // Telegram bot routes
  if (url.pathname.startsWith('/api/telegram')) {
    if (!hasPermission(identity, 'telegram')) return send(res, 403, { error: 'You do not have permission to use the Telegram bot.' });
    if (req.method === 'GET' && url.pathname === '/api/telegram/config') {
      return send(res, 200, await telegramBot.handleGetConfig());
    }
    if (req.method === 'PUT' && url.pathname === '/api/telegram/config') {
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      return send(res, 200, await telegramBot.handleSaveConfig(body));
    }
    if (req.method === 'POST' && url.pathname === '/api/telegram/test') {
      return send(res, 200, await telegramBot.handleTestConnection());
    }
    if (req.method === 'GET' && url.pathname === '/api/telegram/dialogs') {
      return send(res, 200, await telegramBot.handleListDialogs());
    }
    if (req.method === 'POST' && url.pathname === '/api/telegram/disconnect') {
      return send(res, 200, await telegramBot.handleDisconnect());
    }
    if (req.method === 'POST' && url.pathname === '/api/telegram/jobs') {
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      const result = await telegramBot.handleCreateJob(body);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 201, result);
    }
    if (req.method === 'GET' && url.pathname === '/api/telegram/jobs') {
      return send(res, 200, await telegramBot.handleGetJobs());
    }
    if (req.method === 'PUT' && url.pathname === '/api/telegram/jobs/reorder') {
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      const result = await telegramBot.handleReorderJobs(body);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, result);
    }
    const moveJob = url.pathname.match(/^\/api\/telegram\/jobs\/([0-9a-f-]{32,36})\/move$/i);
    if (req.method === 'POST' && moveJob) {
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      const result = await telegramBot.handleMoveJob(moveJob[1], body);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, result);
    }
    const retryJob = url.pathname.match(/^\/api\/telegram\/jobs\/([0-9a-f-]{32,36})\/retry$/i);
    if (req.method === 'POST' && retryJob) {
      const result = await telegramBot.handleRetryJob(retryJob[1]);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, result);
    }
    const cancelJob = url.pathname.match(/^\/api\/telegram\/jobs\/([0-9a-f-]{32,36})\/cancel$/i);
    if (req.method === 'POST' && cancelJob) {
      const result = await telegramBot.handleCancelJob(cancelJob[1]);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, result);
    }
    const deleteJob = url.pathname.match(/^\/api\/telegram\/jobs\/([0-9a-f-]{32,36})$/i);
    if (req.method === 'DELETE' && deleteJob) {
      const result = await telegramBot.handleDeleteJob(deleteJob[1]);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, result);
    }
    return send(res, 404, { error: 'Not found.' });
  }
  const thumb = url.pathname.match(/^\/thumb\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'GET' && thumb) return serveThumb(req, res, thumb[1]);

  const seekPreviewSheet = url.pathname.match(/^\/seek-preview\/([0-9a-f-]{32,36})\/sheet\.jpg$/i);
  if (req.method === 'GET' && seekPreviewSheet) return serveSeekPreviewSheet(req, res, seekPreviewSheet[1]);

  const seekPreviewFrame = url.pathname.match(/^\/seek-preview\/([0-9a-f-]{32,36})\/frame\.jpg$/i);
  if (req.method === 'GET' && seekPreviewFrame) return serveSeekPreviewFrame(req, res, seekPreviewFrame[1]);

  const seekPreviewMeta = url.pathname.match(/^\/seek-preview\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'GET' && seekPreviewMeta) return serveSeekPreviewMeta(req, res, seekPreviewMeta[1]);

  // HLS streaming endpoints (VLC-like in-browser playback)
  const hlsInfo = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/info$/i);
  if (req.method === 'GET' && hlsInfo) return serveHlsInfo(req, res, hlsInfo[1]);

  const hlsPlaylist = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/(?:index|master)\.m3u8$/i);
  if (req.method === 'GET' && hlsPlaylist) return serveHlsPlaylist(req, res, hlsPlaylist[1]);

  const hlsSegment = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/([^/]+)$/i);
  if (req.method === 'GET' && hlsSegment) return serveHlsSegment(req, res, hlsSegment[1], hlsSegment[2]);

  const hlsStop = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/stop$/i);
  if (req.method === 'POST' && hlsStop) {
    await stopHlsSession(hlsStop[1]);
    return send(res, 200, { ok: true });
  }

  const media = url.pathname.match(/^\/media\/([0-9a-f-]{32,36})$/i); if (req.method === 'GET' && media) return serveMedia(req, res, media[1], identity);
  return send(res, 404, { error: 'Not found.' });
}
ensureData().then(async () => {
  await hasFfmpeg();
  if (await hasFfmpeg()) await detectHlsVideoEncoder();
  await telegramBot.init();
  // When a Telegram download completes at 100%, check for new movies and email immediately.
  telegramBot.setDownloadCompleteCallback(() => {
    checkNewMoviesAndNotify().catch(() => {});
  });
  http.createServer((req, res) => route(req, res).catch((error) => {
    console.error(error);
    if (res.headersSent) {
      res.destroy();
      return;
    }
    send(res, 400, { error: error.message || 'Request failed.' });
  })).listen(PORT, HOST, () => {
    console.log(`Cinewave listening on ${HOST}:${PORT} (AUTH_MODE=${AUTH_MODE})`);
    console.log(`HLS max sessions=${HLS_MAX_SESSIONS}`);
    if (AUTH_MODE === 'cloudflare' && (!CF_ACCESS_TEAM_DOMAIN || !CF_ACCESS_AUD)) {
      console.warn('AUTH_MODE=cloudflare but CF_ACCESS_TEAM_DOMAIN / CF_ACCESS_AUD are not set.');
    }
    if (AUTH_MODE === 'password') {
      console.log('Password login enabled. Remote users sign in at /login; vault PC stays superadmin.');
    }
    startMovieEmailWatcher();
  });
});
