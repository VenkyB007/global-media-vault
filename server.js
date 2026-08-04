const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const { execFile } = require('node:child_process');
const { ZipArchive } = require('archiver');

const ROOT = __dirname;
const DATA = path.join(ROOT, 'data');
const UPLOADS = path.join(DATA, 'uploads');
const ALBUM_FILES = path.join(UPLOADS, 'albums');
const THUMBS = path.join(DATA, 'thumbs');
const DB = path.join(DATA, 'media.json');
const ALBUMS_DB = path.join(DATA, 'albums.json');
const SETTINGS = path.join(DATA, 'settings.json');
const ENGAGEMENT = path.join(DATA, 'engagement.json');
const KNOWN_MOVIES = path.join(DATA, 'known-movies.json');
const ALLOWLIST = path.join(ROOT, 'allowed-ips.json');
const ADMINLIST = path.join(ROOT, 'admin-ips.json');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_BYTES = Number(process.env.MAX_UPLOAD_MB || 250) * 1024 * 1024;
const MAX_ZIP_BYTES = Number(process.env.MAX_ZIP_MB || 2048) * 1024 * 1024;
const MAX_ZIP_FILES = 200;
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
const ACCEPTED = new Set([
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'image/heic-sequence',
  'video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v', 'video/3gpp', 'video/3gpp2',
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
const thumbJobs = new Map();
let ffmpegAvailable = null;

async function ensureData() {
  await fsp.mkdir(UPLOADS, { recursive: true });
  await fsp.mkdir(ALBUM_FILES, { recursive: true });
  await fsp.mkdir(THUMBS, { recursive: true });
  try { await fsp.access(DB); } catch { await fsp.writeFile(DB, '[]\n'); }
  try { await fsp.access(ALBUMS_DB); } catch { await fsp.writeFile(ALBUMS_DB, '[]\n'); }
  try { await fsp.access(SETTINGS); } catch { await fsp.writeFile(SETTINGS, '{"sharedFolder":""}\n'); }
  try { await fsp.access(ENGAGEMENT); } catch { await fsp.writeFile(ENGAGEMENT, '{}\n'); }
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
function summarizeEngagement(entry, ip) {
  const likes = entry?.likes || [];
  const dislikes = entry?.dislikes || [];
  let myVote = null;
  if (likes.includes(ip)) myVote = 'like';
  else if (dislikes.includes(ip)) myVote = 'dislike';
  return {
    views: entry?.views || 0,
    likes: likes.length,
    dislikes: dislikes.length,
    myVote,
  };
}
async function recordView(id, ip, rangeHeader) {
  // Only count a new open — not mid-file seeks / continued range requests.
  if (rangeHeader) {
    const m = String(rangeHeader).match(/bytes=(\d*)-/);
    if (m && m[1] !== '' && Number(m[1]) > 0) return null;
  }
  const store = await getEngagement();
  const entry = engagementEntry(store, id);
  entry.views += 1;
  await saveEngagement(store);
  return summarizeEngagement(entry, ip);
}
async function castVote(id, ip, vote) {
  const store = await getEngagement();
  const entry = engagementEntry(store, id);
  entry.likes = entry.likes.filter((x) => x !== ip);
  entry.dislikes = entry.dislikes.filter((x) => x !== ip);
  if (vote === 'like') entry.likes.push(ip);
  if (vote === 'dislike') entry.dislikes.push(ip);
  await saveEngagement(store);
  return summarizeEngagement(entry, ip);
}
function normalizedIp(value) { return (value || '').replace(/^::ffff:/, '').split('%')[0]; }
function requestIp(req) {
  if (TRUST_PROXY && req.headers['x-forwarded-for']) return normalizedIp(req.headers['x-forwarded-for'].split(',')[0].trim());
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
  return String(ip || '').replace(/^::ffff:/i, '');
}

function isLocalMachine(ip) { return ip === '127.0.0.1' || ip === '::1'; }

/** Admin = this host’s own addresses, plus any IPs listed in admin-ips.json. */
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

function isAdmin(ip) {
  const normalized = normalizeIp(ip);
  const hosts = hostAddresses();
  if (hosts.has(ip) || hosts.has(normalized) || isLocalMachine(normalized)) return true;
  return configuredAdminIps().some((rule) => matchesRule(normalized, rule) || matchesRule(ip, rule));
}

/** True when the request comes from the vault PC itself (not a phone / other device). */
function isHostClient(ip) {
  const normalized = normalizeIp(ip);
  const hosts = hostAddresses();
  return hosts.has(ip) || hosts.has(normalized) || isLocalMachine(normalized);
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
    : `${movies.length} new movies in Media Vault`;
  const vaultUrl = notify.vaultUrl || `http://127.0.0.1:${PORT}`;
  const text = [
    movies.length === 1 ? 'A new movie was added to Media Vault:' : 'New movies were added to Media Vault:',
    '',
    ...titles.map((t) => `• ${t}`),
    '',
    `Open the vault: ${vaultUrl}`,
  ].join('\n');
  const html = `
    <p>${movies.length === 1 ? 'A new movie was added to Media Vault:' : 'New movies were added to Media Vault:'}</p>
    <ul>${titles.map((t) => `<li>${t.replace(/</g, '&lt;')}</li>`).join('')}</ul>
    <p><a href="${vaultUrl}">Open Media Vault</a></p>
  `;

  const resendApiKey = process.env.RESEND_API_KEY || notify.resendApiKey || '';
  // Prefer Resend HTTP API when configured (no SMTP ports needed).
  // Send one message per recipient so addresses stay private.
  if (resendApiKey) {
    const from = notify.from || 'Media Vault <onboarding@resend.dev>';
    for (const to of recipients) {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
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
    console.log(`Movie email sent via Resend to ${recipients.length} recipient(s)`);
    return;
  }

  const smtp = notify.smtp || {};
  const smtpUser = process.env.SMTP_USER || smtp.user || '';
  // Prefer env; fall back to settings.json if you choose to keep it there.
  const smtpPass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || smtp.pass || '';
  if (!smtp.host || !smtpUser || !smtpPass) {
    console.warn('notifyEmail enabled but no SMTP password found (SMTP_PASS env or smtp.pass in settings).');
    return;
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

  const from = notify.from || smtpUser;
  for (const to of recipients) {
    await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });
  }
  console.log(`Movie email sent via SMTP to ${recipients.length} recipient(s)`);
}

async function checkNewMoviesAndNotify() {
  try {
    const settings = await getSettings();
    const folder = settings.sharedFolder;
    if (!folder) return;

    const movies = await folderItems(folder);
    const currentIds = movies.map((item) => item.id);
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
    const fresh = movies.filter((item) => !knownSet.has(item.id));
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

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    execFile('ffmpeg', args, { windowsHide: true, timeout: 120000 }, (error, _stdout, stderr) => {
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

async function publicMediaItem(item, ip) {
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
    ...summarizeEngagement(store[item.id], ip),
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
$owner.Text = 'Media Vault'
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
$dialog.Description = 'Choose the folder Media Vault should share'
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
async function upload(req, res) {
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
  send(res, 201, await publicMediaItem(item, requestIp(req)));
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

  const zipLabel = safeFilename(body.name || 'media-vault').replace(/\s+/g, '-');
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

async function serveMedia(req, res, id) {
  const item = (await allMedia()).find(x => x.id === id); if (!item) return send(res, 404, { error: 'Media not found.' });
  const ip = requestIp(req);
  recordView(id, ip, req.headers.range).catch(() => {});
  const file = mediaFilePath(item); let stat; try { stat = await fsp.stat(file); } catch { return send(res, 404, { error: 'Media file is unavailable.' }); }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const asAttachment = url.searchParams.get('download') === '1';
  const disposition = asAttachment ? 'attachment' : 'inline';
  const range = req.headers.range; const headers = { 'Content-Type': item.mime, 'Content-Disposition': `${disposition}; filename="${safeFilename(item.name)}"`, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
  if (range) { const m = range.match(/bytes=(\d*)-(\d*)/); const start = m && m[1] ? Number(m[1]) : 0; const end = m && m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1; if (!m || start > end || end >= stat.size) return send(res, 416, 'Range Not Satisfiable', 'text/plain'); headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`; headers['Content-Length'] = end - start + 1; res.writeHead(206, headers); return fs.createReadStream(file, { start, end }).pipe(res); }
  headers['Content-Length'] = stat.size; res.writeHead(200, headers); fs.createReadStream(file).pipe(res);
}

async function removeThumbFiles(id) {
  for (const name of [`${id}.jpg`, `${id}.json`]) {
    try { await fsp.unlink(path.join(THUMBS, name)); } catch { /* ignore */ }
  }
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
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`); const ip = requestIp(req);
  if (!allowed(ip)) return send(res, 403, { error: 'This IP address is not allowlisted.', ip });
  if (req.method === 'GET' && url.pathname === '/') return serveFile(res, 'index.html');
  if (req.method === 'GET' && ['/app.js', '/style.css'].includes(url.pathname)) return serveFile(res, url.pathname.slice(1));
  if (req.method === 'GET' && url.pathname === '/api/media') {
    const list = await allMedia();
    for (const item of list) {
      if (item.mime.startsWith('video/') || item.mime?.includes('heic') || item.mime?.includes('heif')) ensureThumb(item).catch(() => {});
    }
    return send(res, 200, await Promise.all(list.map((item) => publicMediaItem(item, ip))));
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
    if (!isAdmin(ip)) return send(res, 403, { error: 'Only the host admin can delete folders.' });
    const result = await deleteAlbum(deleteAlbumMatch[1]);
    if (result.error) return send(res, result.status || 400, { error: result.error });
    return send(res, 200, { ok: true, id: result.album.id });
  }
  const deleteMedia = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'DELETE' && deleteMedia) {
    if (!isAdmin(ip)) return send(res, 403, { error: 'Only the host admin can delete media.' });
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
    return send(res, 200, await castVote(vote[1], ip, choice === 'none' ? null : choice));
  }
  if (req.method === 'GET' && url.pathname === '/api/whoami') {
    return send(res, 200, {
      admin: isAdmin(ip),
      host: isHostClient(ip),
      ip: normalizeIp(ip),
    });
  }
  if (req.method === 'GET' && url.pathname === '/api/allowlist') {
    if (!isAdmin(ip)) return send(res, 403, { error: 'Allowlist can only be viewed by the host admin.' });
    return send(res, 200, { ips: await getAllowlist(), yourIp: normalizeIp(ip) });
  }
  if (req.method === 'PUT' && url.pathname === '/api/allowlist') {
    if (!isAdmin(ip)) return send(res, 403, { error: 'Allowlist can only be changed by the host admin.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const parsed = parseAllowlistInput(body.ips !== undefined ? body.ips : body.allowedIps);
    if (parsed.error) return send(res, 400, { error: parsed.error });
    if (!parsed.rules.length) return send(res, 400, { error: 'Add at least one IP address.' });

    const yourIp = normalizeIp(ip);
    const coversSelf = parsed.rules.some((rule) => matchesRule(yourIp, rule) || matchesRule(ip, rule));
    if (!coversSelf) {
      return send(res, 400, {
        error: `Your current IP (${yourIp}) is not in the list. Add it first so you do not lock yourself out.`,
        yourIp,
      });
    }

    await saveAllowlist(parsed.rules);
    return send(res, 200, { ips: parsed.rules, yourIp });
  }
  if (req.method === 'GET' && url.pathname === '/api/settings') {
    if (!isAdmin(ip)) return send(res, 403, { error: 'Folder settings can only be viewed by the host admin.' });
    return send(res, 200, publicAdminSettings(await getSettings()));
  }
  if (req.method === 'POST' && url.pathname === '/api/choose-folder') {
    if (!isAdmin(ip)) return send(res, 403, { error: 'Folder selection can only be opened by the host admin.' });
    // Never open a Windows dialog for remote devices — it would appear on the vault PC.
    if (!isHostClient(ip)) {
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
    if (!isAdmin(ip)) return send(res, 403, { error: 'Folder settings can only be changed by the host admin.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const folder = body.sharedFolder !== undefined ? String(body.sharedFolder || '').trim() : undefined;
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
  if (req.method === 'POST' && url.pathname === '/api/media') return upload(req, res);
  const thumb = url.pathname.match(/^\/thumb\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'GET' && thumb) return serveThumb(req, res, thumb[1]);
  const media = url.pathname.match(/^\/media\/([0-9a-f-]{32,36})$/i); if (req.method === 'GET' && media) return serveMedia(req, res, media[1]);
  return send(res, 404, { error: 'Not found.' });
}
ensureData().then(async () => {
  await hasFfmpeg();
  http.createServer((req, res) => route(req, res).catch((error) => {
    console.error(error);
    if (res.headersSent) {
      res.destroy();
      return;
    }
    send(res, 400, { error: error.message || 'Request failed.' });
  })).listen(PORT, HOST, () => {
    console.log(`Global Media Vault listening on ${HOST}:${PORT}`);
    startMovieEmailWatcher();
  });
});
