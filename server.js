const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const { execFile, execFileSync } = require('node:child_process');
const { ZipArchive } = require('archiver');
const telegramBot = require('./telegram-bot');
const { createPackagePipeline } = require('./lib/package-pipeline');
const { createSubtitleStore } = require('./lib/subtitles');
const { stripUploaderTags, hasUploaderTag } = require('./lib/release-name');
const { createMetadataStore } = require('./lib/metadata');
const { parseEpisode, seriesKey, createSeriesStore } = require('./lib/series');
const { createSubSync } = require('./lib/subsync');
const { createSubAligner } = require('./lib/subalign');
const { createTheatre } = require('./lib/theatre');
const { createPresence } = require('./lib/presence');
const { createActivity } = require('./lib/activity');
const { createMyList } = require('./lib/mylist');
const { createOttReleases } = require('./lib/ott-releases');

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
const PROGRESS = path.join(DATA, 'progress.json');
const LANG_PREFS = path.join(DATA, 'lang-prefs.json');
const SUBTITLES_DIR = path.join(DATA, 'subtitles');
const METADATA_DIR = path.join(DATA, 'metadata');
const KNOWN_MOVIES = path.join(DATA, 'known-movies.json');
const ADDED_BY_DB = path.join(DATA, 'movie-added-by.json');
const ALLOWLIST = path.join(ROOT, 'allowed-ips.json');
const ADMINLIST = path.join(ROOT, 'admin-ips.json');
const ACCESS_DB = path.join(DATA, 'access.json');
const REQUESTS_DB = path.join(DATA, 'movie-requests.json');
const ACCESS_FEATURES = ['delete', 'folder', 'email', 'telegram', 'rename'];

// Admin-set display-title overrides, keyed by media id. A media id is sha256(path), so
// renaming the file on disk would orphan its thumbnail/package/preview/progress; instead we
// store a custom title here and apply it wherever a title is shown. Kept in memory and only
// re-read when written, so it costs nothing on the hot media-listing path.
const TITLE_OVERRIDES_DB = path.join(DATA, 'title-overrides.json');
let titleOverridesCache = null;
function loadTitleOverrides() {
  if (titleOverridesCache) return titleOverridesCache;
  try {
    const raw = JSON.parse(fs.readFileSync(TITLE_OVERRIDES_DB, 'utf8'));
    titleOverridesCache = raw && typeof raw === 'object' ? raw : {};
  } catch {
    titleOverridesCache = {};
  }
  return titleOverridesCache;
}
function getTitleOverride(id) {
  const v = loadTitleOverrides()[id];
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}
async function setTitleOverride(id, title) {
  const map = { ...loadTitleOverrides() };
  if (title) map[id] = title; else delete map[id];
  titleOverridesCache = map;
  await fsp.writeFile(TITLE_OVERRIDES_DB, JSON.stringify(map, null, 2) + '\n');
}
// Admin-set default audio language per film, keyed by media id ("tel", "hin", ...). The
// file's own first track is otherwise the default, which is wrong for releases that put a
// dub first (e.g. a Telugu film shipped as Telugu-Hindi with Hindi as track 0).
const AUDIO_DEFAULTS_DB = path.join(DATA, 'audio-defaults.json');
let audioDefaultsCache = null;
function loadAudioDefaults() {
  if (audioDefaultsCache) return audioDefaultsCache;
  try {
    const raw = JSON.parse(fs.readFileSync(AUDIO_DEFAULTS_DB, 'utf8'));
    audioDefaultsCache = raw && typeof raw === 'object' ? raw : {};
  } catch {
    audioDefaultsCache = {};
  }
  return audioDefaultsCache;
}
function getAudioDefault(id) {
  const v = loadAudioDefaults()[id];
  return typeof v === 'string' && v.trim() ? v.trim().toLowerCase() : null;
}
async function setAudioDefault(id, lang) {
  const map = { ...loadAudioDefaults() };
  if (lang) map[id] = lang; else delete map[id];
  audioDefaultsCache = map;
  await fsp.writeFile(AUDIO_DEFAULTS_DB, JSON.stringify(map, null, 2) + '\n');
}
/** Track index the player should start on: the admin-set language if present, else the file's first track. */
function defaultAudioIndex(id, audio) {
  if (!Array.isArray(audio) || !audio.length) return null;
  const want = getAudioDefault(id);
  if (want) {
    const hit = audio.find((a) => {
      const code = String(a.language || '').toLowerCase();
      return code === want || trackLangName(code).toLowerCase() === want
        || trackLangName(code).toLowerCase() === trackLangName(want).toLowerCase();
    });
    if (hit) return { index: hit.index, admin: true };
  }
  return { index: audio[0].index, admin: false };
}
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_BYTES = Number(process.env.MAX_UPLOAD_MB || 250) * 1024 * 1024;
const MAX_ZIP_BYTES = Number(process.env.MAX_ZIP_MB || 2048) * 1024 * 1024;
const MAX_ZIP_FILES = 200;
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';
/** `ip` = allowlist; `cloudflare` = Access JWT; `password` = in-app email + password. */
function parseAuthMode(raw) {
  const mode = String(raw || '').toLowerCase();
  if (mode === 'cloudflare') return 'cloudflare';
  if (mode === 'password' || mode === 'local') return 'password';
  if (mode === 'ip') return 'ip';
  // AUTH_MODE not set. Once password login has been used on this install (the session
  // secret exists) the safe default is to keep it: starting with a bare `node server.js`
  // used to silently fall back to the IP allowlist, which through the Cloudflare tunnel
  // makes every visitor look like the vault PC — i.e. superadmin with no login at all.
  if (fs.existsSync(path.join(__dirname, 'data', 'session-secret'))) {
    console.warn('AUTH_MODE is not set; password login was configured before, so using AUTH_MODE=password. Start via run-server.ps1 to set the environment explicitly.');
    return 'password';
  }
  return 'ip';
}
const AUTH_MODE = parseAuthMode(process.env.AUTH_MODE);
if (AUTH_MODE === 'ip' && !process.env.HOST) {
  console.warn('AUTH_MODE=ip with HOST=0.0.0.0: anyone who can reach this port (or the tunnel) is trusted by IP. Set AUTH_MODE=password for internet exposure.');
}
const CF_ACCESS_TEAM_DOMAIN = String(process.env.CF_ACCESS_TEAM_DOMAIN || '').trim().replace(/\/$/, '');
const CF_ACCESS_AUD = String(process.env.CF_ACCESS_AUD || '').trim();
const SESSION_COOKIE = 'cinewave_session';
const SESSION_TTL_SEC = 14 * 24 * 60 * 60;
const MIN_PASSWORD_LENGTH = 8;
const SESSION_SECRET_FILE = path.join(DATA, 'session-secret');
let sessionSecretCache = String(process.env.SESSION_SECRET || '').trim();
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
/** Max concurrent on-demand HLS ffmpeg jobs (home vault default: 1). */
const HLS_MAX_SESSIONS = Math.max(1, Number(process.env.HLS_MAX_SESSIONS || 6) || 6);
// Live-transcode segment length. Shorter = faster first frame and faster seek-restart;
// 2 s keeps request overhead negligible on a LAN.
const HLS_SEGMENT_SECONDS = Math.min(10, Math.max(1, Number(process.env.HLS_SEGMENT_SECONDS || 2) || 2));
// Max GOP in frames for the encoders (30 fps worst case); -force_key_frames pins the
// exact segment boundary regardless of source frame rate.
const HLS_GOP_FRAMES = Math.round(HLS_SEGMENT_SECONDS * 30);
// Software encode threads: enough to outrun 2× playback on 1080p, still leaves cores
// for the package pipeline and the HTTP server.
// Read-chunk size for direct (progressive) streaming and downloads.
const MEDIA_READ_CHUNK = Math.max(64 * 1024, Number(process.env.MEDIA_READ_CHUNK || 1024 * 1024) || 1024 * 1024);
const HLS_X264_THREADS = Math.max(2, Math.min(4, Math.floor(os.cpus().length / 2) || 2));
/** Optional force: copy | libx264 | h264_nvenc | h264_amf | h264_qsv */
const HLS_VIDEO_ENCODER = String(process.env.HLS_VIDEO_ENCODER || '').trim().toLowerCase();
const PACKAGES_DIR = path.join(DATA, 'packages');
const TOOLS_DIR = path.join(ROOT, 'tools');
/** Netflix-style storyboard: a tile every ~10 s, 10x10 tiles per JPEG sheet. */
const SEEK_SPRITE_VERSION = 2; // bump to rebuild every storyboard
const SEEK_SPRITE_MAX_TILES = 600; // long films space tiles out past 10 s
const SEEK_SPRITE_COLS = 10;
const SEEK_SPRITE_ROWS = 10;
const SEEK_SPRITE_TILE_W = 320; // shown at ~240 CSS px, so sharp on HiDPI too
const SEEK_SPRITE_MIN_INTERVAL = 10; // seconds between tiles
const SEEK_DETECT_W = 640; // working width for tonemap + letterbox detection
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
// Live transcode output goes to the NVMe SSD (OS temp), not the library HDD. On the
// HDD every live session wrote its segments back onto the disk it was reading movies
// from: two live viewers kept D: 100% busy and slowed every other stream. HLS_DIR
// overrides; with under 20 GB free on the SSD it stays next to the data folder.
const HLS_DIR = (() => {
  const override = String(process.env.HLS_DIR || '').trim();
  if (override) return override;
  const ssd = path.join(os.tmpdir(), 'cinewave-hls');
  try {
    const st = fs.statfsSync(os.tmpdir());
    if (st.bavail * st.bsize >= 20 * 1024 ** 3) return ssd;
  } catch { /* fall through */ }
  return path.join(DATA, 'hls');
})();
// A live transcode used to read the movie as fast as the disk allowed, racing far ahead
// of the viewer and saturating the HDD for everyone else. It now bursts the first 90 s
// (fast start) and then reads at 3x realtime - still well ahead of 2x playback.
const HLS_READRATE = Math.max(1.5, Number(process.env.HLS_READRATE || 3) || 3);
const HLS_READ_BURST_SEC = 90;

// The Chocolatey ffmpeg 8.x on PATH is built against NVENC SDK 13.1, which needs an
// NVIDIA driver >= 610; this box has 560.94, so the RTX 3060 encoder fails to open and
// everything silently fell back to the integrated AMD GPU. The bundled 7.1 build targets
// SDK 12.x and drives NVENC fine on this driver. Override with FFMPEG_PATH if needed.
const BUNDLED_FFMPEG_DIR = path.join(__dirname, 'tools', 'ffmpeg');
function resolveBinary(name, envVar) {
  const override = String(process.env[envVar] || '').trim();
  if (override) return override;
  const bundled = path.join(BUNDLED_FFMPEG_DIR, process.platform === 'win32' ? `${name}.exe` : name);
  try {
    fs.accessSync(bundled);
    return bundled;
  } catch {
    return name;
  }
}
const FFMPEG = resolveBinary('ffmpeg', 'FFMPEG_PATH');
const FFPROBE = resolveBinary('ffprobe', 'FFPROBE_PATH');
// jellyfin-ffmpeg, used only for HDR sources: it has `tonemap_cuda`, which keeps the
// HDR->SDR tonemap on the GPU. The bundled build can only tonemap on the CPU (zscale),
// which held a 4K HDR ladder encode to 1.7x realtime; tonemap_cuda measured 7.9x.
// Everything else stays on the bundled build. Enabled once the startup probe passes.
const FFMPEG_TONEMAP = (() => {
  const override = String(process.env.FFMPEG_TONEMAP_PATH || '').trim();
  if (override) return override;
  const bundled = path.join(__dirname, 'tools', 'jellyfin-ffmpeg', process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
  try {
    fs.accessSync(bundled);
    return bundled;
  } catch {
    return '';
  }
})();
let gpuTonemapReady = false;
const thumbJobs = new Map();
const seekSpriteJobs = new Map();
const seekFrameJobs = new Map();
let ffmpegAvailable = null;
/** @type {ReturnType<typeof createPackagePipeline> | null} */
let packagePipeline = null;

async function ensureData() {
  await fsp.mkdir(UPLOADS, { recursive: true });
  await fsp.mkdir(ALBUM_FILES, { recursive: true });
  await fsp.mkdir(THUMBS, { recursive: true });
  await fsp.mkdir(SEEK_PREVIEWS, { recursive: true });
  await fsp.mkdir(HLS_DIR, { recursive: true });
  await fsp.mkdir(PACKAGES_DIR, { recursive: true });
  await fsp.mkdir(SUBTITLES_DIR, { recursive: true });
  await fsp.mkdir(METADATA_DIR, { recursive: true });
  await fsp.mkdir(TOOLS_DIR, { recursive: true });
  try { await fsp.access(DB); } catch { await fsp.writeFile(DB, '[]\n'); }
  try { await fsp.access(ALBUMS_DB); } catch { await fsp.writeFile(ALBUMS_DB, '[]\n'); }
  try { await fsp.access(SETTINGS); } catch { await fsp.writeFile(SETTINGS, '{"sharedFolder":""}\n'); }
  try { await fsp.access(ENGAGEMENT); } catch { await fsp.writeFile(ENGAGEMENT, '{}\n'); }
  try { await fsp.access(ACCESS_DB); } catch { await fsp.writeFile(ACCESS_DB, '{"admins":[],"guests":[],"pending":[],"grants":{},"passwords":{}}\n'); }
  if (AUTH_MODE === 'password') await getSessionSecret();
  await presence.load();
  await activity.load();
}
async function getMedia() { return JSON.parse(await fsp.readFile(DB, 'utf8')); }
async function saveMedia(media) { await fsp.writeFile(DB, JSON.stringify(media, null, 2) + '\n'); invalidateMediaCache(); }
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
  // Never hand the key back to the browser; just say whether one is stored.
  out.subtitles = { hasSubdlApiKey: Boolean(out.subtitles?.subdlApiKey) };
  out.hasTmdbApiKey = Boolean(out.tmdbApiKey || process.env.TMDB_API_KEY);
  out.hasOmdbApiKey = Boolean(out.omdbApiKey || process.env.OMDB_API_KEY);
  delete out.tmdbApiKey;
  delete out.omdbApiKey;
  // The Telegram session string is a full login to that account. The Telegram panel
  // reads its own masked view from /api/telegram/config, so nothing here needs it.
  delete out.telegram;
  if (out.googleAuth) {
    out.googleAuth = { ...out.googleAuth };
    delete out.googleAuth.clientSecret;
  }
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
/** Free/total bytes on the drive holding the movie library (the data folder when none is set). */
async function libraryDiskSpace() {
  let folder = DATA;
  try { folder = (await getSettings()).sharedFolder || DATA; } catch { /* keep DATA */ }
  try {
    const st = await fsp.statfs(folder);
    return { path: folder, free: st.bavail * st.bsize, total: st.blocks * st.bsize };
  } catch { return null; }
}
async function saveSettings(settings) { await fsp.writeFile(SETTINGS, JSON.stringify(settings, null, 2) + '\n'); invalidateMediaCache(); }
// Resume points, keyed by viewer then item: { [viewerKey]: { [itemId]: {position,duration,updatedAt} } }.
// Writes are debounced because the player heartbeats every 15s per active viewer.
let progressCache = null;
let progressWriteTimer = null;

// Below this, the viewer has barely started - resuming would be noise, not help.
const RESUME_MIN_SECONDS = 60;
// Within this of the end, treat it as finished and start over next time.
const RESUME_END_MARGIN = 120;

async function getProgress() {
  if (progressCache) return progressCache;
  try {
    progressCache = JSON.parse(await fsp.readFile(PROGRESS, 'utf8'));
  } catch {
    progressCache = {};
  }
  if (!progressCache || typeof progressCache !== 'object') progressCache = {};
  return progressCache;
}

function saveProgressSoon() {
  progressStamp++;
  if (progressWriteTimer) return;
  progressWriteTimer = setTimeout(async () => {
    progressWriteTimer = null;
    const data = progressCache || {};
    try {
      await fsp.writeFile(PROGRESS, JSON.stringify(data, null, 2));
    } catch { /* retried on the next heartbeat */ }
  }, 5000);
  if (typeof progressWriteTimer.unref === 'function') progressWriteTimer.unref();
}

/**
 * Per-viewer, per-movie record: resume position plus the audio / subtitle choice.
 * `position` / `duration` are updated only when supplied (a preference-only save
 * leaves the resume point alone); `prefs.audio` / `prefs.subtitle` likewise.
 */
async function recordProgress(viewer, id, position, duration, prefs = {}) {
  if (!viewer || !id) return null;
  const store = await getProgress();
  if (!store[viewer] || typeof store[viewer] !== 'object') store[viewer] = {};
  const entry = { ...(store[viewer][id] || {}) };
  let finished = false;
  if (prefs && typeof prefs === 'object') {
    if (prefs.audio !== undefined && prefs.audio !== null && Number.isFinite(Number(prefs.audio))) {
      entry.audio = Math.max(0, Math.floor(Number(prefs.audio)));
    }
    if (prefs.subtitle !== undefined && prefs.subtitle !== null && Number.isFinite(Number(prefs.subtitle))) {
      entry.subtitle = Math.floor(Number(prefs.subtitle)); // -1 = off
    }
  }
  if (position !== undefined && position !== null) {
    const pos = Math.max(0, Number(position) || 0);
    const dur = Math.max(0, Number(duration) || 0);
    finished = dur > 0 && pos >= dur - RESUME_END_MARGIN;
    if (finished || pos < RESUME_MIN_SECONDS) {
      // Finished or barely started: no resume point, so it opens from the top.
      entry.position = 0;
      entry.duration = dur;
    } else {
      entry.position = pos;
      entry.duration = dur;
    }
  }
  const hasPrefs = entry.audio !== undefined || entry.subtitle !== undefined;
  if (!(Number(entry.position) > 0) && !hasPrefs) {
    if (store[viewer][id]) {
      delete store[viewer][id];
      saveProgressSoon();
    }
    return { position: 0, duration: Number(entry.duration) || 0, finished };
  }
  entry.updatedAt = new Date().toISOString();
  store[viewer][id] = entry;
  saveProgressSoon();
  return { ...entry, finished };
}

async function readProgress(viewer, id) {
  if (!viewer) return null;
  const store = await getProgress();
  const entry = store[viewer] && store[viewer][id];
  if (!entry) return null;
  return {
    position: Number(entry.position) || 0,
    duration: Number(entry.duration) || 0,
    audio: entry.audio === undefined ? null : Number(entry.audio),
    subtitle: entry.subtitle === undefined ? null : Number(entry.subtitle),
    updatedAt: entry.updatedAt || null,
  };
}

// Each viewer's preferred audio / subtitle language, kept across every title until
// they pick another one: { [viewerKey]: { audio: 'Telugu', subtitle: 'English'|'off' } }.
// Language names (not codes) so 'tel', 'te' and 'telugu' all match the same choice.
let langPrefsCache = null;
function loadLangPrefs() {
  if (langPrefsCache) return langPrefsCache;
  try { langPrefsCache = JSON.parse(fs.readFileSync(LANG_PREFS, 'utf8')); }
  catch { langPrefsCache = {}; }
  if (!langPrefsCache || typeof langPrefsCache !== 'object') langPrefsCache = {};
  return langPrefsCache;
}

function langPrefName(code) {
  return trackLangName(String(code || '').replace(/[^a-z-]/gi, '').slice(0, 20)).toLowerCase();
}

async function recordLangPref(viewer, { audioLang, subLang } = {}) {
  if (!viewer) return;
  const store = loadLangPrefs();
  const entry = { ...(store[viewer] || {}) };
  if (audioLang !== undefined) {
    const name = langPrefName(audioLang);
    if (name) entry.audio = name;
  }
  if (subLang !== undefined) {
    const name = subLang === 'off' ? 'off' : langPrefName(subLang);
    if (name) entry.subtitle = name;
  }
  if (entry.audio === store[viewer]?.audio && entry.subtitle === store[viewer]?.subtitle) return;
  entry.updatedAt = new Date().toISOString();
  store[viewer] = entry;
  try { await fsp.writeFile(LANG_PREFS, JSON.stringify(store, null, 2) + '\n'); }
  catch { /* kept in memory; written again on the next change */ }
}

/** Track indexes matching the viewer's saved languages, or null where nothing matches. */
function preferredTracks(viewer, audio, subtitles) {
  const pref = viewer && loadLangPrefs()[viewer];
  if (!pref) return { audio: null, subtitle: null };
  const pick = (tracks, want) => {
    if (!want || !Array.isArray(tracks)) return null;
    const hit = tracks.find((t) => langPrefName(t.language) === want);
    return hit ? hit.index : null;
  };
  return {
    audio: pick(audio, pref.audio),
    subtitle: pref.subtitle === 'off' ? -1 : pick(subtitles, pref.subtitle),
  };
}

async function readAllProgress(viewer) {
  if (!viewer) return {};
  const store = await getProgress();
  return store[viewer] || {};
}

// Who has really watched each title, from resume positions. The /view endpoint
// only started counting on 2026-09-20 and the TV app never calls it, so on its
// own it left the Top 10 with three entries. A viewer counts once they are 30s
// in (or past 90% of a short file). Rebuilt lazily whenever progress changes.
const WATCHED_MIN_SECONDS = 30;
let watchersCache = null; // { source: progressStore, byId: Map<id, Set<viewer>> }
async function watchersByItem() {
  const store = await getProgress();
  if (watchersCache && watchersCache.source === store && watchersCache.stamp === progressStamp) return watchersCache.byId;
  const byId = new Map();
  for (const [viewer, items] of Object.entries(store)) {
    if (!items || typeof items !== 'object') continue;
    for (const [id, rec] of Object.entries(items)) {
      const position = Number(rec?.position) || 0;
      const duration = Number(rec?.duration) || 0;
      const watched = position >= WATCHED_MIN_SECONDS || (duration > 0 && position / duration >= 0.9);
      if (!watched) continue;
      if (!byId.has(id)) byId.set(id, new Set());
      byId.get(id).add(viewer);
    }
  }
  watchersCache = { source: store, stamp: progressStamp, byId };
  return byId;
}
let progressStamp = 0;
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
// YouTube-style video views: the player reports ~30s of real playback, and a
// repeat view by the same person only counts again after a cool-off window.
const VIEW_DEDUPE_MS = 6 * 60 * 60 * 1000;
async function registerView(id, viewerKey) {
  const store = await getEngagement();
  const entry = engagementEntry(store, id);
  if (!entry.viewers || typeof entry.viewers !== 'object') entry.viewers = {};
  const last = Date.parse(entry.viewers[viewerKey] || '') || 0;
  if (Date.now() - last >= VIEW_DEDUPE_MS) {
    entry.views += 1;
    entry.viewers[viewerKey] = new Date().toISOString();
    await saveEngagement(store);
  }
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
/**
 * Forwarded client headers are honoured when TRUST_PROXY is set, and *always* when the TCP
 * peer is loopback: the Cloudflare tunnel connects from 127.0.0.1 and stamps the real
 * visitor in cf-connecting-ip / x-forwarded-for, while a genuine local browser never sends
 * those headers. Without this, a bare `node server.js` (no run-server.ps1 environment)
 * made every tunnel visitor look like the vault PC — superadmin with no login at all.
 */
function isLoopbackPeer(req) {
  const peer = normalizedIp(req.socket?.remoteAddress || '');
  return peer === '127.0.0.1' || peer === '::1' || peer.startsWith('127.');
}
function requestIp(req) {
  if (TRUST_PROXY || isLoopbackPeer(req)) {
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

/** Public Google OAuth config from data/settings.json → { googleAuth: { clientId, hostedDomain } }. */
function googleAuthConfig() {
  try {
    const settings = JSON.parse(fs.readFileSync(SETTINGS, 'utf8'));
    const g = settings.googleAuth || {};
    const clientId = String(g.clientId || '').trim();
    return { enabled: Boolean(clientId), clientId, hostedDomain: String(g.hostedDomain || '').trim().toLowerCase() };
  } catch {
    return { enabled: false, clientId: '', hostedDomain: '' };
  }
}

// Google's signing keys rotate; cache them for the lifetime the response allows.
let googleJwksCache = { keys: null, expiresAt: 0 };
async function googleJwks() {
  const now = Date.now();
  if (googleJwksCache.keys && now < googleJwksCache.expiresAt) return googleJwksCache.keys;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs');
  if (!r.ok) throw new Error('could not reach Google to verify the sign-in');
  const data = await r.json();
  let ttlMs = 3600 * 1000;
  const m = String(r.headers.get('cache-control') || '').match(/max-age=(\d+)/);
  if (m) ttlMs = Math.min(Number(m[1]) * 1000, 6 * 3600 * 1000);
  googleJwksCache = { keys: Array.isArray(data.keys) ? data.keys : [], expiresAt: now + ttlMs };
  return googleJwksCache.keys;
}

function decodeJwtSegment(seg) {
  return JSON.parse(Buffer.from(String(seg), 'base64url').toString('utf8'));
}

/** Verify a Google ID token (RS256) end-to-end and return { email, name, hd }. Throws on any failure. */
async function verifyGoogleIdToken(idToken, clientId) {
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) throw new Error('malformed token');
  const header = decodeJwtSegment(parts[0]);
  if (header.alg !== 'RS256') throw new Error('unexpected token algorithm');
  const keys = await googleJwks();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('unknown signing key');
  const pubKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const signed = `${parts[0]}.${parts[1]}`;
  const ok = crypto.createVerify('RSA-SHA256').update(signed).verify(pubKey, Buffer.from(parts[2], 'base64url'));
  if (!ok) throw new Error('bad token signature');
  const p = decodeJwtSegment(parts[1]);
  if (p.iss !== 'accounts.google.com' && p.iss !== 'https://accounts.google.com') throw new Error('wrong issuer');
  if (p.aud !== clientId) throw new Error('token was not issued for this app');
  const now = Math.floor(Date.now() / 1000);
  if (!p.exp || p.exp < now - 60) throw new Error('token expired');
  if (p.nbf && p.nbf > now + 60) throw new Error('token not yet valid');
  if (!p.email) throw new Error('no email in token');
  if (p.email_verified !== true && p.email_verified !== 'true') throw new Error('Google email is not verified');
  return { email: normalizeEmail(p.email), name: String(p.name || ''), hd: String(p.hd || '').toLowerCase() };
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
  // A "request raised" ticket is signed with the same key but is never a session.
  if (payload.kind) return null;
  const email = normalizeEmail(payload.email);
  if (!isValidEmail(email)) return null;
  const exp = Number(payload.exp);
  if (!Number.isFinite(exp) || Math.floor(Date.now() / 1000) >= exp) return null;
  return { email, exp };
}

// —— "Request raised" ticket ——
// Someone who just asked for access (Google verified them, or they chose a password) gets a
// ticket cookie. Their login page polls /api/auth/pending-status with it, so the moment an
// admin approves them the ticket is traded for a real session and they walk straight in.
const PENDING_COOKIE = 'cinewave_pending';
const PENDING_TTL_SEC = 7 * 24 * 60 * 60;

async function setPendingTicket(res, email) {
  const exp = Math.floor(Date.now() / 1000) + PENDING_TTL_SEC;
  const token = await signSessionPayload({ kind: 'pending', email: normalizeEmail(email), exp });
  appendSetCookie(res, `${PENDING_COOKIE}=${encodeURIComponent(token)}; ${sessionCookieOptions(PENDING_TTL_SEC)}`);
}

function clearPendingTicket(res) {
  appendSetCookie(res, `${PENDING_COOKIE}=; ${sessionCookieOptions(0)}`);
}

async function readPendingTicket(req) {
  const token = parseCookies(req)[PENDING_COOKIE];
  if (!token || !String(token).includes('.')) return null;
  const [body, sig] = String(token).split('.');
  const secret = await getSessionSecret();
  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(sig || '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    const email = normalizeEmail(payload.email);
    if (payload.kind !== 'pending' || !isValidEmail(email)) return null;
    if (Math.floor(Date.now() / 1000) >= Number(payload.exp)) return null;
    return email;
  } catch {
    return null;
  }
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

/** Who queued each movie is owner-level info: superadmin plus the owner-granted `manageAdmins` admin. */
function canSeeAddedBy(identity) {
  return canManageAdmins(identity);
}

function canManageAdmins(identity) {
  if (isSuperadmin(identity)) return true;
  // Delegated admin management: an admin the superadmin granted the `manageAdmins`
  // capability (set directly in access.grants, not via the per-feature grant UI, so it
  // stays owner-controlled). Such an admin can promote/demote other admins and set their
  // grants, but is not otherwise a superadmin.
  if (getRole(identity) === 'admin') {
    const grants = getAccessSync().grants[subjectKey(identity)] || {};
    return grants.manageAdmins === true;
  }
  return false;
}

// —— Movie requests: guests ask, admins reply / queue the download ——
const MOVIE_REQUEST_STATUSES = ['pending', 'added', 'declined'];

function readMovieRequests() {
  try {
    const raw = JSON.parse(fs.readFileSync(REQUESTS_DB, 'utf8'));
    return Array.isArray(raw) ? raw.filter((r) => r && r.id && r.title) : [];
  } catch {
    return [];
  }
}

function saveMovieRequests(list) {
  fs.writeFileSync(REQUESTS_DB, JSON.stringify(list, null, 2));
}

function requesterKey(identity) {
  return String(identity.email || identity.ip || '').toLowerCase();
}

// —— Folder (album) sharing: the creator owns the folder and picks who sees it ——
function normalizeAlbumMemberList(list) {
  return [...new Set((Array.isArray(list) ? list : [])
    .map((v) => String(v || '').trim().toLowerCase())
    .filter(Boolean))].slice(0, 200);
}

function albumVisibleTo(album, key, admin) {
  if (!album || admin) return true;
  if ((album.visibility === 'members' ? 'members' : 'all') === 'all') return true;
  if (album.owner && album.owner === key) return true;
  return (album.members || []).includes(key) || (album.invites || []).includes(key);
}

function publicAlbum(album, key, admin) {
  const canManage = admin || Boolean(album.owner && album.owner === key);
  const out = {
    id: album.id,
    name: album.name,
    createdAt: album.createdAt,
    count: album.count,
    owner: album.owner || null,
    visibility: album.visibility === 'members' ? 'members' : 'all',
    canManage,
  };
  if (canManage) {
    out.members = album.members || [];
    out.invites = album.invites || [];
  }
  return out;
}

/** Strip items that live in folders the viewer was not given access to. */
async function mediaVisibleFor(identity, list) {
  if (isAdmin(identity)) return list;
  const key = requesterKey(identity);
  const byId = new Map((await getAlbums()).map((a) => [a.id, a]));
  return list.filter((item) => !item.albumId || albumVisibleTo(byId.get(item.albumId), key, false));
}

function pendingMovieRequestStats(list = readMovieRequests()) {
  let count = 0;
  let latestAt = '';
  for (const r of list) {
    if (r.status !== 'pending') continue;
    count += 1;
    const at = String(r.requestedAt || '');
    if (at > latestAt) latestAt = at;
  }
  return { count, latestAt };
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
  if (canManageAdmins(viewer)) {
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
function contentType(file) { return { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json; charset=utf-8' }[path.extname(file)] || 'application/octet-stream'; }
const PUBLIC_ICON_FILES = new Set(['/icon.svg', '/icon-192.png', '/icon-512.png', '/icon-1024.png', '/icon-maskable-512.png',
  '/apple-touch-icon.png', '/apple-touch-icon-precomposed.png', '/favicon.ico', '/manifest.webmanifest']);
async function serveFile(res, filename) { const content = await fsp.readFile(path.join(ROOT, 'public', filename)); send(res, 200, content, contentType(filename)); }

// —— Signed file links for external players ——
// VLC / MX Player can't send our login cookie, so "open in external player" gets a
// link that carries its own proof: who asked, which file, until when. It opens that
// one file only, and stops working if the viewer loses access.
const EXTERNAL_LINK_TTL_SEC = 12 * 60 * 60;
const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function externalLinkSig(id, exp, who) {
  return b64url(crypto.createHmac('sha256', await getSessionSecret()).update(`ext|${id}|${exp}|${who}`).digest()).slice(0, 32);
}
async function externalLinkPath(item, identity) {
  const exp = Math.floor(Date.now() / 1000) + EXTERNAL_LINK_TTL_SEC;
  const who = identity.email ? b64url(identity.email) : 'host';
  const sig = await externalLinkSig(item.id, exp, who);
  const fileName = safeFilename(String(item.name || 'video').split(/[\\/]/).pop());
  return `/x/${item.id}/${exp}/${who}/${sig}/${encodeURIComponent(fileName)}`;
}
/** Identity a signed link stands for, or null when it is forged, expired or revoked. */
async function identityFromExternalLink(req, id, exp, who, sig) {
  if (!(Number(exp) > Date.now() / 1000)) return null;
  const want = await externalLinkSig(id, exp, who);
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  const ip = normalizeIp(requestIp(req));
  const identity = who === 'host'
    ? { kind: 'ip', id: '127.0.0.1', email: null, ip: '127.0.0.1', host: true }
    : { kind: 'email', id: Buffer.from(who.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'), ip, host: false };
  if (identity.kind === 'email') identity.email = identity.id;
  return isAuthorized(identity) ? identity : null;
}

/** Library id of a shared-folder file — the same hash folderItems() assigns. */
function folderItemIdForPath(full) {
  return crypto.createHash('sha256').update(path.resolve(full)).digest('hex').slice(0, 32);
}

async function folderItems(folder) {
  if (!folder) return [];
  const root = path.resolve(folder); const found = [];
  async function walk(directory) {
    for (const entry of await fsp.readdir(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase(); const mime = EXT_TO_MIME[ext];
        if (mime) {
          const stat = await fsp.stat(full);
          // A download that died before writing a byte (full disk, killed process) leaves
          // a 0-byte file. It is not a movie: nothing can probe, package or play it.
          if (!stat.size) continue;
          found.push({ id: crypto.createHash('sha256').update(full).digest('hex').slice(0, 32), source: 'folder', file: full, name: path.relative(root, full), mime, size: stat.size, createdAt: stat.birthtime.toISOString() }); }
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

// allMedia() walks the whole shared folder (readdir + stat per file) and re-reads the
// upload DB. Streaming hits it on every byte-range request and every HLS playlist
// fetch, so a seek used to pay a full library scan before the first byte moved. Cache
// the scan briefly and share one in-flight walk between concurrent requests; every
// write path (uploads, deletes, settings) drops the cache so changes show up at once.
const MEDIA_CACHE_TTL_MS = Math.max(0, Number(process.env.MEDIA_CACHE_TTL_MS || 10000) || 0);
let mediaCache = null;       // { at, items }
let mediaCachePromise = null;
function invalidateMediaCache() {
  mediaCache = null;
  mediaCachePromise = null;
}
async function scanAllMedia() {
  const settings = await getSettings();
  // A Telegram download is pre-sized to its full length, so mid-download it looks
  // complete. Listing it let viewers play half-empty files and the play path package
  // them; it joins the library once the download finishes.
  const folder = (await folderItems(settings.sharedFolder))
    .filter((item) => !telegramBot.isActiveDownloadPath(item.file));
  // Drop known-movies.json entries when files are deleted from the shared folder.
  pruneDeletedKnownMovies(folder.map((item) => item.id)).catch(() => {});
  const items = [...folder, ...await pruneMissingUploads()];
  // Package jobs for movies that were deleted from disk go with them.
  if (packagePipeline) packagePipeline.pruneMissing(new Set(items.map((x) => x.id))).catch(() => {});
  return items;
}
async function allMedia() {
  if (mediaCache && Date.now() - mediaCache.at < MEDIA_CACHE_TTL_MS) return mediaCache.items;
  if (!mediaCachePromise) {
    mediaCachePromise = scanAllMedia()
      .then((items) => {
        mediaCache = { at: Date.now(), items };
        return items;
      })
      .finally(() => { mediaCachePromise = null; });
  }
  return mediaCachePromise;
}
async function findMediaById(id) {
  const hit = (await allMedia()).find((x) => x.id === id);
  if (hit || !mediaCache || Date.now() - mediaCache.at < 2000) return hit || null;
  // A freshly shared/uploaded file can land between scans; one forced rescan on a
  // miss keeps "play right after upload" working without waiting out the TTL.
  invalidateMediaCache();
  return (await allMedia()).find((x) => x.id === id) || null;
}

async function getKnownMovies() {
  try { return JSON.parse(await fsp.readFile(KNOWN_MOVIES, 'utf8')); }
  catch { return { ids: [], seeded: false }; }
}

async function saveKnownMovies(data) {
  await fsp.writeFile(KNOWN_MOVIES, JSON.stringify(data, null, 2) + '\n');
}

// —— Movie attribution: which admin queued each Telegram download ——
// Keyed by resolved lowercased file path (movie ids change if files move);
// only ever sent to the superadmin.
async function getMovieAddedBy() {
  try { return JSON.parse(await fsp.readFile(ADDED_BY_DB, 'utf8')); }
  catch { return {}; }
}

async function saveMovieAddedBy(map) {
  await fsp.writeFile(ADDED_BY_DB, JSON.stringify(map, null, 2) + '\n');
}

function addedByKeyForPath(filePath) {
  return path.resolve(String(filePath || '')).toLowerCase();
}

async function recordMovieAddedBy(filePath, addedBy) {
  if (!filePath || !addedBy) return;
  const map = await getMovieAddedBy();
  map[addedByKeyForPath(filePath)] = {
    file: path.resolve(filePath),
    addedBy: String(addedBy),
    at: new Date().toISOString(),
  };
  await saveMovieAddedBy(map);
}

async function pruneMovieAddedBy() {
  const map = await getMovieAddedBy();
  const entries = Object.entries(map);
  if (!entries.length) return;
  const next = {};
  let removed = 0;
  for (const [key, rec] of entries) {
    if (fs.existsSync(rec.file || key)) next[key] = rec;
    else removed += 1;
  }
  if (removed) await saveMovieAddedBy(next);
}

/** Who to blame in attribution records: email when logged in, else the vault PC / IP. */
function actorLabel(identity) {
  if (identity?.email) return String(identity.email).toLowerCase();
  if (isSuperadmin(identity)) return 'superadmin (vault PC)';
  return String(identity?.ip || '');
}

/** Strip queued-by attribution from Telegram job payloads for everyone but canSeeAddedBy(). */
// Copies, never mutates — handleGetJobs() hands back the bot's live job objects.
function redactJobAddedBy(payload, identity) {
  if (canSeeAddedBy(identity)) return payload;
  const strip = (job) => {
    if (!job || typeof job !== 'object') return job;
    const { addedBy, ...rest } = job;
    return rest;
  };
  const out = { ...payload };
  if (out.job) out.job = strip(out.job);
  if (Array.isArray(out.jobs)) out.jobs = out.jobs.map(strip);
  return out;
}

function movieDisplayName(item) {
  const override = getTitleOverride(item.id);
  if (override) return override;
  const episode = parseEpisode(item.name);
  if (episode) return `${episode.title} S${String(episode.season).padStart(2, '0')}E${String(episode.episode).padStart(2, '0')}`;
  const parsed = parseMovieName(item.name);
  if (parsed?.title) return parsed.year ? `${parsed.title} (${parsed.year})` : parsed.title;
  return path.basename(item.name, path.extname(item.name));
}

const PASSWORD_RESETS_DB = path.join(DATA, 'password-resets.json');
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;
const forgotPasswordRate = new Map(); // email -> last request ms

// —— Sign-in throttling ——
// Password guessing is the one attack the login page invites, so every auth endpoint is
// limited per visitor (IP) and per targeted account. In-memory is enough: a restart only
// resets the counters, it never locks anyone out.
const authAttempts = new Map(); // key -> [timestamps]
function authThrottled(key, max, windowMs) {
  const now = Date.now();
  const recent = (authAttempts.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  authAttempts.set(key, recent);
  if (authAttempts.size > 5000) {
    for (const [k, v] of authAttempts) if (!v.length || now - v[v.length - 1] > 30 * 60 * 1000) authAttempts.delete(k);
  }
  return recent.length > max;
}
const TOO_MANY_ATTEMPTS = 'Too many attempts. Wait a few minutes and try again.';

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

  const { lines: titles, seasons, films } = describeNewTitles(movies);
  let subject;
  if (titles.length === 1 && seasons === 1) subject = `New series: ${titles[0]}`;
  else if (titles.length === 1) subject = `New movie: ${titles[0]}`;
  else if (films === 0) subject = `${titles.length} new series in Cinewave`;
  else subject = `${titles.length} new titles in Cinewave`;
  const intro = titles.length === 1
    ? (seasons === 1 ? 'A new series was added to Cinewave:' : 'A new movie was added to Cinewave:')
    : 'New titles were added to Cinewave:';
  const vaultUrl = notify.vaultUrl || `http://127.0.0.1:${PORT}`;
  const text = [
    intro,
    '',
    ...titles.map((t) => `• ${t}`),
    '',
    `Open the vault: ${vaultUrl}`,
  ].join('\n');
  const html = `
    <p>${intro}</p>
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

/**
 * Collapse episodes of one season into a single line ("Show — Season 1, 6 episodes
 * (E01–E06)"); films keep their own line.
 */
function describeNewTitles(items) {
  const bySeason = new Map();
  const lines = [];
  let films = 0;
  for (const item of items) {
    const ep = parseEpisode(item.name);
    if (!ep) { lines.push(movieDisplayName(item)); films += 1; continue; }
    const key = `${ep.key}:${ep.season}`;
    if (!bySeason.has(key)) {
      bySeason.set(key, { title: ep.title, season: ep.season, episodes: [] });
      lines.push(key); // placeholder keeps arrival order
    }
    bySeason.get(key).episodes.push(ep.episode);
  }
  const out = lines.map((line) => {
    const group = bySeason.get(line);
    if (!group) return line;
    const eps = [...new Set(group.episodes)].sort((a, b) => a - b);
    const pad = (n) => String(n).padStart(2, '0');
    const range = eps.length === 1 ? `E${pad(eps[0])}` : `E${pad(eps[0])}–E${pad(eps[eps.length - 1])}`;
    return `${group.title} — Season ${group.season}, ${eps.length} episode${eps.length === 1 ? '' : 's'} (${range})`;
  });
  return { lines: out, seasons: bySeason.size, films };
}

/**
 * Episodes of a season that is still arriving (a Telegram season download has
 * episodes queued, or sibling episodes are still being packaged) wait so the
 * season goes out as one email. Returns the ids to keep holding.
 */
async function episodesStillArriving(dueItems, awaiting, byId) {
  const hold = new Set();
  const seasonsDue = new Map();
  for (const item of dueItems) {
    const ep = parseEpisode(item.name);
    if (ep) seasonsDue.set(`${ep.key}:${ep.season}`, ep);
  }
  if (!seasonsDue.size) return hold;

  let pendingJobs = [];
  try {
    const { jobs } = await telegramBot.handleGetJobs();
    pendingJobs = (jobs || []).filter((j) => j.mediaType === 'webseries'
      && !['completed', 'failed', 'cancelled'].includes(j.state));
  } catch { /* bot not configured: only the packaging check applies */ }

  const unfinished = new Set();
  for (const [key, ep] of seasonsDue) {
    const queued = pendingJobs.some((j) => seriesKey(j.title) === ep.key && Number(j.season) === ep.season);
    const packaging = Object.keys(awaiting).some((id) => {
      const sibling = byId.get(id);
      const sep = sibling ? parseEpisode(sibling.name) : null;
      return sep && `${sep.key}:${sep.season}` === key && !dueItems.some((d) => d.id === id);
    });
    const settling = Date.now() - (seasonLastArrival.get(key) || 0) < SEASON_EMAIL_GRACE_MS;
    if (queued || packaging || settling) unfinished.add(key);
  }
  for (const item of dueItems) {
    const ep = parseEpisode(item.name);
    if (ep && unfinished.has(`${ep.key}:${ep.season}`)) hold.add(item.id);
  }
  return hold;
}

/** Longest a new film waits for its stream package before the email goes out anyway. */
const MOVIE_EMAIL_MAX_WAIT_MS = 12 * 60 * 60 * 1000;
/** A season copied in by hand lands one file at a time; wait this long after the last one. */
const SEASON_EMAIL_GRACE_MS = 10 * 60 * 1000;
const seasonLastArrival = new Map(); // "show-key:season" -> ms when its newest episode appeared
let movieNotifyRunning = null;

/** Runs the check, never two at once (the watcher, Telegram and the package queue all call it). */
function checkNewMoviesAndNotify() {
  if (!movieNotifyRunning) {
    movieNotifyRunning = checkNewMoviesAndNotifyOnce().finally(() => { movieNotifyRunning = null; });
  }
  return movieNotifyRunning;
}

async function checkNewMoviesAndNotifyOnce() {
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
    for (const item of fresh) {
      const ep = parseEpisode(item.name);
      if (ep) seasonLastArrival.set(`${ep.key}:${ep.season}`, Date.now());
    }
    const removed = (known.ids || []).length - survivingKnown.length;
    if (removed > 0) {
      console.log(`Pruned ${removed} deleted movie(s) from known-movies.json`);
    }
    // Drop attribution records for movies deleted from disk.
    pruneMovieAddedBy().catch(() => {});

    if (fresh.length && packagePipeline) {
      // Ingest-time packaging. Uploads already enqueue on arrival, but movies that land
      // in the shared folder (Telegram bot, manual copy) used to wait until a viewer
      // opened them - so the first person to watch always got the slow live transcode.
      // Queue them now and they are usually ready before anyone presses play.
      for (const item of fresh) {
        if (String(item.mime || '').startsWith('video/')) {
          packagePipeline.enqueue(item).catch(() => {});
        }
      }
      console.log(`Queued ${fresh.length} new movie(s) for packaging.`);
    }
    for (const item of fresh) autoSubtitle(item).catch(() => {});

    // The email goes out when the film can actually be streamed: a video waits until its
    // stream package is built (Play is gated on that too), so nobody taps the link and
    // lands on "Coming soon". Anything that is not packaged is announced right away.
    const notify = settings.notifyEmail || {};
    const awaiting = { ...(known.awaitingEmail || {}) };
    const byId = new Map(completeMovies.map((item) => [item.id, item]));
    const freshIds = new Set(fresh.map((item) => item.id));
    const due = [];
    if (!notify.enabled) {
      if (fresh.length) console.log(`Detected ${fresh.length} new movie(s); email notify is disabled in settings.`);
      for (const id of Object.keys(awaiting)) delete awaiting[id];
    } else {
      for (const item of fresh) {
        const packaged = packagePipeline && String(item.mime || '').startsWith('video/');
        if (packaged) awaiting[item.id] = Date.now();
        else due.push(item);
      }
      const heldSince = {}; // when each now-due episode first started waiting
      for (const [id, since] of Object.entries(awaiting)) {
        const item = byId.get(id);
        if (!item) { delete awaiting[id]; continue; }   // deleted before it was ready
        if (freshIds.has(id)) continue;                   // just queued; look again next pass
        const status = packagePipeline?.getStatus(id)?.status;
        const encoding = status === 'pending' || status === 'processing';
        // Ready, or failed (it still plays through the live transcode) — or stuck for half a day.
        if (!encoding || Date.now() - Number(since) > MOVIE_EMAIL_MAX_WAIT_MS) {
          due.push(item);
          heldSince[id] = Number(since) || Date.now();
          delete awaiting[id];
        }
      }
      // One email per season: hold finished episodes while the rest of the season
      // is still downloading or packaging (capped by MOVIE_EMAIL_MAX_WAIT_MS).
      const hold = await episodesStillArriving(due, awaiting, byId);
      for (let i = due.length - 1; i >= 0; i--) {
        const item = due[i];
        if (!hold.has(item.id)) continue;
        const since = heldSince[item.id] || Date.now();
        if (Date.now() - since > MOVIE_EMAIL_MAX_WAIT_MS) continue;
        awaiting[item.id] = since;
        due.splice(i, 1);
      }
      if (hold.size) console.log(`${hold.size} episode(s) held for a single season email.`);
      if (Object.keys(awaiting).length && fresh.length) {
        console.log(`${Object.keys(awaiting).length} new movie(s) will be emailed once their stream is ready.`);
      }
    }

    if (!due.length) {
      await saveKnownMovies({ ids: currentIds, seeded: true, awaitingEmail: awaiting });
      return;
    }
    try {
      await sendMovieEmails(notify, due);
      await saveKnownMovies({ ids: currentIds, seeded: true, awaitingEmail: awaiting });
    } catch (error) {
      // Try these again on the next pass.
      for (const item of due) awaiting[item.id] = awaiting[item.id] || Date.now();
      await saveKnownMovies({ ids: currentIds, seeded: true, awaitingEmail: awaiting });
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

// "The Beast English (2026)" — a language word the uploader (or a Telegram job title)
// tacked onto the title makes TMDB miss the film, leaving a frame-grab poster.
const TRAILING_LANG_RE = /(?:\s+(?:english|eng|telugu|tamil|hindi|kannada|malayalam|bengali|marathi|punjabi|korean|japanese|dubbed|dual audio|multi audio))+$/i;
function stripTrailingLanguage(title) {
  const t = String(title || '');
  const stripped = t.replace(TRAILING_LANG_RE, '').trim();
  // Keep real titles that end in a language ("The English", "Hindi Medium" is fine anyway).
  if (stripped.length < 2 || /^(the|a|an)$/i.test(stripped)) return t;
  return stripped;
}

/** Release-style movie names → { title, year }. Phone/camera clips return null. */
function parseMovieName(filename) {
  const base = stripUploaderTags(path.basename(String(filename || ''), path.extname(filename)));
  if (!base) return null;
  if (/^(VID_|IMG_|DSC_|MOV_|PXL_|RV_|Trim_|Screen[_-]?Recording|WhatsApp|Record_|YTDown)/i.test(base)) return null;

  let match = base.match(/^(.*?)[\s._-]*\((\d{4})\)/);
  if (match && cleanTitle(match[1]).length >= 2) {
    return { title: stripTrailingLanguage(cleanTitle(match[1])), year: Number(match[2]) };
  }

  match = base.match(/^(.*?)[.\s_-](19\d{2}|20\d{2})(?=[.\s_-]|$)/);
  if (match && cleanTitle(match[1]).length >= 2) {
    const releaseHints = /[.\s_-](720p|1080p|1440p|2160p|4k|480p|bluray|blu-ray|bdrip|webrip|web-dl|webdl|hdtv|hdrip|dvdrip|x264|x265|h\.?264|h\.?265|hevc|hdr10|hdr|dv|remux|proper|repack|extended|directors?\.?cut|imax|atmos|dts|aac|10bit|web-rip|nf\.|amzn|dsnp)/i;
    const dotted = base.includes('.') && /[.\s_-](19\d{2}|20\d{2})[.\s_-]/.test(base);
    if (releaseHints.test(base) || dotted) {
      return { title: stripTrailingLanguage(cleanTitle(match[1])), year: Number(match[2]) };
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
  return Boolean(parseEpisode(name) || parseMovieName(name));
}

// —— Language: filename token first (dubs — "96 (2022) Telugu" is Telugu even if
// TMDB says the original film is Tamil), TMDB original language as fallback ——
const FILENAME_LANGS = [
  'Telugu', 'Tamil', 'Hindi', 'Malayalam', 'Kannada', 'Bengali', 'Marathi', 'Punjabi',
  'Gujarati', 'English', 'Korean', 'Japanese', 'Chinese', 'Spanish', 'French', 'German',
  'Italian', 'Russian', 'Turkish', 'Thai',
];
const LANG_CODE_NAMES = {
  te: 'Telugu', ta: 'Tamil', hi: 'Hindi', ml: 'Malayalam', kn: 'Kannada', bn: 'Bengali',
  mr: 'Marathi', pa: 'Punjabi', gu: 'Gujarati', en: 'English', ko: 'Korean', ja: 'Japanese',
  zh: 'Chinese', cn: 'Chinese', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian',
  ru: 'Russian', tr: 'Turkish', th: 'Thai', pt: 'Portuguese', pl: 'Polish', nl: 'Dutch',
  sv: 'Swedish', da: 'Danish', no: 'Norwegian', fa: 'Persian', ar: 'Arabic', vi: 'Vietnamese',
  id: 'Indonesian',
};
const languageCache = new Map(); // id -> { primary, original }
function languageFromName(name) {
  const base = String(name || '');
  for (const lang of FILENAME_LANGS) {
    if (new RegExp(`(?:^|[^a-z])${lang}(?:[^a-z]|$)`, 'i').test(base)) return lang;
  }
  return '';
}
async function movieLanguageInfo(item) {
  if (languageCache.has(item.id)) return languageCache.get(item.id);
  const nameLang = languageFromName(item.name);
  let metaLang = '';
  const episode = parseEpisode(item.name);
  if (episode) {
    const show = await seriesStore.peek(episode.key).catch(() => null);
    metaLang = LANG_CODE_NAMES[String(show?.language || '').toLowerCase()] || '';
  } else {
    const meta = await metadataStore.peek(item.id).catch(() => null);
    metaLang = LANG_CODE_NAMES[String(meta?.language || '').toLowerCase()] || '';
  }
  const info = { primary: nameLang || metaLang || '', original: metaLang };
  // Only cache once TMDB metadata answered — until then the original language
  // may still appear on a later request.
  if (metaLang) languageCache.set(item.id, info);
  return info;
}
async function movieLanguage(item) {
  return (await movieLanguageInfo(item)).primary;
}

// —— Audio-track languages: which dubs a file actually carries ——
// ffprobe results are cached on disk so the library scan stays instant; missing
// entries are probed one at a time in the background and show up on the next load.
const AUDIO_LANGS_DB = path.join(DATA, 'audio-langs.json');
let audioLangsStore = null;
function loadAudioLangsStore() {
  if (audioLangsStore) return audioLangsStore;
  try { audioLangsStore = JSON.parse(fs.readFileSync(AUDIO_LANGS_DB, 'utf8')); }
  catch { audioLangsStore = {}; }
  return audioLangsStore;
}
const audioProbeQueue = [];
const audioProbeSeen = new Set();
let audioProbeRunning = false;
function audioLangsFor(item) {
  const store = loadAudioLangsStore();
  const entry = store[item.id];
  if (!entry) enqueueAudioProbe(item);
  return entry?.langs || [];
}
function enqueueAudioProbe(item) {
  if (audioProbeSeen.has(item.id)) return;
  audioProbeSeen.add(item.id);
  audioProbeQueue.push({ id: item.id, file: mediaFilePath(item), name: item.name });
  runAudioProbeQueue().catch(() => {});
}
async function runAudioProbeQueue() {
  if (audioProbeRunning) return;
  audioProbeRunning = true;
  try {
    if (!(await hasFfmpeg())) return;
    while (audioProbeQueue.length) {
      const job = audioProbeQueue.shift();
      try {
        const tracks = await probeMediaTracks(job.file);
        const langs = [];
        for (const a of tracks.audio || []) {
          let name = trackLangName(a.language);
          if (!name || name === 'Unknown') name = languageFromName(a.label || '');
          if (name && name !== 'Unknown' && !langs.includes(name)) langs.push(name);
        }
        // Failed probes (no audio streams at all) are not persisted, so a fixed
        // ffprobe or repaired file gets another chance after a restart.
        if (langs.length) {
          loadAudioLangsStore()[job.id] = { langs, at: new Date().toISOString() };
          await fsp.writeFile(AUDIO_LANGS_DB, JSON.stringify(audioLangsStore, null, 2) + '\n');
        }
      } catch { /* skip this file */ }
    }
  } finally {
    audioProbeRunning = false;
  }
}

function runFfmpeg(args, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    execFile(FFMPEG, args, { windowsHide: true, timeout: timeoutMs }, (error, _stdout, stderr) => {
      if (error) {
        error.stderr = stderr;
        reject(error);
      } else resolve();
    });
  });
}

function runFfprobe(args) {
  return new Promise((resolve, reject) => {
    execFile(FFPROBE, args, { windowsHide: true, timeout: 60000 }, (error, stdout) => {
      if (error) reject(error);
      else resolve(stdout);
    });
  });
}

async function hasFfmpeg() {
  if (ffmpegAvailable !== null) return ffmpegAvailable;
  try {
    await new Promise((resolve, reject) => {
      execFile(FFMPEG, ['-version'], { windowsHide: true, timeout: 10000 }, (error) => error ? reject(error) : resolve());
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

async function createAlbum(name, opts = {}) {
  const albums = await getAlbums();
  const album = {
    id: crypto.randomUUID(),
    name: normalizeAlbumName(name),
    createdAt: new Date().toISOString(),
    owner: opts.owner || null,
    visibility: opts.visibility === 'members' ? 'members' : 'all',
    members: normalizeAlbumMemberList(opts.members),
    invites: normalizeAlbumMemberList(opts.invites),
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

// ---- Explore page: read-only TMDB proxy -------------------------------------
const EXPLORE_TMDB_PATH = /^(?:trending\/(?:movie|tv)\/(?:day|week)|(?:movie|tv)\/(?:popular|top_rated|now_playing|on_the_air)|(?:movie|tv)\/\d+|tv\/\d+\/season\/\d+|search\/multi|discover\/(?:movie|tv))$/;
const EXPLORE_TMDB_PARAMS = ['query', 'page', 'with_genres', 'with_original_language', 'sort_by', 'append_to_response', 'vote_count.gte',
  'primary_release_date.gte', 'primary_release_date.lte', 'first_air_date.gte', 'first_air_date.lte'];
const EXPLORE_TMDB_TTL_MS = 15 * 60 * 1000;
const exploreTmdbCache = new Map(); // upstream URL (without key) -> { at, body }

async function exploreTmdb(res, url) {
  const tmdbPath = String(url.searchParams.get('path') || '');
  if (!EXPLORE_TMDB_PATH.test(tmdbPath)) return send(res, 400, { error: 'Unsupported TMDB path.' });
  const key = await getTmdbKey();
  if (!key) return send(res, 503, { error: 'No TMDB key configured.' });
  const upstream = new URL(`https://api.themoviedb.org/3/${tmdbPath}`);
  for (const name of EXPLORE_TMDB_PARAMS) {
    const value = url.searchParams.get(name);
    if (value) upstream.searchParams.set(name, value.slice(0, 200));
  }
  const cacheKey = upstream.toString();
  const hit = exploreTmdbCache.get(cacheKey);
  if (hit && Date.now() - hit.at < EXPLORE_TMDB_TTL_MS) return send(res, 200, hit.body);
  upstream.searchParams.set('api_key', key);
  const tmdbRes = await fetch(upstream, { signal: AbortSignal.timeout(12000) });
  const body = await tmdbRes.text();
  if (!tmdbRes.ok) return send(res, tmdbRes.status === 404 ? 404 : 502, { error: 'TMDB request failed.' });
  if (exploreTmdbCache.size >= 400) exploreTmdbCache.delete(exploreTmdbCache.keys().next().value);
  exploreTmdbCache.set(cacheKey, { at: Date.now(), body });
  return send(res, 200, body);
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

/** Poster for one exact TMDB movie id. */
async function fetchTmdbPosterById(tmdbId) {
  const key = await getTmdbKey();
  if (!key || !tmdbId) return null;
  try {
    const res = await fetch(`https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${key}`);
    if (!res.ok) return null;
    const detail = await res.json();
    if (!detail.poster_path) return null;
    const imgRes = await fetch(`https://image.tmdb.org/t/p/w500${detail.poster_path}`);
    if (!imgRes.ok) return null;
    return Buffer.from(await imgRes.arrayBuffer());
  } catch (error) {
    console.warn(`TMDB poster lookup failed for id ${tmdbId}: ${error.message}`);
    return null;
  }
}

/** Drop the cached card image (and its resized variants) and build it again. */
async function regeneratePoster(item) {
  const names = await fsp.readdir(THUMBS).catch(() => []);
  await Promise.all(names
    .filter((n) => n.startsWith(`${item.id}.`))
    .map((n) => fsp.rm(path.join(THUMBS, n), { force: true }).catch(() => {})));
  return generateThumb(item);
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

async function trySeriesPoster(episode, source, dest) {
  // 1) poster.jpg / cover.jpg beside the file or one level up (the show folder).
  const sidecar = await findSidecarPoster(source);
  if (sidecar) {
    try {
      if (await copyImageToThumb(sidecar, dest)) {
        return { style: 'poster', source: 'sidecar', title: episode.title, series: episode.key };
      }
    } catch { /* fall through */ }
  }
  // 2) One TMDB show poster per series, reused for every episode.
  const shared = path.join(THUMBS, `series-${episode.key}.jpg`);
  let have = false;
  try { await fsp.access(shared); have = true; } catch { /* fetch */ }
  if (!have) {
    const buffer = await seriesStore.poster(episode.key, episode.title, episode.year);
    if (buffer) {
      await fsp.writeFile(shared, buffer);
      have = true;
    }
  }
  if (have) {
    await fsp.copyFile(shared, dest);
    return { style: 'poster', source: 'tmdb', title: episode.title, series: episode.key };
  }
  return null;
}

async function tryMoviePoster(item, source, dest) {
  const episode = parseEpisode(item.name);
  if (episode) return trySeriesPoster(episode, source, dest);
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
  //    Use the same film the info sheet matched (language-aware, admin-pinnable)
  //    so the card and the sheet never show two different movies.
  let buffer = null;
  let matchedId = 0;
  try {
    const film = await metadataStore.get(item, parsed);
    if (film?.status === 'ok' && film.tmdbId) {
      matchedId = film.tmdbId;
      buffer = await fetchTmdbPosterById(film.tmdbId);
    }
  } catch { /* fall back to a title search */ }
  if (!buffer && !matchedId) buffer = await fetchTmdbPoster(parsed.title, parsed.year);
  if (buffer && buffer.length > 512) {
    await fsp.writeFile(dest, buffer);
    return { style: 'poster', source: 'tmdb', title: parsed.title, year: parsed.year, tmdbId: matchedId || undefined };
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
  let upgradeEmbedded = false;
  if (meta?.style === 'poster') {
    // An embedded cover found while TMDB missed under an older parse of the name
    // ("The Beast English") gets one more TMDB try with the cleaned title.
    const parsedTitle = movie ? (parseMovieName(item.name)?.title || null) : null;
    const staleParse = Boolean(parsedTitle && meta.title && meta.title !== parsedTitle);
    upgradeEmbedded = meta.source === 'embedded' && (!meta.tmdbTried || staleParse) && Boolean(await getTmdbKey());
    if (!upgradeEmbedded) {
      try { await fsp.access(dest); return dest; } catch { /* regenerate */ }
    }
  }

  // Movie: try poster sources once (retry TMDB later if a key appears).
  const tmdbKey = await getTmdbKey();
  // A poster search that missed under an older parse of the name (channel tags like
  // "@TG_Movies4u_" in the title) gets one more go with the cleaned title.
  const triedTitle = movie ? (parseMovieName(item.name)?.title || null) : null;
  const staleTitle = Boolean(meta?.posterAttempted && triedTitle) && (meta.triedTitle !== undefined
    ? meta.triedTitle !== triedTitle
    : hasUploaderTag(item.name));
  const shouldTryPoster = movie && (upgradeEmbedded || meta?.style !== 'poster') && (
    !meta?.posterAttempted || (Boolean(tmdbKey) && !meta?.tmdbTried) || staleTitle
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
        await writeThumbMeta(item.id, { style: 'frame', source: 'ffmpeg', posterAttempted: true, tmdbTried: Boolean(tmdbKey), triedTitle });
        return dest;
      }
      await writeThumbMeta(item.id, { style: 'frame', source: 'none', posterAttempted: true, tmdbTried: Boolean(tmdbKey), triedTitle });
      return null;
    }
    await writeThumbMeta(item.id, { style: 'frame', source: 'ffmpeg', posterAttempted: true, tmdbTried: Boolean(tmdbKey), triedTitle });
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
  const stats = summarizeEngagement(store[item.id], viewerKeyValue);
  // Views = distinct people who watched (resume data ∪ reported views), never
  // less than the raw counter, so the Top 10 reflects real viewing history.
  const watchers = new Set((await watchersByItem()).get(item.id) || []);
  for (const key of Object.keys(store[item.id]?.viewers || {})) watchers.add(key);
  stats.views = Math.max(stats.views, watchers.size);
  const out = {
    id: item.id,
    name: item.name,
    mime: item.mime,
    size: item.size,
    createdAt: item.createdAt,
    source: item.source === 'folder' ? 'folder' : 'upload',
    albumId: item.albumId || null,
    albumName: item.albumName || null,
    ...stats,
  };
  if (item.mime.startsWith('video/')) {
    // Encode state drives the "still encoding" gate on Play. 'none' = never queued.
    const pkg = packagePipeline?.getStatus(item.id);
    out.pkg = pkg?.status || 'none';
    if (out.pkg === 'pending' || out.pkg === 'processing') out.pkgProgress = Number(pkg.progress) || 0;
    const langInfo = await movieLanguageInfo(item);
    const audioLangs = audioLangsFor(item);
    // Probed audio tracks are the truth: a Telugu dub of an English film must not
    // list English just because TMDB says the original was English.
    const languages = audioLangs.length
      ? [...new Set(audioLangs)]
      : [langInfo.primary].filter(Boolean);
    out.language = (languages.includes(langInfo.primary) ? langInfo.primary : languages[0]) || undefined;
    if (languages.length) out.languages = languages;
    // What the file actually plays (ffprobe) — TMDB's original language can differ for dubs.
    if (audioLangs.length) out.audioLanguages = audioLangs;
    if (langInfo.original) out.originalLanguage = langInfo.original;
    const meta = await readThumbMeta(item.id);
    const parsed = parseMovieName(item.name);
    // Cards cache /thumb for a day; a rebuilt poster (re-match) needs a new URL.
    if (meta?.tmdbId) out.thumbVersion = String(meta.tmdbId);
    if (meta?.style === 'poster') out.thumbStyle = 'poster';
    else if (meta?.posterAttempted) out.thumbStyle = 'frame';
    else out.thumbStyle = parsed ? 'poster' : 'frame';
    out.movieTitle = meta?.title || parsed?.title || undefined;
    const episode = parseEpisode(item.name);
    if (episode) {
      out.series = { key: episode.key, title: episode.title, season: episode.season, episode: episode.episode };
      out.movieTitle = episode.title;
      out.episodeLabel = `S${episode.season}:E${episode.episode}`;
      out.thumbStyle = meta?.style === 'poster' ? 'poster' : (meta?.posterAttempted ? 'frame' : 'poster');
      // Show-level facts drive the browse shelves (genre / language rows, hero).
      const show = await seriesStore.peek(episode.key).catch(() => null);
      if (show?.status === 'ok') {
        if (show.year) out.year = show.year;
        if (show.genres?.length) out.genres = show.genres.slice(0, 4);
        const score = Number((show.ratings || [])[0]?.value) || 0;
        if (score > 0) out.rating = score;
        if (show.overview) out.overview = String(show.overview).slice(0, 320);
        if (show.trailer?.key) out.trailer = show.trailer.key;
      }
      if (seriesStore.backdropFile(episode.key)) out.seriesBackdrop = true;
    } else if (item.source === 'folder') {
      const film = await metadataStore.peek(item.id).catch(() => null);
      if (film?.status === 'ok') {
        if (film.year) out.year = film.year;
        if (film.genres?.length) out.genres = film.genres.slice(0, 4);
        if (film.runtimeLabel) out.runtimeLabel = film.runtimeLabel;
        if (film.certification) out.certification = film.certification;
        const rated = (film.ratings || []).find((r) => r.source === 'IMDb') || (film.ratings || [])[0];
        const score = Number(rated?.value) || 0;
        if (score > 0) out.rating = score;
        if (film.tagline) out.tagline = film.tagline;
        if (film.overview) out.overview = String(film.overview).slice(0, 320);
        if (film.trailer?.key) out.trailer = film.trailer.key;
      } else if (parsed?.year) {
        out.year = parsed.year;
      }
      if (film?.hasBackdrop && metadataStore.backdropFile(item.id)) out.hasBackdrop = true;
    }
  }
  if (item.mime === 'image/heic' || item.mime === 'image/heif' || item.mime === 'image/heic-sequence') {
    out.thumbStyle = 'frame';
    out.needsThumb = true;
  }
  const titleOverride = getTitleOverride(item.id);
  if (titleOverride) {
    out.movieTitle = titleOverride;
    out.customTitle = true;
  }
  return out;
}

// Titles added in the last week get their film facts (backdrop, genres, rating)
// fetched in the background, so the home billboard and genre rows can feature them
// without anyone first opening the info sheet. Bounded per request; the store
// de-duplicates in-flight lookups.
const FRESH_WARM_MS = 7 * 24 * 60 * 60 * 1000;
const FRESH_WARM_PER_REQUEST = 4;
function warmFreshMetadata(list) {
  (async () => {
    const since = Date.now() - FRESH_WARM_MS;
    let started = 0;
    for (const item of list) {
      if (started >= FRESH_WARM_PER_REQUEST) break;
      if (item.source !== 'folder' || !String(item.mime || '').startsWith('video/')) continue;
      const isNew = (Date.parse(item.createdAt) || 0) >= since;
      const episode = parseEpisode(item.name);
      if (episode) {
        const show = await seriesStore.peek(episode.key).catch(() => null);
        // Older titles only refetch to backfill a trailer; uncached ones wait for their sheet to open.
        if (show ? !(show.status === 'ok' && show.trailer === undefined) : !isNew) continue;
        started++;
        const seasons = [...new Set(list
          .map((it) => (it.mime?.startsWith('video/') ? parseEpisode(it.name) : null))
          .filter((ep) => ep && ep.key === episode.key)
          .map((ep) => ep.season))];
        seriesStore.info(episode.key, episode.title, seasons, { year: episode.year }).catch(() => {});
        continue;
      }
      const film = await metadataStore.peek(item.id).catch(() => null);
      const parsedName = parseMovieName(item.name);
      // A miss looked up under an older, worse parse (e.g. "@TG Movies4u Premam") retries.
      const reparsed = film && film.status !== 'ok' && parsedName?.title
        && String(film.query?.title || '').toLowerCase() !== parsedName.title.toLowerCase();
      if (!reparsed && (film ? !(film.status === 'ok' && film.trailer === undefined) : !isNew)) continue;
      started++;
      metadataStore.get(item, parsedName).catch(() => {});
    }
  })().catch(() => {});
}

// Tile-sized variants of a thumb. Posters are cached at 500px wide, which is 4x what a
// phone tile shows; ~200 of those decoded at once (1.4 MB each) is what tips iOS Safari
// into killing the tab. `?w=300` serves a downscaled copy, made once with ffmpeg and
// cached beside the original; it is rebuilt whenever the original is regenerated.
const THUMB_VARIANT_WIDTHS = new Set([300]);
const thumbVariantJobs = new Map();

async function ensureThumbVariant(id, dest, width) {
  const out = path.join(THUMBS, `${id}.w${width}.jpg`);
  try {
    const [src, cur] = await Promise.all([fsp.stat(dest), fsp.stat(out)]);
    if (cur.mtimeMs >= src.mtimeMs && cur.size > 0) return out;
  } catch { /* not built yet */ }
  if (!(await hasFfmpeg())) return dest;
  const key = `${id}:${width}`;
  if (thumbVariantJobs.has(key)) return thumbVariantJobs.get(key);
  const job = (async () => {
    const tmp = `${out}.${process.pid}.tmp.jpg`;
    try {
      await runFfmpeg(['-y', '-i', dest, '-vf', `scale='min(${width},iw)':-2:flags=lanczos`, '-q:v', '4', tmp], 30000);
      await fsp.rename(tmp, out);
      return out;
    } catch {
      await fsp.rm(tmp, { force: true }).catch(() => {});
      return dest; // fall back to the full-size thumb rather than a broken tile
    } finally {
      thumbVariantJobs.delete(key);
    }
  })();
  thumbVariantJobs.set(key, job);
  return job;
}

async function serveThumb(req, res, id) {
  const item = (await findMediaById(id));
  if (!item) return send(res, 404, { error: 'Thumbnail not found.' });
  let dest = await ensureThumb(item);
  if (!dest) return send(res, 404, { error: 'Thumbnail unavailable.' });
  const meta = await readThumbMeta(item.id);
  const width = Number(new URL(req.url, 'http://x').searchParams.get('w')) || 0;
  if (THUMB_VARIANT_WIDTHS.has(width)) dest = await ensureThumbVariant(item.id, dest, width);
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

function seekSpriteSheetPath(id, n) {
  return path.join(seekSpriteDir(id), `sheet-${n}.jpg`);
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

function isCurrentSeekSprite(meta) {
  return meta?.version === SEEK_SPRITE_VERSION;
}

function seekSpriteComplete(meta) {
  return isCurrentSeekSprite(meta) && meta.sheetsReady >= meta.sheets;
}

/** Sheets are published one by one, so scrubbing improves while the rest is built. */
function publicSeekSpriteMeta(meta, id) {
  const generating = Boolean(seekSpriteJobs.has(id) || (meta?.generating && !meta?.error));
  if (!isCurrentSeekSprite(meta) || !(meta.sheetsReady > 0)) {
    return { ready: false, generating, error: meta?.error || null };
  }
  return {
    ready: true,
    complete: seekSpriteComplete(meta),
    generating: generating && !seekSpriteComplete(meta),
    interval: meta.interval,
    columns: meta.columns,
    rows: meta.rows,
    tileWidth: meta.tileWidth,
    tileHeight: meta.tileHeight,
    count: meta.count,
    duration: meta.duration,
    sheets: Array.from({ length: meta.sheetsReady }, (_, n) => `/seek-preview/${id}/sheet-${n}.jpg?v=${meta.stamp}`),
  };
}

function runFfmpegStderr(args, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    execFile(FFMPEG, args, { windowsHide: true, timeout: timeoutMs, maxBuffer: 8 * 1024 * 1024 }, (error, _stdout, stderr) => {
      if (error) {
        error.stderr = stderr;
        reject(error);
      } else resolve(String(stderr || ''));
    });
  });
}

/**
 * Shrink first (square pixels, 640 wide) so the HDR tonemap and crop detection
 * only ever touch a small frame, then bring HDR down to SDR like the stream does.
 */
function seekBaseFilter(video) {
  const filters = [
    `scale=${SEEK_DETECT_W}:trunc(${SEEK_DETECT_W}*ih/(iw*sar)/2)*2`,
    'setsar=1',
  ];
  if (isHdrVideo(video)) {
    filters.push(
      'zscale=t=linear:npl=100',
      'format=gbrpf32le',
      'zscale=p=bt709',
      'tonemap=tonemap=hable',
      'zscale=t=bt709:m=bt709:r=tv',
    );
  }
  filters.push('format=yuv420p');
  return filters.join(',');
}

/**
 * Most rips carry the film's letterbox inside a 16:9 frame. Netflix/YouTube previews
 * show only the picture, so find the bars once from a handful of frames across the
 * film and crop them off every tile. Dark samples under-report, so take the union.
 */
async function detectSeekCrop(source, duration, base) {
  const fracs = [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84];
  let x1 = Infinity; let y1 = Infinity; let x2 = -Infinity; let y2 = -Infinity;
  for (const f of fracs) {
    try {
      const log = await runFfmpegStderr([
        '-ss', String(Math.floor(duration * f)), '-i', source,
        '-an', '-sn', '-frames:v', '4',
        '-vf', `${base},cropdetect=limit=24:round=2:reset=0`,
        '-f', 'null', '-',
      ], 60000);
      const hits = [...log.matchAll(/crop=(\d+):(\d+):(\d+):(\d+)/g)];
      const last = hits[hits.length - 1];
      if (!last) continue;
      const [w, h, x, y] = last.slice(1).map(Number);
      if (w < 64 || h < 36) continue; // an all-black frame
      x1 = Math.min(x1, x); y1 = Math.min(y1, y);
      x2 = Math.max(x2, x + w); y2 = Math.max(y2, y + h);
    } catch { /* skip this sample */ }
  }
  if (!Number.isFinite(x1)) return null;
  const w = (x2 - x1) & ~1;
  const h = (y2 - y1) & ~1;
  return { w, h, x: x1 & ~1, y: y1 & ~1 };
}

async function planSeekSprite(item, source, sourceStat) {
  const tracks = await probeMediaTracks(source);
  const duration = Number(tracks.duration) || 0;
  if (!(duration > 1)) return null;

  const base = seekBaseFilter(tracks.video);
  const crop = await detectSeekCrop(source, duration, base);
  let aspect = (tracks.video?.width && tracks.video?.height)
    ? tracks.video.width / tracks.video.height
    : 16 / 9;
  if (crop) aspect = crop.w / crop.h;
  // Between 4:3 and 2.76:1; anything outside that is a detection miss.
  aspect = Math.min(2.76, Math.max(4 / 3, aspect));
  const tileW = SEEK_SPRITE_TILE_W;
  const tileH = Math.round(tileW / aspect / 2) * 2;
  const vf = [
    base,
    ...(crop ? [`crop=${crop.w}:${crop.h}:${crop.x}:${crop.y}`] : []),
    `scale=${tileW}:${tileH}:flags=lanczos`,
    'setsar=1',
  ].join(',');

  const interval = Math.max(SEEK_SPRITE_MIN_INTERVAL, Math.ceil(duration / SEEK_SPRITE_MAX_TILES));
  const count = Math.max(1, Math.ceil(duration / interval));
  const perSheet = SEEK_SPRITE_COLS * SEEK_SPRITE_ROWS;
  return {
    version: SEEK_SPRITE_VERSION,
    ready: false,
    generating: true,
    interval,
    columns: SEEK_SPRITE_COLS,
    rows: SEEK_SPRITE_ROWS,
    tileWidth: tileW,
    tileHeight: tileH,
    count,
    sheets: Math.ceil(count / perSheet),
    sheetsReady: 0,
    duration,
    vf,
    sourceMtime: sourceStat.mtimeMs,
    stamp: Date.now().toString(36),
  };
}

async function generateSeekSprite(item) {
  if (!item?.mime?.startsWith('video/')) return null;
  if (!(await hasFfmpeg())) return null;

  const source = mediaFilePath(item);
  let sourceStat;
  try { sourceStat = await fsp.stat(source); } catch { return null; }

  const dir = seekSpriteDir(item.id);
  const framesDir = path.join(dir, 'frames');
  let meta = await readSeekSpriteMeta(item.id);
  const resumable = isCurrentSeekSprite(meta) && meta.sourceMtime === sourceStat.mtimeMs && meta.vf;
  if (resumable && seekSpriteComplete(meta)) return meta;

  if (!resumable) {
    // Older 160x90 single-sheet build, or the file changed: start clean.
    await fsp.rm(dir, { recursive: true, force: true }).catch(() => {});
    meta = await planSeekSprite(item, source, sourceStat);
    if (!meta) {
      const failed = { version: SEEK_SPRITE_VERSION, ready: false, generating: false, error: 'Unknown duration.' };
      await writeSeekSpriteMeta(item.id, failed);
      return failed;
    }
  }
  meta.generating = true;
  delete meta.error;
  await writeSeekSpriteMeta(item.id, meta);
  await fsp.mkdir(framesDir, { recursive: true });

  const { interval, count, columns, rows, duration, vf } = meta;
  const perSheet = columns * rows;

  // One accurate seek per tile (-ss before -i); far cheaper than decoding the whole film.
  const extractOne = async (i) => {
    const t = Math.min(Math.max(0, duration - 0.5), i * interval + interval / 2);
    const framePath = path.join(framesDir, `f${String(i).padStart(4, '0')}.jpg`);
    try {
      await fsp.access(framePath);
      return;
    } catch { /* generate */ }
    try {
      await runFfmpeg(['-y', '-ss', String(t), '-i', source, '-an', '-sn', '-frames:v', '1', '-vf', vf, '-q:v', '4', framePath], 90000);
      await fsp.access(framePath);
    } catch {
      // A failed seek leaves a gap; a black tile keeps the grid aligned.
      await runFfmpeg(['-y', '-f', 'lavfi', '-i', `color=c=black:s=${meta.tileWidth}x${meta.tileHeight}`, '-frames:v', '1', framePath], 30000);
    }
  };

  try {
    for (let n = meta.sheetsReady; n < meta.sheets; n += 1) {
      const start = n * perSheet;
      const end = Math.min(count, start + perSheet);
      let next = start;
      const workers = Array.from({ length: Math.min(SEEK_FRAME_CONCURRENCY, end - start) }, async () => {
        while (next < end) {
          const i = next;
          next += 1;
          await extractOne(i);
        }
      });
      await Promise.all(workers);

      const sheetRows = Math.ceil((end - start) / columns);
      await runFfmpeg([
        '-y',
        '-framerate', '1',
        '-start_number', String(start),
        '-i', path.join(framesDir, 'f%04d.jpg'),
        '-frames:v', '1',
        '-vf', `tile=${columns}x${sheetRows}:padding=0:margin=0`,
        '-q:v', '4',
        seekSpriteSheetPath(item.id, n),
      ], 180000);
      await fsp.access(seekSpriteSheetPath(item.id, n));

      meta.sheetsReady = n + 1;
      meta.ready = true;
      await writeSeekSpriteMeta(item.id, meta);
      for (let i = start; i < end; i += 1) {
        fsp.rm(path.join(framesDir, `f${String(i).padStart(4, '0')}.jpg`), { force: true }).catch(() => {});
      }
    }

    try { await fsp.rm(framesDir, { recursive: true, force: true }); } catch { /* ignore */ }
    meta.generating = false;
    meta.createdAt = new Date().toISOString();
    await writeSeekSpriteMeta(item.id, meta);
    return meta;
  } catch (err) {
    meta.generating = false;
    meta.error = err?.message || 'Sprite generation failed.';
    await writeSeekSpriteMeta(item.id, meta).catch(() => {});
    return meta;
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

function seekFramePath(id, bucket, stamp) {
  return path.join(SEEK_PREVIEWS, id, 'live', `${stamp || 'raw'}-${bucket}.jpg`);
}

/** Exact frame for the spot under the cursor, used until that part of the storyboard exists. */
async function ensureSeekPreviewFrame(item, t) {
  if (!item?.mime?.startsWith('video/')) return null;
  if (!(await hasFfmpeg())) return null;
  const bucket = seekFrameBucket(t);
  const meta = await readSeekSpriteMeta(item.id);
  const planned = isCurrentSeekSprite(meta) && meta.vf ? meta : null;
  const key = `${item.id}:f:${planned?.stamp || 'raw'}:${bucket}`;
  if (seekFrameJobs.has(key)) return seekFrameJobs.get(key);

  const job = (async () => {
    const dest = seekFramePath(item.id, bucket, planned?.stamp);
    try {
      await fsp.access(dest);
      return dest;
    } catch { /* generate */ }

    const source = mediaFilePath(item);
    try { await fsp.access(source); } catch { return null; }
    await fsp.mkdir(path.dirname(dest), { recursive: true });

    let vf = planned?.vf;
    if (!vf) {
      const tracks = await probeMediaTracks(source);
      vf = `${seekBaseFilter(tracks.video)},scale=${SEEK_SPRITE_TILE_W}:-2`;
    }
    const attempts = [bucket, Math.max(0, bucket - 1)].map((at) => (
      ['-y', '-ss', String(at), '-i', source, '-an', '-sn', '-frames:v', '1', '-vf', vf, '-q:v', '4', dest]
    ));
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
  const item = (await findMediaById(id));
  if (!item || !item.mime?.startsWith('video/')) {
    return send(res, 404, { error: 'Preview not found.' });
  }

  const meta = await readSeekSpriteMeta(id);
  // Build once in the background (resuming a half-built one), then scrub from cache.
  if (!seekSpriteComplete(meta) && !(meta?.error && isCurrentSeekSprite(meta) && !meta.sheetsReady)) {
    ensureSeekSprite(item).catch(() => {});
  }
  return send(res, 200, publicSeekSpriteMeta(await readSeekSpriteMeta(id) || meta, id));
}

async function serveSeekPreviewSheet(req, res, id, n) {
  const item = (await findMediaById(id));
  if (!item || !item.mime?.startsWith('video/')) {
    return send(res, 404, { error: 'Preview not found.' });
  }

  const meta = await readSeekSpriteMeta(id);
  if (!isCurrentSeekSprite(meta) || !(n < meta.sheetsReady)) {
    return send(res, 404, { error: 'Preview sheet not ready.' });
  }

  let content;
  try { content = await fsp.readFile(seekSpriteSheetPath(id, n)); } catch {
    return send(res, 404, { error: 'Preview sheet missing.' });
  }
  res.writeHead(200, {
    'Content-Type': 'image/jpeg',
    'Content-Length': content.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=604800, immutable',
  });
  res.end(content);
}

async function serveSeekPreviewFrame(req, res, id) {
  const item = (await findMediaById(id));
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
    // The frame's crop can change once the storyboard is planned; keep it short-lived.
    'Cache-Control': 'public, max-age=3600',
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
async function readSmallBody(req, limit) {
  const chunks = [];
  let total = 0;
  for await (const c of req) {
    total += c.length;
    if (total > limit) throw new Error('Body too large.');
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

const { createChunkUploads, httpError } = require('./lib/chunk-upload');
const { capMasterForTv } = require('./lib/tv-master');
const appHandoff = require('./lib/app-handoff').createAppHandoff({
  apps: { cinewave: { scheme: 'cinewave', pkg: 'in.co.nikolatesla.cinewave', name: 'Cinewave' } },
});

// —— Client diagnostics (see POST /api/client-diag) ——
const CLIENT_DIAG_LOG = path.join(DATA, 'client-diag.log');
const CLIENT_DIAG_MAX_BYTES = 1024 * 1024;
const clientDiagHits = new Map(); // ip -> { count, resetAt }
function clientDiagKey(req) {
  return requestIp(req);
}
function clientDiagAllowed(ip) {
  const now = Date.now();
  const rec = clientDiagHits.get(ip);
  if (!rec || rec.resetAt < now) {
    if (clientDiagHits.size > 5000) clientDiagHits.clear();
    clientDiagHits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  rec.count += 1;
  return rec.count <= 20;
}
async function appendClientDiag(line) {
  try {
    const st = await fsp.stat(CLIENT_DIAG_LOG);
    if (st.size > CLIENT_DIAG_MAX_BYTES) await fsp.rename(CLIENT_DIAG_LOG, `${CLIENT_DIAG_LOG}.1`);
  } catch { /* first write */ }
  await fsp.appendFile(CLIENT_DIAG_LOG, `${line}\n`);
}

async function readBody(req) { const chunks = []; let total = 0; for await (const c of req) { total += c.length; if (total > MAX_BYTES) throw new Error('Upload exceeds the configured size limit.'); chunks.push(c); } return Buffer.concat(chunks); }
async function upload(req, res, identity) {
  const parsed = parseMultipart(req, await readBody(req));
  if (!ACCEPTED.has(parsed.mime) || !EXTENSIONS[parsed.mime]) {
    return send(res, 415, { error: 'This file type is not allowed. Photos, videos, audio, and PDF from phones are supported.' });
  }
  if (!parsed.file.data.length) return send(res, 400, { error: 'The uploaded file is empty.' });

  if (!parsed.albumId) {
    return send(res, 400, { error: 'Choose or create a folder before uploading.' });
  }
  const album = (await getAlbums()).find((a) => a.id === parsed.albumId) || null;
  if (!album) return send(res, 400, { error: 'That folder was not found. Create it again and retry.' });
  if (!albumVisibleTo(album, requesterKey(identity), isAdmin(identity))) {
    return send(res, 403, { error: 'You do not have access to that folder.' });
  }

  send(res, 201, await addUploadedItem({
    album, filename: parsed.filename, title: parsed.title, mime: parsed.mime, data: parsed.file.data,
  }, identity));
}

/** Store an uploaded file in its folder and register it (thumb, HLS package, subtitles). */
async function addUploadedItem({ album, filename, title, mime, data, srcPath, size }, identity) {
  const id = crypto.randomUUID();
  const stored = id + EXTENSIONS[mime];
  const destDir = album ? path.join(ALBUM_FILES, album.id) : UPLOADS;
  await fsp.mkdir(destDir, { recursive: true });
  const dest = path.join(destDir, stored);
  if (srcPath) await fsp.rename(srcPath, dest);
  else await fsp.writeFile(dest, data, { flag: 'wx' });

  const items = await getMedia();
  const item = {
    id,
    stored,
    name: title || filename,
    mime,
    size: srcPath ? size : data.length,
    createdAt: new Date().toISOString(),
    albumId: album ? album.id : null,
    albumName: album ? album.name : null,
  };
  items.unshift(item);
  await saveMedia(items);
  ensureThumb(item).catch(() => {});
  if (item.mime.startsWith('video/') && packagePipeline) {
    packagePipeline.enqueue(item).catch(() => {});
  }
  autoSubtitle(item).catch(() => {});
  return publicMediaItem(item, viewerKey(identity));
}

// —— Resumable chunked uploads (see lib/chunk-upload.js) ——
const MAX_CHUNKED_BYTES = Number(process.env.MAX_CHUNKED_UPLOAD_GB || 20) * 1024 ** 3;
const UPLOAD_DISK_RESERVE = 5 * 1024 ** 3;
const chunkUploads = createChunkUploads({
  dir: path.join(UPLOADS, '.incoming'),
  maxBytes: MAX_CHUNKED_BYTES,
  finalize: async (meta, partPath) => {
    const album = (await getAlbums()).find((a) => a.id === meta.albumId) || null;
    if (!album) throw httpError(400, 'That folder was not found. Create it again and retry.');
    return addUploadedItem({
      album, filename: meta.name, title: '', mime: meta.mime, srcPath: partPath, size: meta.size,
    }, { email: meta.owner });
  },
});
setInterval(() => chunkUploads.sweep().catch(() => {}), 60 * 60 * 1000).unref();

async function handleChunkUpload(req, res, url, identity) {
  const owner = requesterKey(identity);
  const parts = url.pathname.split('/').filter(Boolean); // api uploads [id] [action]
  const id = parts[2] || '';
  const action = parts[3] || '';
  try {
    if (req.method === 'POST' && !id) {
      const body = JSON.parse((await readSmallBody(req, 64 * 1024)).toString('utf8') || '{}');
      const filename = path.basename(String(body.name || 'upload')).slice(0, 200) || 'upload';
      const mime = resolveMime(filename, String(body.type || 'application/octet-stream'));
      if (!ACCEPTED.has(mime) || !EXTENSIONS[mime]) {
        return send(res, 415, { error: 'This file type is not allowed. Photos, videos, audio, and PDF from phones are supported.' });
      }
      const albumId = String(body.albumId || '').trim();
      if (!albumId) return send(res, 400, { error: 'Choose or create a folder before uploading.' });
      const album = (await getAlbums()).find((a) => a.id === albumId) || null;
      if (!album) return send(res, 400, { error: 'That folder was not found. Create it again and retry.' });
      if (!albumVisibleTo(album, owner, isAdmin(identity))) {
        return send(res, 403, { error: 'You do not have access to that folder.' });
      }
      try {
        const st = await fsp.statfs(UPLOADS);
        if (st.bavail * st.bsize - Number(body.size || 0) < UPLOAD_DISK_RESERVE) {
          return send(res, 507, { error: 'The server is out of disk space. Ask the admin to free some up.' });
        }
      } catch { /* statfs unsupported: let the write fail on its own */ }
      const fingerprint = String(body.fingerprint || '').slice(0, 300);
      return send(res, 200, await chunkUploads.init({
        owner, name: filename, size: Number(body.size), mime, albumId, fingerprint,
      }));
    }
    if (req.method === 'GET' && id && !action) return send(res, 200, await chunkUploads.status(id, owner));
    if (req.method === 'PUT' && id && !action) {
      return send(res, 200, await chunkUploads.putChunk(id, owner, url.searchParams.get('offset'), req));
    }
    if (req.method === 'POST' && id && action === 'complete') {
      return send(res, 201, await chunkUploads.complete(id, owner));
    }
    if (req.method === 'DELETE' && id && !action) {
      await chunkUploads.cancel(id, owner);
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'Not found' });
  } catch (err) {
    if (!err.status) console.warn('chunk upload failed:', err.message);
    return send(res, err.status || 500, { error: err.message || 'Upload failed.', ...(err.extra || {}) });
  }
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

async function serveDownloadZip(req, res, identity) {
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
  const allowed = new Set((await mediaVisibleFor(identity, items)).map((x) => x.id));
  for (const item of items) {
    if (!allowed.has(item.id)) return send(res, 403, { error: 'One or more files are in a private folder.' });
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
const hlsSessions = new Map(); // sid -> session. Several viewers share one; an item can have several.
// A viewer is "present" while its playlist polls / segment fetches keep arriving. hls.js
// polls a live playlist every ~target-duration (3 s); a background tab throttles timers
// to once a minute, so give 90 s before a running session is considered abandoned.
const HLS_VIEWER_STALE_MS = 90 * 1000;
let hlsCleanupStarted = false;
const HLS_RUN_ID = process.pid.toString(36);
let hlsSessionSeq = 0;
let hlsDirSwept = false;
const hlsPendingDirs = new Map(); // dir basename -> reserved-at ms, before the session registers
const subtitleJobs = new Set(); // item ids with an extraction in flight
let hlsVideoEncoder = null; // resolved encoder name or 'copy' preference handled per-file

async function ensureHlsDir() {
  await fsp.mkdir(HLS_DIR, { recursive: true });
  if (hlsDirSwept) return;
  hlsDirSwept = true;
  sweepOrphanHlsDirs().catch(() => {});
}

// Run dirs no live session owns are dead weight — a full stream-copy run is several
// GB, and on Windows the teardown rm() routinely fails part-way while handles are
// still open, so retrying on a timer is the only thing that actually reclaims the
// disk. Ownership is tracked explicitly rather than by mtime: a partial delete keeps
// bumping the directory's mtime, so an age-based grace period never expires.
// `_subs` is the reusable subtitle cache and is never swept.
async function sweepOrphanHlsDirs() {
  let entries;
  try {
    entries = await fsp.readdir(HLS_DIR, { withFileTypes: true });
  } catch {
    return;
  }
  // Ownership is read after readdir and re-checked per entry: the sweep runs alongside
  // startHlsSession (ensureHlsDir kicks it off), so a keep-set taken before the await
  // missed the run directory being created right then and deleted it under ffmpeg —
  // the first live stream after every restart failed with "no playlist".
  const owned = (name) => {
    for (const sess of hlsSessions.values()) if (path.basename(sess.dir) === name) return true;
    const stamp = hlsPendingDirs.get(name);
    if (stamp == null) return false;
    // startHlsSession creates the directory before registering the session; drop the
    // reservation if that startup died before it got there.
    if (Date.now() - stamp > 5 * 60 * 1000) { hlsPendingDirs.delete(name); return false; }
    return true;
  };
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.endsWith('_subs')) continue;
    if (owned(entry.name)) continue;
    // Sequential: parallel recursive deletes of thousands of segments thrash the disk.
    await fsp.rm(path.join(HLS_DIR, entry.name), { recursive: true, force: true })
      .catch(() => { /* locked; the next tick retries */ });
  }
}

class HlsBusyError extends Error {
  constructor(running) {
    super(`All ${running} transcode slots are busy.`);
    this.busy = true;
    this.running = running;
  }
}

function hlsSessionsForItem(itemId) {
  const out = [];
  for (const sess of hlsSessions.values()) if (sess.itemId === itemId) out.push(sess);
  return out;
}

/** Sessions whose ffmpeg is still encoding — the only ones that cost GPU/CPU. */
function hlsRunningSessions() {
  const out = [];
  for (const sess of hlsSessions.values()) if (!sess.completed && !sess.failed) out.push(sess);
  return out;
}
function hlsRunningCount() { return hlsRunningSessions().length; }

/** Viewers seen recently on a session (optionally ignoring one — the viewer about to move). */
function hlsActiveViewers(sess, now = Date.now(), exceptVid = '') {
  // Requests without a viewer id (very old client) count as one anonymous viewer while
  // they keep arriving.
  let n = sess.anonymousSeen && now - sess.anonymousSeen < HLS_VIEWER_STALE_MS ? 1 : 0;
  for (const [vid, seen] of sess.viewers) {
    if (vid === exceptVid) continue;
    if (now - seen < HLS_VIEWER_STALE_MS) n += 1;
  }
  return n;
}

function touchHlsViewer(sess, vid) {
  sess.lastActive = Date.now();
  if (vid) sess.viewers.set(vid, sess.lastActive);
  else sess.anonymousSeen = sess.lastActive;
}

/**
 * A player instance watches one session at a time. When it attaches to `target`,
 * detach it from every other session and tear down any that is left without a live
 * viewer — that is what frees the GPU the moment someone seeks out of a session.
 */
function moveHlsViewer(vid, target) {
  if (!vid) return;
  const now = Date.now();
  for (const sess of [...hlsSessions.values()]) {
    if (sess === target || !sess.viewers.has(vid)) continue;
    sess.viewers.delete(vid);
    if (hlsActiveViewers(sess, now) === 0) destroyHlsSession(sess, 'last viewer moved on');
  }
}

function destroyHlsSession(sess, reason = '') {
  if (!sess) return;
  hlsSessions.delete(sess.sid);
  killFfmpeg(sess.child);
  console.log(`HLS session ${sess.sid} stopped${reason ? ` (${reason})` : ''}; running ${hlsRunningCount()}/${HLS_MAX_SESSIONS}`);
  // Background delete; every run has its own directory and the sweeper retries.
  fsp.rm(sess.dir, { recursive: true, force: true }).catch(() => { /* sweeper retries */ });
}

/** Absolute media time the session has transcoded up to (sum of EXTINF in its playlist). */
async function hlsTranscodedEnd(sess) {
  const playlistPath = path.join(sess.dir, 'index.m3u8');
  try {
    const st = await fsp.stat(playlistPath);
    const c = sess.edgeCache;
    if (c && c.mtimeMs === st.mtimeMs && c.size === st.size) return c.end;
    const text = await fsp.readFile(playlistPath, 'utf8');
    let sum = 0;
    for (const m of text.matchAll(/#EXTINF:([\d.]+)/g)) sum += Number(m[1]) || 0;
    const end = sess.startSec + sum;
    sess.edgeCache = { mtimeMs: st.mtimeMs, size: st.size, end };
    return end;
  } catch {
    return sess.startSec;
  }
}

function cleanViewerId(raw) {
  const v = String(raw || '').trim();
  return /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : '';
}

/** Point every segment line at this session's own URL space, tagged with the viewer. */
function rewriteHlsPlaylist(content, itemId, sid, vid) {
  const q = vid ? `?v=${encodeURIComponent(vid)}` : '';
  return content.replace(/^(seg\d+\.ts)[ \t\r]*$/gm, (_m, seg) => `/hls/${itemId}/s/${sid}/${seg}${q}`);
}

async function listFfmpegEncoders() {
  return new Promise((resolve) => {
    execFile(FFMPEG, ['-hide_banner', '-encoders'], { windowsHide: true, timeout: 15000 }, (error, stdout) => {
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
    execFile(FFMPEG, args, { windowsHide: true, timeout: 25000 }, (error, _stdout, stderr) => {
      if (error) {
        const detail = String(stderr || error.message || '').split('\n').filter(Boolean).slice(-3).join(' | ');
        console.warn(`HLS encoder probe failed for ${encoderName}: ${detail || error.message}`);
        return resolve(false);
      }
      resolve(true);
    });
  });
}

let hlsEncoderRecheckAt = 0;   // when a demoted hardware encoder gets another chance
let hlsEncoderProbe = null;    // in-flight health probe after a runtime failure

async function detectHlsVideoEncoder() {
  if (hlsVideoEncoder !== null) {
    // A hardware encoder demoted at runtime is re-detected after the cooldown — a
    // driver hiccup or a burst past the NVENC session cap must not leave the server
    // on software encode until someone restarts it.
    if (hlsVideoEncoder === 'libx264' && hlsEncoderRecheckAt && Date.now() >= hlsEncoderRecheckAt) {
      hlsVideoEncoder = null;
      hlsEncoderRecheckAt = 0;
      console.log('HLS encoder cooldown over; re-detecting hardware encoders.');
    } else {
      return hlsVideoEncoder;
    }
  }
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
  if (hlsVideoEncoder !== encoderName || hlsEncoderProbe) return;
  // One stream failing is not proof the encoder is dead (odd source, transient NVENC
  // session-cap hit). Probe the encoder itself; only demote when the probe fails, and
  // even then only for a cooldown period.
  hlsEncoderProbe = probeVideoEncoder(encoderName)
    .then((ok) => {
      if (ok) {
        console.warn(`HLS encoder ${encoderName} failed for one stream${reason ? ` (${reason})` : ''} but probes healthy; keeping it.`);
        return;
      }
      if (hlsVideoEncoder !== encoderName) return;
      hlsVideoEncoder = 'libx264';
      hlsEncoderRecheckAt = Date.now() + 10 * 60 * 1000;
      console.warn(`HLS encoder ${encoderName} failed at runtime${reason ? ` (${reason})` : ''} and its probe fails; using libx264 for 10 minutes.`);
    })
    .finally(() => { hlsEncoderProbe = null; });
}

function canCopyH264(codec) {
  return /^(h264|avc1|avc)$/i.test(String(codec || ''));
}

function canCopyAacStereo(track) {
  if (!track) return false;
  // A track that starts late must be re-encoded so the gap can be filled with silence.
  if (track.leadSec) return false;
  if (!/^(aac|mp4a)$/i.test(String(track.codec || ''))) return false;
  const ch = Number(track.channels) || 0;
  if (ch <= 0 || ch > 2) return false;
  // HE-AAC / HE-AACv2 (SBR/PS) stream-copied into MPEG-TS often plays as
  // chipmunk or robotic voice in browsers — always re-encode those to AAC-LC.
  const profile = String(track.profile || '').toLowerCase();
  if (/he|sbr|parametric|xhe/i.test(profile)) return false;
  const sr = Number(track.sampleRate) || 0;
  if (sr && sr !== 44100 && sr !== 48000) return false;
  return true;
}

/**
 * AAC stereo encode filter for HLS.
 * Keep this minimal: FFmpeg's built-in surround matrix is safer than custom pan.
 * Dolby DRC is disabled separately via `-drc_scale 0` (full DRC makes WEB-DL
 * dialogue sound boxy/robotic). After DRC-off, peaks can hit 0 dBFS — use a
 * fast limiter (0.1ms attack) for overs only; slow limiters pump dialogue.
 */
function buildAacStereoAudioFilter(track) {
  const ch = Number(track?.channels) || 0;
  const peakGuard = 'alimiter=limit=0.97:level=false:attack=0.1:release=20';
  // Late-starting track (see measureAudioLead): pad silence so it starts with the picture.
  const pad = track?.leadSec ? 'aresample=async=1:first_pts=0,' : '';
  if (ch > 2) return `${pad}aformat=channel_layouts=stereo,${peakGuard}`;
  return `${pad}${peakGuard}`;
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
/**
 * Filter chain for CPU-side decoding (no CUDA frames available).
 */
function buildVideoFilterChain(video) {
  const filters = [];
  const w = Number(video?.width) || 0;
  const h = Number(video?.height) || 0;
  const needsScale = w > 1920 || h > 1080;
  if (isHdrVideo(video)) {
    filters.push(
      'zscale=t=linear:npl=100',
      'format=gbrpf32le',
      'zscale=p=bt709',
      'tonemap=tonemap=hable',
      'zscale=t=bt709:m=bt709:r=tv',
    );
  }
  if (needsScale) {
    filters.push("scale=w='min(1920,iw)':h='min(1080,ih)':force_original_aspect_ratio=decrease:flags=lanczos");
  }
  filters.push('format=yuv420p');
  return filters.join(',');
}

/**
 * Filter chain when frames arrive already decoded in GPU memory (-hwaccel_output_format
 * cuda). Two things matter for speed:
 *  - scale_cuda does the downscale on the GPU, so a 4K HDR source hits the (CPU-only)
 *    tonemap at 1080p instead of 2160p. That is a 4x reduction in pixels through a
 *    float32 pipeline and is where most of the win comes from.
 *  - SDR content never leaves the GPU at all: scale_cuda converts to 8-bit and NVENC
 *    encodes straight from CUDA memory.
 * Measured on this box: 1080p HEVC 4.8x -> 13.5x realtime at 9% CPU;
 * 4K HDR 0.49x -> 1.86x realtime.
 */
/**
 * Probe jellyfin-ffmpeg once at startup: CUDA upload, tonemap_cuda and NVENC on a
 * synthetic PQ clip. Any failure (missing binary, driver too old for its NVENC SDK)
 * leaves HDR on the CPU tonemap path, exactly as before.
 */
let gpuTonemapProbe = Promise.resolve();
function probeGpuTonemap() {
  if (!FFMPEG_TONEMAP) return;
  let done;
  gpuTonemapProbe = new Promise((resolve) => { done = resolve; });
  execFile(FFMPEG_TONEMAP, [
    '-hide_banner', '-v', 'error',
    '-init_hw_device', 'cuda=cu', '-filter_hw_device', 'cu',
    '-f', 'lavfi', '-i', 'testsrc2=s=640x360:d=0.5,format=p010le',
    '-vf', `hwupload,${gpuTonemapFilter({ colorTransfer: '' })}`,
    '-c:v', 'h264_nvenc', '-f', 'null', '-',
  ], { windowsHide: true, timeout: 30000 }, (error, _stdout, stderr) => {
    gpuTonemapReady = !error;
    if (error) console.warn(`GPU tonemap unavailable (${String(stderr || error.message).trim().split('\n').pop()}); HDR stays on CPU tonemap.`);
    else console.log(`GPU tonemap ready: ${FFMPEG_TONEMAP}`);
    done();
  });
}
probeGpuTonemap();

/** Binary + filter to tonemap this source on the GPU, or null to use the CPU path. */
function gpuTonemapFor(video) {
  return gpuTonemapReady && isHdrVideo(video) ? FFMPEG_TONEMAP : null;
}

/**
 * tonemap_cuda on CUDA frames. BT.2390 is the ITU reference curve; the CPU path's
 * hable looks flatter and darker. Untagged sources (treated as HDR10 by isHdrVideo)
 * get PQ/BT.2020 stamped first, or the filter has no input transfer to work from.
 */
function gpuTonemapFilter(video) {
  const trc = String(video?.colorTransfer || '').toLowerCase();
  const tagged = /smpte2084|arib-std-b67/.test(trc);
  return [
    ...(tagged ? [] : ['setparams=color_primaries=bt2020:color_trc=smpte2084:colorspace=bt2020nc']),
    'tonemap_cuda=tonemap=bt2390:t=bt709:m=bt709:p=bt709:format=yuv420p',
  ].join(',');
}

function buildCudaFilterChain(video, { gpuTonemap = false } = {}) {
  const w = Number(video?.width) || 0;
  const h = Number(video?.height) || 0;
  const needsScale = w > 1920 || h > 1080;

  if (!isHdrVideo(video)) {
    // Stay on the GPU end to end; NVENC H.264 needs 8-bit, and scale_cuda can do the
    // pixel-format conversion in the same pass.
    const opts = needsScale ? ['1920:-2', 'format=yuv420p'] : ['format=yuv420p'];
    return `scale_cuda=${opts.join(':')}`;
  }
  if (gpuTonemap) {
    // Caller runs FFMPEG_TONEMAP (see gpuTonemapFor); the bundled build lacks the filter.
    const opts = needsScale ? ['1920:-2', 'format=p010'] : ['format=p010'];
    return `scale_cuda=${opts.join(':')},${gpuTonemapFilter(video)}`;
  }
  // No GPU tonemap filter in this build, so come down to system memory *after* the
  // GPU has already shrunk the frame.
  return [
    ...(needsScale ? ['scale_cuda=1920:-2'] : []),
    'hwdownload',
    'format=p010le',
    'zscale=t=linear:npl=100',
    'format=gbrpf32le',
    'zscale=p=bt709',
    'tonemap=tonemap=hable',
    'zscale=t=bt709:m=bt709:r=tv',
    'format=yuv420p',
  ].join(',');
}

/**
 * Input-side args that put decoding on the RTX 3060 (NVDEC). Only used with NVENC:
 * mixing CUDA frames into the AMD AMF encoder means a round trip through system memory
 * that costs more than it saves.
 */
function cudaDecodeArgs(encoderName, video) {
  if (encoderName !== 'h264_nvenc') return [];
  const codec = String(video?.codec || '').toLowerCase();
  // NVDEC covers these; anything exotic falls back to CPU decode.
  if (!/^(h264|hevc|h265|vp9|av1|mpeg2video|vc1)$/.test(codec)) return [];
  return ['-hwaccel', 'cuda', '-hwaccel_output_format', 'cuda'];
}

// Output colour tags. `-color_primaries/-color_trc/-colorspace` as *output* options make
// current ffmpeg auto-insert a software `scale` conversion whenever the source's tags
// differ or are unknown — and that filter cannot take CUDA frames, so every SDR movie
// with untagged colour (about half of a typical library) killed the all-GPU NVENC path:
//   "Impossible to convert between the formats supported by the filter
//    'Parsed_scale_cuda_0' and the filter 'auto_scale_0'"
// ...after which the server wrote the encoder off and fell back to libx264 for
// everyone. For NVENC we therefore stamp bt709 into the H.264 VUI with a bitstream
// filter instead: same tags in the output, no pixel conversion, works on CUDA frames.
const H264_BT709_BSF = ['-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1'];
const BT709_OUTPUT_TAGS = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709'];

function videoEncodeArgs(encoderName, video = null, { noCuda = false, gpuTonemap = false } = {}) {
  const useCuda = !noCuda && encoderName === 'h264_nvenc' && cudaDecodeArgs(encoderName, video).length > 0;
  const vf = useCuda ? buildCudaFilterChain(video, { gpuTonemap }) : buildVideoFilterChain(video);
  const commonOut = [
    '-vf', vf,
    ...(encoderName === 'h264_nvenc' ? H264_BT709_BSF : BT709_OUTPUT_TAGS),
    // Keyframe every segment so HLS independent segments don't flicker/glitch and
    // the first segment (= first frame on screen) closes as early as possible.
    '-force_key_frames', `expr:gte(t,n_forced*${HLS_SEGMENT_SECONDS})`,
    '-g', String(HLS_GOP_FRAMES),
    '-keyint_min', String(HLS_GOP_FRAMES),
  ];

  if (encoderName === 'h264_nvenc') {
    return [
      '-c:v', 'h264_nvenc',
      '-preset', 'p4',
      '-tune', 'hq',
      '-rc', 'vbr',
      '-cq', '21',
      '-b:v', '0',
      '-maxrate', '8000k',
      '-bufsize', '16000k',
      '-profile:v', 'high',
      '-rc-lookahead', '20',
      '-spatial_aq', '1',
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
    '-x264-params', `scenecut=0:keyint=${HLS_GOP_FRAMES}:min-keyint=${HLS_GOP_FRAMES}`,
    '-threads', String(HLS_X264_THREADS),
    ...commonOut,
  ];
}

/**
 * Kill an ffmpeg child *and everything it spawned*.
 *
 * On this host `ffmpeg` resolves to a Chocolatey shim
 * (C:\ProgramData\chocolateyinfmpeg.exe) that launches the real encoder as its
 * own child process. child.kill() therefore only reaps the shim and orphans the
 * encoder, which happily keeps writing segments into a directory we are deleting —
 * producing zombie transcodes that saturate the disk, starve the live session, and
 * fight the teardown rm() forever. taskkill /T takes the whole tree.
 */
function killFfmpeg(child) {
  if (!child) return;
  // Flag it so the exit handlers know this was us, not a transcode failure: on Windows
  // the tree is torn down by taskkill, so child.killed stays false.
  child.deliberateKill = true;
  if (process.platform === 'win32' && child.pid) {
    // taskkill MUST run before child.kill(). Killing the shim ourselves first orphans
    // the real encoder and leaves /T no tree to walk — which is exactly how the zombie
    // transcodes were being created.
    try {
      execFile('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true }, (error) => {
        if (error) { try { child.kill(); } catch { /* ignore */ } }
      });
      return;
    } catch { /* fall through to the POSIX path */ }
  }
  try { child.kill(); } catch { /* ignore */ }
}

// A restart must not leave orphaned encoders behind chewing on the disk. Synchronous
// so the kills land before the process exits.
// A hard kill of the server (Stop-Process -Force, a crash, a reboot) leaves its ffmpeg
// children running with a dead parent. Nothing can adopt or stop them, so they keep
// encoding forever - eight of them once accumulated here and saturated the CPU, which
// makes every stream stutter. Reap them at boot, scoped to processes working inside
// this install's data directory so unrelated ffmpeg is never touched.
function reapOrphanedFfmpeg() {
  if (process.platform !== 'win32') return;
  const marker = DATA.split(String.fromCharCode(39)).join('');
  const script = [
    '$n=0;',
    'Get-CimInstance Win32_Process -Filter "Name=' + String.fromCharCode(39) + 'ffmpeg.exe' + String.fromCharCode(39) + '" | ForEach-Object {',
    '  $p = Get-CimInstance Win32_Process -Filter "ProcessId=$($_.ParentProcessId)" -ErrorAction SilentlyContinue;',
    // Package encodes write to the SSD work dir (cinewave-package-work), not DATA.
    '  if (-not $p -and ($_.CommandLine -like ' + String.fromCharCode(39) + '*' + marker + '*' + String.fromCharCode(39)
      + ' -or $_.CommandLine -like ' + String.fromCharCode(39) + '*cinewave-package-work*' + String.fromCharCode(39) + ')) {',
    '    Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; $n++;',
    '  }',
    '};',
    '$n',
  ].join(' ');
  execFile('powershell', ['-NoProfile', '-Command', script], { windowsHide: true }, (error, stdout) => {
    if (error) return;
    const n = Number(String(stdout).trim()) || 0;
    if (n > 0) console.log(`Reaped ${n} orphaned ffmpeg process(es) left by a previous run.`);
  });
}
function shutdownHlsSessions() {
  for (const sess of hlsSessions.values()) {
    if (sess.child) sess.child.deliberateKill = true;
    if (process.platform === 'win32' && sess.child?.pid) {
      try {
        execFileSync('taskkill', ['/PID', String(sess.child.pid), '/T', '/F'], {
          windowsHide: true, stdio: 'ignore',
        });
        continue;
      } catch { /* already gone; fall through */ }
    }
    try { sess.child.kill(); } catch { /* ignore */ }
  }
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) {
  process.on(signal, () => {
    shutdownHlsSessions();
    presence.closeSync();
    activity.closeSync();
    process.exit(0);
  });
}

/**
 * Only sessions still encoding count against HLS_MAX_SESSIONS (finished ones are just
 * files on disk). Abandoned running sessions are evicted first; if every slot has a
 * live viewer the newcomer gets a "busy" answer instead of someone else losing their
 * stream mid-film — evicting the oldest viewer used to make two viewers on two movies
 * take turns killing each other.
 */
async function enforceHlsSessionLimit() {
  const now = Date.now();
  if (hlsRunningCount() < HLS_MAX_SESSIONS) return;
  const victims = hlsRunningSessions()
    .filter((s) => hlsActiveViewers(s, now) === 0)
    .sort((a, b) => (a.lastActive || 0) - (b.lastActive || 0));
  for (const sess of victims) {
    if (hlsRunningCount() < HLS_MAX_SESSIONS) break;
    destroyHlsSession(sess, 'evicted: no live viewers');
  }
  const running = hlsRunningCount();
  if (running >= HLS_MAX_SESSIONS) throw new HlsBusyError(running);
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
  // "[Original]" is decided per film (markOriginalAudio), not by track order: the first
  // track of a Telugu dub is not the original.
  void isDefault;
  return layout ? `${base} · ${layout}` : base;
}

/**
 * Tag the track in the film's original language (TMDB) as "[Original]". Labels baked
 * into older probe results / package manifests tagged the first track instead, so any
 * existing tag is stripped first.
 */
async function markOriginalAudio(item, audio) {
  if (!Array.isArray(audio)) return audio;
  const original = (await movieLanguageInfo(item).catch(() => null))?.original || '';
  return audio.map((a) => {
    let label = String(a.label || '').replace(/ \[Original\]/g, '');
    if (original && trackLangName(a.language) === original) {
      label = label.replace(/^(.*?)( · |$)/, '$1 [Original]$2');
    }
    return { ...a, label };
  });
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

// ffprobe on a multi-GB MKV (often on a network share) costs hundreds of ms, and a
// single play used to run it twice (info endpoint + session start) plus once more per
// seek-restart. Cache by path + size + mtime so a file that changes on disk re-probes.
const probeCache = new Map(); // source -> { key, promise }
const PROBE_CACHE_MAX = 256;
function probeMediaTracks(source) {
  return fsp.stat(source).then((st) => {
    const key = `${st.size}:${Math.floor(st.mtimeMs)}`;
    const hit = probeCache.get(source);
    if (hit && hit.key === key) return hit.promise;
    const promise = probeMediaTracksUncached(source).then((tracks) => {
      // Never pin a failed probe (empty track list) — the next call retries.
      if (!tracks.audio.length && !tracks.video && !tracks.duration) probeCache.delete(source);
      return tracks;
    });
    if (probeCache.size >= PROBE_CACHE_MAX) probeCache.delete(probeCache.keys().next().value);
    probeCache.set(source, { key, promise });
    return promise;
  }, () => probeMediaTracksUncached(source));
}

function probeMediaTracksUncached(source) {
  return new Promise((resolve) => {
    const args = [
      '-v', 'quiet', '-print_format', 'json',
      '-show_format', '-show_streams', source,
    ];
    execFile(FFPROBE, args, { windowsHide: true, timeout: 20000 }, (error, stdout) => {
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
              profile: s.profile || '',
              channels: s.channels || 0,
              sampleRate: Number(s.sample_rate) || 0,
              channelLayout: s.channel_layout || '',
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
        const result = { audio, subtitles, duration: Number.isFinite(duration) ? duration : 0, video };
        measureAudioLead(source, result).then(() => resolve(result), () => resolve(result));
      } catch {
        resolve({ audio: [], subtitles: [], duration: 0, video: null });
      }
    });
  });
}

/** Timestamp of the first packet of one stream (e.g. 'v:0', 'a:1'), or null. */
function firstPacketTime(source, spec) {
  return new Promise((resolve) => {
    execFile(FFPROBE, [
      '-v', 'quiet', '-select_streams', spec, '-read_intervals', '%+#1',
      '-show_entries', 'packet=pts_time,dts_time', '-of', 'csv=p=0', source,
    ], { windowsHide: true, timeout: 20000 }, (error, stdout) => {
      if (error) return resolve(null);
      const [pts, dts] = String(stdout).trim().split(/\r?\n/)[0].split(',').map(Number);
      const t = Number.isFinite(pts) ? pts : dts;
      resolve(Number.isFinite(t) ? t : null);
    });
  });
}

/**
 * Some releases start an audio track well after the picture (Vikram's begins 83.9 s
 * in: the opening has no audio packets at all, while the stream header claims 0).
 * Desktop players follow the timestamps and play it fine, but an HLS audio playlist
 * is laid out from 0, so the packaged sound ran 84 s out of step with the picture.
 * Record each track's lead so encoding can pad it with silence (and never stream-copy
 * it as-is).
 */
async function measureAudioLead(source, result) {
  if (!result.video || !result.audio.length) return;
  const v0 = await firstPacketTime(source, 'v:0');
  if (v0 === null) return;
  await Promise.all(result.audio.map(async (track) => {
    const a0 = await firstPacketTime(source, `a:${track.index}`);
    if (a0 === null) return;
    const lead = Math.round((a0 - v0) * 1000) / 1000;
    if (Math.abs(lead) >= 0.05) track.leadSec = lead;
  }));
}

function startHlsCleanupTimer() {
  if (hlsCleanupStarted) return;
  hlsCleanupStarted = true;
  let tick = 0;
  setInterval(() => {
    const now = Date.now();
    tick += 1;
    for (const sess of [...hlsSessions.values()]) {
      const running = !sess.completed && !sess.failed;
      // Every viewer walked away (closed the tab without /stop, lost connection): stop
      // burning GPU on it. A finished session costs no CPU and its segments are the
      // only copy on disk, so a paused viewer gets a much longer grace period.
      const abandoned = running && now - sess.startedAt > HLS_VIEWER_STALE_MS && hlsActiveViewers(sess, now) === 0;
      const idleTtl = (sess.completed ? 60 : 5) * 60 * 1000;
      if (abandoned || now - sess.lastActive > idleTtl) destroyHlsSession(sess, abandoned ? 'abandoned' : 'idle');
    }
    if (tick % 4 === 0) sweepOrphanHlsDirs().catch(() => {});
  }, 15000);
}

async function extractSubtitles(source, dir, subtitleTracks) {
  // Extract each text subtitle stream to a WebVTT file for the HTML5 <track> API.
  //
  // Written to a temp name and moved into place only on success. ffmpeg has to read
  // the whole container to reach the last cue, so a slow or contended disk used to
  // hit the timeout partway through and leave a short-but-valid .vtt behind — and
  // since the retry check only counts files, that truncation became permanent. One
  // film was serving 41 minutes of subtitles for a 148 minute feature.
  //
  // All tracks come out of one ffmpeg run: the library sits on a laptop HDD, and one
  // full read per track (five or six for a typical remux) kept the disk saturated
  // for many minutes and starved the package encoder reading the same drive.
  if (subtitleTracks.length > 1) {
    const outs = subtitleTracks.map((sub) => ({
      out: path.join(dir, `sub${sub.index}.vtt`),
      tmp: path.join(dir, `.sub${sub.index}.${process.pid}.partial.vtt`),
      sub,
    }));
    const args = ['-y', '-i', source];
    for (const { sub, tmp } of outs) args.push('-map', `0:s:${sub.index}`, '-c:s', 'webvtt', tmp);
    try {
      await new Promise((resolve, reject) => {
        execFile(FFMPEG, args, { windowsHide: true, timeout: 15 * 60 * 1000 }, (error) => {
          if (error) reject(error);
          else resolve();
        });
      });
      for (const { out, tmp } of outs) await fsp.rename(tmp, out);
      return;
    } catch (err) {
      // One unconvertible track fails the whole run; retry per track so the rest survive.
      console.warn(`Single-pass subtitle extract failed (${err.message}); retrying per track.`);
      for (const { tmp } of outs) await fsp.rm(tmp, { force: true }).catch(() => {});
    }
  }
  for (const sub of subtitleTracks) {
    const out = path.join(dir, `sub${sub.index}.vtt`);
    const tmp = path.join(dir, `.sub${sub.index}.${process.pid}.partial.vtt`);
    try {
      await new Promise((resolve, reject) => {
        execFile(FFMPEG, [
          '-y', '-i', source,
          '-map', `0:s:${sub.index}`,
          '-c:s', 'webvtt',
          tmp,
        // Generous: this is a full-file read of a multi-gigabyte remux, competing
        // with whatever else the vault is transcoding.
        ], { windowsHide: true, timeout: 15 * 60 * 1000 }, (error) => {
          if (error) reject(error);
          else resolve();
        });
      });
      await fsp.rename(tmp, out);
    } catch (err) {
      console.warn(`Subtitle extract failed (stream ${sub.index}): ${err.message}`);
      // Leave nothing behind, so the next play retries instead of serving a stub.
      await fsp.rm(tmp, { force: true }).catch(() => {});
    }
  }
}

const subtitleStore = createSubtitleStore({
  subtitlesDir: SUBTITLES_DIR,
  mediaFilePath,
  runFfmpeg,
  getSettings,
  // Lets the fetcher reject subtitles that are far too short for the film — the
  // featurette listings that a title search keeps turning up.
  probeDuration: (file) => subSync.probeDuration(file),
});

const subSync = createSubSync({ ffmpegPath: FFMPEG, ffprobePath: FFPROBE });

// Line-by-line alignment of added subtitles to the film's dialogue (lib/subalign.js).
// Runs one at a time: each decodes the whole soundtrack once (~half a minute off the
// HDD), and a queue keeps a start-up sweep from competing with a viewer who is waiting.
const subAligner = createSubAligner({ ffmpegPath: FFMPEG, ffprobePath: FFPROBE });
const subAlignJobs = new Map();
let subAlignChain = Promise.resolve();

/** One alignment at a time; a second request for the same track joins the first. */
function queueSubAlign(key, run) {
  if (subAlignJobs.has(key)) return subAlignJobs.get(key);
  const job = subAlignChain.then(run);
  subAlignChain = job.catch(() => {});
  subAlignJobs.set(key, job);
  job.finally(() => subAlignJobs.delete(key)).catch(() => {});
  return job;
}

function subAlignInfo(r) {
  return r.ok ? {
    applied: Boolean(r.confident),
    matched: Boolean(r.matched),
    speed: r.speed,
    startShiftSec: r.offsetSec,
    endShiftSec: r.endOffsetSec,
    cuts: r.jumps,
    agreement: r.agreement,
    speechBefore: r.before,
    speechAfter: r.after,
  } : { applied: false, reason: r.reason };
}

/** Copies of a built-in track that players load directly (packaged and live-HLS). */
function builtinSubtitleCopies(itemId, index) {
  return [
    path.join(PACKAGES_DIR, itemId, `sub${index}.vtt`),
    path.join(HLS_DIR, `${itemId}_subs`, `sub${index}.vtt`),
  ];
}

async function fileExists(file) {
  try { await fsp.access(file); return true; } catch { return false; }
}

/**
 * Line a film's own (embedded) subtitle up with its dialogue. The original text is kept
 * in the subtitle store and always aligned from; a confident result is served from the
 * store (info URL) and also written over the copies players load by fixed path, so
 * clients that ignore the URL get the fix too.
 *   mediaFile: decode this instead of the library file (the package's SSD copy).
 *   fresh:     the copies were just re-extracted from the film; take the original from them.
 */
function alignBuiltinSubtitle(itemId, index, { mediaFile = null, fresh = false } = {}) {
  const idx = Number(index);
  return queueSubAlign(`${itemId}:builtin${idx}`, async () => {
    const item = await findMediaById(itemId);
    if (!item) return { ok: false, reason: 'Media not found.' };
    const orig = subtitleStore.builtinOrigPath(itemId, idx);
    const copies = [];
    for (const f of builtinSubtitleCopies(itemId, idx)) if (await fileExists(f)) copies.push(f);
    if (fresh || !(await fileExists(orig))) {
      await fsp.mkdir(path.dirname(orig), { recursive: true });
      if (copies.length) {
        await fsp.copyFile(copies[0], orig);
      } else {
        // Never packaged or played: pull the track out of the film itself.
        const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'cinewave-sub-'));
        try {
          await extractSubtitles(mediaFilePath(item), tmpDir, [{ index: idx }]);
          await fsp.copyFile(path.join(tmpDir, `sub${idx}.vtt`), orig);
        } catch {
          return { ok: false, reason: 'Could not read this subtitle from the film.' };
        } finally {
          fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
        }
      }
    }
    const vttText = await fsp.readFile(orig, 'utf8');
    const started = Date.now();
    const r = await subAligner.align({ mediaFile: mediaFile || mediaFilePath(item), vttText });
    const info = subAlignInfo(r);
    const vtt = r.ok && r.confident ? r.vtt : null;
    const saved = await subtitleStore.saveBuiltinSync(itemId, idx, { vtt, info, reset: fresh });
    if (vtt) {
      for (const f of copies) {
        const tmp = `${f}.${process.pid}.tmp`;
        try {
          await fsp.writeFile(tmp, vtt);
          await fsp.rename(tmp, f);
        } catch (err) {
          await fsp.rm(tmp, { force: true }).catch(() => {});
          console.warn(`Could not update ${f}: ${err.message}`);
        }
      }
    }
    console.log(`Built-in subtitle ${idx} for ${item.name}: ${info.applied ? 'aligned' : 'kept as is'} ${JSON.stringify(info)} in ${((Date.now() - started) / 1000).toFixed(1)}s`);
    const track = saved.file
      ? { index: idx, url: `/subs/${itemId}/${saved.file}?v=${Date.parse(saved.checkedAt) || 0}`, offsetSec: 0, synced: true }
      : null;
    return { ok: info.applied, info, track, reason: info.applied ? '' : (info.reason || 'No confident match with the film’s dialogue.') };
  });
}

function alignSubtitle(itemId, index) {
  const key = `${itemId}:${index}`;
  return queueSubAlign(key, async () => {
    const item = await findMediaById(itemId);
    if (!item) return { ok: false, reason: 'Media not found.' };
    const entry = (await subtitleStore.listExternal(itemId)).find((t) => t.index === Number(index));
    if (!entry) return { ok: false, reason: 'Subtitle not found.' };
    const file = await subtitleStore.resolveFile(itemId, entry.file);
    if (!file) return { ok: false, reason: 'Subtitle not found.' };
    const vttText = await fsp.readFile(file, 'utf8');
    const started = Date.now();
    const r = await subAligner.align({ mediaFile: mediaFilePath(item), vttText });
    const info = subAlignInfo(r);
    await subtitleStore.saveSync(itemId, index, { vtt: r.ok && r.confident ? r.vtt : null, info });
    console.log(`Subtitle ${index} for ${item.name}: ${info.applied ? 'aligned' : 'kept as is'} ${JSON.stringify(info)} in ${((Date.now() - started) / 1000).toFixed(1)}s`);
    const track = (await subtitleStore.listExternal(itemId)).find((t) => t.index === Number(index));
    return { ok: info.applied, info, track, reason: info.applied ? '' : (info.reason || 'No confident match with the film’s dialogue.') };
  });
}

/**
 * New movies get an English subtitle without anyone asking: unless the file already
 * carries one, fetch a subtitle, line it up with the film, and keep it only if it
 * matches the dialogue. A few candidates are tried; mismatches are discarded and
 * remembered. Runs once per film (marked in the film's subtitle folder).
 */
const AUTO_SUB_TRIES = 3;
const autoSubJobs = new Set();
async function autoSubtitle(item) {
  if (!item || !String(item.mime || '').startsWith('video/') || autoSubJobs.has(item.id)) return;
  autoSubJobs.add(item.id);
  try {
    if (await subtitleStore.wasAutoTried(item.id, item)) return;
    if ((await subtitleStore.listExternal(item.id)).length) return;
    const tracks = await probeMediaTracks(mediaFilePath(item));
    const builtInEnglish = (tracks.subtitles || []).some((t) => /^(en|eng|english)$/i.test(String(t.language || ''))
      || /english/i.test(String(t.label || '')));
    if (builtInEnglish) {
      await subtitleStore.markAutoTried(item.id, 'has a built-in English subtitle', item);
      return;
    }
    let outcome = 'no matching subtitle found';
    for (let attempt = 0; attempt < AUTO_SUB_TRIES; attempt++) {
      let track;
      try {
        track = await subtitleStore.addEnglish(item, { addedBy: 'auto', retry: attempt > 0 });
      } catch (err) {
        outcome = err.message || outcome;
        break; // nothing (more) to download
      }
      const r = await alignSubtitle(item.id, track.index).catch(() => null);
      if (r?.info?.matched) {
        await subtitleStore.keepOnly(item.id, track.index);
        outcome = `added ${track.index}${r.info.applied ? ' (re-timed)' : ' (already in sync)'}`;
        break;
      }
      await subtitleStore.reject(item.id, track.index);
    }
    await subtitleStore.markAutoTried(item.id, outcome, item);
    console.log(`Auto subtitle for ${item.name}: ${outcome}`);
  } catch (err) {
    console.warn(`Auto subtitle failed for ${item.name}: ${err.message}`);
  } finally {
    autoSubJobs.delete(item.id);
  }
}

/** Start-up sweep: align every added subtitle that has never been checked. */
async function alignPendingSubtitles() {
  const all = await subtitleStore.listAllExternal();
  const pending = all.filter(({ entry }) => !entry.sync?.checkedAt);
  if (!pending.length) return;
  console.log(`Aligning ${pending.length} added subtitle(s) to their films…`);
  for (const { itemId, entry } of pending) {
    await alignSubtitle(itemId, entry.index).catch((err) => console.warn(`Subtitle align failed (${itemId}:${entry.index}): ${err.message}`));
  }
}

const LANG_NAME_CODES = Object.fromEntries(Object.entries(LANG_CODE_NAMES).map(([code, name]) => [name.toLowerCase(), code]));
/** ISO codes for the languages this file carries (filename token + probed audio tracks) — steers TMDB matching. */
function mediaLangCodes(item) {
  const names = [languageFromName(item.name), ...audioLangsFor(item)].filter(Boolean);
  return [...new Set(names.map((n) => LANG_NAME_CODES[String(n).toLowerCase()]).filter(Boolean))];
}
const ottReleases = createOttReleases({ getTmdbKey });

/** Week of India OTT releases, each marked as in the library or in the download queue. */
async function ottReleasesWeek(offset) {
  const week = await ottReleases.week(offset);
  const inLibrary = new Set();
  await Promise.all((await allMedia()).map(async (item) => {
    const meta = await metadataStore.peek(item.id).catch(() => null);
    if (meta?.status === 'ok' && meta.tmdbId) inLibrary.add(meta.tmdbId);
  }));
  const jobs = new Map();
  for (const job of (await telegramBot.handleGetJobs()).jobs || []) {
    if (job.tmdbId && job.state !== 'cancelled') jobs.set(job.tmdbId, job.state);
  }
  return {
    ...week,
    items: week.items.map((it) => ({ ...it, inLibrary: inLibrary.has(it.tmdbId), jobState: jobs.get(it.tmdbId) || '' })),
  };
}

const metadataStore = createMetadataStore({
  dir: METADATA_DIR,
  getSettings,
  sanitizeTitle: sanitizeMovieTitle,
  log: (msg) => console.warn(msg),
  getLangCodes: async (item) => mediaLangCodes(item),
});

// TV shows: episode grouping + show/season metadata (see lib/series.js).
const seriesStore = createSeriesStore({
  dir: METADATA_DIR,
  getTmdbKey,
  log: (msg) => console.warn(msg),
});

// ---- Theatre (shared viewing rooms) ----
const theatre = createTheatre({ log: (msg) => console.log(msg) });

// ---- Presence + Activity (who is here, what they watch, on what) ----
const presence = createPresence({ dataDir: DATA });
const activity = createActivity({ dataDir: DATA });
const myList = createMyList({ file: path.join(DATA, 'my-list.json') });

/** Activity is off until the superadmin turns it on in Settings; then admins can open it. */
async function activityEnabled() {
  try { return Boolean((await getSettings()).activity?.enabled); } catch { return false; }
}
async function canSeeActivity(identity) {
  return isAdmin(identity) && activityEnabled();
}

let cpuSample = null;
/** Whole-machine CPU busy % since the previous call (os.loadavg is always 0 on Windows). */
function cpuPercent() {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const c of cpus) {
    for (const v of Object.values(c.times)) total += v;
    idle += c.times.idle;
  }
  const prev = cpuSample;
  cpuSample = { idle, total };
  if (!prev || total <= prev.total) return null;
  return Math.round((1 - (idle - prev.idle) / (total - prev.total)) * 100);
}
cpuPercent(); // first sample, so the first Activity view already has a figure


/**
 * Audience metrics for the Activity sheet, following common product-analytics
 * definitions: DAU / WAU / MAU (distinct people active in the last 1 / 7 / 30 days),
 * stickiness = average DAU ÷ MAU, week-over-week retention (share of last week's
 * people who came back this week), an activation funnel (approved → signed up →
 * visited → watched) and dormant accounts. "People" are presence records whose
 * login is still authorized; old IP-only records from before email login drop out.
 */
async function audienceReport(t, presenceUsers) {
  const DAY = 86400000;
  const { dayKey } = require('./lib/presence');
  const keysBack = (n, from = 0) => {
    const out = [];
    for (let i = from; i < from + n; i += 1) out.push(dayKey(t - i * DAY));
    return out;
  };
  // The vault PC keeps a tab open around the clock; it is the server, not an audience member.
  const people = presenceUsers.filter((u) => presenceRole(u) && (u.email || !isHostClient(u.ip || u.key)));
  const activeIn = (u, keys) => keys.some((k) => (u.days?.[k] || 0) > 0);
  const msIn = (u, keys) => keys.reduce((s, k) => s + (u.days?.[k] || 0), 0);

  // How far back presence goes, so averages and "new" counts are not overstated.
  let earliest = t;
  for (const u of people) if (u.firstSeen && u.firstSeen < earliest) earliest = u.firstSeen;
  const trackedDays = Math.max(1, Math.min(30, Math.floor((t - earliest) / DAY) + 1));

  const last1 = keysBack(1);
  const last7 = keysBack(7);
  const last30 = keysBack(30);
  const prev7 = keysBack(7, 7);
  const dau = people.filter((u) => activeIn(u, last1)).length;
  const wau = people.filter((u) => activeIn(u, last7)).length;
  const mau = people.filter((u) => activeIn(u, last30)).length;

  const daily = keysBack(30).reverse().map((k) => ({
    day: k,
    active: people.filter((u) => (u.days?.[k] || 0) > 0).length,
    new: people.filter((u) => u.firstSeen && dayKey(u.firstSeen) === k).length,
  }));
  const counted = daily.slice(-trackedDays);
  const avgDau = counted.reduce((s, d) => s + d.active, 0) / counted.length;

  const prevSet = people.filter((u) => activeIn(u, prev7));
  const returned = prevSet.filter((u) => activeIn(u, last7)).length;

  // Accounts: approved email logins (admins + guests), and who finished sign-up.
  const access = getAccessSync();
  const accounts = new Map();
  for (const e of access.admins) if (String(e).includes('@')) accounts.set(String(e).toLowerCase(), 'admin');
  for (const e of access.guests) if (String(e).includes('@') && !accounts.has(String(e).toLowerCase())) accounts.set(String(e).toLowerCase(), 'guest');
  const passwords = new Set(Object.keys(access.passwords || {}).map((e) => e.toLowerCase()));
  const byEmail = new Map(people.filter((u) => u.email).map((u) => [String(u.email).toLowerCase(), u]));

  // Watching: engagement keeps each viewer's latest view per title, back to the start.
  const engagement = await getEngagement();
  const lastWatch = new Map();
  const titlesWatched = new Map();
  for (const rec of Object.values(engagement)) {
    for (const [who, at] of Object.entries(rec.viewers || {})) {
      const k = String(who).toLowerCase();
      const ms = Date.parse(at) || 0;
      if (ms > (lastWatch.get(k) || 0)) lastWatch.set(k, ms);
      titlesWatched.set(k, (titlesWatched.get(k) || 0) + 1);
    }
  }
  const emails = [...accounts.keys()];
  const funnel = {
    approved: emails.length,
    signedUp: emails.filter((e) => passwords.has(e)).length,
    visited: emails.filter((e) => byEmail.has(e)).length,
    watched: emails.filter((e) => lastWatch.has(e)).length,
    watched30: emails.filter((e) => (lastWatch.get(e) || 0) >= t - 30 * DAY).length,
  };

  const dormant = emails
    .map((e) => {
      const u = byEmail.get(e);
      return { email: e, role: accounts.get(e), lastSeen: u?.lastSeen || null, signedUp: passwords.has(e), lastWatched: lastWatch.get(e) || null };
    })
    .filter((d) => !d.lastSeen || d.lastSeen < t - 30 * DAY)
    .sort((a, b) => (a.lastSeen || 0) - (b.lastSeen || 0));

  const top = people
    .map((u) => ({ email: u.email || null, ip: u.email ? null : u.ip, activeMs: msIn(u, last30), days: last30.filter((k) => (u.days?.[k] || 0) > 0).length, titles: titlesWatched.get(String(u.key).toLowerCase()) || 0 }))
    .filter((u) => u.activeMs > 0)
    .sort((a, b) => b.days - a.days || b.activeMs - a.activeMs)
    .slice(0, 8);

  return {
    trackingSince: earliest,
    trackedDays,
    accounts: { total: emails.length, admins: emails.filter((e) => accounts.get(e) === 'admin').length, pending: (access.pending || []).length },
    dau, wau, mau,
    avgDau: Math.round(avgDau * 10) / 10,
    stickiness: mau ? avgDau / mau : 0,
    newWeek: people.filter((u) => u.firstSeen && u.firstSeen >= t - 7 * DAY).length,
    newMonth: people.filter((u) => u.firstSeen && u.firstSeen >= t - 30 * DAY).length,
    retention: { previous: prevSet.length, returned, rate: prevSet.length ? returned / prevSet.length : null },
    daily,
    funnel,
    dormant,
    top,
  };
}

async function activityReport(meKey) {
  const t = Date.now();
  const snap = presence.snapshot();
  const live = activity.snapshot();
  const stats = activity.stats(t);
  const raw = new Map((await allMedia()).map((it) => [String(it.id).toLowerCase(), it]));
  // Only the titles on screen get the full (poster/TMDB) treatment.
  const wanted = new Set([
    ...live.streams.map((x) => x.itemId),
    ...stats.topTitles.map((x) => x.itemId),
  ]);
  const details = new Map(snap.users.map((u) => [u.key, activity.viewerDetails(u.key, t)]));
  for (const d of details.values()) for (const r of d.recent) wanted.add(r.itemId);
  if (packagePipeline) for (const j of (packagePipeline.listJobs().jobs || [])) if (j.status === 'processing') wanted.add(String(j.id).toLowerCase());
  const items = new Map();
  await Promise.all([...wanted].map(async (id) => {
    const it = raw.get(id);
    if (!it) return;
    try { items.set(id, await publicMediaItem(it, meKey)); } catch { items.set(id, it); }
  }));
  const titleOf = (id) => {
    const it = items.get(String(id).toLowerCase()) || raw.get(String(id).toLowerCase());
    if (!it) return { title: 'Removed title', episode: '', year: null, kind: 'movie' };
    return {
      title: it.movieTitle || parseMovieName(it.name)?.title || movieDisplayName(it),
      episode: it.episodeLabel || '',
      year: it.year || null,
      kind: it.series ? 'episode' : 'movie',
      thumbVersion: it.thumbVersion || '',
    };
  };
  const users = snap.users.map((u) => ({
    key: u.key,
    email: u.email,
    ip: u.ip,
    me: u.key === meKey,
    role: presenceRole(u),
    status: u.status,
    firstSeen: u.firstSeen,
    lastSeen: u.lastSeen,
    lastActive: u.lastActive,
    runStart: u.runStart,
    currentRunMs: u.currentRunMs,
    todayMs: u.todayMs,
    totalMs: u.totalMs,
    runs: u.runs,
    ...(() => {
      const d = details.get(u.key);
      return { ...d, recent: d.recent.map((r) => ({ ...r, ...titleOf(r.itemId) })) };
    })(),
  }));
  const streams = live.streams.map((st) => ({ ...st, ...titleOf(st.itemId), key: undefined, me: st.key === meKey }));
  let pipeline = null;
  try {
    const jobs = packagePipeline ? (packagePipeline.listJobs().jobs || []) : [];
    const encoding = jobs.filter((j) => j.status === 'processing');
    pipeline = {
      encoding: encoding.map((j) => ({ name: titleOf(j.id).title || j.name, progress: j.progress })),
      queued: jobs.filter((j) => j.status === 'pending').length,
      failed: jobs.filter((j) => j.status === 'failed').length,
      ready: jobs.filter((j) => j.status === 'ready').length,
    };
  } catch { /* pipeline unavailable */ }
  return {
    now: snap.now,
    counts: {
      active: users.filter((u) => u.status === 'active').length,
      idle: users.filter((u) => u.status === 'idle').length,
      total: users.length,
      streams: streams.filter((s) => s.mode !== 'download').length,
      downloads: streams.filter((s) => s.mode === 'download').length,
      transcodes: hlsRunningCount(),
    },
    server: {
      bandwidth: live.bandwidth,
      cpu: cpuPercent(),
      memUsed: os.totalmem() - os.freemem(),
      memTotal: os.totalmem(),
      rss: process.memoryUsage().rss,
      uptime: Math.round(process.uptime()),
      hostUptime: Math.round(os.uptime()),
      transcodeSlots: HLS_MAX_SESSIONS,
      disk: await libraryDiskSpace(),
      pipeline,
    },
    streams,
    stats: { ...stats, topTitles: stats.topTitles.map((x) => ({ ...x, ...titleOf(x.itemId) })) },
    audience: await audienceReport(t, snap.users).catch((err) => ({ error: err.message })),
    users: users.map(({ days, ...u }) => u),
  };
}

/** Role each presence record would resolve to today (access lists can change after the fact). */
function presenceRole(rec) {
  if (rec.email) return getRole({ kind: 'email', id: rec.email, email: rec.email, ip: rec.ip || '', host: false });
  const ip = rec.ip || rec.key;
  return getRole({ kind: 'ip', id: ip, email: null, ip, host: isHostClient(ip) });
}

/** How a person appears to the others in a theatre: a name, initials, never an address. */
function theatreDisplay(identity) {
  let name;
  if (identity.email) {
    const local = String(identity.email).split('@')[0] || 'Guest';
    name = local
      .split(/[._\-+]+/)
      .map((w) => w.replace(/\d+$/, ''))
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') || (local.charAt(0).toUpperCase() + local.slice(1));
  } else if (identity.host) {
    name = 'Vault PC';
  } else {
    const tail = String(identity.ip || '').split(/[.:]/).filter(Boolean).pop() || '';
    name = tail ? `Guest ${tail}` : 'Guest';
  }
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'G';
  return { name: name.slice(0, 40), initials };
}

/**
 * ICE servers for in-theatre voice/video. Public STUN is enough on most home networks; a TURN
 * relay (e.g. from `data/settings.json` → `theatre.iceServers`) is needed for the strictest
 * NATs / mobile carriers: [{ "urls": "turn:turn.example.com:3478", "username": "…", "credential": "…" }]
 */
function theatreIceServers() {
  let configured = null;
  try {
    const settings = JSON.parse(fs.readFileSync(SETTINGS, 'utf8'));
    if (Array.isArray(settings?.theatre?.iceServers) && settings.theatre.iceServers.length) configured = settings.theatre.iceServers;
  } catch { /* defaults */ }
  return configured || [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  ];
}

// Join attempts are the only thing a code can be guessed through; keep it polite.
const theatreJoinAttempts = new Map(); // ip -> { count, resetAt }
function theatreJoinAllowed(ip) {
  const now = Date.now();
  const rec = theatreJoinAttempts.get(ip);
  if (!rec || rec.resetAt < now) {
    theatreJoinAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  rec.count += 1;
  return rec.count <= 30;
}

packagePipeline = createPackagePipeline({
  packagesDir: PACKAGES_DIR,
  toolsDir: TOOLS_DIR,
  hasFfmpeg,
  probeMediaTracks,
  detectHlsVideoEncoder,
  videoEncodeArgs,
  canCopyH264,
  canCopyAacStereo,
  buildAacStereoAudioFilter,
  isHdrVideo,
  extractSubtitles,
  HLS_VIDEO_ENCODER,
  mediaFilePath,
  FFMPEG_BIN: FFMPEG,
  cudaDecodeArgs,
  // The queue resumes at startup, possibly before the probe has answered.
  gpuTonemapFor: async (video) => {
    await gpuTonemapProbe;
    return gpuTonemapFor(video);
  },
  gpuTonemapFilter,
  // Background package encodes yield to live viewers: a 2-rung NVENC ladder takes two
  // of the GPU's concurrent encode sessions.
  liveTranscodeCount: () => hlsRunningCount(),
  // A finished package may be the one a "new movie" email is waiting for.
  onPackageSettled: () => { checkNewMoviesAndNotify().catch(() => {}); },
  // Built-in subtitles are lined up with the dialogue before the package goes live, so
  // nobody loads (and caches for a day) an early or late track. Decodes the SSD copy.
  syncBuiltinSubtitles: async ({ id, source, tracks }) => {
    for (const t of tracks.subtitles || []) {
      await alignBuiltinSubtitle(id, t.index, { mediaFile: source, fresh: true })
        .catch((err) => console.warn(`Built-in subtitle align failed (${id}:${t.index}): ${err.message}`));
    }
  },
});

async function startHlsSession(item, audioIndex = 0, startSec = 0, options = {}) {
  const id = item.id;
  const aIdx = Math.max(0, Number(audioIndex) || 0);
  const start = Math.max(0, Math.floor(Number(startSec) || 0));
  const viewer = cleanViewerId(options.viewer);
  const now = Date.now();

  // Share before spawning: another viewer (or this viewer's own earlier session) may
  // already be transcoding this item with the same audio track and have the requested
  // position on disk. Joining it costs nothing; a second ffmpeg for the same movie
  // used to kill the first one, so two people watching the same film took turns
  // breaking each other's stream on every seek.
  if (!options.forceEncoder) {
    for (const sess of hlsSessionsForItem(id)) {
      if (sess.audioIndex !== aIdx || sess.failed) continue;
      const sameStart = sess.startSec === start;
      if (options.noShare && !sameStart) continue;
      if (!sameStart && start < sess.startSec) continue;
      if (sameStart || start <= (await hlsTranscodedEnd(sess)) - 1) {
        touchHlsViewer(sess, viewer);
        moveHlsViewer(viewer, sess);
        return sess;
      }
    }
  }

  // Sessions of this item nobody else is watching are dead weight once this viewer
  // moves on (their seek landed outside it) — free the GPU slot. Sessions with other
  // live viewers are left alone. Directories are deleted in the background.
  for (const sess of hlsSessionsForItem(id)) {
    if (hlsActiveViewers(sess, now, viewer) === 0) destroyHlsSession(sess, 'no other viewers');
  }

  await enforceHlsSessionLimit();

  await ensureHlsDir();
  // Every run gets its own directory. Reusing `${id}_a0_s0` meant a dying session's
  // async rm() kept deleting files while the new ffmpeg wrote into the same path,
  // and any index.m3u8 that survived the rm got extended by -hls_flags append_list
  // instead of replaced — leaving a playlist whose first entries had no files behind
  // them, so the player 404'd seg00000 and sat at 0:00 forever.
  hlsSessionSeq += 1;
  const sid = `${HLS_RUN_ID}-${hlsSessionSeq}`;
  const dir = path.join(HLS_DIR, `${id}_a${aIdx}_s${start}_r${sid}`);
  hlsPendingDirs.set(path.basename(dir), Date.now());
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
  await fsp.mkdir(subDir, { recursive: true });
  if (tracks.subtitles.length && !subtitleJobs.has(id)) {
    let have = [];
    try {
      have = (await fsp.readdir(subDir)).filter((name) => name.endsWith('.vtt'));
    } catch { /* treat as empty */ }
    // The old check was just "does the directory exist" — so a first run that was
    // interrupted (or that raced the session teardown) left an empty _subs behind and
    // subtitles stayed permanently broken for that movie. Retry until every track is
    // actually on disk.
    if (have.length < tracks.subtitles.length) {
      subtitleJobs.add(id);
      extractSubtitles(source, subDir, tracks.subtitles)
        .catch(() => { /* ignore */ })
        .finally(() => subtitleJobs.delete(id));
    }
  }

  // Single-variant HLS for hls.js. Prefer -c:v copy for H.264; otherwise GPU/soft encode.
  // -drc_scale 0: disable AC3/E-AC3 dynamic range compression (default 1.0 squashes
  // dialogue into a boxy/robotic WEB-DL sound on Balan and similar Dolby tracks).
  const args = [
    '-hide_banner',
    '-y',
    '-drc_scale', '0',
    '-fflags', '+genpts',
  ];
  // Hardware decode must be declared before -i. Only when we are actually encoding:
  // a stream-copy has nothing to decode. `noCuda` is the retry path when the all-GPU
  // pipeline fails for a file — NVENC still encodes, the CPU decodes.
  const usedCuda = !copyVideo && !options.noCuda && cudaDecodeArgs(encoder, tracks.video).length > 0;
  // HDR on the CUDA path runs jellyfin-ffmpeg for tonemap_cuda. If that fails, the
  // existing no-CUDA retry lands on the bundled build's CPU tonemap.
  const tonemapBin = usedCuda ? gpuTonemapFor(tracks.video) : null;
  if (usedCuda) {
    args.push(...cudaDecodeArgs(encoder, tracks.video));
  }
  if (start > 0) {
    args.push('-ss', String(start));
  }
  args.push(
    '-readrate', String(HLS_READRATE),
    '-readrate_initial_burst', String(HLS_READ_BURST_SEC),
    '-i', source,
    '-map', '0:v:0',
    '-map', `0:a:${aIdx}?`,
    '-sn',
    '-dn',
  );

  if (copyVideo) {
    args.push('-c:v', 'copy', '-bsf:v', 'h264_mp4toannexb');
  } else {
    args.push(...videoEncodeArgs(encoder, tracks.video, { noCuda: !usedCuda, gpuTonemap: !!tonemapBin }));
  }

  if (copyAudio) {
    args.push('-c:a', 'copy');
  } else {
    // Re-encode to AAC-LC stereo @ 48 kHz for browser-safe HLS.
    const audioAf = buildAacStereoAudioFilter(selectedAudio);
    args.push(
      '-c:a', 'aac',
      '-b:a', '256k',
      '-profile:a', 'aac_low',
      '-ar', '48000',
      '-ac', '2',
      '-sample_fmt', 'fltp',
      '-af', audioAf,
    );
  }

  // 2 s segments: the playlist (and therefore the first frame) appears after 2 s of
  // media instead of 4, and a seek-restart lands twice as fast. The encoders force a
  // keyframe every 2 s to match; stream-copy cuts at the source's next keyframe.
  args.push(
    '-f', 'hls',
    '-hls_time', String(HLS_SEGMENT_SECONDS),
    '-hls_list_size', '0',
    '-hls_playlist_type', 'event',
    '-hls_flags', 'independent_segments',
    '-hls_segment_filename', path.join(dir, 'seg%05d.ts'),
    path.join(dir, 'index.m3u8'),
  );

  const modeLabel = copyVideo
    ? (copyAudio ? 'copy+copy' : 'copy+aac')
    : `${encoder}${usedCuda ? '+cuda' : ''}${copyAudio ? '+copy' : '+aac'}${isHdrVideo(tracks.video) ? (tonemapBin ? '+tonemap_cuda' : '+tonemap') : ''}${(tracks.video?.height || 0) > 1080 ? '+1080p' : ''}`;
  console.log(`HLS start ${item.name} audio=${aIdx} start=${start}s mode=${modeLabel}`);

  const child = execFile(tonemapBin || FFMPEG, args, {
    windowsHide: true,
    maxBuffer: 1024 * 1024 * 20,
  }, (error) => {
    const sess = hlsSessions.get(sid);
    if (sess?.child !== child) return;
    if (error && !child.deliberateKill && error.killed !== true && error.signal !== 'SIGTERM') {
      console.warn(`HLS transcode ended for ${item.name} (audio ${aIdx}, start ${start}): ${error.message}`);
      // A failure of the CUDA decode/filter pipeline is per-file (odd pixel format,
      // unsupported codec profile); the playlist handler retries NVENC without CUDA.
      // Only a plain encoder failure means the encoder itself is unusable.
      if (!copyVideo && !usedCuda) markHlsEncoderBroken(encoder, error.message);
      sess.failed = true;
      hlsSessions.delete(sid);
      return;
    }
    if (error) {
      // Killed by us (seek / stop / cleanup); whoever killed it owns the directory.
      hlsSessions.delete(sid);
      return;
    }
    // Clean finish: every segment is already on disk. Keep the session registered so
    // segment requests still resolve — a stream-copy job finishes the whole movie in
    // minutes, long before the viewer gets there, and dropping the session here made
    // serveHlsSegment 404 the rest of the film with "HLS session not found".
    sess.completed = true;
    sess.lastActive = Date.now();
  });

  child.stderr?.on('data', () => { /* suppress ffmpeg noise */ });

  const session = {
    sid,
    child,
    dir,
    subDir,
    itemId: id,
    audioIndex: aIdx,
    startSec: start,
    viewers: new Map(),   // viewer id -> last seen ms
    tracks,
    mode: modeLabel,
    encoder: copyVideo ? 'copy' : encoder,
    copyVideo,
    usedCuda,
    duration: tracks.duration || 0,
    startedAt: Date.now(),
    lastActive: Date.now(),
    failed: false,
  };
  child.on('exit', (code, signal) => {
    if (session.child !== child) return;
    if (signal === 'SIGTERM' || child.killed || child.deliberateKill) return;
    if (code && code !== 0) {
      session.failed = true;
      if (!copyVideo && !usedCuda) markHlsEncoderBroken(encoder, `exit ${code}`);
    }
  });
  touchHlsViewer(session, viewer);
  hlsSessions.set(sid, session);
  moveHlsViewer(viewer, session);
  hlsPendingDirs.delete(path.basename(dir));
  startHlsCleanupTimer();
  console.log(`HLS sessions running: ${hlsRunningCount()}/${HLS_MAX_SESSIONS}`);
  return session;
}

// The viewer's saved language beats the admin default; it is flagged as an admin pick
// so players let it override a passively saved track, and the TV app needs no change.
function applyLangPref(info, viewer) {
  const pref = preferredTracks(viewer, info.audio, info.subtitles);
  if (pref.audio !== null) {
    info.defaultAudio = pref.audio;
    info.defaultAudioAdmin = true;
    info.preferredAudio = pref.audio;
  }
  if (pref.subtitle !== null) info.defaultSubtitle = pref.subtitle;
  return info;
}

async function serveHlsInfo(req, res, itemId, viewer) {
  const item = (await findMediaById(itemId));
  if (!item) return send(res, 404, { error: 'Media not found.' });
  if (!item.mime.startsWith('video/')) return send(res, 400, { error: 'Not a video file.' });
  if (!(await hasFfmpeg())) {
    return send(res, 503, { error: 'ffmpeg is required for in-browser playback of all formats. Install ffmpeg and restart the server.' });
  }
  // Subtitles a viewer added earlier are shown to everyone from then on.
  const added = await subtitleStore.listExternal(itemId);
  if (packagePipeline) {
    const info = await packagePipeline.getInfo(item);
    info.subtitles = [...(await subtitleStore.decorateBuiltin(itemId, info.subtitles)), ...added];
    info.canAddSubtitles = true;
    info.audio = await markOriginalAudio(item, info.audio);
    const def = defaultAudioIndex(itemId, info.audio);
    if (def) { info.defaultAudio = def.index; info.defaultAudioAdmin = def.admin; }
    // Same-network TVs fetch segments straight from this PC instead of out and back through the tunnel.
    if (info.masterUrl && LAN_URL) info.lanMasterUrl = `${LAN_URL}/lan/${lanToken(itemId)}/${itemId}/master.m3u8`;
    if (LAN_URL && await canPlayOriginal(viewer)) info.lanOriginalUrl = `${LAN_URL}/lan/${lanToken(`original:${itemId}`)}/${itemId}/original`;
    return send(res, 200, applyLangPref(info, viewer));
  }
  const tracks = await probeMediaTracks(mediaFilePath(item));
  const audio = await markOriginalAudio(item, tracks.audio.length ? tracks.audio : [{ index: 0, label: 'Default', language: '', codec: '' }]);
  const def = defaultAudioIndex(itemId, audio);
  return send(res, 200, applyLangPref({
    id: itemId,
    name: item.name,
    duration: tracks.duration || 0,
    audio,
    defaultAudio: def ? def.index : 0,
    defaultAudioAdmin: Boolean(def?.admin),
    subtitles: [...(await subtitleStore.decorateBuiltin(itemId, tracks.subtitles)), ...added],
    canAddSubtitles: true,
    packageStatus: 'unavailable',
    packageReady: false,
  }, viewer));
}

// ---- LAN fast path: package segments over the home network, outside the tunnel.
// Tokens are per item and per server run (secret is random at start), handed out only by the
// authenticated /hls/:id/info, and the listener accepts only private-network peers.
const LAN_PORT = Number(process.env.LAN_PORT || 3001);
const LAN_SECRET = crypto.randomBytes(32);
function lanAddress() {
  if (process.env.LAN_HOST !== undefined) return process.env.LAN_HOST;
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    if (/vEthernet|Tailscale|WSL|VirtualBox|VMware|Loopback/i.test(name)) continue;
    const a = (addrs || []).find((x) => x.family === 'IPv4' && !x.internal && /^(192\.168\.|10\.)/.test(x.address));
    if (a) return a.address;
  }
  return '';
}
const LAN_HOST = lanAddress();
let LAN_URL = '';
function lanToken(id) {
  return crypto.createHmac('sha256', LAN_SECRET).update(String(id)).digest('base64url').slice(0, 22);
}
// "Original" quality (TV app): the untouched file over the home network, like a network-share
// player. Opt-in per account via settings.originalQualityEmails while it is being tried out.
async function canPlayOriginal(viewer) {
  if (!viewer) return false;
  try {
    const emails = (await getSettings()).originalQualityEmails;
    return Array.isArray(emails) && emails.map((e) => String(e).toLowerCase()).includes(String(viewer).toLowerCase());
  } catch { return false; }
}
function isPrivatePeer(addr) {
  const a = String(addr || '').replace(/^::ffff:/, '');
  return /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a);
}
function startLanServer() {
  if (!LAN_HOST) return;
  const srv = http.createServer((req, res) => {
    const m = req.method === 'GET' && req.url.match(/^\/lan\/([\w-]{22})\/([0-9a-f-]{32,36})\/([^?]+)/i);
    const original = m && m[3] === 'original';
    const ok = m && isPrivatePeer(req.socket.remoteAddress)
      && crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(lanToken(original ? `original:${m[2]}` : m[2])));
    if (!ok) { res.writeHead(404); return res.end(); }
    if (original) return serveMedia(req, res, m[2], null).catch(() => res.destroy());
    let rel; try { rel = decodeURIComponent(m[3]); } catch { res.writeHead(404); return res.end(); }
    servePackageAsset(req, res, m[2], rel, true).catch(() => res.destroy());
  });
  srv.on('error', (e) => console.warn(`LAN stream server off: ${e.message}`));
  srv.listen(LAN_PORT, LAN_HOST, () => {
    LAN_URL = `http://${LAN_HOST}:${LAN_PORT}`;
    console.log(`LAN stream server on ${LAN_URL}`);
  });
}

async function servePackageAsset(req, res, itemId, relPath, lan = false) {
  if (!packagePipeline) return send(res, 503, { error: 'Package pipeline unavailable.' });
  const filePath = await packagePipeline.resolvePackageFile(itemId, relPath);
  if (!filePath) return send(res, 404, { error: 'Package asset not found.' });
  const type = packagePipeline.mimeForPackageFile(filePath);
  try {
    let content = await fsp.readFile(filePath);
    // TV remotes before 1.15 cannot pick a quality: offer those apps only the ≤720p variants.
    // shortcut: pre-1.15 TV apps only; drop once they have updated.
    if (!lan && relPath === 'master.m3u8') {
      content = Buffer.from(capMasterForTv(content.toString('utf8'), req.headers['user-agent']));
    }
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': relPath.endsWith('.m3u8') ? 'no-cache' : 'public, max-age=86400',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(content);
  } catch {
    return send(res, 404, { error: 'Package asset not found.' });
  }
}

/**
 * Wait (up to ~25 s) for a session's playlist to list at least one segment. 15 s was too
 * tight while the library disk is busy; 25 s keeps one attempt inside the TV app's 40 s
 * read timeout.
 */
async function waitForHlsPlaylist(sess, maxTicks = 250) {
  const playlistPath = path.join(sess.dir, 'index.m3u8');
  for (let i = 0; i < maxTicks; i++) {
    if (sess.failed || (sess.child?.exitCode != null && sess.child.exitCode !== 0 && !sess.completed)) {
      return null;
    }
    try {
      const content = await fsp.readFile(playlistPath, 'utf8');
      // Need at least one segment listed before handing to the player.
      if (content.includes('.ts')) return content;
    } catch { /* not written yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  return null;
}

/**
 * Start (or join) a session and return it with a playlist that has content. Handles
 * the encoder fallback chain: NVENC+CUDA → NVENC with CPU decode → libx264.
 * Throws HlsBusyError when every transcode slot is taken by a live viewer.
 */
async function ensureHlsPlaylist(item, audioIndex, startSec, options = {}) {
  let session = await startHlsSession(item, audioIndex, startSec, options);
  let content = await waitForHlsPlaylist(session);
  const restartWith = async (extra, why) => {
    console.warn(`HLS playlist missing for ${item.name} with ${session.mode}; ${why}.`);
    destroyHlsSession(session, 'no playlist');
    session = await startHlsSession(item, audioIndex, startSec, { ...options, ...extra });
    return waitForHlsPlaylist(session);
  };
  // The all-GPU pipeline (NVDEC → scale_cuda → NVENC) can fail for one file while the
  // encoder is perfectly healthy; keep the GPU encoder and let the CPU decode.
  if (!content && session.usedCuda && session.encoder === 'h264_nvenc') {
    content = await restartWith({ forceEncoder: 'h264_nvenc', noCuda: true }, 'retrying NVENC with CPU decode');
  }
  // Hardware encode sometimes looks available but dies immediately (driver mismatch).
  // Retry once with software libx264 so HEVC movies still play.
  if (!content && session.encoder && session.encoder !== 'libx264' && session.encoder !== 'copy') {
    markHlsEncoderBroken(session.encoder, 'no playlist');
    content = await restartWith({ forceEncoder: 'libx264' }, 'retrying with libx264');
  }
  return { session, content };
}

function sendHlsPlaylist(res, content, itemId, sid, vid) {
  res.writeHead(200, {
    'Content-Type': 'application/vnd.apple.mpegurl',
    'Cache-Control': 'no-cache, no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(rewriteHlsPlaylist(content, itemId, sid, vid));
}

async function hlsItemForStreaming(res, itemId) {
  const item = await findMediaById(itemId);
  if (!item) { send(res, 404, { error: 'Media not found.' }); return null; }
  if (!item.mime.startsWith('video/')) { send(res, 400, { error: 'Not a video file.' }); return null; }
  // A file that never finished downloading (0 bytes) or vanished from disk cannot be
  // transcoded; say so instead of spawning ffmpeg three times and answering 504.
  const problem = await mediaFileProblem(item);
  if (problem) { send(res, problem.status, { error: problem.error }); return null; }
  if (!(await hasFfmpeg())) {
    send(res, 503, { error: 'ffmpeg is required for in-browser playback.' });
    return null;
  }
  return item;
}

/** Why a media file cannot be streamed right now, or null when it looks fine. */
async function mediaFileProblem(item) {
  try {
    const st = await fsp.stat(mediaFilePath(item));
    if (st.size === 0) return { status: 409, error: 'This file is empty (0 bytes): its download did not finish. Download it again.' };
    return null;
  } catch (err) {
    if (err?.code === 'ENOENT') return { status: 404, error: 'The video file is missing from disk.' };
    return null;
  }
}

function hlsRequestParams(req, viewerFallback) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  return {
    audioIndex: Number(url.searchParams.get('audio') || 0) || 0,
    startSec: Math.max(0, Math.floor(Number(url.searchParams.get('start') || 0) || 0)),
    vid: cleanViewerId(url.searchParams.get('v')) || cleanViewerId(viewerFallback),
  };
}

/**
 * GET /hls/:id/session?audio=&start=&v=  →  { sid, start, playlist, ... }
 * The player calls this first. `start` is where the returned session actually begins —
 * when a shared session is joined it can be earlier than requested, and the player
 * seeks forward inside it instead of spawning another encoder.
 */
/**
 * A title still being packaged plays only once its package is ready (web dialog / TV
 * PrepareActivity). Admins may force the live transcode; theatre rooms already showing
 * the film keep live; TV builds from before the waiting screen (no "encode-gate" in
 * X-Cinewave-Features) keep live too — each TV is blocked as soon as it updates.
 */
function liveBlockedByEncode(req, identity, meKey, itemId) {
  if (!packagePipeline || isAdmin(identity)) return false;
  const status = packagePipeline.getStatus(itemId)?.status;
  if (status !== 'pending' && status !== 'processing') return false;
  if (theatre.roomOf(meKey)?.movieId === itemId) return false;
  const ua = String(req.headers['user-agent'] || '');
  const features = String(req.headers['x-cinewave-features'] || '');
  if (/CinewaveTV\//.test(ua) && !/\bencode-gate\b/.test(features)) return false;
  return true;
}

function sendStillEncoding(res, itemId) {
  const job = packagePipeline?.getStatus(itemId);
  return send(res, 409, {
    error: 'This title is still being prepared for streaming. It will be ready shortly.',
    encoding: true,
    progress: Number(job?.progress) || 0,
  });
}

async function serveHlsSession(req, res, itemId, viewerFallback) {
  const item = await hlsItemForStreaming(res, itemId);
  if (!item) return;
  const { audioIndex, startSec, vid } = hlsRequestParams(req, viewerFallback);
  try {
    const { session, content } = await ensureHlsPlaylist(item, audioIndex, startSec, { viewer: vid });
    if (!content) {
      return send(res, 504, { error: 'Transcoder did not produce a playlist in time. The file may be unsupported or still buffering.' });
    }
    return send(res, 200, {
      sid: session.sid,
      start: session.startSec,
      audio: session.audioIndex,
      mode: session.mode,
      shared: hlsActiveViewers(session, Date.now(), vid) > 0,
      duration: session.duration || 0,
      playlist: `/hls/${itemId}/s/${session.sid}/index.m3u8${vid ? `?v=${encodeURIComponent(vid)}` : ''}`,
    });
  } catch (err) {
    if (err?.busy) {
      return send(res, 503, { error: `All ${err.running} streaming slots are in use right now — please try again in a moment.`, busy: true, running: err.running });
    }
    throw err;
  }
}

/** Legacy: GET /hls/:id/master.m3u8?audio=&start= — playlist for a session starting exactly at `start`. */
async function serveHlsPlaylist(req, res, itemId, viewerFallback) {
  const item = await hlsItemForStreaming(res, itemId);
  if (!item) return;
  const { audioIndex, startSec, vid } = hlsRequestParams(req, viewerFallback);
  try {
    const { session, content } = await ensureHlsPlaylist(item, audioIndex, startSec, { viewer: vid, noShare: true });
    if (!content) {
      return send(res, 504, { error: 'Transcoder did not produce a playlist in time. The file may be unsupported or still buffering.' });
    }
    return sendHlsPlaylist(res, content, itemId, session.sid, vid);
  } catch (err) {
    if (err?.busy) return send(res, 503, { error: err.message, busy: true, running: err.running });
    throw err;
  }
}

/** GET /hls/:id/s/:sid/index.m3u8?v= — the live playlist of one session (polled by hls.js). */
async function serveHlsSessionPlaylist(req, res, itemId, sid) {
  const session = hlsSessions.get(sid);
  if (!session || session.itemId !== itemId) {
    return send(res, 404, { error: 'HLS session not found. Restart playback.' });
  }
  const { vid } = hlsRequestParams(req, '');
  touchHlsViewer(session, vid);
  const content = await waitForHlsPlaylist(session, 50);
  if (!content) return send(res, 504, { error: 'Playlist not ready yet.' });
  return sendHlsPlaylist(res, content, itemId, sid, vid);
}

async function serveHlsSegment(req, res, itemId, filename, sid = null) {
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

  // Session-scoped URL (current player) or, for the legacy flat URL, any session of the item.
  let session = null;
  if (sid) {
    const s = hlsSessions.get(sid);
    if (s && s.itemId === itemId) session = s;
  } else {
    session = hlsSessionsForItem(itemId)[0] || null;
  }
  if (!session) return send(res, 404, { error: 'HLS session not found. Restart playback.' });
  touchHlsViewer(session, hlsRequestParams(req, '').vid);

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

/**
 * A viewer left. With a viewer id only that viewer is detached and the session is
 * torn down when nobody else is on it; without one (old client) every session of the
 * item is stopped, as before.
 */
async function stopHlsSession(itemId, vid = '') {
  let stopped = false;
  for (const session of hlsSessionsForItem(itemId)) {
    if (vid) {
      session.viewers.delete(vid);
      if (hlsActiveViewers(session, Date.now()) > 0) continue;
    }
    destroyHlsSession(session, vid ? `viewer ${vid} left` : 'stop');
    stopped = true;
  }
  return stopped;
}

/**
 * Browser downloads ("On this device" on the web). A browser never tells the page how
 * far its own download got, so the link carries a token (?dl=) and we count the bytes
 * we send for it. The page polls GET /api/device-downloads for its own tokens.
 */
const deviceDownloads = new Map(); // token -> { owner, mediaId, total, sent, state, updatedAt }
const DEVICE_DOWNLOAD_TTL_MS = 7 * 24 * 3600 * 1000;

function trackDeviceDownload(token, owner, mediaId, total, start, stream, res) {
  let entry = deviceDownloads.get(token);
  if (!entry || entry.owner !== owner) {
    entry = { owner, mediaId, total, sent: 0, state: 'downloading', updatedAt: Date.now() };
    deviceDownloads.set(token, entry);
  }
  // A resumed download (Range) continues from where it asked to start.
  entry.sent = Math.max(0, start); entry.total = total; entry.state = 'downloading'; entry.updatedAt = Date.now();
  stream.on('data', (chunk) => { entry.sent += chunk.length; entry.updatedAt = Date.now(); });
  res.on('close', () => {
    entry.updatedAt = Date.now();
    entry.state = entry.sent >= entry.total ? 'done' : 'interrupted';
  });
  for (const [k, v] of deviceDownloads) if (Date.now() - v.updatedAt > DEVICE_DOWNLOAD_TTL_MS) deviceDownloads.delete(k);
}

function deviceDownloadStatus(identity, tokens) {
  const owner = viewerKey(identity);
  const out = {};
  for (const t of tokens) {
    const e = deviceDownloads.get(t);
    if (e && e.owner === owner) out[t] = { mediaId: e.mediaId, total: e.total, sent: e.sent, state: e.state, updatedAt: e.updatedAt };
  }
  return out;
}

async function serveMedia(req, res, id, identity) {
  const item = (await findMediaById(id)); if (!item) return send(res, 404, { error: 'Media not found.' });
  // Videos count via POST /view after ~30s of playback (YouTube-style); a stream
  // open alone no longer counts. Photos/other files still count on open.
  if (!String(item.mime || '').startsWith('video/')) recordView(id, viewerKey(identity), req.headers.range).catch(() => {});
  const file = mediaFilePath(item); let stat; try { stat = await fsp.stat(file); } catch { return send(res, 404, { error: 'Media file is unavailable.' }); }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const asAttachment = url.searchParams.get('download') === '1';
  const disposition = asAttachment ? 'attachment' : 'inline';
  const dlToken = asAttachment && /^[a-z0-9]{12,40}$/i.test(url.searchParams.get('dl') || '') ? url.searchParams.get('dl') : null;
  // Episode names carry their folder ("Show\Season 03\file.mkv"); save under the file's own name.
  const fileName = safeFilename(String(item.name || '').split(/[\\/]/).pop());
  const range = req.headers.range; const headers = { 'Content-Type': item.mime, 'Content-Disposition': `${disposition}; filename="${fileName}"`, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
  // Validators let Android's DownloadManager resume a movie download after a network drop
  // (it sends Range + If-Match); without an ETag it gives up and the download fails.
  headers.ETag = `"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  headers['Last-Modified'] = stat.mtime.toUTCString();
  // Large read chunks: fewer syscalls / round-trips to a NAS, so a range request for a
  // seek is satisfied at disk speed, the same path downloads already enjoy.
  const highWaterMark = MEDIA_READ_CHUNK;
  if (range) {
    const m = range.match(/bytes=(\d*)-(\d*)/);
    let start; let end;
    if (m && m[1] === '' && m[2] !== '') {
      // Suffix range: bytes=-N → last N bytes (players use this to find the MP4 moov atom).
      const suffix = Math.min(Number(m[2]), stat.size);
      start = stat.size - suffix; end = stat.size - 1;
    } else {
      start = m && m[1] ? Number(m[1]) : 0;
      end = m && m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1;
    }
    if (!m || !Number.isFinite(start) || start > end || end >= stat.size) {
      return send(res, 416, 'Range Not Satisfiable', 'text/plain');
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    headers['Content-Length'] = end - start + 1;
    res.writeHead(206, headers);
    if (req.method === 'HEAD') return res.end();
    const rangeStream = fs.createReadStream(file, { start, end, highWaterMark });
    if (dlToken) trackDeviceDownload(dlToken, viewerKey(identity), id, stat.size, start, rangeStream, res);
    return pipeFile(rangeStream, res);
  }
  headers['Content-Length'] = stat.size;
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  const fileStream = fs.createReadStream(file, { highWaterMark });
  if (dlToken) trackDeviceDownload(dlToken, viewerKey(identity), id, stat.size, 0, fileStream, res);
  pipeFile(fileStream, res);
}

/** Pipe a file stream and make sure a client disconnect (seek = abort + new range) closes the fd. */
function pipeFile(stream, res) {
  stream.on('error', () => { try { res.destroy(); } catch { /* ignore */ } });
  res.on('close', () => { try { stream.destroy(); } catch { /* ignore */ } });
  return stream.pipe(res);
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
  await subtitleStore.removeAll(item.id);
  await metadataStore.remove(item.id);
  if (packagePipeline) await packagePipeline.deletePackage(item.id);
  items.splice(index, 1);
  await saveMedia(items);

  const engagement = await getEngagement();
  if (engagement[item.id]) {
    delete engagement[item.id];
    await saveEngagement(engagement);
  }
  return { ok: true, item };
}

/** Deletes a shared-folder movie: removes the real file from the PC folder. */
async function deleteFolderMovie(item) {
  try {
    await fsp.unlink(mediaFilePath(item));
  } catch (err) {
    if (err.code !== 'ENOENT') {
      return { error: `Could not delete the movie file: ${err.message}`, status: 500 };
    }
  }
  await removeThumbFiles(item.id);
  await subtitleStore.removeAll(item.id);
  await metadataStore.remove(item.id);
  if (packagePipeline) await packagePipeline.deletePackage(item.id);
  const engagement = await getEngagement();
  if (engagement[item.id]) {
    delete engagement[item.id];
    await saveEngagement(engagement);
  }
  mediaCache = null; // next scan no longer sees the file
  return { ok: true, item };
}

// —— Manage tab: find and delete library titles in bulk ——
// Only the superadmin and admins the superadmin granted "delete" may use it — the
// same rule as deleting a single movie from its card.
const DELETION_LOG = path.join(DATA, 'deletions.jsonl');
const MANAGE_MAX_DELETE = 500;
const SIDECAR_EXTS = new Set(['.srt', '.ass', '.ssa', '.vtt', '.sub', '.idx', '.nfo', '.txt', '.jpg', '.jpeg', '.png', '.webp']);


// —— Stream package sizes for the Manage tab ——
// Every packaged title also has an HLS package (one full rendition per quality "rung"
// plus audio tracks) under data/packages/<id>. Walking ~0.5M segment files takes tens
// of seconds, so sizes are measured once per package, kept in package-sizes.json, and
// only re-measured when the package's manifest changes (re-package / still encoding).
const PACKAGE_SIZES_DB = path.join(DATA, 'package-sizes.json');
let packageSizes = null;   // id -> { stamp, status, total, rungs: {1080p: n}, audio, other }
let packageSizing = null;  // in-flight refresh

async function dirBytes(dir) {
  let total = 0;
  let entries = [];
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { return 0; }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += await dirBytes(full);
    else if (entry.isFile()) {
      try { total += (await fsp.stat(full)).size; } catch { /* vanished mid-walk */ }
    }
  }
  return total;
}

async function measurePackage(id) {
  const dir = path.join(PACKAGES_DIR, id);
  const out = { total: 0, rungs: {}, audio: 0, other: 0 };
  let entries = [];
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    let bytes;
    if (entry.isDirectory()) bytes = await dirBytes(full);
    else {
      try { bytes = (await fsp.stat(full)).size; } catch { bytes = 0; }
    }
    out.total += bytes;
    const rung = entry.isDirectory() && entry.name.match(/^(?:stream|video)_(\d{3,4}p)$/i);
    if (rung) out.rungs[rung[1]] = (out.rungs[rung[1]] || 0) + bytes;
    else if (entry.isDirectory() && /^(stream_|audio_)/i.test(entry.name)) out.audio += bytes;
    else out.other += bytes;
  }
  return out;
}

async function loadPackageSizes() {
  if (packageSizes) return packageSizes;
  try { packageSizes = JSON.parse(await fsp.readFile(PACKAGE_SIZES_DB, 'utf8')) || {}; } catch { packageSizes = {}; }
  return packageSizes;
}

/** Measure new or changed packages in the background; resolves when done. */
function refreshPackageSizes() {
  if (packageSizing) return packageSizing;
  packageSizing = (async () => {
    const sizes = await loadPackageSizes();
    let ids = [];
    try {
      ids = (await fsp.readdir(PACKAGES_DIR, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);
    } catch { /* no packages yet */ }
    const present = new Set(ids);
    let dirty = false;
    for (const id of Object.keys(sizes)) if (!present.has(id)) { delete sizes[id]; dirty = true; }
    let sinceSave = 0;
    for (const id of ids) {
      let stamp = 0;
      let status = '';
      try {
        const manifestPath = path.join(PACKAGES_DIR, id, 'manifest.json');
        stamp = (await fsp.stat(manifestPath)).mtimeMs;
        status = JSON.parse(await fsp.readFile(manifestPath, 'utf8')).status || '';
      } catch { /* no manifest yet: measure anyway */ }
      const prev = sizes[id];
      if (prev && prev.stamp === stamp && stamp && status === 'ready') continue;
      sizes[id] = { stamp, status, ...(await measurePackage(id)) };
      dirty = true;
      if (++sinceSave >= 10) {
        sinceSave = 0;
        await fsp.writeFile(PACKAGE_SIZES_DB, JSON.stringify(sizes) + '\n').catch(() => {});
      }
    }
    if (dirty) await fsp.writeFile(PACKAGE_SIZES_DB, JSON.stringify(sizes) + '\n').catch(() => {});
  })().catch((err) => console.warn(`Package sizing failed: ${err.message}`))
    .finally(() => { packageSizing = null; });
  return packageSizing;
}

function forgetPackageSize(id) {
  if (packageSizes && packageSizes[id]) delete packageSizes[id];
}


// —— Leftover stream packages ——
// A title's id is a hash of its file path, so renaming or moving a file (or deleting it
// while the server was down) leaves its old package behind under an id nothing uses.
// The package queue only prunes ids it saw this run, so these used to pile up for good.
const ORPHAN_MIN_AGE_MS = 10 * 60 * 1000;   // never touch a package written in the last 10 min

/**
 * Packages with no matching title. Returns { ok:false, reason } instead of a list when
 * the library cannot be trusted to be complete (missing drive, failed scan), because
 * then every package would look orphaned.
 */
async function findOrphanPackages({ fresh = true } = {}) {
  const settings = await getSettings();
  if (settings.sharedFolder) {
    try { await fsp.access(settings.sharedFolder); } catch {
      return { ok: false, reason: `The movies folder (${settings.sharedFolder}) is not reachable.` };
    }
  }
  if (fresh) invalidateMediaCache();
  const media = await allMedia();
  if (settings.sharedFolder && !media.some((x) => x.source === 'folder')) {
    return { ok: false, reason: 'The movies folder scanned as empty.' };
  }
  const known = new Set(media.map((x) => String(x.id).toLowerCase()));
  let dirs = [];
  try { dirs = (await fsp.readdir(PACKAGES_DIR, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name); } catch { /* none */ }
  const sizes = await loadPackageSizes();
  const items = [];
  for (const id of dirs) {
    if (known.has(id.toLowerCase())) continue;
    if (packagePipeline && ['processing', 'pending'].includes(packagePipeline.getStatus(id)?.status)) continue;
    const dir = path.join(PACKAGES_DIR, id);
    let mtime = 0;
    try { mtime = (await fsp.stat(dir)).mtimeMs; } catch { continue; }
    if (Date.now() - mtime < ORPHAN_MIN_AGE_MS) continue;
    let name = '';
    let status = '';
    try {
      const man = JSON.parse(await fsp.readFile(path.join(dir, 'manifest.json'), 'utf8'));
      name = String(man.name || '');
      status = String(man.status || '');
    } catch { /* interrupted before the manifest was written */ }
    const bytes = Number(sizes[id]?.total) || await dirBytes(dir);
    items.push({ id, name, status: status || 'unfinished', bytes, modified: new Date(mtime).toISOString() });
  }
  items.sort((a, b) => b.bytes - a.bytes);
  return { ok: true, items, packages: dirs.length };
}

async function removeOrphanPackages(items, by) {
  let bytes = 0;
  const removed = [];
  for (const o of items) {
    if (packagePipeline) await packagePipeline.deletePackage(o.id);
    else await fsp.rm(path.join(PACKAGES_DIR, o.id), { recursive: true, force: true }).catch(() => {});
    forgetPackageSize(o.id);
    bytes += o.bytes;
    removed.push(o);
  }
  if (removed.length) {
    const entry = { at: new Date().toISOString(), by, count: removed.length, bytes, files: removed.map((o) => `[leftover rungs] ${o.name || o.id}`) };
    await fsp.appendFile(DELETION_LOG, JSON.stringify(entry) + '\n').catch(() => {});
    if (packageSizes) await fsp.writeFile(PACKAGE_SIZES_DB, JSON.stringify(packageSizes) + '\n').catch(() => {});
    console.log(`Removed ${removed.length} leftover stream package(s), ${(bytes / 1073741824).toFixed(2)} GB (${by}).`);
  }
  return { removed: removed.length, bytes };
}

/** Runs once after start-up. Refuses when "orphans" look like a broken scan rather than leftovers. */
async function sweepOrphanPackages() {
  const found = await findOrphanPackages();
  if (!found.ok) { console.warn(`Leftover package sweep skipped: ${found.reason}`); return; }
  if (!found.items.length) return;
  const limit = Math.max(20, Math.floor(found.packages * 0.25));
  if (found.items.length > limit) {
    console.warn(`Leftover package sweep skipped: ${found.items.length} of ${found.packages} packages look unused, which is more than expected. Review them in Manage library.`);
    return;
  }
  await removeOrphanPackages(found.items, 'startup sweep');
}

function mayManageLibrary(identity) {
  const role = getRole(identity);
  return role === 'superadmin' || (role === 'admin' && hasPermission(identity, 'delete'));
}

// Part-watched older than this is a forgotten title, not someone mid-film.
const VIEWERS_RECENT_DAYS = 60;

/**
 * Per title: live streams (from Activity) and saved resume points (from progress.json),
 * so a delete can warn before it pulls a film out from under someone.
 */
async function viewersOf(ids) {
  const want = new Set(ids);
  // Everyone else signs in with an email, so a viewer keyed by IP is the vault PC itself
  // (its loopback or its own public IPv6, which rotates). All of those are one viewer.
  const net = (key) => (String(key || '').includes('@') ? String(key) : 'this-pc');
  const who = (key, email) => {
    if (email) return email;
    if (String(key || '').includes('@')) return String(key);
    return 'This PC';
  };
  const out = new Map(ids.map((id) => [id, { id, now: [], partway: [] }]));
  for (const st of activity.snapshot().streams) {
    const id = String(st.itemId).toLowerCase();
    if (!want.has(id)) continue;
    out.get(id).now.push({
      key: st.key,
      who: who(st.key, st.email),
      device: st.device?.label || '',
      state: st.state,
      position: Math.round(st.position || 0),
      duration: Math.round(st.duration || 0),
    });
  }
  const cutoff = Date.now() - VIEWERS_RECENT_DAYS * 86400000;
  const store = await getProgress();
  for (const [viewer, entries] of Object.entries(store)) {
    if (!entries || typeof entries !== 'object') continue;
    for (const [rawId, e] of Object.entries(entries)) {
      const id = rawId.toLowerCase();
      if (!want.has(id) || !(Number(e?.position) > 0)) continue;
      const at = Date.parse(e.updatedAt || '') || 0;
      if (at < cutoff) continue;
      const row = out.get(id);
      if (row.now.some((n) => net(n.key) === net(viewer))) continue;
      row.partway.push({
        net: net(viewer),
        who: who(viewer, viewer.includes('@') ? viewer : ''),
        position: Math.round(e.position),
        duration: Math.round(Number(e.duration) || 0),
        updatedAt: e.updatedAt,
      });
    }
  }
  const items = [...out.values()].map((r) => ({
    ...r,
    now: r.now.map(({ key, ...rest }) => rest),
    // Newest first, one line per person / home network.
    partway: r.partway
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .filter((p, i, all) => all.findIndex((q) => q.net === p.net) === i)
      .map(({ net: _net, ...rest }) => rest),
  }));
  return {
    items,
    watchingNow: items.reduce((n, r) => n + r.now.length, 0),
    partway: items.reduce((n, r) => n + r.partway.length, 0),
  };
}

/** Every video in the library with what an admin needs to decide what to remove. */
async function manageLibraryListing(identity) {
  const items = (await allMedia()).filter((item) => String(item.mime || '').startsWith('video/'));
  const engagement = await getEngagement();
  const addedBy = canSeeAddedBy(identity) ? await getMovieAddedBy().catch(() => ({})) : {};
  const sizes = await loadPackageSizes();
  const out = [];
  for (const item of items) {
    const ep = parseEpisode(item.name);
    const parsed = parseMovieName(item.name);
    const meta = ep ? null : await readThumbMeta(item.id).catch(() => null);
    const eng = engagement[item.id] || {};
    const seen = Object.values(eng.viewers || {}).filter(Boolean).sort();
    const row = {
      id: item.id,
      source: item.source === 'folder' ? 'folder' : 'upload',
      path: item.source === 'folder'
        ? item.name
        : (item.albumName ? `${item.albumName}/${item.originalName || item.name}` : (item.originalName || item.name)),
      size: Number(item.size) || 0,
      createdAt: item.createdAt || null,
      views: Number(eng.views) || 0,
      lastWatched: seen.length ? seen[seen.length - 1] : null,
    };
    const pkg = sizes[item.id];
    if (pkg) row.pkg = { total: pkg.total, rungs: pkg.rungs || {}, audio: pkg.audio || 0, status: pkg.status || '' };
    if (ep) {
      row.series = { key: ep.key, title: ep.title, season: ep.season, episode: ep.episode };
      row.title = ep.title;
    } else {
      row.title = getTitleOverride(item.id) || meta?.title || parsed?.title || path.basename(item.name, path.extname(item.name));
      if (parsed?.year) row.year = parsed.year;
    }
    if (item.source === 'folder' && item.file) {
      const rec = addedBy[addedByKeyForPath(item.file)];
      if (rec?.addedBy) row.addedBy = rec.addedBy;
    }
    out.push(row);
  }
  return out;
}

/** Subtitles / artwork named after a deleted video ("Movie.en.srt", "Movie.nfo"). */
async function removeSidecars(videoFile) {
  const dir = path.dirname(videoFile);
  const stem = path.basename(videoFile, path.extname(videoFile)).toLowerCase();
  let entries = [];
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const lower = entry.name.toLowerCase();
    if (!SIDECAR_EXTS.has(path.extname(lower))) continue;
    if (lower === stem || lower.startsWith(`${stem}.`)) {
      await fsp.unlink(path.join(dir, entry.name)).catch(() => {});
    }
  }
}

/** Remove folders a delete left empty ("Show/Season 01"), never the library root itself. */
async function pruneEmptyDirs(dirs, root) {
  const base = path.resolve(root).toLowerCase();
  const ordered = [...new Set(dirs.map((d) => path.resolve(d)))].sort((a, b) => b.length - a.length);
  for (let dir of ordered) {
    while (dir.toLowerCase().startsWith(base + path.sep)) {
      let left;
      try { left = await fsp.readdir(dir); } catch { break; }
      if (left.length) break;
      try { await fsp.rmdir(dir); } catch { break; }
      dir = path.dirname(dir);
    }
  }
}

// Deleting many titles takes minutes (each stream package is thousands of files on the HDD) and
// the public tunnel cuts a request off at 100 s, so a delete runs as a job the client polls.
const manageDeleteJobs = new Map();
function startManageDelete(identity, ids) {
  const job = { id: crypto.randomBytes(12).toString('hex'), owner: actorLabel(identity), total: ids.length, done: 0, result: null };
  manageDeleteJobs.set(job.id, job);
  job.promise = manageDelete(identity, ids, () => { job.done += 1; })
    .catch((err) => ({ deleted: [], failed: [], freed: 0, error: err.message || 'Delete failed.' }))
    .then((result) => {
      job.result = result;
      setTimeout(() => manageDeleteJobs.delete(job.id), 30 * 60 * 1000).unref();
    });
  return job;
}
function manageDeleteState(job) {
  if (!job.result) return { pending: true, job: job.id, done: job.done, total: job.total };
  if (job.result.error) return { error: job.result.error };
  return { ok: true, ...job.result };
}

async function manageDelete(identity, ids, onProgress) {
  const settings = await getSettings();
  const deleted = [];
  const failed = [];
  const dirs = [];
  for (const id of ids) {
    const item = await findMediaById(id);
    if (!item) { failed.push({ id, error: 'Already gone.' }); continue; }
    const sizes = await loadPackageSizes();
    const size = (Number(item.size) || 0) + (Number(sizes[item.id]?.total) || 0);
    let result;
    if (item.source === 'folder') {
      result = await deleteFolderMovie(item);
      if (result.ok) {
        await removeSidecars(item.file);
        dirs.push(path.dirname(item.file));
      }
    } else {
      result = await deleteUploadedMedia(item.id);
    }
    if (result.error) failed.push({ id, name: item.name, error: result.error });
    else { forgetPackageSize(id); deleted.push({ id, name: item.name, size }); }
    if (onProgress) onProgress();
  }
  if (settings.sharedFolder && dirs.length) await pruneEmptyDirs(dirs, settings.sharedFolder);
  invalidateMediaCache();

  const freed = deleted.reduce((sum, d) => sum + d.size, 0);
  if (deleted.length) {
    const entry = { at: new Date().toISOString(), by: actorLabel(identity), count: deleted.length, bytes: freed, files: deleted.map((d) => d.name) };
    await fsp.appendFile(DELETION_LOG, JSON.stringify(entry) + '\n').catch(() => {});
    console.log(`Manage: ${entry.by} deleted ${deleted.length} file(s), ${(freed / 1073741824).toFixed(2)} GB.`);
  }
  return { deleted, failed, freed };
}

/** Newest-first audit trail of Manage-tab deletions. */
async function readDeletionLog(limit = 30) {
  let raw = '';
  try { raw = await fsp.readFile(DELETION_LOG, 'utf8'); } catch { return []; }
  return raw.trim().split('\n').filter(Boolean).slice(-limit).reverse().map((line) => {
    try { return JSON.parse(line); } catch { return null; }
  }).filter(Boolean);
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
  await subtitleStore.removeAll(item.id);
  await metadataStore.remove(item.id);
    if (packagePipeline) await packagePipeline.deletePackage(item.id);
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
  // App icons + web manifest (from D:/apps/_brand/icons). Before sign-in on purpose: iOS fetches the
  // home-screen icon without the session cookie, so a gated icon means a blank tile.
  if ((req.method === 'GET' || req.method === 'HEAD') && PUBLIC_ICON_FILES.has(url.pathname)) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return serveFile(res, url.pathname.slice(1));
  }
  // Which app builds are published. Public (the apps ask before sign-in): version numbers only.
  // public/app-versions.json is written by each app's build.ps1 when it publishes an APK;
  // read per request so a new build shows up without restarting the server.
  if (req.method === 'GET' && url.pathname === '/api/apps') {
    let manifest = {};
    try { manifest = JSON.parse(await fsp.readFile(path.join(ROOT, 'public', 'app-versions.json'), 'utf8')); } catch { /* none published */ }
    const out = {};
    for (const [key, file] of [['android', 'Cinewave.apk'], ['tv', 'CinewaveTV.apk']]) {
      const m = manifest[key];
      if (!m || !Number(m.versionCode)) continue;
      let stat;
      try { stat = await fsp.stat(path.join(ROOT, 'public', file)); } catch { continue; }
      out[key] = {
        versionCode: Number(m.versionCode),
        versionName: String(m.versionName || ''),
        notes: String(m.notes || ''),
        url: `/${file}`,
        size: stat.size,
        updatedAt: stat.mtime.toISOString(),
      };
    }
    res.setHeader('Cache-Control', 'no-cache');
    return send(res, 200, out);
  }
  // Android app downloads (built from the cinewave-android / cinewave-tv projects, copied into public/).
  if (req.method === 'GET' && (url.pathname === '/Cinewave.apk' || url.pathname === '/CinewaveTV.apk')) {
    const apkName = url.pathname.slice(1);
    const apkPath = path.join(ROOT, 'public', apkName);
    let stat;
    try { stat = await fsp.stat(apkPath); } catch { return send(res, 404, { error: 'APK not available' }); }
    res.writeHead(200, {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Length': stat.size,
      'Content-Disposition': `attachment; filename="${apkName}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    });
    return fs.createReadStream(apkPath).pipe(res);
  }
  // Client crash/error reports from index.html's crash-loop guard. Before the auth gate
  // on purpose: a tab that dies on load may not have a session yet. Bounded three ways
  // (4 KB body, 20 reports/min per IP, 1 MB log with one rotation).
  if (req.method === 'POST' && url.pathname === '/api/client-diag') {
    const ip = clientDiagKey(req);
    if (!clientDiagAllowed(ip)) return send(res, 429, { error: 'Too many reports.' });
    let body = {};
    try { body = JSON.parse((await readSmallBody(req, 4096)).toString('utf8') || '{}'); } catch { /* keep {} */ }
    const clip = (v, n) => (v == null ? null : String(v).slice(0, n));
    const line = JSON.stringify({
      at: new Date().toISOString(),
      ip,
      kind: clip(body.kind, 40),
      crashes: Number(body.crashes) || 0,
      lite: Boolean(body.lite),
      url: clip(body.url, 200),
      ua: clip(body.ua, 300),
      mem: Number(body.mem) || null,
      sinceLastBootMs: Number(body.sinceLastBootMs) || null,
      extra: clip(body.extra, 400),
    });
    appendClientDiag(line).catch(() => {});
    if (body.kind === 'crash-reload') console.warn(`Client crash-reload (#${body.crashes}${body.lite ? ', lite mode' : ''}) from ${ip}: ${clip(body.ua, 120)}`);
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    return res.end();
  }

  // —— Android app Google sign-in handoff (see lib/app-handoff.js) ——
  if (req.method === 'GET' && url.pathname === '/app-auth/start') {
    const appId = url.searchParams.get('app') || '';
    const challenge = url.searchParams.get('challenge') || '';
    if (!appHandoff.appFor(appId) || !appHandoff.validChallenge(challenge)) return send(res, 400, { error: 'Bad sign-in link.' });
    appendSetCookie(res, appHandoff.startCookie(appId, challenge, { secure: TRUST_PROXY }));
    const early = await resolveIdentity(req);
    // Already signed in in this browser: nothing to type, straight back to the app.
    if (isAuthorized(early) && early.email) return sendRedirect(res, '/app-auth/finish');
    return sendRedirect(res, '/login?handoff=1');
  }
  if (req.method === 'GET' && url.pathname === '/app-auth/finish') {
    const pending = appHandoff.parse(parseCookies(req)[appHandoff.COOKIE]);
    if (!pending) return sendRedirect(res, '/login');
    const who = await resolveIdentity(req);
    if (!isAuthorized(who) || !who.email) return sendRedirect(res, '/login?handoff=1');
    appendSetCookie(res, appHandoff.clearCookie({ secure: TRUST_PROXY }));
    const code = appHandoff.mint(who.email, pending.app, pending.challenge);
    console.log(`App sign-in handoff: ${who.email} -> ${pending.app}`);
    return send(res, 200, appHandoff.returnPage(pending.app, code), 'text/html; charset=utf-8');
  }
  if (req.method === 'POST' && url.pathname === '/app-auth/exchange') {
    if (!clientDiagAllowed(`hx:${requestIp(req)}`)) return send(res, 429, { error: 'Too many attempts.' });
    let form = {};
    try { form = Object.fromEntries(new URLSearchParams((await readSmallBody(req, 2048)).toString('utf8'))); } catch { /* empty */ }
    const got = appHandoff.redeem(form.code, form.verifier);
    if (!got) return sendRedirect(res, '/login?google=error&msg=' + encodeURIComponent('App sign-in expired. Please try again.'));
    // Access may have been revoked in the two minutes since the code was minted.
    const access = getAccessSync();
    if (!access.admins.includes(got.email) && !access.guests.includes(got.email)) {
      return sendRedirect(res, '/login?google=pending&msg=' + encodeURIComponent('Your access request is pending approval.'));
    }
    setSessionCookie(res, await createSessionToken(got.email));
    console.log(`App sign-in complete: ${got.email} (${got.app})`);
    return sendRedirect(res, '/');
  }

  if (req.method === 'GET' && (url.pathname === '/login' || url.pathname === '/login.html')) {
    if (isPasswordAuth()) {
      const early = await resolveIdentity(req);
      if (isAuthorized(early)) {
        const toApp = early.email && appHandoff.parse(parseCookies(req)[appHandoff.COOKIE]);
        return sendRedirect(res, toApp ? '/app-auth/finish' : '/');
      }
    }
    return serveFile(res, 'login.html');
  }

  if (req.method === 'GET' && url.pathname === '/api/auth/config') {
    const g = googleAuthConfig();
    return send(res, 200, { authMode: AUTH_MODE, google: { enabled: isPasswordAuth() && g.enabled, clientId: g.clientId } });
  }
  // Shared by the popup (JSON) and redirect (form POST) Google flows. Returns
  // { status, payload } and sets/clears the session cookie itself.
  async function googleSignIn(credential, g) {
    if (authThrottled(`google-ip:${requestIp(req)}`, 20, 10 * 60 * 1000)) return { status: 429, payload: { error: TOO_MANY_ATTEMPTS } };
    let claims;
    try {
      claims = await verifyGoogleIdToken(credential, g.clientId);
    } catch (err) {
      return { status: 401, payload: { error: `Google sign-in failed: ${err.message}` } };
    }
    const email = claims.email;
    if (!isValidEmail(email)) return { status: 400, payload: { error: 'Google did not provide a usable email address.' } };
    if (g.hostedDomain && claims.hd !== g.hostedDomain) {
      return { status: 403, payload: { error: `Please use your ${g.hostedDomain} Google account.` } };
    }
    const access = await getAccess();
    const listed = access.admins.includes(email) || access.guests.includes(email);
    if (listed) {
      // Google verified the address, so no password is needed — issue the same session.
      removePendingEmail(access, email);
      await saveAccess(access);
      const token = await createSessionToken(email);
      setSessionCookie(res, token);
      console.log(`Google sign-in: ${email}`);
      return { status: 200, payload: { ok: true, email, google: true } };
    }
    if (isPendingEmail(email, access)) {
      // Already asked: same "request raised" screen, and the ticket lets this device walk in on approval.
      await setPendingTicket(res, email);
      return {
        status: 403,
        payload: {
          error: 'Your request is already with the admin. You\'ll get in as soon as it\'s approved.',
          pendingApproval: true,
          requestRaised: false,
          email,
          name: claims.name || '',
        },
      };
    }
    // New person: raise the access request for them right now — nothing else to fill in
    // (no password: Google is their credential).
    upsertPendingRequest(access, email);
    delete access.grants[email];
    access.guests = (access.guests || []).filter((x) => x !== email);
    await saveAccess(access);
    clearSessionCookie(res);
    await setPendingTicket(res, email);
    console.log(`Access requested via Google (pending approval): ${email}`);
    return {
      status: 403,
      payload: {
        pendingApproval: true,
        requestRaised: true,
        email,
        name: claims.name || '',
        error: 'Request raised. An admin has been asked to approve your Google account.',
      },
    };
  }
  if (req.method === 'POST' && url.pathname === '/api/auth/google') {
    if (!isPasswordAuth()) return send(res, 400, { error: 'Google sign-in is disabled here.' });
    const g = googleAuthConfig();
    if (!g.enabled) return send(res, 400, { error: 'Google sign-in is not configured.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const { status, payload } = await googleSignIn(body.credential, g);
    return send(res, status, payload);
  }
  // Redirect-mode target (ux_mode: 'redirect'). Google POSTs the credential here
  // as a form, plus a g_csrf_token that must match the cookie it set. Mobile
  // browsers and the Android app's WebView can't run the popup flow: the popup
  // lands on a blank accounts.google.com/gsi/transform tab with no opener.
  if (req.method === 'POST' && url.pathname === '/api/auth/google/redirect') {
    const back = (q) => sendRedirect(res, `/login?${new URLSearchParams(q)}`);
    if (!isPasswordAuth()) return back({ google: 'error', msg: 'Google sign-in is disabled here.' });
    const g = googleAuthConfig();
    if (!g.enabled) return back({ google: 'error', msg: 'Google sign-in is not configured.' });
    const form = Object.fromEntries(new URLSearchParams((await readBody(req)).toString('utf8')));
    const cookieToken = parseCookies(req).g_csrf_token;
    if (!form.g_csrf_token || !cookieToken || form.g_csrf_token !== cookieToken) {
      return back({ google: 'error', msg: 'Google sign-in could not be verified (CSRF check). Please try again.' });
    }
    const { status, payload } = await googleSignIn(form.credential, g);
    // Signing in for the Android app (in a Custom Tab): hand the session back to it.
    const handoff = appHandoff.parse(parseCookies(req)[appHandoff.COOKIE]);
    if (status === 200 && payload.ok) return sendRedirect(res, handoff ? '/app-auth/finish' : '/');
    if (payload.pendingApproval) return back({ google: 'pending', msg: payload.error, email: payload.email || '' });
    return back({ google: 'error', msg: payload.error || 'Google sign-in failed.' });
  }
  if (req.method === 'GET' && url.pathname === '/api/auth/pending-status') {
    // Polled by the "request raised" screen. Approved → trade the ticket for a session.
    const email = isPasswordAuth() ? await readPendingTicket(req) : null;
    if (!email) return send(res, 200, { state: 'none' });
    const access = await getAccess();
    if (access.admins.includes(email) || access.guests.includes(email)) {
      clearPendingTicket(res);
      setSessionCookie(res, await createSessionToken(email));
      console.log(`Approved request walked in: ${email}`);
      return send(res, 200, { state: 'approved', email });
    }
    if (isPendingEmail(email, access)) return send(res, 200, { state: 'pending', email });
    clearPendingTicket(res);
    return send(res, 200, { state: 'rejected', email });
  }
  if (req.method === 'POST' && url.pathname === '/api/login') {
    if (!isPasswordAuth()) {
      return send(res, 400, { error: 'Password login is disabled. Set AUTH_MODE=password.' });
    }
    // Old TV / set-top browsers can't run login.js, so the <form> posts here as
    // application/x-www-form-urlencoded instead of JSON. Accept both, and answer
    // a form post with a redirect / plain HTML the browser can render without JS.
    const raw = (await readBody(req)).toString('utf8');
    const isFormPost = String(req.headers['content-type'] || '').includes('application/x-www-form-urlencoded')
      || (!raw.trimStart().startsWith('{') && raw.includes('='));
    let body = {};
    if (isFormPost) {
      body = Object.fromEntries(new URLSearchParams(raw));
    } else {
      try { body = JSON.parse(raw || '{}'); } catch { body = {}; }
    }
    const failLogin = (status, payload) => {
      if (!isFormPost) return send(res, status, payload);
      const msg = String(payload.error || 'Sign in failed.');
      res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(`<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Cinewave</title></head>
<body style="font-family:sans-serif;background:#111;color:#eee;display:flex;min-height:95vh;align-items:center;justify-content:center;text-align:center">
<div><h2>Could not sign in</h2><p>${msg.replace(/</g, '&lt;')}</p><p><a href="/login" style="color:#8bf">&larr; Try again</a></p></div></body></html>`);
      return undefined;
    };
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');
    if (!isValidEmail(email)) return failLogin(400, { error: 'Enter a valid email.' });
    if (!password) return failLogin(400, { error: 'Enter your password.' });
    if (authThrottled(`login-ip:${requestIp(req)}`, 20, 10 * 60 * 1000)
      || authThrottled(`login-email:${email}`, 10, 15 * 60 * 1000)) {
      return failLogin(429, { error: TOO_MANY_ATTEMPTS });
    }

    const access = getAccessSync();
    const listed = access.admins.includes(email) || access.guests.includes(email);
    const pending = isPendingEmail(email, access);
    const stored = access.passwords?.[email]?.hash;

    if (pending && !listed) {
      if (!stored || !verifyPasswordHash(password, stored)) {
        return failLogin(403, { error: 'Incorrect email or password.' });
      }
      return failLogin(403, {
        error: 'Your access request is pending approval. An admin must approve you before you can sign in.',
        pendingApproval: true,
        email,
      });
    }
    if (!listed) {
      // Same answer as a wrong password, so the form can't be used to discover who has an account.
      return failLogin(403, {
        error: 'Incorrect email or password. New here? Use Request access.',
      });
    }
    if (!stored || !verifyPasswordHash(password, stored)) {
      return failLogin(403, { error: 'Incorrect email or password.' });
    }
    const token = await createSessionToken(email);
    setSessionCookie(res, token);
    if (isFormPost) {
      res.writeHead(302, { Location: '/', 'Cache-Control': 'no-store' });
      res.end();
      return undefined;
    }
    return send(res, 200, { ok: true, email });
  }
  if (req.method === 'POST' && url.pathname === '/api/signup') {
    if (!isPasswordAuth()) {
      return send(res, 400, { error: 'Sign up is disabled. Set AUTH_MODE=password.' });
    }
    if (authThrottled(`signup-ip:${requestIp(req)}`, 6, 60 * 60 * 1000)) {
      return send(res, 429, { error: 'Too many sign-ups from here. Try again later.' });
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
    await setPendingTicket(res, email);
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
    if (authThrottled(`reset-ip:${requestIp(req)}`, 10, 10 * 60 * 1000)) return send(res, 429, { error: TOO_MANY_ATTEMPTS });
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

  const extLink = url.pathname.match(/^\/x\/([0-9a-f-]{32,36})\/(\d{9,11})\/([A-Za-z0-9_-]{1,400})\/([A-Za-z0-9_-]{32})\/[^/]*$/);
  if ((req.method === 'GET' || req.method === 'HEAD') && extLink) {
    const [, id, exp, who, sig] = extLink;
    const linkIdentity = await identityFromExternalLink(req, id, exp, who, sig);
    if (!linkIdentity) return send(res, 403, { error: 'This player link has expired. Open the movie in Cinewave again for a new one.' });
    const item = await findMediaById(id);
    if (!item || !(await mediaVisibleFor(linkIdentity, [item])).length) return send(res, 404, { error: 'Media not found.' });
    return serveMedia(req, res, id, linkIdentity);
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
  presence.touch({ key: meKey, email: identity.email || null, ip: normalizeIp(ip) }, url.pathname);
  // Through the tunnel every request carries cf-ray; without it the device is on the home network.
  const activityKey = activity.noteRequest({
    key: meKey,
    email: identity.email || null,
    ip: normalizeIp(ip),
    country: String(req.headers['cf-ipcountry'] || '').slice(0, 2).toUpperCase(),
    lan: !req.headers['cf-ray'],
  }, req, url);
  activity.meter(res, activityKey);
  if (req.method === 'GET' && url.pathname === '/') return serveFile(res, 'index.html');
  if (req.method === 'GET' && url.pathname === '/app.js') return serveFile(res, 'app.js');
  if (req.method === 'GET' && url.pathname === '/theatre.js') return serveFile(res, 'theatre.js');
  if (req.method === 'GET' && url.pathname === '/tv.js') return serveFile(res, 'tv.js');
  if (req.method === 'GET' && url.pathname === '/manage.js') return serveFile(res, 'manage.js');
  if (req.method === 'GET' && url.pathname === '/home-logic.js') return serveFile(res, 'home-logic.js');
  // ES2015 builds + polyfills for old smart-TV browsers (see tools/build-legacy.js).
  if (req.method === 'GET' && url.pathname === '/app.legacy.js') return serveFile(res, 'app.legacy.js');
  if (req.method === 'GET' && url.pathname === '/theatre.legacy.js') return serveFile(res, 'theatre.legacy.js');
  if (req.method === 'GET' && url.pathname === '/tv.legacy.js') return serveFile(res, 'tv.legacy.js');
  if (req.method === 'GET' && url.pathname === '/legacy-polyfills.js') return serveFile(res, 'legacy-polyfills.js');
  if (req.method === 'GET' && url.pathname === '/style.css') return serveFile(res, 'style.css');
  // "Explore internet": a self-contained page (public/explore.html) that shares nothing
  // with the library app except the sign-in and this TMDB proxy, which keeps the key here.
  if (req.method === 'GET' && url.pathname === '/explore') return serveFile(res, 'explore.html');
  if (req.method === 'GET' && url.pathname === '/api/explore/tmdb') return exploreTmdb(res, url);
  // Ad hosts the apps refuse to load inside Explore's embedded players (re-read by the TV app).
  if (req.method === 'GET' && url.pathname === '/explore-blocklist.txt') return serveFile(res, 'explore-blocklist.txt');
  const extLinkReq = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/external-link$/i);
  if (req.method === 'GET' && extLinkReq) {
    const item = await findMediaById(extLinkReq[1]);
    if (!item || !(await mediaVisibleFor(identity, [item])).length) return send(res, 404, { error: 'Media not found.' });
    return send(res, 200, { path: await externalLinkPath(item, identity), expiresInSec: EXTERNAL_LINK_TTL_SEC });
  }
  // Download → encode progress for the "coming soon" cards and the wait dialog.
  if (req.method === 'GET' && url.pathname === '/api/pipeline') {
    const { jobs: botJobs = [] } = await telegramBot.handleGetJobs().catch(() => ({ jobs: [] }));
    const DONE = new Set(['completed', 'failed', 'cancelled']);
    const downloads = botJobs
      .filter((j) => !DONE.has(j.state) && j.jobKind !== 'discover')
      .map((j) => ({
        id: j.id,
        title: String(j.title || j.movieName || ''),
        mediaType: j.mediaType === 'webseries' ? 'webseries' : 'movie',
        season: j.season ?? null,
        episode: j.episode ?? null,
        state: j.state,
        progress: Number(j.progress) || 0,
        queuePosition: Number.isFinite(j.queuePosition) ? j.queuePosition : null,
        itemId: j.filePath ? folderItemIdForPath(j.filePath) : null,
        createdAt: j.createdAt || null,
      }));
    // A dialog opened mid-download follows the job into encoding through this map.
    const finished = botJobs
      .filter((j) => j.state === 'completed' && j.filePath && Date.now() - Date.parse(j.completedAt || 0) < 6 * 3600 * 1000)
      .map((j) => ({ id: j.id, itemId: folderItemIdForPath(j.filePath) }));
    const encoding = (packagePipeline ? packagePipeline.listJobs().jobs : [])
      .filter((j) => j.status === 'pending' || j.status === 'processing' || j.status === 'failed')
      .map((j) => ({ id: j.id, status: j.status, progress: j.progress, queuePosition: j.queuePosition }));
    return send(res, 200, { downloads, finished, encoding });
  }
  if (req.method === 'GET' && url.pathname === '/api/media') {
    const list = await mediaVisibleFor(identity, await allMedia());
    for (const item of list) {
      if (item.mime.startsWith('video/') || item.mime?.includes('heic') || item.mime?.includes('heif')) ensureThumb(item).catch(() => {});
    }
    const items = await Promise.all(list.map((item) => publicMediaItem(item, meKey)));
    warmFreshMetadata(list);
    // Only the superadmin (and delegated admin managers) see which admin queued each Telegram download.
    if (canSeeAddedBy(identity)) {
      const addedByMap = await getMovieAddedBy();
      list.forEach((item, i) => {
        if (item.source !== 'folder' || !item.file) return;
        const rec = addedByMap[addedByKeyForPath(item.file)];
        if (rec?.addedBy) items[i].addedBy = rec.addedBy;
      });
    }
    return send(res, 200, items);
  }
  if (req.method === 'GET' && url.pathname === '/api/updates') {
    const list = await mediaVisibleFor(identity, await allMedia());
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
    const payload = { latestAt, count: list.length, newest };
    // Admins get the access-request queue depth so the UI can surface it
    // without waiting for them to stumble into Settings.
    if (isPasswordAuth() && canManageAccess(identity)) {
      const pending = getAccessSync().pending || [];
      let latestRequestAt = '';
      for (const p of pending) {
        const at = String(p.requestedAt || '');
        if (at > latestRequestAt) latestRequestAt = at;
      }
      payload.pendingAccess = { count: pending.length, latestAt: latestRequestAt };
    }
    if (isAdmin(identity)) {
      payload.movieRequests = pendingMovieRequestStats();
    } else {
      // Guests: timestamps of their answered requests, so the client can badge
      // replies they have not looked at yet.
      const me = requesterKey(identity);
      const replied = readMovieRequests()
        .filter((r) => r.requestedBy === me && r.status !== 'pending' && r.updatedAt)
        .map((r) => String(r.updatedAt))
        .sort()
        .slice(-50);
      payload.myRequests = { replied };
    }
    return send(res, 200, payload);
  }

  // ---- Movie requests ----
  if (req.method === 'GET' && url.pathname === '/api/requests') {
    const list = readMovieRequests();
    if (isAdmin(identity)) {
      return send(res, 200, { admin: true, canQueue: hasPermission(identity, 'telegram'), requests: list });
    }
    const me = requesterKey(identity);
    return send(res, 200, { admin: false, requests: list.filter((r) => r.requestedBy === me) });
  }
  if (req.method === 'POST' && url.pathname === '/api/requests') {
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const title = String(body.title || '').trim().slice(0, 120);
    if (!title) return send(res, 400, { error: 'Enter a movie title.' });
    const year = String(body.year || '').trim().slice(0, 10);
    const language = String(body.language || '').trim().slice(0, 40);
    const note = String(body.note || '').trim().slice(0, 300);
    const me = requesterKey(identity);
    const list = readMovieRequests();
    if (list.filter((r) => r.requestedBy === me && r.status === 'pending').length >= 10) {
      return send(res, 400, { error: 'You already have 10 open requests. Wait for an admin to review them first.' });
    }
    const dup = list.find((r) => r.status === 'pending'
      && r.title.toLowerCase() === title.toLowerCase()
      && String(r.year || '') === year);
    if (dup) {
      return send(res, 409, { error: 'That movie has already been requested — an admin will get to it.' });
    }
    const request = {
      id: crypto.randomUUID(),
      title,
      year,
      language,
      note,
      requestedBy: me,
      requestedAt: new Date().toISOString(),
      status: 'pending',
      comment: '',
      updatedAt: '',
      updatedBy: '',
    };
    list.push(request);
    saveMovieRequests(list);
    console.log(`Movie requested by ${me}: ${title}${year ? ` (${year})` : ''}`);
    return send(res, 201, { ok: true, request });
  }
  const movieRequestMatch = url.pathname.match(/^\/api\/requests\/([0-9a-f-]{36})$/i);
  if (req.method === 'PUT' && movieRequestMatch) {
    if (!isAdmin(identity)) return send(res, 403, { error: 'Only admins can update requests.' });
    const list = readMovieRequests();
    const request = list.find((r) => r.id === movieRequestMatch[1]);
    if (!request) return send(res, 404, { error: 'Request not found.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    if (body.action === 'add') {
      if (!hasPermission(identity, 'telegram')) {
        return send(res, 403, { error: 'You need the Telegram bot permission to queue downloads.' });
      }
      const name = [request.title, request.year ? `(${request.year})` : '', request.language]
        .filter(Boolean).join(' ');
      const result = await telegramBot.handleCreateJob({
        title: name, movieName: name, mediaType: 'movie', quality: 'Best',
        addedBy: actorLabel(identity),
      });
      if (result.error) return send(res, result.status || 400, { error: result.error });
      request.status = 'added';
      request.comment = String(body.comment || '').trim().slice(0, 300)
        || 'Queued for download — it will show up in the library once it finishes.';
    } else {
      if (body.status !== undefined) {
        if (!MOVIE_REQUEST_STATUSES.includes(body.status)) {
          return send(res, 400, { error: 'Invalid status.' });
        }
        request.status = body.status;
      }
      if (body.comment !== undefined) {
        request.comment = String(body.comment).trim().slice(0, 300);
      }
    }
    request.updatedAt = new Date().toISOString();
    request.updatedBy = requesterKey(identity);
    saveMovieRequests(list);
    return send(res, 200, { ok: true, request });
  }
  if (req.method === 'DELETE' && movieRequestMatch) {
    const list = readMovieRequests();
    const request = list.find((r) => r.id === movieRequestMatch[1]);
    if (!request) return send(res, 404, { error: 'Request not found.' });
    const mine = request.requestedBy === requesterKey(identity);
    if (!isAdmin(identity) && !(mine && request.status === 'pending')) {
      return send(res, 403, { error: 'You can only withdraw your own pending requests.' });
    }
    saveMovieRequests(list.filter((r) => r.id !== request.id));
    return send(res, 200, { ok: true, id: request.id });
  }
  if (req.method === 'GET' && url.pathname === '/api/albums') {
    const admin = isAdmin(identity);
    const key = requesterKey(identity);
    const stats = await albumStats();
    return send(res, 200, stats
      .filter((a) => albumVisibleTo(a, key, admin))
      .map((a) => publicAlbum(a, key, admin)));
  }
  if (req.method === 'GET' && url.pathname === '/api/members') {
    // Member directory for the folder-sharing picker. This is a private vault:
    // everyone in it can see who else is in it.
    const access = getAccessSync();
    const members = [...new Set([...(access.admins || []), ...(access.guests || [])]
      .map((v) => String(v).toLowerCase()))];
    return send(res, 200, {
      me: requesterKey(identity),
      members,
      admins: (access.admins || []).map((v) => String(v).toLowerCase()),
    });
  }
  if (req.method === 'POST' && url.pathname === '/api/albums') {
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    try {
      const album = await createAlbum(body.name, {
        owner: requesterKey(identity),
        visibility: body.visibility,
        members: body.members,
        invites: body.invites,
      });
      return send(res, 201, publicAlbum({ ...album, count: 0 }, requesterKey(identity), isAdmin(identity)));
    } catch (error) {
      return send(res, 400, { error: error.message || 'Could not create folder.' });
    }
  }
  const albumShareMatch = url.pathname.match(/^\/api\/albums\/([0-9a-f-]{32,36})\/sharing$/i);
  if (req.method === 'PUT' && albumShareMatch) {
    const albums = await getAlbums();
    const album = albums.find((a) => a.id === albumShareMatch[1]);
    if (!album) return send(res, 404, { error: 'Folder not found.' });
    const key = requesterKey(identity);
    if (!isAdmin(identity) && album.owner !== key) {
      return send(res, 403, { error: 'Only the folder owner can change who sees it.' });
    }
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    if (body.visibility !== undefined) album.visibility = body.visibility === 'members' ? 'members' : 'all';
    if (body.members !== undefined) album.members = normalizeAlbumMemberList(body.members);
    if (body.invites !== undefined) album.invites = normalizeAlbumMemberList(body.invites);
    await saveAlbums(albums);
    return send(res, 200, { ok: true, album: publicAlbum(album, key, isAdmin(identity)) });
  }
  const deleteAlbumMatch = url.pathname.match(/^\/api\/albums\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'DELETE' && deleteAlbumMatch) {
    const ownsAlbum = (await getAlbums()).some((a) => a.id === deleteAlbumMatch[1]
      && a.owner && a.owner === requesterKey(identity));
    if (!hasPermission(identity, 'delete') && !ownsAlbum) return send(res, 403, { error: 'You do not have permission to delete folders.' });
    const result = await deleteAlbum(deleteAlbumMatch[1]);
    if (result.error) return send(res, result.status || 400, { error: result.error });
    return send(res, 200, { ok: true, id: result.album.id });
  }
  const renameMedia = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/title$/i);
  if (req.method === 'PUT' && renameMedia) {
    if (!hasPermission(identity, 'rename')) {
      return send(res, 403, { error: 'You do not have permission to rename titles.' });
    }
    const target = await findMediaById(renameMedia[1]);
    if (!target) return send(res, 404, { error: 'Media not found.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    // Strip control characters; blank clears the override and reverts to the parsed name.
    let title = String(body.title || '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
    if (title.length > 200) title = title.slice(0, 200);
    await setTitleOverride(target.id, title || null);
    return send(res, 200, { ok: true, id: target.id, title: title || null });
  }
  // Default audio language for a film (admins with the rename permission). Body:
  // { "language": "tel" } or a name ("Telugu"); blank clears it.
  const defaultAudioRoute = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/default-audio$/i);
  if (req.method === 'PUT' && defaultAudioRoute) {
    if (!hasPermission(identity, 'rename')) {
      return send(res, 403, { error: 'You do not have permission to change defaults.' });
    }
    const target = await findMediaById(defaultAudioRoute[1]);
    if (!target) return send(res, 404, { error: 'Media not found.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const lang = String(body.language || '').replace(/[^a-z]/gi, '').toLowerCase().slice(0, 20);
    await setAudioDefault(target.id, lang || null);
    return send(res, 200, { ok: true, id: target.id, language: lang || null });
  }

  if (url.pathname === '/api/manage/library' && req.method === 'GET') {
    if (!mayManageLibrary(identity)) return send(res, 403, { error: 'Only the superadmin and admins with the delete permission can manage the library.' });
    // Give a running size scan a moment; otherwise answer with what is measured and
    // let the page ask again (sizing: true) until every package has a size.
    const scan = refreshPackageSizes();
    const sized = await Promise.race([scan.then(() => true), new Promise((r) => setTimeout(() => r(false), 1500))]);
    const items = await manageLibraryListing(identity);
    // Packages whose title is no longer in the library still take disk space.
    const found = await findOrphanPackages({ fresh: false });
    const orphans = found.ok
      ? { count: found.items.length, bytes: found.items.reduce((s, o) => s + o.bytes, 0), items: found.items }
      : { count: 0, bytes: 0, items: [], unavailable: found.reason };
    return send(res, 200, { items, history: await readDeletionLog(), sizing: !sized, orphans });
  }
  if (url.pathname === '/api/manage/orphans/delete' && req.method === 'POST') {
    if (!mayManageLibrary(identity)) return send(res, 403, { error: 'Only the superadmin and admins with the delete permission can delete media.' });
    let body;
    try { body = JSON.parse((await readBody(req)).toString('utf8') || '{}'); } catch { return send(res, 400, { error: 'Bad request.' }); }
    const ids = new Set(Array.isArray(body.ids) ? body.ids.map(String) : []);
    if (!ids.size) return send(res, 400, { error: 'Nothing selected.' });
    if (Number(body.confirmCount) !== ids.size) return send(res, 400, { error: 'Confirmation does not match the selection. Reload and try again.' });
    // Re-check now: only remove what is still a leftover, never a package a title uses.
    const found = await findOrphanPackages();
    if (!found.ok) return send(res, 409, { error: `Not removing anything: ${found.reason}` });
    const result = await removeOrphanPackages(found.items.filter((o) => ids.has(o.id)), actorLabel(identity));
    return send(res, 200, { ok: true, ...result, skipped: ids.size - result.removed });
  }
  if (url.pathname === '/api/manage/delete' && req.method === 'POST') {
    if (!mayManageLibrary(identity)) return send(res, 403, { error: 'Only the superadmin and admins with the delete permission can delete media.' });
    let body;
    try { body = JSON.parse((await readBody(req)).toString('utf8') || '{}'); } catch { return send(res, 400, { error: 'Bad request.' }); }
    const ids = [...new Set(Array.isArray(body.ids) ? body.ids.map(String) : [])].filter((id) => /^[0-9a-f-]{32,36}$/i.test(id));
    if (!ids.length) return send(res, 400, { error: 'Nothing selected.' });
    if (ids.length > MANAGE_MAX_DELETE) return send(res, 400, { error: `Delete at most ${MANAGE_MAX_DELETE} files at a time.` });
    // The client shows a type-to-confirm step; the count it confirmed must match what is sent.
    if (Number(body.confirmCount) !== ids.length) return send(res, 400, { error: 'Confirmation does not match the selection. Reload and try again.' });
    const job = startManageDelete(identity, ids);
    // Small deletes answer directly; longer ones hand back a job to poll.
    await Promise.race([job.promise, new Promise((resolve) => setTimeout(resolve, 8000))]);
    const state = manageDeleteState(job);
    return send(res, state.error ? 500 : state.pending ? 202 : 200, state);
  }
  const deleteJob = url.pathname.match(/^\/api\/manage\/delete\/([0-9a-f]{24})$/);
  if (deleteJob && req.method === 'GET') {
    if (!mayManageLibrary(identity)) return send(res, 403, { error: 'Not allowed.' });
    const job = manageDeleteJobs.get(deleteJob[1]);
    if (!job || job.owner !== actorLabel(identity)) return send(res, 404, { error: 'That delete is no longer tracked. Reload to see what was removed.' });
    const state = manageDeleteState(job);
    return send(res, state.error ? 500 : 200, state);
  }

  // Before a delete: who is streaming these titles right now, and who has them part-watched.
  if (url.pathname === '/api/manage/viewers' && req.method === 'POST') {
    if (!mayManageLibrary(identity) && !hasPermission(identity, 'delete')) return send(res, 403, { error: 'Not allowed.' });
    let body;
    try { body = JSON.parse((await readBody(req)).toString('utf8') || '{}'); } catch { return send(res, 400, { error: 'Bad request.' }); }
    const ids = [...new Set(Array.isArray(body.ids) ? body.ids.map((id) => String(id).toLowerCase()) : [])]
      .filter((id) => /^[0-9a-f-]{32,36}$/i.test(id)).slice(0, MANAGE_MAX_DELETE);
    return send(res, 200, await viewersOf(ids));
  }

  const deleteMedia = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'DELETE' && deleteMedia) {
    if (!hasPermission(identity, 'delete')) return send(res, 403, { error: 'You do not have permission to delete media.' });
    const target = await findMediaById(deleteMedia[1]);
    if (target && target.source === 'folder') {
      // Movies are the shared library on disk — only the superadmin, or admins
      // the superadmin granted delete to, may remove the actual file.
      const role = getRole(identity);
      const mayDeleteMovies = role === 'superadmin' || (role === 'admin' && hasPermission(identity, 'delete'));
      if (!mayDeleteMovies) {
        return send(res, 403, { error: 'Only admins with the delete permission can delete movies.' });
      }
      const result = await deleteFolderMovie(target);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, { ok: true, id: result.item.id });
    }
    const result = await deleteUploadedMedia(deleteMedia[1]);
    if (result.error) return send(res, result.status || 400, { error: result.error });
    return send(res, 200, { ok: true, id: result.item.id });
  }
  const vote = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/vote$/i);
  if (req.method === 'POST' && vote) {
    const item = (await findMediaById(vote[1]));
    if (!item) return send(res, 404, { error: 'Media not found.' });
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const choice = body.vote;
    if (!['like', 'dislike', 'none'].includes(choice)) return send(res, 400, { error: 'vote must be like, dislike, or none.' });
    return send(res, 200, await castVote(vote[1], meKey, choice === 'none' ? null : choice));
  }
  const viewRoute = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/view$/i);
  if (req.method === 'POST' && viewRoute) {
    const item = (await findMediaById(viewRoute[1]));
    if (!item) return send(res, 404, { error: 'Media not found.' });
    return send(res, 200, await registerView(viewRoute[1], meKey));
  }
  // "Up next" for the end-credits panel: other movies ranked by shared genres,
  // same language, and rating, with already-watched titles pushed down.
  const suggestRoute = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/suggestions$/i);
  if (req.method === 'GET' && suggestRoute) {
    const current = (await findMediaById(suggestRoute[1]));
    if (!current) return send(res, 404, { error: 'Media not found.' });
    // Works from a film or from an episode (series finale → what to binge next); a
    // whole show is one candidate, represented by its first episode.
    const currentEp = parseEpisode(current.name);
    const meta = (currentEp
      ? await seriesStore.peek(currentEp.key).catch(() => null)
      : await metadataStore.get(current, parseMovieName(current.name)).catch(() => null)) || {};
    const wantGenres = new Set((meta.genres || []).map((g) => g.toLowerCase()));
    const wantLang = await movieLanguage(current);
    const visible = await mediaVisibleFor(identity, await allMedia());
    const progress = await readAllProgress(meKey);
    const finished = (id) => {
      const p = progress[id];
      return !!(p && Number(p.duration) > 0 && Number(p.position) / Number(p.duration) > 0.9);
    };
    const movies = [];
    const shows = new Map();
    for (const it of visible) {
      if (it.id === current.id || it.source !== 'folder' || !String(it.mime || '').startsWith('video/')) continue;
      const ep = parseEpisode(it.name);
      if (!ep) { movies.push(it); continue; }
      if (currentEp && ep.key === currentEp.key) continue;
      const show = shows.get(ep.key) || { key: ep.key, title: ep.title, first: it, firstEp: ep, episodes: [] };
      if (ep.season < show.firstEp.season || (ep.season === show.firstEp.season && ep.episode < show.firstEp.episode)) {
        show.first = it;
        show.firstEp = ep;
      }
      show.episodes.push(it);
      shows.set(ep.key, show);
    }
    const scored = [];
    const rank = async (it, m, watched, sameKind) => {
      const shared = (m.genres || []).filter((g) => wantGenres.has(g.toLowerCase()));
      let score = shared.length * 10;
      const lang = await movieLanguage(it);
      if (wantLang && lang === wantLang) score += 6;
      if (sameKind) score += 3;
      score += (Number((m.ratings || []).find((r) => r.source === 'TMDB')?.value) || 0) / 2;
      if (watched) score -= 12;
      return { it, m, score, shared, lang };
    };
    for (const it of movies) {
      scored.push(await rank(it, (await metadataStore.peek(it.id)) || {}, finished(it.id), !currentEp));
    }
    for (const show of shows.values()) {
      const m = (await seriesStore.peek(show.key).catch(() => null)) || {};
      const s = await rank(show.first, m, show.episodes.every((e) => finished(e.id)), !!currentEp);
      scored.push({ ...s, show });
    }
    scored.sort((a, b) => b.score - a.score);
    // Warm missing metadata in the background so ranking improves over time.
    for (const s of scored.filter((x) => !x.show && !x.m.fetchedAt).slice(0, 6)) {
      metadataStore.get(s.it, parseMovieName(s.it.name)).catch(() => {});
    }
    return send(res, 200, {
      basedOn: { title: meta.title || currentEp?.title || movieDisplayName(current), genres: meta.genres || [] },
      suggestions: scored.slice(0, 6).map(({ it, m, shared, lang, show }) => ({
        id: it.id,
        name: it.name,
        seriesKey: show ? show.key : undefined,
        movieTitle: m.title || (show ? show.title : parseMovieName(it.name)?.title || movieDisplayName(it)),
        year: m.year || (show ? null : parseMovieName(it.name)?.year) || null,
        genres: (m.genres || []).slice(0, 3),
        match: shared.slice(0, 3),
        language: lang || undefined,
      })),
    });
  }
  const progressRoute = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/progress$/i);
  if (progressRoute) {
    if (req.method === 'GET') {
      return send(res, 200, (await readProgress(meKey, progressRoute[1])) || { position: 0, duration: 0 });
    }
    if (req.method === 'POST') {
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      const saved = await recordProgress(meKey, progressRoute[1], body.position, body.duration, { audio: body.audio, subtitle: body.subtitle });
      // Sent only when the viewer picks a track themselves: it becomes their language everywhere.
      if (body.audioLang !== undefined || body.subLang !== undefined) {
        await recordLangPref(meKey, { audioLang: body.audioLang, subLang: body.subLang });
      }
      activity.noteProgress(activityKey, progressRoute[1], body.position, body.duration);
      return send(res, 200, saved || { position: 0, duration: 0 });
    }
  }
  // Show details + episode lists for the series sheet. Only seasons the viewer can
  // actually see are fetched, and everything is cached on disk per show.
  const seriesInfoRoute = url.pathname.match(/^\/api\/series\/([a-z0-9-]{1,120})\/info$/i);
  if (seriesInfoRoute) {
    const key = seriesInfoRoute[1];
    const visible = await mediaVisibleFor(identity, await allMedia());
    const episodes = visible
      .map((item) => ({ item, ep: item.mime?.startsWith('video/') ? parseEpisode(item.name) : null }))
      .filter((x) => x.ep && x.ep.key === key);
    if (!episodes.length) return send(res, 404, { error: 'Series not found.' });
    const seasons = [...new Set(episodes.map((x) => x.ep.season))];
    const title = episodes[0].ep.title;
    const year = episodes.map((x) => x.ep.year).find(Boolean) || null;
    if (req.method === 'POST' && !isAdmin(identity)) return send(res, 403, { error: 'Admins only.' });
    const data = await seriesStore.info(key, title, seasons, { refresh: req.method === 'POST', year });
    return send(res, 200, { ...data, canRefresh: isAdmin(identity) });
  }

  const seriesBackdropRoute = url.pathname.match(/^\/backdrop\/series\/([a-z0-9-]{1,120})$/i);
  if (req.method === 'GET' && seriesBackdropRoute) {
    const file = seriesStore.backdropFile(seriesBackdropRoute[1]);
    if (!file) return send(res, 404, { error: 'No backdrop.' });
    const body = await fsp.readFile(file);
    res.writeHead(200, {
      'Content-Type': 'image/jpeg',
      'Content-Length': body.length,
      'Cache-Control': 'public, max-age=604800',
    });
    return res.end(body);
  }

  // Film details for the info sheet. Cached on disk after the first viewer opens a
  // title, so this is a local read for everyone after them.
  const infoRoute = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/info$/i);
  if (infoRoute) {
    const item = (await findMediaById(infoRoute[1]));
    if (!item) return send(res, 404, { error: 'Media not found.' });

    if (req.method === 'GET') {
      const parsed = parseMovieName(item.name);
      const data = await metadataStore.get(item, parsed);
      return send(res, 200, { ...data, canRefresh: isAdmin(identity) });
    }
    if (req.method === 'POST') {
      // Re-matching is an admin action: a wrong match is visible to every viewer.
      if (!isAdmin(identity)) return send(res, 403, { error: 'Admins only.' });
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      const override = String(body.title || '').trim();
      const parsed = override
        ? { title: override, year: Number(body.year) || parseMovieName(item.name)?.year || null, override: true }
        : (parseMovieName(item.name) || { title: item.movieTitle || item.name, year: null });
      // Optional exact TMDB id pins the match when search keeps choosing wrong;
      // tmdbId: 0 drops an earlier pin. The pin persists across later refreshes.
      if (body.tmdbId !== undefined) parsed.tmdbId = Math.max(0, Number(body.tmdbId) || 0);
      const data = await metadataStore.get(item, parsed, { refresh: true });
      // The card poster must follow the new match.
      if (item.source === 'folder' || item.mime?.startsWith('video/')) {
        await regeneratePoster(item).catch((err) => console.warn(`poster rebuild failed for ${item.name}: ${err.message}`));
      }
      return send(res, 200, { ...data, canRefresh: true });
    }
  }

  const backdropRoute = url.pathname.match(/^\/backdrop\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'GET' && backdropRoute) {
    const file = metadataStore.backdropFile(backdropRoute[1]);
    if (!file) return send(res, 404, { error: 'No backdrop.' });
    const body = await fsp.readFile(file);
    res.writeHead(200, {
      'Content-Type': 'image/jpeg',
      'Content-Length': body.length,
      'Cache-Control': 'public, max-age=604800',
    });
    return res.end(body);
  }

  // Add an English subtitle for a movie. Any signed-in viewer may trigger it: the
  // point of the feature is that whoever hits a missing subtitle first fixes it for
  // everyone, so the result is stored against the movie rather than the person.
  const subFetch = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/subtitles\/fetch$/i);
  if (req.method === 'POST' && subFetch) {
    const item = (await findMediaById(subFetch[1]));
    if (!item) return send(res, 404, { error: 'Media not found.' });
    if (!String(item.mime || '').startsWith('video/')) {
      return send(res, 400, { error: 'Not a video file.' });
    }
    try {
      const wantsRetry = url.searchParams.get('retry') === '1';
      const track = await subtitleStore.addEnglish(item, { addedBy: meKey, retry: wantsRetry });
      console.log(`Subtitle added for ${item.name} via ${track.source} by ${meKey || 'unknown'}`);
      // Downloads are usually timed for another release, so line it up with this film
      // before handing it over. Capped so a slow disk never leaves the viewer hanging:
      // past the cap they get the download now and the aligned copy next time.
      const aligning = alignSubtitle(item.id, track.index);
      const aligned = await Promise.race([
        aligning.catch(() => null),
        new Promise((resolve) => setTimeout(() => resolve(null), 90000)),
      ]);
      // One good subtitle per film. A download that does not match this film's
      // dialogue is thrown away (and remembered, so a retry fetches another); one that
      // does replaces whatever was there before.
      if (aligned && aligned.info && !aligned.info.matched) {
        await subtitleStore.reject(item.id, track.index);
        console.log(`Subtitle ${track.index} for ${item.name} rejected: does not match the film`);
        return send(res, 422, {
          error: 'Found a subtitle, but it doesn’t match this film’s dialogue. Tap again to try another.',
          removed: track.index,
        });
      }
      if (aligned?.info?.matched) {
        await subtitleStore.keepOnly(item.id, track.index);
        const kept = (await subtitleStore.listExternal(item.id)).find((t) => t.index === track.index);
        return send(res, 200, { ok: true, track: { ...track, ...(kept || aligned.track) }, aligned: aligned.ok, replacedOthers: true });
      }
      return send(res, 200, { ok: true, track });
    } catch (error) {
      return send(res, 502, { error: error.message || 'Could not add a subtitle.' });
    }
  }

  // Measure a downloaded subtitle against the film's audio and correct it. Any
  // signed-in viewer may run it: like adding a subtitle, the fix is stored against
  // the film, so whoever hits the problem first fixes it for everyone after.
  const autoSync = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/subtitles\/(\d+)\/autosync$/i);
  if (req.method === 'POST' && autoSync) {
    const [, itemId, indexRaw] = autoSync;
    const item = (await findMediaById(itemId));
    if (!item) return send(res, 404, { error: 'Media not found.' });

    const index = Number(indexRaw);
    const entry = (await subtitleStore.listExternal(itemId)).find((t) => t.index === index);
    let builtin = false;
    if (!entry) {
      const tracks = await probeMediaTracks(mediaFilePath(item));
      builtin = (tracks.subtitles || []).some((t) => t.index === index);
      if (!builtin) return send(res, 404, { error: 'Subtitle not found.' });
    }

    // Re-runs the line-by-line alignment from the original download or the film's own
    // track (a shared in-flight run is reused). On success the track's url points at
    // the re-timed copy.
    try {
      const r = builtin ? await alignBuiltinSubtitle(itemId, index) : await alignSubtitle(itemId, index);
      if (!r.ok) {
        return send(res, 200, {
          ok: false,
          reason: 'Could not match this subtitle to the film’s dialogue — it may be for a different cut or film. Try a different subtitle.',
        });
      }
      return send(res, 200, { ok: true, track: r.track, info: r.info });
    } catch (error) {
      return send(res, 502, { error: error.message || 'Auto-sync failed.' });
    }
  }

  const subOffset = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/subtitles\/(\d+)\/offset$/i);
  if (req.method === 'POST' && subOffset) {
    const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
    const saved = await subtitleStore.setOffset(subOffset[1], subOffset[2], body.offsetSec);
    if (saved === null) return send(res, 404, { error: 'Subtitle not found.' });
    return send(res, 200, { ok: true, offsetSec: saved });
  }
  const subDelete = url.pathname.match(/^\/api\/media\/([0-9a-f-]{32,36})\/subtitles\/(\d+)$/i);
  if (req.method === 'DELETE' && subDelete) {
    if (!isAdmin(identity)) return send(res, 403, { error: 'Admins only.' });
    const removed = await subtitleStore.remove(subDelete[1], subDelete[2]);
    return send(res, removed ? 200 : 404, removed ? { ok: true } : { error: 'Subtitle not found.' });
  }

  const subFile = url.pathname.match(/^\/subs\/([0-9a-f-]{32,36})\/([A-Za-z0-9._-]+\.vtt)$/i);
  if (req.method === 'GET' && subFile) {
    const file = await subtitleStore.resolveFile(subFile[1], subFile[2]);
    if (!file) return send(res, 404, { error: 'Subtitle not found.' });
    const body = await fsp.readFile(file);
    res.writeHead(200, {
      'Content-Type': 'text/vtt; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    });
    return res.end(body);
  }
  if (req.method === 'GET' && url.pathname === '/api/progress') {
    return send(res, 200, await readAllProgress(meKey));
  }
  // My List: titles this viewer saved for later (films as i:<id>, shows as s:<seriesKey>).
  if (req.method === 'GET' && url.pathname === '/api/mylist') {
    return send(res, 200, { items: await myList.list(meKey) });
  }
  if (req.method === 'POST' && url.pathname === '/api/mylist') {
    let body = {};
    try { body = JSON.parse((await readBody(req)).toString('utf8') || '{}'); } catch { body = {}; }
    if (!meKey || !myList.isValidRef(body.ref)) return send(res, 400, { error: 'Unknown title.' });
    const items = await myList.set(meKey, body.ref, body.on !== false);
    return send(res, 200, { items });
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
      canManageLibrary: mayManageLibrary(identity),
      activity: await canSeeActivity(identity),
      activityEnabled: role === 'superadmin' ? await activityEnabled() : undefined,
    });
  }

  // Browser heartbeat: the page reports whether the person is actually interacting or
  // watching (every 30 s), and says goodbye on pagehide so the panel is exact, not a guess.
  if (req.method === 'POST' && url.pathname === '/api/presence/ping') {
    let body = {};
    try { body = JSON.parse((await readBody(req)).toString('utf8') || '{}'); } catch { body = {}; }
    const who = { key: meKey, email: identity.email || null, ip: normalizeIp(ip) };
    if (body.leaving === true) presence.leave(who);
    else if (body.engaged === true || body.watching === true) presence.touch(who, url.pathname, { activity: true });
    if (body.player && typeof body.player === 'object') activity.notePlayer(activityKey, body.player);
    return send(res, 200, { ok: true });
  }

  // ---- Activity: who is here, what they are watching, and what it costs the vault ----
  if (req.method === 'GET' && url.pathname === '/api/activity') {
    if (!isAdmin(identity)) return send(res, 403, { error: 'Only admins can see activity.' });
    if (!(await activityEnabled())) return send(res, 403, { error: 'Activity is turned off in Settings.', disabled: true });
    return send(res, 200, await activityReport(meKey));
  }

  // ---- Theatre ----
  if (url.pathname === '/api/theatre' || url.pathname.startsWith('/api/theatre/')) {
    const who = { key: meKey, ...theatreDisplay(identity) };
    const theatreJson = async () => {
      try { return JSON.parse((await readBody(req)).toString('utf8') || '{}'); } catch { return {}; }
    };
    const roomOut = (room) => send(res, 200, { ok: true, room: theatre.serializeRoom(room, meKey) });

    if (req.method === 'GET' && url.pathname === '/api/theatre/time') {
      return send(res, 200, { now: Date.now() });
    }
    if (req.method === 'GET' && url.pathname === '/api/theatre/current') {
      const room = theatre.roomOf(meKey);
      return send(res, 200, { ok: true, room: room ? theatre.serializeRoom(room, meKey) : null, canHost: isAdmin(identity), iceServers: theatreIceServers() });
    }
    if (req.method === 'POST' && url.pathname === '/api/theatre') {
      if (!isAdmin(identity)) return send(res, 403, { error: 'Only admins can open a theatre.' });
      const { room } = theatre.create(who);
      return roomOut(room);
    }
    if (req.method === 'POST' && url.pathname === '/api/theatre/join') {
      if (!theatreJoinAllowed(normalizeIp(ip))) return send(res, 429, { error: 'Too many attempts. Wait a minute and try again.' });
      const body = await theatreJson();
      const code = theatre.normalizeCode(body.code);
      if (!theatre.isValidCode(code)) return send(res, 400, { error: 'Enter the 6-character code from the host.' });
      const result = theatre.join(code, who);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return roomOut(result.room);
    }
    const m = url.pathname.match(/^\/api\/theatre\/([A-Za-z0-9]{6})(?:\/([a-z]+))?$/);
    if (!m) return send(res, 404, { error: 'Not found.' });
    const room = theatre.roomFor(m[1]);
    const action = m[2] || '';
    if (!room) return send(res, 404, { error: 'This theatre has ended.', ended: true });
    const amMember = room.members.has(meKey);
    const amHost = room.hostKey === meKey;
    if (!amMember) return send(res, 403, { error: 'Join this theatre first.' });

    if (req.method === 'GET' && action === '') return roomOut(room);
    if (req.method === 'GET' && action === 'events') {
      const cleanup = theatre.subscribe(room, meKey, res);
      if (!cleanup) return send(res, 403, { error: 'Join this theatre first.' });
      return; // long-lived
    }
    if (req.method === 'POST' && action === 'leave') {
      theatre.leave(room, meKey);
      return send(res, 200, { ok: true });
    }
    if (req.method === 'DELETE' && action === '') {
      if (!amHost) return send(res, 403, { error: 'Only the host can end the theatre.' });
      theatre.end(room);
      return send(res, 200, { ok: true });
    }
    if (req.method === 'POST' && action === 'presence') {
      const body = await theatreJson();
      theatre.presence(room, meKey, { status: body.status, position: body.position, mic: body.mic, cam: body.cam });
      return send(res, 200, { ok: true });
    }
    if (req.method === 'POST' && action === 'chat') {
      const body = await theatreJson();
      const msg = theatre.chat(room, meKey, body.text);
      if (!msg) return send(res, 400, { error: 'Nothing to send.' });
      return send(res, 200, { ok: true, message: msg });
    }
    if (req.method === 'POST' && action === 'signal') {
      const body = await theatreJson();
      if (!body || typeof body.to !== 'string' || body.data == null) return send(res, 400, { error: 'Bad signal.' });
      const raw = JSON.stringify(body.data);
      if (raw.length > 64 * 1024) return send(res, 413, { error: 'Signal too large.' });
      const ok = theatre.signal(room, meKey, body.to, body.data);
      return send(res, 200, { ok, delivered: ok });
    }
    if (!amHost) return send(res, 403, { error: 'Only the host controls playback.' });
    if (req.method === 'POST' && action === 'movie') {
      const body = await theatreJson();
      const movieId = body.movieId ? String(body.movieId) : null;
      if (movieId) {
        const items = await allMedia();
        const item = items.find((x) => x.id === movieId);
        if (!item || !String(item.mime || '').startsWith('video/')) return send(res, 404, { error: 'That film is not in the library.' });
      }
      theatre.setMovie(room, movieId);
      return roomOut(room);
    }
    if (req.method === 'POST' && action === 'state') {
      const body = await theatreJson();
      const state = theatre.setState(room, {
        paused: body.paused,
        buffering: body.buffering,
        position: body.position,
        rate: body.rate,
        ended: body.ended,
        audio: body.audio,
        sub: body.sub,
        reason: typeof body.reason === 'string' ? body.reason.slice(0, 24) : undefined,
      });
      return send(res, 200, { ok: true, state, serverNow: Date.now() });
    }
    return send(res, 404, { error: 'Not found.' });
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
  // Every email Cinewave knows: access lists plus anyone who has signed in
  // (presence). Lets the Email alerts pane offer one-tap recipients instead of
  // making the admin retype addresses.
  if (req.method === 'GET' && url.pathname === '/api/notify/members') {
    if (!hasPermission(identity, 'email')) return send(res, 403, { error: 'Email settings are admin-only.' });
    const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || ''));
    const members = new Map(); // email -> { email, role, lastSeen }
    const put = (email, role, lastSeen) => {
      const key = String(email).trim().toLowerCase();
      if (!isEmail(key)) return;
      const cur = members.get(key) || { email: key, role: 'visitor', lastSeen: null };
      const rank = { admin: 3, guest: 2, visitor: 1 };
      if (rank[role] > rank[cur.role]) cur.role = role;
      if (lastSeen && (!cur.lastSeen || lastSeen > cur.lastSeen)) cur.lastSeen = lastSeen;
      members.set(key, cur);
    };
    const lists = classifyAccessSubjects();
    for (const id of lists.admins || []) put(id, 'admin', null);
    for (const id of lists.guests || []) put(id, 'guest', null);
    for (const u of presence.snapshot().users) if (u.email) put(u.email, 'visitor', u.lastSeen || u.lastActive || null);
    const rank = { admin: 0, guest: 1, visitor: 2 };
    const out = [...members.values()].sort((a, b) => rank[a.role] - rank[b.role]
      || (b.lastSeen || 0) - (a.lastSeen || 0) || a.email.localeCompare(b.email));
    return send(res, 200, { members: out });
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
    const wantsSubtitles = body.subtitles !== undefined;
    const wantsMetadata = body.metadata !== undefined;
    const wantsActivity = body.activity !== undefined;
    if (wantsActivity && !isSuperadmin(identity)) {
      return send(res, 403, { error: 'Only the superadmin can turn Activity on or off.' });
    }
    if (!wantsFolder && !wantsEmail && !wantsSubtitles && !wantsMetadata && !wantsActivity) {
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
      omdbApiKey: current.omdbApiKey || '',
    };
    if (wantsMetadata) {
      const incoming = body.metadata || {};
      // Blank means "keep the stored key", matching how the SMTP password behaves —
      // the browser is never sent the real value, so it cannot echo it back.
      const tmdb = String(incoming.tmdbApiKey ?? '').trim();
      const omdb = String(incoming.omdbApiKey ?? '').trim();
      if (tmdb) next.tmdbApiKey = tmdb;
      if (omdb) next.omdbApiKey = omdb;
      if (incoming.clearOmdbApiKey) next.omdbApiKey = '';
      // Cached records were built against the old keys and would stay authoritative
      // for their full TTL, so a key change has to clear them to take effect.
      if (next.tmdbApiKey !== current.tmdbApiKey || next.omdbApiKey !== current.omdbApiKey) {
        const dropped = await metadataStore.invalidateAll();
        console.log(`Metadata keys changed; cleared ${dropped} cached film records.`);
      }
    }
    if (folder !== undefined) next.sharedFolder = folder ? path.resolve(folder) : '';
    if (wantsActivity) next.activity = { ...(current.activity || {}), enabled: Boolean(body.activity?.enabled) };
    if (body.notifyEmail !== undefined) next.notifyEmail = mergeNotifyEmail(current.notifyEmail, body.notifyEmail);
    if (wantsSubtitles) {
      const incoming = body.subtitles || {};
      const key = String(incoming.subdlApiKey ?? '').trim();
      next.subtitles = {
        ...(current.subtitles || {}),
        // Blank means "leave the stored key alone", matching how the SMTP password works.
        subdlApiKey: key || (current.subtitles?.subdlApiKey || ''),
      };
    }
    await saveSettings(next);
    // Keep known-movies.json aligned after folder changes.
    checkNewMoviesAndNotify().catch(() => {});
    return send(res, 200, publicAdminSettings(next));
  }
  if (req.method === 'POST' && url.pathname === '/api/download/zip') return serveDownloadZip(req, res, identity);
  if (req.method === 'POST' && url.pathname === '/api/media') return upload(req, res, identity);
  if (url.pathname === '/api/uploads' || url.pathname.startsWith('/api/uploads/')) return handleChunkUpload(req, res, url, identity);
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
    if (req.method === 'GET' && url.pathname === '/api/telegram/title-search') {
      const q = String(url.searchParams.get('q') || '').trim().slice(0, 120);
      const type = url.searchParams.get('type') === 'webseries' ? 'webseries' : 'movie';
      if (q.length < 2) return send(res, 200, { results: [] });
      try {
        const results = await metadataStore.searchTitles(q, { type });
        return send(res, 200, { results });
      } catch (err) {
        console.warn(`Title search failed for "${q}": ${err.message}`);
        return send(res, 200, { results: [], error: 'Title lookup is unavailable right now.' });
      }
    }
    if (req.method === 'GET' && url.pathname === '/api/telegram/ott-releases') {
      const offset = Math.max(-8, Math.min(0, Math.trunc(Number(url.searchParams.get('week')) || 0)));
      try {
        return send(res, 200, await ottReleasesWeek(offset));
      } catch (err) {
        console.warn(`OTT releases lookup failed: ${err.message}`);
        return send(res, err.status || 502, { error: err.status ? err.message : 'TMDB is not answering right now. Try again in a minute.' });
      }
    }
    const ottInfo = url.pathname.match(/^\/api\/telegram\/ott-info\/(\d{1,9})$/);
    if (req.method === 'GET' && ottInfo) {
      try {
        return send(res, 200, await metadataStore.lookup(Number(ottInfo[1])));
      } catch (err) {
        console.warn(`OTT film lookup failed for ${ottInfo[1]}: ${err.message}`);
        return send(res, 502, { error: 'Could not load details.' });
      }
    }
    if (req.method === 'POST' && url.pathname === '/api/telegram/jobs') {
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      body.addedBy = actorLabel(identity);
      const result = await telegramBot.handleCreateJob(body);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 201, redactJobAddedBy(result, identity));
    }
    if (req.method === 'GET' && url.pathname === '/api/telegram/jobs') {
      // The list view never reads `results` (every search hit the bot considered), and
      // with 140 jobs it made this response ~1 MB — polled every 5 s, which helped get
      // the iPhone Safari tab killed on load. Single-job endpoints still carry it.
      const payload = await telegramBot.handleGetJobs();
      payload.jobs = (payload.jobs || []).map(({ results, ...job }) => job);
      return send(res, 200, redactJobAddedBy(payload, identity));
    }
    if (req.method === 'PUT' && url.pathname === '/api/telegram/jobs/reorder') {
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      const result = await telegramBot.handleReorderJobs(body);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, redactJobAddedBy(result, identity));
    }
    const moveJob = url.pathname.match(/^\/api\/telegram\/jobs\/([0-9a-f-]{32,36})\/move$/i);
    if (req.method === 'POST' && moveJob) {
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      const result = await telegramBot.handleMoveJob(moveJob[1], body);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, redactJobAddedBy(result, identity));
    }
    const retryJob = url.pathname.match(/^\/api\/telegram\/jobs\/([0-9a-f-]{32,36})\/retry$/i);
    if (req.method === 'POST' && retryJob) {
      const result = await telegramBot.handleRetryJob(retryJob[1]);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, redactJobAddedBy(result, identity));
    }
    const cancelJob = url.pathname.match(/^\/api\/telegram\/jobs\/([0-9a-f-]{32,36})\/cancel$/i);
    if (req.method === 'POST' && cancelJob) {
      const result = await telegramBot.handleCancelJob(cancelJob[1]);
      if (result.error) return send(res, result.status || 400, { error: result.error });
      return send(res, 200, redactJobAddedBy(result, identity));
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

  const seekPreviewSheet = url.pathname.match(/^\/seek-preview\/([0-9a-f-]{32,36})\/sheet-(\d{1,3})\.jpg$/i);
  if (req.method === 'GET' && seekPreviewSheet) return serveSeekPreviewSheet(req, res, seekPreviewSheet[1], Number(seekPreviewSheet[2]));

  const seekPreviewFrame = url.pathname.match(/^\/seek-preview\/([0-9a-f-]{32,36})\/frame\.jpg$/i);
  if (req.method === 'GET' && seekPreviewFrame) return serveSeekPreviewFrame(req, res, seekPreviewFrame[1]);

  const seekPreviewMeta = url.pathname.match(/^\/seek-preview\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'GET' && seekPreviewMeta) return serveSeekPreviewMeta(req, res, seekPreviewMeta[1]);

  // HLS streaming endpoints (VLC-like in-browser playback)
  const hlsInfo = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/info$/i);
  if (req.method === 'GET' && hlsInfo) return serveHlsInfo(req, res, hlsInfo[1], meKey);

  const hlsViewerFallback = String(viewerKey(identity) || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);

  const hlsSession = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/session$/i);
  if (req.method === 'GET' && hlsSession) {
    if (liveBlockedByEncode(req, identity, meKey, hlsSession[1])) return sendStillEncoding(res, hlsSession[1]);
    return serveHlsSession(req, res, hlsSession[1], hlsViewerFallback);
  }

  const hlsScoped = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/s\/([A-Za-z0-9-]{1,40})\/([^/]+)$/i);
  if (req.method === 'GET' && hlsScoped) {
    if (/\.m3u8$/i.test(hlsScoped[3])) return serveHlsSessionPlaylist(req, res, hlsScoped[1], hlsScoped[2]);
    return serveHlsSegment(req, res, hlsScoped[1], hlsScoped[3], hlsScoped[2]);
  }

  const hlsPlaylist = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/(?:index|master)\.m3u8$/i);
  if (req.method === 'GET' && hlsPlaylist) {
    if (liveBlockedByEncode(req, identity, meKey, hlsPlaylist[1])) return sendStillEncoding(res, hlsPlaylist[1]);
    return serveHlsPlaylist(req, res, hlsPlaylist[1], hlsViewerFallback);
  }

  const hlsStop = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/stop$/i);
  if (req.method === 'POST' && hlsStop) {
    await stopHlsSession(hlsStop[1], cleanViewerId(url.searchParams.get('v')));
    return send(res, 200, { ok: true });
  }

  const hlsSegment = url.pathname.match(/^\/hls\/([0-9a-f-]{32,36})\/([^/]+)$/i);
  if (req.method === 'GET' && hlsSegment) return serveHlsSegment(req, res, hlsSegment[1], hlsSegment[2]);

  // Permanent CMAF packages (Netflix-style)
  const packageInfo = url.pathname.match(/^\/packages\/([0-9a-f-]{32,36})\/info$/i);
  if (req.method === 'GET' && packageInfo) return serveHlsInfo(req, res, packageInfo[1], meKey);

  // Admin "Packaging" panel: live queue status plus retry / build-next controls.
  if (url.pathname === '/api/packages' && req.method === 'GET') {
    if (!isAdmin(identity)) return send(res, 403, { error: 'Admins only.' });
    if (!packagePipeline) return send(res, 503, { error: 'Package pipeline unavailable.' });
    return send(res, 200, packagePipeline.listJobs());
  }
  const packageAction = url.pathname.match(/^\/api\/packages\/([0-9a-f-]{32,36})\/(retry|next|remove)$/i);
  if (req.method === 'POST' && packageAction) {
    if (!isAdmin(identity)) return send(res, 403, { error: 'Admins only.' });
    if (!packagePipeline) return send(res, 503, { error: 'Package pipeline unavailable.' });
    if (packageAction[2] === 'remove') {
      const ok = await packagePipeline.removeJob(packageAction[1]);
      return send(res, ok ? 200 : 409, ok ? { ok: true } : { error: 'That package is being built right now; try again when it finishes.' });
    }
    const item = await findMediaById(packageAction[1]);
    if (!item) return send(res, 404, { error: 'Media not found.' });
    const status = packagePipeline.getStatus(item.id)?.status;
    if (packageAction[2] === 'retry') {
      if (status === 'ready') await packagePipeline.deletePackage(item.id);
      await packagePipeline.enqueue(item, { force: true });
    } else {
      await packagePipeline.enqueue(item);
    }
    packagePipeline.prioritize(item.id);
    return send(res, 200, { ok: true, job: packagePipeline.getStatus(item.id) });
  }

  const packageRebuild = url.pathname.match(/^\/packages\/([0-9a-f-]{32,36})\/rebuild$/i);
  if (req.method === 'POST' && packageRebuild) {
    const item = (await findMediaById(packageRebuild[1]));
    if (!item) return send(res, 404, { error: 'Media not found.' });
    if (!packagePipeline) return send(res, 503, { error: 'Package pipeline unavailable.' });
    await packagePipeline.deletePackage(item.id);
    const job = await packagePipeline.enqueue(item, { force: true });
    return send(res, 200, { ok: true, job });
  }

  const packageDelete = url.pathname.match(/^\/packages\/([0-9a-f-]{32,36})$/i);
  if (req.method === 'DELETE' && packageDelete) {
    if (!packagePipeline) return send(res, 503, { error: 'Package pipeline unavailable.' });
    await packagePipeline.deletePackage(packageDelete[1]);
    return send(res, 200, { ok: true });
  }

  const packageAsset = url.pathname.match(/^\/packages\/([0-9a-f-]{32,36})\/(.+)$/i);
  if (req.method === 'GET' && packageAsset) {
    return servePackageAsset(req, res, packageAsset[1], packageAsset[2]);
  }

  // Folder privacy: files in a members-only folder are served only to people
  // the owner picked (admins always pass). Covers stream, thumb, and HLS.
  const privateMediaMatch = url.pathname.match(/^\/(?:media|thumb|hls)\/([0-9a-f-]{32,36})/i);
  if (privateMediaMatch && !isAdmin(identity)) {
    const guarded = await findMediaById(privateMediaMatch[1]);
    if (guarded && guarded.albumId) {
      const guardedAlbum = (await getAlbums()).find((a) => a.id === guarded.albumId);
      if (!albumVisibleTo(guardedAlbum, requesterKey(identity), false)) {
        return send(res, 403, { error: 'This folder is private.' });
      }
    }
  }
  if (req.method === 'GET' && url.pathname === '/api/device-downloads') {
    const tokens = String(url.searchParams.get('tokens') || '').split(',').filter((t) => /^[a-z0-9]{12,40}$/i.test(t)).slice(0, 100);
    return send(res, 200, { downloads: deviceDownloadStatus(identity, tokens) });
  }
  const media = url.pathname.match(/^\/media\/([0-9a-f-]{32,36})$/i); if ((req.method === 'GET' || req.method === 'HEAD') && media) return serveMedia(req, res, media[1], identity);
  return send(res, 404, { error: 'Not found.' });
}
ensureData().then(async () => {
  await hasFfmpeg();
  if (await hasFfmpeg()) await detectHlsVideoEncoder();
  if (packagePipeline) {
    await packagePipeline.ensurePackagesRoot();
    await packagePipeline.loadExistingStatuses();
    // Pick the package queue back up where the previous run left it.
    allMedia().then((items) => packagePipeline.resumePending(items)).catch(() => {});
  }
  // Refresh the ES2015 legacy client builds when app.js/theatre.js/tv.js changed.
  try {
    const { buildLegacy } = require('./tools/build-legacy');
    buildLegacy()
      .then((built) => { if (built.length) console.log(`Legacy client build refreshed: ${built.join(', ')}`); })
      .catch((err) => console.warn(`Legacy client build failed: ${err.message}`));
  } catch { /* esbuild not installed — old TVs get the last built files */ }
  await telegramBot.init();
  // When a Telegram download completes at 100%, check for new movies and email immediately.
  telegramBot.setDownloadCompleteCallback((filePath, job) => {
    // In order: the new-movie check prunes movie-added-by.json, and running both at
    // once let its stale copy overwrite the record just written.
    // The file was hidden from the library while downloading; show it now.
    invalidateMediaCache();
    recordMovieAddedBy(filePath, job?.addedBy)
      .catch((err) => console.warn(`Could not record movie attribution: ${err.message}`))
      .then(() => checkNewMoviesAndNotify())
      .catch(() => {});
  });
  http.createServer((req, res) => {
    // Browsers ignore HSTS over plain http (LAN / 127.0.0.1), so it only bites via the tunnel.
    res.setHeader('Strict-Transport-Security', 'max-age=15552000');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self' https://nikolatesla.co.in https://*.nikolatesla.co.in");
    return route(req, res).catch((error) => {
      console.error(error);
      if (res.headersSent) {
        res.destroy();
        return;
      }
      send(res, 400, { error: error.message || 'Request failed.' });
    });
  }).listen(PORT, HOST, () => {
    console.log(`Cinewave listening on ${HOST}:${PORT} (AUTH_MODE=${AUTH_MODE})`);
    reapOrphanedFfmpeg();
    console.log(`HLS max sessions=${HLS_MAX_SESSIONS}`);
    startLanServer();
    if (packagePipeline) {
      console.log(`Package max jobs=${packagePipeline.PACKAGE_MAX_JOBS}`);
    }
    if (AUTH_MODE === 'cloudflare' && (!CF_ACCESS_TEAM_DOMAIN || !CF_ACCESS_AUD)) {
      console.warn('AUTH_MODE=cloudflare but CF_ACCESS_TEAM_DOMAIN / CF_ACCESS_AUD are not set.');
    }
    if (AUTH_MODE === 'password') {
      console.log('Password login enabled. Remote users sign in at /login; vault PC stays superadmin.');
    }
    startMovieEmailWatcher();
    // Give start-up a minute to settle, then line up any added subtitle never checked.
    setTimeout(() => { alignPendingSubtitles().catch((err) => console.warn(`Subtitle sweep failed: ${err.message}`)); }, 60000);
    // Films whose automatic subtitle search ran under a channel-tagged title
    // ("@TG_Movies4u_…") get one more search now that the title parses cleanly.
    setTimeout(() => {
      (async () => {
        for (const item of await allMedia()) {
          if (item.source === 'folder' && hasUploaderTag(item.name) && !parseEpisode(item.name)) await autoSubtitle(item);
        }
      })().catch((err) => console.warn(`Subtitle retry sweep failed: ${err.message}`));
    }, 90000);
    // Clear stream packages left behind by renamed, moved or deleted files.
    setTimeout(() => { sweepOrphanPackages().catch((err) => console.warn(`Leftover package sweep failed: ${err.message}`)); }, 3 * 60000);
  });
});
