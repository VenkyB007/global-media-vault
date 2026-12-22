/**
 * Telegram movie bot automation.
 * Uses MTProto (gramjs) to interact with Telegram as a user account.
 * 
 * Flow:
 * 1. Admin enters a movie name in the vault UI
 * 2. For auto-filter groups: send the query and collect file buttons
 * 3. For dump channels: search history for matching media / links
 * 4. Click the best file button → follow bot /start deep-link → get media
 * 5. Forward the file to Saved Messages immediately (bots auto-delete it)
 * 6. Download from Saved Messages to the movies folder
 */
const path = require('node:path');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const bigInt = require('big-integer');
const { TelegramClient, Api } = require('telegram');
const { StringSession } = require('telegram/sessions');
const { NewMessage } = require('telegram/events');
const { FileMigrateError } = require('telegram/errors');
const { getTelegramConfig, getSession, saveSession, clearSession } = require('./config');

const JOB_DB = path.join(__dirname, '..', 'data', 'telegram-jobs.json');
const JOIN_DB = path.join(__dirname, '..', 'data', 'telegram-join-status.json');

/** Parallel MTProto chunk workers (Telegram desktop-style). Cap 16 — above that is unstable. */
const DOWNLOAD_WORKERS = Math.min(16, Math.max(1, Number(process.env.TELEGRAM_DOWNLOAD_WORKERS || 12) || 12));
/** Chunk size in KB (max 512). Larger = fewer round-trips. */
const DOWNLOAD_PART_KB = Math.min(512, Math.max(64, Number(process.env.TELEGRAM_DOWNLOAD_PART_KB || 512) || 512));

// Job states
const JOB_STATES = {
  QUEUED: 'queued',
  SEARCHING: 'searching',
  FOUND_LINKS: 'found_links',
  OPENING_LINK: 'opening_link',
  JOINING_CHANNEL: 'joining_channel',
  DOWNLOADING: 'downloading',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
};

// Track in-progress download file paths so the email watcher can skip partial files.
const activeDownloadPaths = new Set();
let onDownloadComplete = null;

let client = null;
let clientReady = false;
let connectPromise = null;
let jobs = [];
let jobListeners = new Set();

// ---------- Job persistence ----------
async function loadJobs() {
  let raw;
  try {
    raw = await fsp.readFile(JOB_DB, 'utf8');
  } catch {
    jobs = [];
    return;
  }
  try {
    jobs = JSON.parse(raw);
  } catch (err) {
    // A torn file used to be read as "no jobs" and then overwritten by the next save,
    // wiping the history. Keep it aside for recovery instead.
    const aside = `${JOB_DB}.corrupt-${Date.now()}`;
    await fsp.rename(JOB_DB, aside).catch(() => {});
    console.warn(`telegram-jobs.json was unreadable (${err.message}); moved to ${aside}`);
    jobs = [];
  }
}

// Writes are chained so two saves never share the temp file, and coalesced so a
// burst of progress updates costs one write. Temp + rename means a kill mid-write
// (e.g. a dashboard restart) leaves the previous complete file, never a torn one.
let saveChain = Promise.resolve();
let savePending = false;
function saveJobs() {
  if (savePending) return saveChain;
  savePending = true;
  saveChain = saveChain.then(async () => {
    savePending = false;
    const tmp = `${JOB_DB}.${process.pid}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(jobs, null, 2) + '\n');
    // Windows refuses the rename while another process has the target open; retry briefly.
    for (let attempt = 0; ; attempt++) {
      try {
        await fsp.rename(tmp, JOB_DB);
        return;
      } catch (err) {
        if (attempt >= 5 || !['EPERM', 'EBUSY', 'EACCES'].includes(err.code)) throw err;
        await new Promise((r) => setTimeout(r, 50 * (attempt + 1)));
      }
    }
  }).catch((err) => console.warn(`Could not save telegram-jobs.json: ${err.message}`));
  return saveChain;
}

function emitJobs() {
  for (const listener of jobListeners) {
    try { listener(jobs); } catch { /* ignore */ }
  }
}

function onJobsChange(listener) {
  jobListeners.add(listener);
  return () => jobListeners.delete(listener);
}

async function updateJob(id, patch) {
  const job = jobs.find((j) => j.id === id);
  if (!job) return null;
  Object.assign(job, patch);
  job.updatedAt = new Date().toISOString();
  await saveJobs();
  emitJobs();
  return job;
}

// ---------- Client connection ----------
function withTimeout(promise, ms, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

// gramjs gives up after `connectionRetries` failed reconnects and then leaves the
// client object alive but dead: every invoke() just waits forever, so a job sat in
// "Searching…" indefinitely. Before handing the client out, make sure it actually
// answers (a cheap Ping, at most once a minute) and rebuild it when it doesn't.
const PING_INTERVAL_MS = 60 * 1000;
const PING_TIMEOUT_MS = 15 * 1000;
let lastPingOkAt = 0;

async function clientIsAlive(c) {
  if (!c || !c.connected) return false;
  if (Date.now() - lastPingOkAt < PING_INTERVAL_MS) return true;
  try {
    await withTimeout(
      c.invoke(new Api.Ping({ pingId: BigInt(Date.now()) })),
      PING_TIMEOUT_MS,
      'Telegram ping'
    );
    lastPingOkAt = Date.now();
    return true;
  } catch (err) {
    console.warn(`Telegram client unresponsive (${err.message}) — reconnecting.`);
    return false;
  }
}

async function dropClient() {
  const old = client;
  client = null;
  clientReady = false;
  connectPromise = null;
  lastPingOkAt = 0;
  if (old) {
    try { await withTimeout(old.disconnect(), 10_000, 'Telegram disconnect'); } catch { /* ignore */ }
  }
}

async function connect() {
  if (clientReady && client) {
    if (await clientIsAlive(client)) return client;
    await dropClient();
  }
  if (connectPromise) return connectPromise;

  connectPromise = (async () => {
    const config = getTelegramConfig();
    if (!config.apiId || !config.apiHash) {
      throw new Error('Telegram API ID and API Hash are required. Configure them in Admin → Telegram Bot.');
    }

    const session = new StringSession(config.session || '');
    client = new TelegramClient(session, config.apiId, config.apiHash, {
      connectionRetries: 5,
      deviceModel: 'Cinewave Bot',
      appVersion: '1.0.0',
      systemVersion: 'Windows 11',
    });

    await withTimeout(client.connect(), 60_000, 'Telegram connect');
    clientReady = await withTimeout(client.checkAuthorization(), 30_000, 'Telegram auth check');
    lastPingOkAt = Date.now();

    if (!clientReady) {
      throw new Error('Telegram session is not authorized. Please configure your session string.');
    }

    // Save the session string for persistence
    const sessionString = client.session.save();
    if (sessionString && sessionString !== config.session) {
      config.session = sessionString;
      const { saveTelegramConfig } = require('./config');
      saveTelegramConfig({ session: sessionString });
    }

    console.log('Telegram client connected and authorized.');
    return client;
  })();

  try {
    return await connectPromise;
  } catch (err) {
    await dropClient();
    throw err;
  }
}

async function disconnect() {
  if (client) {
    try { await client.disconnect(); } catch { /* ignore */ }
  }
  client = null;
  clientReady = false;
  connectPromise = null;
}

// ---------- Movie search ----------
/** Active scoring context for the current search/download job. */
let scoreContext = {
  mediaType: 'movie',
  quality: 'Best',
  season: null,
  episode: null,
  matchTitle: '',
  language: '',
  year: null,
};

function setScoreContext(ctx = {}) {
  scoreContext = {
    mediaType: 'movie',
    quality: 'Best',
    season: null,
    episode: null,
    matchTitle: '',
    language: '',
    year: null,
    ...ctx,
  };
}

// Audio languages that show up in release names. A series title typed as
// "Least eligible bachelor telugu" keeps "telugu" as the wanted audio rather than
// as part of the show name: the files for the Telugu original carry no language
// tag at all, so a title match on "telugu" would have thrown them away.
const AUDIO_LANGUAGES = [
  'telugu', 'tamil', 'hindi', 'malayalam', 'kannada', 'english', 'bengali', 'marathi',
  'punjabi', 'gujarati', 'odia', 'korean', 'japanese', 'spanish', 'french',
];
const AUDIO_LANGUAGE_RE = new RegExp(`\\b(${AUDIO_LANGUAGES.join('|')})\\b`, 'gi');

/** Split "Family Man telugu" into { title: 'Family Man', language: 'Telugu' }. */
function extractLanguageFromTitle(title) {
  const raw = String(title || '').trim();
  const found = raw.match(AUDIO_LANGUAGE_RE) || [];
  if (!found.length) return { title: raw, language: '' };
  const cleaned = raw.replace(AUDIO_LANGUAGE_RE, ' ').replace(/\s+/g, ' ').trim();
  // Never strip the whole title (a show literally called "English").
  if (!cleaned) return { title: raw, language: '' };
  const lang = found[0].toLowerCase();
  return { title: cleaned, language: lang.charAt(0).toUpperCase() + lang.slice(1) };
}

/** Prefer files in the wanted audio; sink files that only name a different one. */
function languageBonus(text) {
  const wanted = String(scoreContext.language || '').toLowerCase();
  if (!wanted) return 0;
  const named = new Set((String(text || '').match(AUDIO_LANGUAGE_RE) || []).map((l) => l.toLowerCase()));
  if (named.has(wanted)) return 12;
  if (named.size) return -8;
  return 0;
}

// ffprobe audio-stream tags → language names used in AUDIO_LANGUAGES.
const ISO_AUDIO_LANGS = {
  telugu: ['tel', 'te'], tamil: ['tam', 'ta'], hindi: ['hin', 'hi'], malayalam: ['mal', 'ml'],
  kannada: ['kan', 'kn'], english: ['eng', 'en'], bengali: ['ben', 'bn'], marathi: ['mar', 'mr'],
  punjabi: ['pan', 'pa'], gujarati: ['guj', 'gu'], odia: ['ori', 'ory', 'or'], korean: ['kor', 'ko'],
  japanese: ['jpn', 'ja'], spanish: ['spa', 'es'], french: ['fra', 'fre', 'fr'],
};

function resolveFfprobe() {
  const override = String(process.env.FFPROBE_PATH || '').trim();
  if (override) return override;
  const bundled = path.join(__dirname, '..', 'tools', 'ffmpeg', process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe');
  return fs.existsSync(bundled) ? bundled : 'ffprobe';
}

/**
 * Which audio languages a downloaded file carries, by stream tag (ISO code or a
 * title such as "Telugu"). Unknown/untagged streams are reported as ''.
 */
async function probeAudioLanguages(filePath) {
  const { execFile } = require('node:child_process');
  const args = ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream_tags=language,title', '-of', 'json', filePath];
  const out = await new Promise((resolve, reject) => {
    execFile(resolveFfprobe(), args, { timeout: 60_000, maxBuffer: 4 * 1024 * 1024 }, (err, stdout) => (err ? reject(err) : resolve(stdout)));
  });
  const streams = (JSON.parse(out || '{}').streams || []);
  return streams.map((s) => {
    const tags = s.tags || {};
    const code = String(tags.language || '').toLowerCase();
    const title = String(tags.title || '').toLowerCase();
    for (const [name, codes] of Object.entries(ISO_AUDIO_LANGS)) {
      if (codes.includes(code) || title.includes(name)) return name;
    }
    return '';
  });
}

/**
 * True when the file can play in the wanted language. Files whose audio streams
 * carry no language tags at all cannot be checked and are accepted.
 */
async function audioMatchesLanguage(filePath, language) {
  const wanted = String(language || '').toLowerCase();
  if (!wanted) return { ok: true, langs: [] };
  let langs;
  try {
    langs = await probeAudioLanguages(filePath);
  } catch (err) {
    console.warn(`ffprobe could not read ${path.basename(filePath)} (${err.message}); accepting it unchecked.`);
    return { ok: true, langs: [] };
  }
  const known = langs.filter(Boolean);
  if (!known.length) return { ok: true, langs };
  return { ok: known.includes(wanted), langs };
}

function pad2(n) {
  return String(Number(n) || 0).padStart(2, '0');
}

function sanitizeFolderName(name) {
  const cleaned = String(name || '')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '');
  return cleaned || 'Untitled';
}

function buildSearchQuery({ title, mediaType, quality, season, episode, downloadAllEpisodes }) {
  const base = String(title || '').trim();
  if (mediaType === 'webseries') {
    const s = pad2(season);
    if (downloadAllEpisodes || episode == null) return `${base} S${s}`;
    // Release names carry one "S01E03" token. Filter bots match the query words
    // in order against the file name, so "S01 E03" (two words) never matched
    // "S01E03" and every per-episode search came back empty.
    return `${base} S${s}E${pad2(episode)}`;
  }
  if (quality && quality !== 'Best') {
    return `${base} ${quality === '4K' ? '4K' : quality}`;
  }
  return base;
}

function formatEpisodeLabel(title, season, episode) {
  return `${String(title || '').trim()} S${pad2(season)}E${pad2(episode)}`;
}

/**
 * Parse episode number from button/message/filename text.
 * Prefers SxxExx / Sxx Eyy when season is known.
 * strict: only accept season+episode patterns (no bare "E03" / "Episode 3").
 */
function parseEpisodeNumber(text, season = null, { strict = false } = {}) {
  const raw = String(text || '');
  if (!raw.trim()) return null;

  if (season != null) {
    const s = Number(season);
    const padded = pad2(s);
    const patterns = [
      new RegExp(`\\bs0?${s}\\s*[_.\\-\\s]?\\s*e\\s*0?(\\d{1,3})\\b`, 'i'),
      new RegExp(`\\bs${padded}\\s*[_.\\-\\s]?\\s*e\\s*0?(\\d{1,3})\\b`, 'i'),
      new RegExp(`\\b${s}\\s*[xX]\\s*0?(\\d{1,3})\\b`),
      new RegExp(`\\b${padded}\\s*[xX]\\s*0?(\\d{1,3})\\b`),
    ];
    for (const re of patterns) {
      const m = raw.match(re);
      if (m) {
        const ep = Number(m[1]);
        if (Number.isInteger(ep) && ep >= 1 && ep <= 60) return ep;
      }
    }
    if (strict) return null;
  }

  const generic = [
    /\bs(\d{1,2})\s*[_\-.\s]?\s*e\s*0?(\d{1,3})\b/i,
    /\b(\d{1,2})\s*[xX]\s*0?(\d{1,3})\b/,
    /\bseason\s*(\d{1,2})\s*episode\s*0?(\d{1,3})\b/i,
  ];
  if (!strict) {
    generic.push(
      /\bepisode\s*0?(\d{1,3})\b/i,
      /\bep(?:isode)?\.?\s*0?(\d{1,3})\b/i,
    );
  }
  for (const re of generic) {
    const m = raw.match(re);
    if (!m) continue;
    if (m.length >= 3) {
      const epSeason = Number(m[1]);
      const ep = Number(m[2]);
      if (season != null && epSeason !== Number(season)) continue;
      if (Number.isInteger(ep) && ep >= 1 && ep <= 60) return ep;
    } else {
      const ep = Number(m[1]);
      if (Number.isInteger(ep) && ep >= 1 && ep <= 60) return ep;
    }
  }
  return null;
}

function parseMovieName(name) {
  // Extract title and year from a movie name
  const clean = String(name || '').trim();
  const yearMatch = clean.match(/\((\d{4})\)/) || clean.match(/(?:^|[\s._-])((?:19|20)\d{2})(?:$|[\s._-])/);
  const year = yearMatch ? Number(yearMatch[1]) : null;
  let title = clean.replace(/\((\d{4})\)/, '').replace(/(?:^|[\s._-])((?:19|20)\d{2})(?:$|[\s._-])/, ' ').trim();
  // Remove quality tags
  title = title.replace(/[.\s_-]*(720p|1080p|1440p|2160p|4k|480p|bluray|blu-ray|bdrip|webrip|web-dl|webdl|hdtv|hdrip|dvdrip|x264|x265|h\.?264|h\.?265|hevc|hdr10|hdr|dv|remux|proper|repack|extended|directors?\.?cut|imax|atmos|dts|aac|10bit|web-rip|nf\.|amzn|dsnp)[.\s_-]*/gi, '');
  // Strip season/episode tokens when we have a dedicated match title
  title = title.replace(/\bs\d{1,2}\s*[eE]\s*\d{1,3}\b/g, ' ');
  title = title.replace(/\bs\d{1,2}\b/gi, ' ');
  title = title.replace(/\be\d{1,3}\b/gi, ' ');
  title = title.replace(/[._]+/g, ' ').replace(/\s+/g, ' ').trim();
  return { title, year };
}

/**
 * Channels name files after themselves ("@TG_Movies4u_Premam_2015_…"), which the
 * library then shows as the title and matches against the wrong poster. Lead with
 * the requested "Title (Year)" and keep the original name for quality/language tags.
 */
function movieFileName(job, filename) {
  const { title, year } = parseMovieName(job.title || job.movieName);
  if (!title || !year) return filename;
  const nice = title
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
  if (!nice) return filename;
  const prefix = `${nice} (${year})`;
  if (filename.toLowerCase().startsWith(prefix.toLowerCase())) return filename;
  return `${prefix} - ${filename}`;
}

/**
 * Lower-case and reduce punctuation to spaces so "Pushpa: The Rise" matches the
 * release name "Pushpa The Rise 2021 1080p" (the colon made every button score 0).
 * Apostrophes are dropped rather than spaced: "I'm Game" ↔ "Im Game".
 */
function matchText(text) {
  return String(text || '').toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function escapeRe(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Whole-phrase test on matchText() output: "jailer 2" must not hit "jailer 2023". */
function hasPhrase(haystack, phrase) {
  return new RegExp(`(?:^| )${escapeRe(phrase)}(?= |$)`).test(haystack);
}

/**
 * The file names a year and none of them is the wanted one (±1 for festival vs
 * release dates): "Jailer 2" (2026) must not take "Jailer 2023". Years that are
 * part of the title itself ("1917") don't count.
 */
function yearConflicts(haystack, titleNorm, wantedYear) {
  if (!wantedYear) return false;
  const titleYears = new Set(titleNorm.match(/\b(?:19|20)\d{2}\b/g) || []);
  const years = (haystack.match(/\b(?:19|20)\d{2}\b/g) || []).filter((y) => !titleYears.has(y));
  if (!years.length) return false;
  return !years.some((y) => Math.abs(Number(y) - wantedYear) <= 1);
}

function wantedTitleAndYear(movieName) {
  const { title, year } = parseMovieName(scoreContext.matchTitle || movieName);
  return { titleNorm: matchText(title), wantedYear: Number(scoreContext.year) || year || null };
}

/**
 * True when the text is clearly a different film: wrong year, or the base title of
 * a numbered sequel without its number ("Jailer 2023 …" for "Jailer 2").
 */
function contradictsWanted(text, movieName) {
  const { titleNorm, wantedYear } = wantedTitleAndYear(movieName);
  if (!titleNorm) return false;
  const haystack = matchText(text);
  if (yearConflicts(haystack, titleNorm, wantedYear)) return true;
  const sequel = titleNorm.match(/^(.*\S) (\d{1,2})$/);
  return Boolean(sequel && hasPhrase(haystack, sequel[1]) && !hasPhrase(haystack, titleNorm));
}

function titleMatchScore(searchable, movieName) {
  const { titleNorm: titleLower, wantedYear } = wantedTitleAndYear(movieName);
  if (!titleLower) return 0;

  const haystack = matchText(searchable);
  let score = 0;

  // Best: contiguous title ("uyir telugu" or "uyir.telugu")
  if (hasPhrase(haystack, titleLower)) {
    score += 10;
  } else {
    // A numbered sequel must appear as a phrase: loose tokens let
    // "Jailer 2023 … AAC 2 0" pass for "Jailer 2".
    if (/ \d{1,2}$/.test(titleLower)) return 0;
    // Cinema Hub buttons: "Uyir 2026 1080p Telugu HQ HDRip" — all words present, not adjacent
    const tokens = titleLower.split(' ').filter((t) => t.length >= 2 || /^\d+$/.test(t));
    if (!tokens.length) return 0;
    if (!tokens.every((token) => hasPhrase(haystack, token))) return 0;
    score += 8;
  }

  if (titleRunsOn(haystack, titleLower)) return 0;
  if (yearConflicts(haystack, titleLower, wantedYear)) return 0;
  if (wantedYear && haystack.includes(String(wantedYear))) score += 5;
  return score;
}

// Words a release name puts straight after the title. Anything else there means the
// file is a longer title: "Lenin" must not match "Lenin Pandiyan 2026 1080p Telugu".
const RELEASE_WORDS = new Set([
  ...AUDIO_LANGUAGES, 'tel', 'tam', 'hin', 'mal', 'kan', 'eng',
  'hq', 'hd', 'fhd', 'uhd', 'true', 'org', 'original', 'dual', 'multi', 'audio', 'dubbed', 'dub',
  'web', 'dl', 'webdl', 'webrip', 'rip', 'hdrip', 'bluray', 'blu', 'ray', 'bdrip', 'brrip', 'remux',
  'hdtv', 'dvdrip', 'dvd', 'predvd', 'cam', 'hdcam', 'hdts', 'ts', 'tc', 'avc', 'hevc', 'aac', 'dd',
  'ddp', 'eac', 'atmos', 'dts', 'hdr', 'sdr', 'dv', 'esub', 'esubs', 'sub', 'subs', 'msub', 'msubs',
  'uncut', 'extended', 'proper', 'repack', 'imax', 'zee', 'amzn', 'nf', 'dsnp', 'hs', 'jhs', 'aha',
  'sonyliv', 'sun', 'nxt', 'hotstar', 'netflix', 'prime', 'jio', 'jc', 'ott', 'movie', 'film', 'full',
  'aka', 'www', 'mkv', 'mp', 'avi', 'season', 'episode', 'complete', 'combined',
]);

/** True when every place the title appears is followed by another title word. */
function titleRunsOn(haystack, titleLower) {
  // Movie titles keep the language ("lenin telugu") and words people add ("96 tamil
  // movie"); check the bare name.
  const core = titleLower.replace(AUDIO_LANGUAGE_RE, ' ')
    .replace(/\b(movie|film|anime|series|webseries|show)\b/g, ' ')
    .replace(/\s+/g, ' ').trim() || titleLower;
  // "F1 The Movie" is how channels name the film "F1".
  haystack = haystack.replace(/[._\s-]+the[._\s-]+movie\b/g, ' movie');
  const pattern = core.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '[._\\s-]+');
  const re = new RegExp(`(?:^|[^a-z0-9])${pattern}(?=$|[^a-z0-9])`, 'gi');
  let seen = false;
  for (const m of haystack.matchAll(re)) {
    seen = true;
    const next = haystack.slice(m.index + m[0].length).match(/^[^a-z0-9]*([a-z0-9]+)/i)?.[1] || '';
    const word = next.toLowerCase();
    // "Pushpa The Rise Part 1" is the same film as "Pushpa: The Rise".
    if (word === 'part' && /^[^a-z0-9]*part[^a-z0-9]*(1|i|one)(?![a-z0-9])/i.test(haystack.slice(m.index + m[0].length))) return false;
    // "Lenin 2" is a sequel; years and resolutions are longer numbers.
    const extra = /^[a-z]{2,}$/.test(word) ? !RELEASE_WORDS.has(word) : /^\d{1,2}$/.test(word);
    if (!extra) return false;
  }
  return seen;
}

// \b keeps "DS4K" (a 1080p web downscale) from scoring as a real 4K file.
const RES_4K = /\b(2160p|4k|uhd)\b/;

function qualityBonus(text) {
  const lower = String(text || '').toLowerCase();
  // "Best" means a 1080p BluRay: 4K is several times the size, needs HDR tonemapping
  // and outruns the upload link, so it ranks below 1080p unless asked for by name.
  const best = !scoreContext.quality || scoreContext.quality === 'Best';
  if (RES_4K.test(lower)) return best ? 8 : 12;
  if (/1440p/.test(lower)) return 9;
  if (/1080p/.test(lower)) return best ? 12 : 7;
  if (/720p/.test(lower)) return 4;
  if (/480p/.test(lower)) return 1;
  return 0;
}

/** Release source: BluRay > WEB-DL > WEBRip > HDRip/HDTV > DVD; cam copies sink. */
function sourceBonus(text) {
  const lower = String(text || '').toLowerCase();
  if (/\b(cam|hdcam|camrip|hdts|telesync|ts ?rip|pre-?dvd|hq ?cam)\b/.test(lower)) return -20;
  let bonus = 0;
  if (/\b(remux|blu-?ray|bdrip|brrip|bd ?rip)\b/.test(lower)) bonus = 8;
  else if (/\b(web-?dl|ds4k|amzn|nf|dsnp|zee5|sonyliv)\b/.test(lower)) bonus = 5;
  else if (/\bweb-?rip\b/.test(lower)) bonus = 4;
  else if (/\b(hdrip|hdtv)\b/.test(lower)) bonus = 1;
  // H.264 streams to browsers without a GPU transcode; HEVC must be re-encoded.
  if (/\b(x264|h\.?264|avc)\b/.test(lower)) bonus += 2;
  return bonus;
}

function preferredQualityBonus(text) {
  const preferred = scoreContext.quality;
  if (!preferred || preferred === 'Best') return 0;
  const lower = String(text || '').toLowerCase();
  if (preferred === '4K') {
    return /2160p|4k/.test(lower) ? 20 : -6;
  }
  const token = preferred.toLowerCase();
  return lower.includes(token) ? 20 : -6;
}

function episodeMatchBonus(text) {
  if (scoreContext.mediaType !== 'webseries') return 0;
  const lower = String(text || '');
  const season = scoreContext.season;
  const episode = scoreContext.episode;
  if (season == null) return 0;

  const parsed = parseEpisodeNumber(lower, season);
  if (episode != null) {
    if (parsed === Number(episode)) return 18;
    if (parsed != null) return -8;
    // Soft prefer season token when episode not parsed
    if (new RegExp(`\\bs0?${Number(season)}\\b`, 'i').test(lower)) return 4;
    return 0;
  }
  // Discover / season search: prefer any episode for this season
  if (parsed != null) return 12;
  if (new RegExp(`\\bs0?${Number(season)}\\b`, 'i').test(lower)) return 6;
  return 0;
}

function junkPenalty(text) {
  const lower = String(text || '').toLowerCase();
  let penalty = 0;
  const isSeries = scoreContext.mediaType === 'webseries';
  // Episodes / series — deprioritize for movies; allow for webseries
  if (!isSeries) {
    if (/\bs0?\d{1,2}e0?\d{1,2}\b|\bseason\b|\bcomplete\b.*\bseries\b|\bepisode\b/i.test(lower)) penalty += 14;
  }
  if (/\.srt\b|\bsubtitle|\bsample\b|\btrailer\b/i.test(lower)) penalty += 12;
  if (/\bpart0?\d+\b|\.r\d{2}\b/i.test(lower)) penalty += 4;
  // Tiny files are usually not the movie
  const sizeMb = lower.match(/\[?\s*([\d.]+)\s*(mb|gb)\s*\]?/i);
  if (sizeMb) {
    let mb = Number(sizeMb[1]);
    if (/gb/i.test(sizeMb[2])) mb *= 1024;
    if (mb > 0 && mb < 50) penalty += 10;
  }
  return penalty;
}

function scoreTextAgainstMovie(text, movieName) {
  const searchable = String(text || '').toLowerCase();
  const base = titleMatchScore(searchable, movieName);
  if (base <= 0) return 0;
  return base
    + qualityBonus(searchable)
    + sourceBonus(searchable)
    + preferredQualityBonus(searchable)
    + episodeMatchBonus(searchable)
    + languageBonus(searchable)
    - junkPenalty(searchable);
}

function getDocumentFileName(message) {
  if (!message?.media?.document) return '';
  const attrs = message.media.document.attributes || [];
  const fileNameAttr = attrs.find((a) => a.className === 'DocumentAttributeFilename');
  return String(fileNameAttr?.fileName || '');
}

function scoreMessage(message, movieName) {
  const text = String(message.text || message.message || '');
  const fileName = getDocumentFileName(message);
  const searchable = `${text}\n${fileName}`;
  let score = scoreTextAgainstMovie(searchable, movieName);
  if (score <= 0) return 0;

  // Prefer direct file attachments
  if (message.media && (message.media.document || message.media.photo)) score += 4;
  return score;
}

function flattenButtons(message) {
  const out = [];
  const rows = message?.replyMarkup?.rows || message?.buttons || [];
  let index = 0;
  for (const row of rows) {
    const buttons = Array.isArray(row) ? row : (row.buttons || []);
    for (const btn of buttons) {
      out.push({
        index,
        text: String(btn.text || btn.button?.text || ''),
        url: btn.url || btn.button?.url || null,
        data: btn.data || btn.button?.data || null,
        className: btn.className || btn.button?.className || '',
        raw: btn,
      });
      index += 1;
    }
  }
  return out;
}

function scoreButton(button, movieName) {
  const text = button.text || '';
  // Skip pagination / UI chrome
  if (/^(next|prev|previous|pages?|back|\d+\/\d+)\b/i.test(text.trim())) return 0;
  if (/search spelling|request to join|join my|updates?\s*channel/i.test(text)) return 0;
  let score = scoreTextAgainstMovie(text, movieName);
  // File-size buttons on filter bots almost always wrap the movie title + quality
  if (score <= 0 && /[\d.]+\s*(mb|gb)/i.test(text) && /(?:720|1080|1440|2160|480)p|hdrip|webrip|bluray|hevc|x26[45]/i.test(text)) {
    const soft = titleMatchScore(text, movieName);
    if (soft > 0) {
      score = soft
        + qualityBonus(text)
        + sourceBonus(text)
        + preferredQualityBonus(text)
        + episodeMatchBonus(text)
        + languageBonus(text)
        - junkPenalty(text);
    }
  }
  return score;
}

/**
 * A downloadable result that is exactly what the job asked for, so the search can
 * stop instead of waiting on every other channel: the full title as a phrase, the
 * wanted episode (series), no wrong year/sequel/language, no junk, and the wanted
 * quality — for "Best" that is a 1080p BluRay, the top of the ranking anyway.
 */
function isExactMatch(result, movieName) {
  if (!result || !(result.kind === 'button' || result.kind === 'media' || result.hasMedia)) return false;
  const text = `${result.buttonText || ''} ${result.text || ''} ${result.fileName || ''}`;
  if (titleMatchScore(text, movieName) < 10) return false;
  if (contradictsWanted(text, movieName) || junkPenalty(text) > 0) return false;
  const lower = text.toLowerCase();
  if (scoreContext.mediaType === 'webseries') {
    if (scoreContext.season == null || scoreContext.episode == null) return false; // season discover wants every bot
    if (parseEpisodeNumber(text, scoreContext.season, { strict: true }) !== Number(scoreContext.episode)) return false;
    if (languageBonus(text) < 0) return false;
  } else if (scoreContext.language && languageBonus(text) <= 0) {
    return false;
  }
  const quality = scoreContext.quality || 'Best';
  if (quality === 'Best') return /\b1080p\b/.test(lower) && !RES_4K.test(lower) && sourceBonus(text) >= 8;
  return preferredQualityBonus(text) > 0;
}

function looksLikeFileButton(text) {
  const t = String(text || '');
  if (/^(next|prev|previous|pages?|back|\d+\/\d+)\b/i.test(t.trim())) return false;
  return /[\d.]+\s*(mb|gb)/i.test(t) && /(?:720|1080|1440|2160|480)p|hdrip|webrip|bluray|hevc|x26[45]|mkv|mp4/i.test(t);
}

async function resolveChannelEntity(tgClient, channel) {
  const trimmed = String(channel).trim();
  // Numeric ID: -1001234567890 (Bot API style) or 1234567890 (raw MTProto)
  if (/^-?\d+$/.test(trimmed)) {
    try {
      // Pass the full string including -100 prefix — gramjs handles it correctly
      return await tgClient.getEntity(trimmed);
    } catch {
      // Fall through to string (username) resolution
    }
  }
  return tgClient.getEntity(trimmed);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function replyLooksLikeOurSearch(message, movieName) {
  const text = matchText(message.text || message.message || '');
  const query = matchText(movieName);
  if (!query) return false;
  if (text.includes(`search query`) && text.includes(query)) return true;
  if (text.includes(`your query`) && text.includes(query)) return true;
  if (text.includes(`found for your query`) && text.includes(query)) return true;
  // Button-only replies: any file button matching the title
  return flattenButtons(message).some((btn) => scoreButton(btn, movieName) > 0);
}

async function searchFilterBotGroup(tgClient, channel, entity, movieName, messageSink = null) {
  const results = [];
  console.log(`Filter-bot search: sending "${movieName}" to ${entity.title || channel}`);
  const sent = await tgClient.sendMessage(entity, { message: movieName });
  const sentId = sent.id;
  const deadline = Date.now() + 18000;
  const seen = new Set([sentId]);
  let buttonMessageIds = new Set();

  while (Date.now() < deadline) {
    await sleep(1200);
    const replies = await tgClient.getMessages(entity, { limit: 30, minId: sentId });
    for (const msg of replies) {
      if (!msg || seen.has(msg.id) || msg.out) continue;
      if (!replyLooksLikeOurSearch(msg, movieName)) continue;
      seen.add(msg.id);
      if (messageSink) messageSink.set(msg.id, msg);

      // Direct media in the reply itself
      const mediaScore = scoreMessage(msg, movieName);
      if (mediaScore > 0 && msg.media && (msg.media.document || msg.media.photo)) {
        results.push({
          kind: 'media',
          channel,
          channelTitle: entity.title || channel,
          messageId: msg.id,
          query: movieName,
          text: String(msg.text || msg.message || '').slice(0, 500),
          fileName: getDocumentFileName(msg) || undefined,
          score: mediaScore, // scoreMessage already adds +4 for a direct file
          hasMedia: true,
          date: msg.date ? new Date(msg.date * 1000).toISOString() : null,
        });
      }

      // Prefer "here is what i found" bots — they often deliver after a join
      // request. "Search Query:" bots may stay locked until admin approval.
      // Keep the bonus small so it can never override quality differences.
      const replyText = String(msg.text || msg.message || '');
      const heyBonus = /here is what i found/i.test(replyText) ? 2
        : /search query:/i.test(replyText) ? 0
        : 1;

      let added = false;
      for (const btn of flattenButtons(msg)) {
        let score = scoreButton(btn, movieName);
        // Reply already matched our query — keep size/quality file buttons even if
        // title tokens are awkward (rare encodings / missing language tag).
        if (score <= 0 && looksLikeFileButton(btn.text) && !contradictsWanted(btn.text, movieName)) {
          score = 6
            + qualityBonus(btn.text)
            + preferredQualityBonus(btn.text)
            + episodeMatchBonus(btn.text)
            + languageBonus(btn.text)
            - junkPenalty(btn.text);
        }
        if (score <= 0) continue;
        results.push({
          kind: 'button',
          channel,
          channelTitle: entity.title || channel,
          messageId: msg.id,
          query: movieName,
          buttonIndex: btn.index,
          buttonText: btn.text,
          text: btn.text.slice(0, 500),
          score: score + 5 + heyBonus,
          hasMedia: false,
          date: msg.date ? new Date(msg.date * 1000).toISOString() : null,
        });
        added = true;
      }
      if (added) buttonMessageIds.add(msg.id);
    }

    // The wanted file is already listed — don't sit out the rest of the wait.
    if (results.some((r) => isExactMatch(r, movieName))) break;
    // Wait for multiple bots to reply (Cinema Hub has several filter bots).
    if (buttonMessageIds.size >= 2) break;
  }

  console.log(`Filter-bot search in ${channel} found ${results.length} candidate(s) from ${buttonMessageIds.size} bot reply(ies).`);
  return results;
}

function sameFileButton(a, b) {
  const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim();
  return norm(a) !== '' && norm(a) === norm(b);
}

/**
 * Filter-bot groups (Cinemas Terminal etc.) auto-delete their replies within about
 * a minute, so a candidate found while the other channels were still being searched
 * is often gone by the time we click it. Re-send the same query to that group and
 * return the equivalent button on the fresh reply, plus the live message object.
 */
function makeFilterBotRefresher(tgClient, onStatus) {
  const fresh = new Map(); // channel:query -> { at, results, messages }
  const FRESH_MS = 40_000;
  let refreshes = 0;
  const MAX_REFRESHES = 8;

  return async function refreshCandidate(candidate) {
    if (!candidate || !candidate.query || refreshes >= MAX_REFRESHES) return null;
    const entity = await resolveChannelEntity(tgClient, candidate.channel);
    if (!entity.megagroup) return null;
    const key = `${candidate.channel}:${candidate.query}`;
    let batch = fresh.get(key);
    if (!batch || Date.now() - batch.at > FRESH_MS) {
      refreshes += 1;
      if (onStatus) await onStatus(`Result expired — asking ${entity.title || candidate.channel} again…`);
      const messages = new Map();
      let results = [];
      try {
        results = await searchFilterBotGroup(tgClient, candidate.channel, entity, candidate.query, messages);
      } catch (err) {
        console.warn(`Refresh search in ${candidate.channel} threw: ${err.message}`);
        throw err;
      }
      if (!results.length) {
        // The bot may have swallowed a back-to-back query; one more try after a pause.
        console.warn(`Refresh search in ${candidate.channel} for "${candidate.query}" found nothing — retrying once in 12s.`);
        await sleep(12_000);
        results = await searchFilterBotGroup(tgClient, candidate.channel, entity, candidate.query, messages);
      }
      batch = { at: Date.now(), results, messages };
      fresh.set(key, batch);
      console.log(`Refresh search in ${candidate.channel}: ${results.length} fresh candidate(s), ${messages.size} reply message(s).`);
    }
    const label = candidate.buttonText || candidate.text || candidate.fileName;
    let match = batch.results.find((r) => r.kind === candidate.kind
      && sameFileButton(r.buttonText || r.text || r.fileName, label));
    if (!match && candidate.kind === 'button') {
      // Same bot usually lists the same files in the same order.
      match = batch.results.find((r) => r.kind === 'button' && r.buttonIndex === candidate.buttonIndex
        && Math.abs((r.score || 0) - (candidate.score || 0)) <= 2);
    }
    if (!match) {
      console.warn(`Refresh in ${candidate.channel}: no fresh button matches "${String(label || '').slice(0, 60)}" (${batch.results.length} candidates: ${batch.results.slice(0, 4).map((r) => String(r.buttonText || r.text || '').slice(0, 40)).join(' | ')})`);
      return null;
    }
    const message = batch.messages.get(match.messageId) || null;
    if (!message) {
      console.warn(`Refresh in ${candidate.channel}: matched ${match.messageId} but its message object was not captured.`);
      return null;
    }
    console.log(`Refreshed expired result in ${candidate.channel}: ${candidate.messageId} → ${match.messageId}`);
    return {
      candidate: { ...candidate, messageId: match.messageId, buttonIndex: match.buttonIndex, date: match.date },
      message,
    };
  };
}

async function searchPassiveChannel(tgClient, channel, entity, movieName) {
  const results = [];
  let messages = [];
  let usedServerSearch = true;
  try {
    const searchResult = await tgClient.invoke(
      new Api.messages.Search({
        peer: entity,
        q: movieName,
        filter: new Api.InputMessagesFilterEmpty(),
        minDate: 0,
        maxDate: 0,
        offsetId: 0,
        addOffset: 0,
        limit: 100,
        maxId: 0,
        minId: 0,
        hash: BigInt(0),
      })
    );
    messages = searchResult.messages || [];
    console.log(`Server search in ${channel} returned ${messages.length} message(s).`);
  } catch (searchErr) {
    console.warn(`Server-side search in ${channel} failed, falling back to recent messages: ${searchErr.message}`);
    usedServerSearch = false;
  }

  if (!messages || messages.length === 0) {
    usedServerSearch = false;
    try {
      messages = await tgClient.getMessages(entity, { limit: 100 });
      console.log(`Fallback: fetched ${messages.length} recent message(s) from ${channel}.`);
    } catch (recentErr) {
      console.warn(`Could not fetch recent messages from ${channel}: ${recentErr.message}`);
      throw recentErr;
    }
  }

  for (const msg of messages) {
    // The search text we just posted matches the title but is never a file.
    if (!msg || msg.out) continue;
    const score = scoreMessage(msg, movieName);
    if (score <= 0) continue;

    // Also surface matching file buttons on older filter replies
    const buttons = flattenButtons(msg);
    let addedButton = false;
    for (const btn of buttons) {
      const btnScore = scoreButton(btn, movieName);
      if (btnScore <= 0) continue;
      results.push({
        kind: 'button',
        channel,
        channelTitle: entity.title || channel,
        messageId: msg.id,
        buttonIndex: btn.index,
        buttonText: btn.text,
        text: btn.text.slice(0, 500),
        score: btnScore,
        hasMedia: false,
        date: msg.date ? new Date(msg.date * 1000).toISOString() : null,
      });
      addedButton = true;
    }

    if (!addedButton) {
      results.push({
        kind: msg.media && (msg.media.document || msg.media.photo) ? 'media' : 'message',
        channel,
        channelTitle: entity.title || channel,
        messageId: msg.id,
        text: String(msg.text || msg.message || '').slice(0, 500),
        score,
        hasMedia: Boolean(msg.media && (msg.media.document || msg.media.photo)),
        date: msg.date ? new Date(msg.date * 1000).toISOString() : null,
      });
    }
  }

  if (!results.length && !usedServerSearch) {
    console.warn(`No local matches in ${channel} for "${movieName}" (scanned ${messages.length} recent message(s)).`);
  }
  return results;
}

async function searchMovie(movieName, opts = null) {
  if (opts) {
    setScoreContext({
      mediaType: opts.mediaType || 'movie',
      quality: opts.quality || 'Best',
      season: opts.season != null ? opts.season : null,
      episode: opts.episode != null ? opts.episode : null,
      matchTitle: opts.matchTitle || opts.title || movieName,
      language: opts.language || '',
      year: opts.year || null,
    });
  } else {
    setScoreContext({ matchTitle: movieName });
  }

  const config = getTelegramConfig();
  const tgClient = await connect();
  const channels = config.movieChannels || [];
  const results = [];

  if (!channels.length) {
    throw new Error('No movie channels configured. Add channel usernames in Admin → Telegram Bot.');
  }

  for (const channel of channels) {
    try {
      const entity = await resolveChannelEntity(tgClient, channel);
      console.log(`Resolved channel "${channel}" → entity type: ${entity.className || 'unknown'}, title: ${entity.title || '(no title)'}, id: ${entity.id}, megagroup=${Boolean(entity.megagroup)}`);

      // Auto-filter groups (Cinema Hub etc.): send the query and read file buttons.
      if (entity.megagroup) {
        try {
          const live = await searchFilterBotGroup(tgClient, channel, entity, movieName);
          results.push(...live);
        } catch (liveErr) {
          console.warn(`Filter-bot search failed in ${channel}: ${liveErr.message}`);
        }
      }

      // Scan history for direct media too (filter bots may only expose low-quality
      // buttons) — unless the bots already listed the exact file.
      if (!results.some((r) => isExactMatch(r, movieName))) {
        try {
          const passive = await searchPassiveChannel(tgClient, channel, entity, movieName);
          results.push(...passive);
        } catch (passiveErr) {
          console.warn(`Passive search failed in ${channel}: ${passiveErr.message}`);
        }
      }
    } catch (err) {
      console.warn(`Search failed in channel ${channel}: ${err.message}`);
    }
    // Exact file found: stop asking the remaining channels and download it now.
    // Filter-bot replies also auto-delete within about a minute, so waiting costs more than time.
    const exact = results.find((r) => isExactMatch(r, movieName));
    if (exact) {
      const left = channels.length - channels.indexOf(channel) - 1;
      console.log(`Exact match in ${exact.channelTitle || channel}: "${String(exact.buttonText || exact.text || exact.fileName || '').slice(0, 80)}" — skipping ${left} remaining channel(s).`);
      break;
    }
  }

  // Sort by score descending, then by date descending
  results.sort((a, b) => b.score - a.score || (b.date || '').localeCompare(a.date || ''));
  return results;
}

// ---------- Link extraction ----------
function extractLinks(text) {
  const links = [];
  const urlRegex = /(https?:\/\/[^\s<>"']+|t\.me\/[^\s<>"']+)/gi;
  const matches = String(text || '').match(urlRegex) || [];
  for (const match of matches) {
    links.push(match.replace(/[.,;:!?]+$/, ''));
  }
  return links;
}

function extractChannelFromLink(link) {
  // t.me/joinchat/xxx or t.me/ChannelName or t.me/+hash
  const match = String(link).match(/t\.me\/(?:joinchat\/|\+)?([^/\s?]+)/i);
  return match ? match[1] : null;
}

function extractLinksFromMessage(message) {
  const links = extractLinks(message?.text || message?.message || '');
  // MessageEntityTextUrl may hide the real URL behind display text
  for (const ent of message?.entities || []) {
    if (ent.url) links.push(String(ent.url));
  }
  for (const btn of flattenButtons(message)) {
    if (btn.url) links.push(String(btn.url));
  }
  return [...new Set(links)];
}

function parseBotStartUrl(url) {
  const match = String(url || '').match(/t\.me\/([^?/\s]+)\?start=([^&\s]+)/i);
  if (!match) return null;
  let payload = match[2];
  try { payload = decodeURIComponent(payload); } catch { /* keep raw */ }
  return { bot: match[1], payload };
}

function parseInviteHash(url) {
  const m = String(url || '').match(
    /(?:t\.me\/(?:\+|joinchat\/)|tg:\/\/join\?invite=)([A-Za-z0-9_-]+)/i
  );
  return m ? m[1] : null;
}

function isForceSubMessage(message) {
  const text = String(message?.text || message?.message || '').toLowerCase();
  if (
    /please join|join my update|join (the |below |our |my )?(update )?channels?|request to (join|my)|force.?sub|must join|click the join|to obtain the file|updates? channel/i.test(text)
  ) {
    return true;
  }
  // Miss Tina / Hush style: gate is an inline "Request to My Updates Channel" button
  return flattenButtons(message).some((btn) => {
    if (looksLikeFileButton(btn.text)) return false;
    return /join|updates?\s*channel|request to|subscribe|force/i.test(btn.text || '');
  });
}

// Only a real video/archive file counts. Filter bots often post the poster photo
// (or a small JPEG sent as a file) right before the movie; accepting that ended a
// job as a 23 KB "Movie.bin" download.
const VIDEO_FILE_RE = /\.(mkv|mp4|m4v|avi|mov|webm|ts|m2ts|wmv|flv|mpe?g|zip|rar|7z|001)$/i;
const MIN_UNNAMED_VIDEO_BYTES = 20 * 1024 * 1024; // skips trailers/samples without a filename
function messageHasDownloadableMedia(message) {
  const doc = message?.media?.document;
  if (!doc) return false;
  const mime = String(doc.mimeType || '').toLowerCase();
  if (mime.startsWith('image/') || mime === 'application/x-tgsticker') return false;
  if (VIDEO_FILE_RE.test(getDocumentFileName(message))) return true;
  return Number(doc.size || 0) >= MIN_UNNAMED_VIDEO_BYTES;
}

/** @type {Map<string, 'joined' | 'pending'>} */
const joinStatusCache = new Map();
// Final wait once every source for a job needs an admin approval.
const FORCE_SUB_APPROVAL_WAIT_MS = 2 * 60 * 1000;
// Short in-candidate wait: auto-approve bots accept a join request within seconds.
// Anything longer stalls the whole queue (every episode would wait 5+ min).
const FORCE_SUB_QUICK_WAIT_MS = 30 * 1000;
const FORCE_SUB_POLL_MS = 15_000;
// A job blocked ONLY by a pending join approval is requeued (not failed) up to this
// many times — a whole queued season would otherwise fail episode by episode while
// a human approval sits unanswered.
const MAX_APPROVAL_DEFERRALS = 8;
// While an approval is outstanding the queue idles this long between probes instead
// of marching every queued job through the same locked gate.
const APPROVAL_HOLD_MS = 3 * 60 * 1000;
let approvalHoldUntil = 0;
const APPROVAL_STATUS_TEXT = 'Join request sent — waiting for the channel to approve it (auto-approve bots take a few seconds). Other sources will be tried meanwhile.';

function cacheJoinStatus(key, status) {
  if (!key || (status !== 'joined' && status !== 'pending')) return;
  const prev = joinStatusCache.get(key);
  if (prev === 'joined') return; // never downgrade
  joinStatusCache.set(key, status);
  saveJoinStatus();
}

// Telegram answers ImportChatInvite with FLOOD_WAIT_N (often 15+ min) after a burst of
// joins. Remember it so we stop hammering and can wait it out instead of failing jobs.
let inviteImportBlockedUntil = 0;
function inviteImportBlockedMs() {
  return Math.max(0, inviteImportBlockedUntil - Date.now());
}
function noteInviteFlood(secs) {
  const ms = (secs > 0 ? secs : 60) * 1000;
  inviteImportBlockedUntil = Math.max(inviteImportBlockedUntil, Date.now() + ms);
  saveJoinStatus();
}

let joinSaveTimer = null;
function saveJoinStatus() {
  if (joinSaveTimer) return;
  joinSaveTimer = setTimeout(() => {
    joinSaveTimer = null;
    const payload = { ...Object.fromEntries(joinStatusCache), __importBlockedUntil: inviteImportBlockedUntil };
    fsp.writeFile(JOIN_DB, JSON.stringify(payload, null, 2) + '\n')
      .catch((err) => console.warn(`Could not save join status: ${err.message}`));
  }, 500);
}

async function loadJoinStatus() {
  try {
    const raw = JSON.parse(await fsp.readFile(JOIN_DB, 'utf8'));
    for (const [key, status] of Object.entries(raw || {})) {
      if (key === '__importBlockedUntil') {
        inviteImportBlockedUntil = Number(status) || 0;
        continue;
      }
      if (status === 'joined' || status === 'pending') joinStatusCache.set(key, status);
    }
  } catch { /* first run */ }
}

function floodWaitSeconds(err) {
  const code = err?.errorMessage || err?.message || '';
  const m = String(code).match(/FLOOD_WAIT_(d+)/i) || (err?.seconds != null ? [null, err.seconds] : null);
  return m ? Number(m[1]) : (/FLOOD|WAIT/i.test(code) ? -1 : 0);
}

function listPendingJoinKeys() {
  return [...joinStatusCache.entries()]
    .filter(([, status]) => status === 'pending')
    .map(([key]) => key);
}

async function refreshAnyJoinKey(tgClient, key) {
  if (!key) return null;
  // Try as invite hash first, then as public username
  const asInvite = await refreshInviteJoinStatus(tgClient, key);
  if (asInvite === 'joined') return 'joined';
  const asUser = await refreshUsernameJoinStatus(tgClient, key);
  if (asUser === 'joined') return 'joined';
  return asInvite || asUser || joinStatusCache.get(key) || null;
}

async function refreshInviteJoinStatus(tgClient, inviteHash) {
  if (!inviteHash) return null;
  try {
    const info = await tgClient.invoke(new Api.messages.CheckChatInvite({ hash: inviteHash }));
    if (info && (info.className === 'ChatInviteAlready' || info.chat)) {
      cacheJoinStatus(inviteHash, 'joined');
      return 'joined';
    }
  } catch (err) {
    const code = err.errorMessage || err.message || '';
    if (/FLOOD|WAIT/i.test(code)) return joinStatusCache.get(inviteHash) || null;
  }

  // Request already sent — re-importing only triggers FLOOD_WAIT; CheckChatInvite
  // above flips to ChatInviteAlready once the admin approves.
  if (joinStatusCache.get(inviteHash) === 'pending') return 'pending';
  if (inviteImportBlockedMs() > 0) return joinStatusCache.get(inviteHash) || null;

  try {
    await tgClient.invoke(new Api.messages.ImportChatInvite({ hash: inviteHash }));
    cacheJoinStatus(inviteHash, 'joined');
    return 'joined';
  } catch (err) {
    const code = err.errorMessage || err.message || '';
    if (/USER_ALREADY_PARTICIPANT/i.test(code)) {
      cacheJoinStatus(inviteHash, 'joined');
      return 'joined';
    }
    if (/INVITE_REQUEST_SENT/i.test(code)) {
      cacheJoinStatus(inviteHash, 'pending');
      return 'pending';
    }
  }
  return joinStatusCache.get(inviteHash) || null;
}

async function refreshUsernameJoinStatus(tgClient, username) {
  if (!username) return null;
  const key = username.toLowerCase();
  try {
    const entity = await tgClient.getEntity(username);
    try {
      await tgClient.invoke(new Api.channels.JoinChannel({ channel: entity }));
      cacheJoinStatus(key, 'joined');
      return 'joined';
    } catch (err) {
      const code = err.errorMessage || err.message || '';
      if (/USER_ALREADY_PARTICIPANT|ALREADY_PARTICIPANT/i.test(code)) {
        cacheJoinStatus(key, 'joined');
        return 'joined';
      }
    }
    // Already in channel?
    try {
      const me = await tgClient.getMe();
      await tgClient.invoke(new Api.channels.GetParticipant({
        channel: entity,
        participant: me,
      }));
      cacheJoinStatus(key, 'joined');
      return 'joined';
    } catch {
      return joinStatusCache.get(key) || null;
    }
  } catch {
    return joinStatusCache.get(key) || null;
  }
}

/**
 * Poll until pending join-requests are approved (or timeout).
 * Returns true if at least one previously-pending channel is now joined.
 */
async function waitForPendingApprovals(tgClient, pendingRefs, onStatus, timeoutMs = FORCE_SUB_APPROVAL_WAIT_MS) {
  const refs = [...new Set((pendingRefs || []).filter(Boolean))];
  // Also include any process-wide pending invite/username keys
  for (const key of listPendingJoinKeys()) {
    if (!refs.includes(key)) refs.push(key);
  }
  if (!refs.length) return false;

  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const leftSec = Math.max(0, Math.ceil((timeoutMs - (Date.now() - started)) / 1000));
    if (onStatus) {
      await onStatus(`${APPROVAL_STATUS_TEXT} (${leftSec}s)`);
    }

    let joinedCount = 0;
    for (const ref of refs) {
      const inviteHash = parseInviteHash(ref);
      let status = null;
      if (inviteHash) {
        status = await refreshInviteJoinStatus(tgClient, inviteHash);
      } else if (/^[A-Za-z0-9_-]+$/.test(String(ref))) {
        status = await refreshAnyJoinKey(tgClient, String(ref));
      } else {
        const userMatch = String(ref).match(/t\.me\/([A-Za-z0-9_]+)(?:\/|$|\?)/i);
        const username = userMatch?.[1];
        if (username && !/bot$/i.test(username)) {
          status = await refreshUsernameJoinStatus(tgClient, username);
        }
      }
      if (status === 'joined') joinedCount += 1;
    }

    if (joinedCount > 0) {
      if (onStatus) await onStatus('Channel approved. Re-requesting file…');
      await sleep(2000);
      return true;
    }

    await sleep(FORCE_SUB_POLL_MS);
  }
  return listPendingJoinKeys().length === 0 && [...joinStatusCache.values()].includes('joined');
}

async function tryJoinInviteOrChannel(tgClient, urlOrUsername) {
  const inviteHash = parseInviteHash(urlOrUsername);
  const cacheKey = inviteHash || String(urlOrUsername).toLowerCase();
  const cached = joinStatusCache.get(cacheKey);
  if (cached === 'joined') return 'joined';
  if (cached === 'pending') {
    // Re-check — user may have approved since last attempt
    if (inviteHash) {
      const refreshed = await refreshInviteJoinStatus(tgClient, inviteHash);
      if (refreshed) return refreshed;
    }
    return 'pending';
  }

  if (inviteHash) {
    try {
      const info = await tgClient.invoke(new Api.messages.CheckChatInvite({ hash: inviteHash }));
      if (info && (info.className === 'ChatInviteAlready' || info.chat)) {
        cacheJoinStatus(cacheKey, 'joined');
        return 'joined';
      }
    } catch { /* fall through to import */ }
    if (inviteImportBlockedMs() > 0) {
      console.warn(`Invite join skipped — Telegram flood cooldown ${Math.ceil(inviteImportBlockedMs() / 1000)}s left.`);
      return null;
    }
    try {
      await tgClient.invoke(new Api.messages.ImportChatInvite({ hash: inviteHash }));
      cacheJoinStatus(cacheKey, 'joined');
      return 'joined';
    } catch (err) {
      const code = err.errorMessage || err.message || '';
      if (/USER_ALREADY_PARTICIPANT/i.test(code)) {
        cacheJoinStatus(cacheKey, 'joined');
        return 'joined';
      }
      if (/INVITE_REQUEST_SENT/i.test(code)) {
        cacheJoinStatus(cacheKey, 'pending');
        return 'pending';
      }
      if (/FLOOD|WAIT/i.test(code)) {
        const secs = floodWaitSeconds(err);
        console.warn(`Telegram rate limit on invite join (${secs > 0 ? secs + 's' : code}) — skipping this source for now.`);
        if (secs > 30 || secs < 0) {
          noteInviteFlood(secs);
          return null;
        }
        await sleep(Math.max(1000, secs * 1000));
        try {
          await tgClient.invoke(new Api.messages.ImportChatInvite({ hash: inviteHash }));
          cacheJoinStatus(cacheKey, 'joined');
          return 'joined';
        } catch (retryErr) {
          const retryCode = retryErr.errorMessage || retryErr.message || '';
          if (/USER_ALREADY_PARTICIPANT/i.test(retryCode)) {
            cacheJoinStatus(cacheKey, 'joined');
            return 'joined';
          }
          if (/INVITE_REQUEST_SENT/i.test(retryCode)) {
            cacheJoinStatus(cacheKey, 'pending');
            return 'pending';
          }
        }
        return null;
      }
      throw err;
    }
  }

  // Public username (not a start deep-link)
  const userMatch = String(urlOrUsername).match(/t\.me\/([A-Za-z0-9_]+)(?:\/|$|\?)/i);
  const username = userMatch?.[1];
  if (username && !/^(joinchat|share|addstickers|socks|proxy)$/i.test(username) && !/bot$/i.test(username)) {
    const key = username.toLowerCase();
    if (joinStatusCache.get(key) === 'joined') return 'joined';
    try {
      const entity = await tgClient.getEntity(username);
      await tgClient.invoke(new Api.channels.JoinChannel({ channel: entity }));
      cacheJoinStatus(key, 'joined');
      return 'joined';
    } catch (err) {
      const code = err.errorMessage || err.message || '';
      if (/USER_ALREADY_PARTICIPANT|ALREADY_PARTICIPANT/i.test(code)) {
        cacheJoinStatus(key, 'joined');
        return 'joined';
      }
      throw err;
    }
  }
  return null;
}

/**
 * Wait for a document/photo after kicking off an action.
 * When `anyPeer` is true, accept media from any chat (some bots deliver via a Files bot).
 */
async function waitForPeerMedia(tgClient, peer, action, { timeoutMs = 20000, acceptForceSub = false, anyPeer = false, sourceChat = null } = {}) {
  const sourceChatId = sourceChat?.channelId != null ? String(sourceChat.channelId)
    : sourceChat?.chatId != null ? String(sourceChat.chatId) : '';
  const entity = peer ? (typeof peer === 'string' ? await tgClient.getEntity(peer) : peer) : null;
  let resolveFn;
  const done = new Promise((resolve) => { resolveFn = resolve; });
  let settled = false;
  const eventBuilder = new NewMessage({});

  const finish = (value) => {
    if (settled) return;
    settled = true;
    try { tgClient.removeEventHandler(handler, eventBuilder); } catch { /* ignore */ }
    resolveFn(value);
  };

  const matchesPeer = (msg) => {
    if (anyPeer || !entity) {
      // "Any peer" means the file bot's reply, whose chat we don't know yet: an
      // incoming DM, or a reply in the group we clicked in. Never a channel post —
      // the account sits in busy movie channels, and one posting "Hello 2160p"
      // mid-click once got saved as the Incendies download.
      if (msg.out) return false;
      const peerId = msg.peerId;
      if (peerId?.userId != null) return true;
      const chan = peerId?.channelId ?? peerId?.chatId;
      return Boolean(sourceChatId && chan != null && String(chan) === sourceChatId);
    }
    try {
      const peerId = msg.peerId;
      const entId = entity.id != null ? String(entity.id) : '';
      const msgUser = peerId?.userId != null ? String(peerId.userId) : '';
      const msgChan = peerId?.channelId != null ? String(peerId.channelId) : '';
      return Boolean(entId && (msgUser === entId || msgChan === entId));
    } catch {
      return false;
    }
  };

  const handler = (event) => {
    const msg = event.message;
    if (!msg || !matchesPeer(msg)) return;

    if (messageHasDownloadableMedia(msg)) {
      finish(msg);
      return;
    }
    if (acceptForceSub && isForceSubMessage(msg)) {
      finish(msg);
    }
  };

  tgClient.addEventHandler(handler, eventBuilder);
  const timer = setTimeout(() => finish(null), timeoutMs);

  try {
    await action();
    const pollDeadline = Date.now() + timeoutMs;
    while (!settled && Date.now() < pollDeadline) {
      await sleep(1500);
      if (settled) break;
      if (!entity) continue;
      try {
        const recent = await tgClient.getMessages(entity, { limit: 5 });
        for (const msg of recent) {
          const age = Date.now() / 1000 - (msg.date || 0);
          if (age > timeoutMs / 1000 + 2) continue;
          if (messageHasDownloadableMedia(msg)) {
            finish(msg);
            break;
          }
          if (acceptForceSub && isForceSubMessage(msg) && age < 30) {
            finish(msg);
            break;
          }
        }
      } catch { /* ignore poll errors */ }
    }
    const result = await done;
    clearTimeout(timer);
    return result;
  } catch (err) {
    clearTimeout(timer);
    finish(null);
    throw err;
  }
}

async function handleForceSubAndRetry(tgClient, forceSubMsg, bot, payload, onStatus) {
  const links = extractLinksFromMessage(forceSubMsg);
  for (const btn of flattenButtons(forceSubMsg)) {
    if (btn.url && !links.includes(btn.url)) links.push(btn.url);
  }

  let attempted = false;
  let pending = false;
  const joinedLinks = [];
  const pendingRefs = [];

  // First, try clicking any force-sub callback buttons (e.g. "Request to Join",
  // "Join Channel", "Subscribe") — many bots require a button click, not just
  // following a URL link.
  const forceSubButtons = flattenButtons(forceSubMsg).filter((btn) => {
    if (looksLikeFileButton(btn.text)) return false;
    return /join|updates?\s*channel|request to|subscribe|force|unlock|get file|access/i.test(btn.text || '');
  });

  for (const btn of forceSubButtons) {
    if (btn.url) {
      if (parseBotStartUrl(btn.url)) continue;
      try {
        const status = await tryJoinInviteOrChannel(tgClient, btn.url);
        console.log(`Force-sub button URL join ${btn.text}: ${status}`);
        if (status === 'joined' || status === 'pending') {
          attempted = true;
          joinedLinks.push(btn.url);
          if (status === 'pending') {
            pending = true;
            pendingRefs.push(btn.url);
          }
        }
      } catch (err) {
        console.warn(`Force-sub button URL join failed for ${btn.text}: ${err.errorMessage || err.message}`);
      }
    } else if (btn.data != null || btn.className) {
      // Callback button — click it to trigger the join/request
      try {
        if (onStatus) await onStatus(`Clicking force-sub button: ${btn.text.slice(0, 60)}`);
        await forceSubMsg.click({ i: btn.index });
        attempted = true;
        console.log(`Clicked force-sub callback button: ${btn.text}`);
      } catch (err) {
        console.warn(`Force-sub button click failed for ${btn.text}: ${err.errorMessage || err.message}`);
      }
    }
  }

  for (const link of links) {
    if (parseBotStartUrl(link)) continue; // file deep-links, not channels
    if (joinedLinks.includes(link)) continue;
    try {
      const status = await tryJoinInviteOrChannel(tgClient, link);
      console.log(`Force-sub join ${link}: ${status}`);
      if (status === 'joined' || status === 'pending') {
        attempted = true;
        joinedLinks.push(link);
        if (status === 'pending') {
          pending = true;
          pendingRefs.push(link);
        }
      }
    } catch (err) {
      console.warn(`Force-sub join failed for ${link}: ${err.errorMessage || err.message}`);
    }
  }

  if (!attempted) {
    return {
      ok: false,
      reason: 'Could not join required update channel. Open the bot chat, tap “Request to My Updates Channel”, then Retry.',
      pending: false,
    };
  }

  let lastGate = forceSubMsg;
  async function requestFileAfterJoin(attemptLabel) {
    if (onStatus) await onStatus(attemptLabel);
    const retryBtn = flattenButtons(lastGate).find((btn) => !btn.url
      && /trys*again|retry|refresh|check|verify|joined|done|continue|gets*file/i.test(btn.text || ''));
    let media = null;
    if (retryBtn) {
      media = await waitForPeerMedia(
        tgClient,
        bot,
        () => lastGate.click({ i: retryBtn.index }).catch((err) => {
          console.warn(`Retry button click failed (${retryBtn.text}): ${err.errorMessage || err.message}`);
        }),
        { timeoutMs: 12000, acceptForceSub: true, anyPeer: true }
      );
      if (media && messageHasDownloadableMedia(media)) return { ok: true, message: media };
      if (media && isForceSubMessage(media)) {
        // The bot answered the retry button with the join gate again — sending
        // /start on top of that just counts another "try" against its flood guard.
        lastGate = media;
        return { ok: false, stillGated: true };
      }
    }
    media = await waitForPeerMedia(
      tgClient,
      bot,
      () => tgClient.sendMessage(bot, { message: `/start ${payload}` }),
      { timeoutMs: 22000, acceptForceSub: true, anyPeer: true }
    );
    if (media && isForceSubMessage(media)) lastGate = media;

    if (media && messageHasDownloadableMedia(media)) {
      return { ok: true, message: media };
    }

    if (media && isForceSubMessage(media)) {
      // Bot may point at additional channels or require clicking a callback button
      const extraButtons = flattenButtons(media).filter((btn) => {
        if (looksLikeFileButton(btn.text)) return false;
        return /join|updates?\s*channel|request to|subscribe|force|unlock|get file|access/i.test(btn.text || '');
      });
      for (const btn of extraButtons) {
        if (btn.url) {
          if (joinedLinks.includes(btn.url) || parseBotStartUrl(btn.url)) continue;
          try {
            const status = await tryJoinInviteOrChannel(tgClient, btn.url);
            if (status === 'pending') {
              pending = true;
              pendingRefs.push(btn.url);
            }
            if (status === 'joined' || status === 'pending') joinedLinks.push(btn.url);
            console.log(`Extra force-sub button URL join ${btn.text}: ${status}`);
          } catch (err) {
            console.warn(`Extra force-sub button URL join failed for ${btn.text}: ${err.errorMessage || err.message}`);
          }
        } else if (btn.data != null || btn.className) {
          try {
            await media.click({ i: btn.index });
            console.log(`Clicked extra force-sub callback button: ${btn.text}`);
          } catch (err) {
            console.warn(`Extra force-sub button click failed for ${btn.text}: ${err.errorMessage || err.message}`);
          }
        }
      }
      for (const link of extractLinksFromMessage(media)) {
        if (joinedLinks.includes(link) || parseBotStartUrl(link)) continue;
        try {
          const status = await tryJoinInviteOrChannel(tgClient, link);
          if (status === 'pending') {
            pending = true;
            pendingRefs.push(link);
          }
          if (status === 'joined' || status === 'pending') joinedLinks.push(link);
          console.log(`Extra force-sub join ${link}: ${status}`);
        } catch (err) {
          console.warn(`Extra force-sub join failed for ${link}: ${err.errorMessage || err.message}`);
        }
      }
      return { ok: false, stillGated: true };
    }

    // Event missed — inspect recent bot chat
    try {
      const recent = await tgClient.getMessages(bot, { limit: 6 });
      for (const msg of recent) {
        const age = Date.now() / 1000 - (msg.date || 0);
        if (age <= 60 && messageHasDownloadableMedia(msg)) {
          return { ok: true, message: msg };
        }
      }
    } catch { /* ignore */ }

    return { ok: false };
  }

  // Re-request after join. One try normally does it; every extra /start while the
  // gate is still up counts against the file bot's own flood guard ("Too many
  // tries. Please try again later."), which then locks us out entirely — so we
  // only try again when something actually changed (a new channel got joined).
  //
  // Pending join REQUESTS still get the one re-request: most force-sub bots treat
  // "requested to join" as subscribed, so a single /start right after the request
  // is how these downloads actually succeed. (It's the repeats that flood.)
  const joinedOutright = joinedLinks.some((l) => !pendingRefs.includes(l));
  {
    // Give an auto-approve / request-counts-as-joined bot a beat to notice.
    await sleep(pending && !joinedOutright ? 5000 : 2500);
    const joinsBefore = joinedLinks.length;
    const result = await requestFileAfterJoin('Re-requesting file after join request…');
    if (result.ok) return result;
    // Second (final) quick try only when something real changed since.
    if (!result.stillGated || joinedLinks.length > joinsBefore || joinedOutright) {
      await sleep(4500);
      const second = await requestFileAfterJoin('Retry 2/2 after join…');
      if (second.ok) return second;
    }
  }

  // Join-request channels need a human approval in Telegram — wait and poll,
  // then automatically re-request the file (no manual Retry needed if approved in time).
  if (pending && pendingRefs.length) {
    const approved = await waitForPendingApprovals(tgClient, pendingRefs, onStatus, FORCE_SUB_QUICK_WAIT_MS);
    if (approved) {
      for (let attempt = 0; attempt < 2; attempt++) {
        await sleep(attempt === 0 ? 1500 : 3500);
        const joinsBefore = joinedLinks.length;
        const result = await requestFileAfterJoin(
          attempt === 0
            ? 'Channel approved — downloading file…'
            : 'Retry 2/2 after approval…'
        );
        if (result.ok) return result;
        if (result.stillGated && joinedLinks.length === joinsBefore) break;
      }
    }
  }

  if (pending) {
    return {
      ok: false,
      pending: true,
      reason: 'Update-channel join request is pending approval by the channel admin — trying other sources.',
    };
  }
  return { ok: false, pending: false, reason: 'Still blocked by force-subscribe after joining.' };
}

/**
 * Click a filter-bot file button and obtain the resulting media message.
 */
async function obtainMediaFromButton(tgClient, message, buttonIndex, onStatus, depth = 0) {
  const buttons = flattenButtons(message);
  const btn = buttons.find((b) => b.index === buttonIndex) || buttons[buttonIndex];
  if (!btn) throw new Error(`Button index ${buttonIndex} not found on message.`);

  if (onStatus) await onStatus(`Clicking: ${btn.text.slice(0, 80)}`);

  // URL buttons can be clicked via open, or used directly
  if (btn.url) {
    const start = parseBotStartUrl(btn.url);
    if (start) {
      return obtainMediaFromBotStart(tgClient, start.bot, start.payload, onStatus);
    }
    // Invite / channel link alone is not a file
    throw new Error(`Button URL is not a file deep-link: ${btn.url}`);
  }

  // Callback buttons: file bots usually DM you (or return a t.me/bot?start= URL).
  // Listen for media from any peer while we click.
  let clickResult = null;
  let clickError = null;
  const media = await waitForPeerMedia(
    tgClient,
    null,
    async () => {
      try {
        clickResult = await message.click({ i: buttonIndex });
      } catch (err) {
        clickError = err;
      }
    },
    { timeoutMs: 22000, acceptForceSub: true, anyPeer: true, sourceChat: message.peerId }
  );

  if (clickError) {
    throw clickError;
  }

  if (clickResult?.url) {
    const start = parseBotStartUrl(clickResult.url);
    if (start) {
      return obtainMediaFromBotStart(tgClient, start.bot, start.payload, onStatus);
    }
    // Some bots return an invite URL in the callback answer
    const joinStatus = await tryJoinInviteOrChannel(tgClient, clickResult.url).catch(() => null);
    if (joinStatus === 'pending') {
      const approved = await waitForPendingApprovals(tgClient, [clickResult.url], onStatus, FORCE_SUB_QUICK_WAIT_MS);
      if (approved && depth < 2) {
        await sleep(1500);
        return obtainMediaFromButton(tgClient, message, buttonIndex, onStatus, depth + 1);
      }
      return {
        ok: false,
        pending: true,
        reason: 'Join request pending approval for required channel. Approve it in Telegram.',
      };
    }
    if (joinStatus === 'joined' && depth < 2) {
      await sleep(1500);
      return obtainMediaFromButton(tgClient, message, buttonIndex, onStatus, depth + 1);
    }
    throw new Error(`Unsupported callback URL: ${clickResult.url}`);
  }

  if (clickResult?.message && /join/i.test(String(clickResult.message))) {
    return { ok: false, reason: String(clickResult.message) };
  }

  if (media && messageHasDownloadableMedia(media)) {
    return { ok: true, message: media };
  }

  if (media && isForceSubMessage(media)) {
    if (onStatus) await onStatus('Joining required channel…');
    const pendingRefs = [];
    let sawPending = false;
    // Click any force-sub callback buttons (e.g. "Request to Join", "Join Channel")
    const forceSubButtons = flattenButtons(media).filter((btn) => {
      if (looksLikeFileButton(btn.text)) return false;
      return /join|updates?\s*channel|request to|subscribe|force|unlock|get file|access/i.test(btn.text || '');
    });
    for (const btn of forceSubButtons) {
      if (btn.url) {
        const status = await tryJoinInviteOrChannel(tgClient, btn.url).catch(() => null);
        if (status === 'pending') {
          sawPending = true;
          pendingRefs.push(btn.url);
        }
      } else if (btn.data != null || btn.className) {
        try {
          await media.click({ i: btn.index });
          console.log(`Clicked force-sub callback button: ${btn.text}`);
        } catch (err) {
          console.warn(`Force-sub button click failed for ${btn.text}: ${err.errorMessage || err.message}`);
        }
      }
    }
    const links = extractLinksFromMessage(media);
    for (const link of links) {
      const status = await tryJoinInviteOrChannel(tgClient, link).catch(() => null);
      if (status === 'pending') {
        sawPending = true;
        pendingRefs.push(link);
      }
    }
    await sleep(2000);

    if (sawPending && pendingRefs.length) {
      const approved = await waitForPendingApprovals(tgClient, pendingRefs, onStatus, FORCE_SUB_QUICK_WAIT_MS);
      if (!approved) {
        // Still waiting on a human approval — re-clicking now only replays the
        // same join gate (and burns the file bot's flood budget). The job's
        // source loop retries pending candidates once the approval lands.
        return {
          ok: false,
          pending: true,
          reason: 'Update-channel join request is pending approval. Approve it in Telegram.',
        };
      }
    }

    if (depth >= 2) {
      return {
        ok: false,
        pending: sawPending,
        reason: sawPending
          ? 'Update-channel join request is pending approval. Approve it in Telegram.'
          : 'Still blocked by force-subscribe after joining.',
      };
    }
    // Re-click after force-sub / approval
    const retryMedia = await waitForPeerMedia(
      tgClient,
      null,
      () => message.click({ i: buttonIndex }),
      { timeoutMs: 22000, acceptForceSub: true, anyPeer: true, sourceChat: message.peerId }
    );
    if (retryMedia && messageHasDownloadableMedia(retryMedia)) {
      return { ok: true, message: retryMedia };
    }
    if (retryMedia && isForceSubMessage(retryMedia) && depth < 2) {
      return obtainMediaFromButton(tgClient, message, buttonIndex, onStatus, depth + 1);
    }
    return {
      ok: false,
      pending: sawPending,
      reason: sawPending
        ? 'Update-channel join request is pending approval. Approve it in Telegram.'
        : 'Still blocked by force-subscribe after joining.',
    };
  }

  // Fallback: newest media in the source group (rare)
  await sleep(1000);
  try {
    const refreshed = await tgClient.getMessages(message.peerId || message.chatId, { limit: 10 });
    for (const msg of refreshed) {
      const age = Date.now() / 1000 - (msg.date || 0);
      if (age <= 30 && messageHasDownloadableMedia(msg)) {
        return { ok: true, message: msg };
      }
    }
  } catch { /* ignore */ }

  return { ok: false, reason: 'Button click did not yield a downloadable file.' };
}

async function obtainMediaFromBotStart(tgClient, botUsername, payload, onStatus) {
  if (onStatus) await onStatus(`Opening @${botUsername}…`);
  const bot = await tgClient.getEntity(botUsername);

  const first = await waitForPeerMedia(
    tgClient,
    bot,
    () => tgClient.sendMessage(bot, { message: `/start ${payload}` }),
    { timeoutMs: 20000, acceptForceSub: true, anyPeer: true }
  );

  if (first && messageHasDownloadableMedia(first)) {
    return { ok: true, message: first };
  }

  if (first && isForceSubMessage(first)) {
    if (onStatus) await onStatus('Joining required update channel…');
    return handleForceSubAndRetry(tgClient, first, bot, payload, onStatus);
  }

  // Fallback: event may have missed the reply — inspect recent bot chat
  try {
    const recent = await tgClient.getMessages(bot, { limit: 8 });
    for (const msg of recent) {
      const age = Date.now() / 1000 - (msg.date || 0);
      if (age > 60) continue;
      if (messageHasDownloadableMedia(msg)) {
        return { ok: true, message: msg };
      }
      if (isForceSubMessage(msg)) {
        if (onStatus) await onStatus('Joining required update channel…');
        return handleForceSubAndRetry(tgClient, msg, bot, payload, onStatus);
      }
    }
  } catch (err) {
    console.warn(`Could not inspect @${botUsername} chat: ${err.message}`);
  }

  return { ok: false, reason: `No file received from @${botUsername}.` };
}

// ---------- Download ----------
/**
 * File bots auto-delete media within ~2 minutes. Forward to Saved Messages
 * immediately so we can download a durable copy.
 */
async function forwardToSavedMessages(tgClient, message, onStatus) {
  if (onStatus) await onStatus('Forwarding file to Saved Messages…');

  let saved = null;

  try {
    if (typeof message.forwardTo === 'function') {
      const result = await message.forwardTo('me');
      saved = Array.isArray(result) ? result[0] : result;
    }
  } catch (err) {
    console.warn(`message.forwardTo failed: ${err.errorMessage || err.message}`);
  }

  if (!messageHasDownloadableMedia(saved)) {
    try {
      const forwarded = await tgClient.forwardMessages('me', { messages: message });
      saved = Array.isArray(forwarded) ? forwarded.find((m) => messageHasDownloadableMedia(m)) || forwarded[0] : forwarded;
    } catch (err) {
      console.warn(`forwardMessages failed: ${err.errorMessage || err.message}`);
    }
  }

  // Some bots set noforwards — copy the media into Saved Messages instead
  if (!messageHasDownloadableMedia(saved) && message.media) {
    try {
      if (onStatus) await onStatus('Copying file into Saved Messages…');
      saved = await tgClient.sendFile('me', {
        file: message.media,
        caption: String(message.message || message.text || '').slice(0, 1000),
        forceDocument: Boolean(message.media.document),
      });
    } catch (err) {
      console.warn(`sendFile to Saved Messages failed: ${err.errorMessage || err.message}`);
    }
  }

  if (!messageHasDownloadableMedia(saved)) {
    // Last resort: pick the newest document in Saved Messages
    try {
      const recent = await tgClient.getMessages('me', { limit: 5 });
      saved = recent.find((m) => messageHasDownloadableMedia(m) && (Date.now() / 1000 - (m.date || 0)) < 60) || null;
    } catch { /* ignore */ }
  }

  if (!messageHasDownloadableMedia(saved)) {
    throw new Error('Could not save the file to Saved Messages before it was deleted.');
  }

  if (onStatus) await onStatus('Saved. Starting high-speed download…');
  console.log(`Forwarded media to Saved Messages as message ${saved.id}`);
  return saved;
}

const CHUNK_TIMEOUT_MS = 60 * 1000;

/**
 * Parallel chunk download (Telegram Desktop-style).
 * Current GramJS downloadMedia is sequential and leaves a lot of bandwidth unused.
 */
async function downloadDocumentParallel(tgClient, document, destPath, {
  workers = DOWNLOAD_WORKERS,
  partSizeKb = DOWNLOAD_PART_KB,
  progressCallback,
  shouldCancel,
} = {}) {
  const fileSize = Number(document.size);
  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    throw new Error('Unknown file size — cannot use fast download.');
  }

  const partSize = Math.floor(partSizeKb) * 1024;
  if (partSize % 4096 !== 0) {
    throw new Error('Download part size must be divisible by 4096.');
  }

  const location = new Api.InputDocumentFileLocation({
    id: document.id,
    accessHash: document.accessHash,
    fileReference: document.fileReference,
    thumbSize: '',
  });

  let dcId = Number(document.dcId) || undefined;
  let sender = await tgClient.getSender(dcId);
  const totalParts = Math.ceil(fileSize / partSize);
  const workerCount = Math.min(Math.max(1, workers), totalParts);

  console.log(
    `Fast download: ${(fileSize / 1024 / 1024).toFixed(1)} MB, `
    + `${workerCount} workers × ${partSizeKb}KB chunks (${totalParts} parts)`,
  );

  const fh = await fsp.open(destPath, 'w');
  let nextPart = 0;
  let downloaded = 0;
  let lastProgressAt = 0;
  let lastPct = -1;

  const reportProgress = async (force = false) => {
    if (!progressCallback) return;
    const pct = Math.min(100, Math.round((downloaded / fileSize) * 100));
    const now = Date.now();
    if (!force && pct < 100 && pct === lastPct && now - lastProgressAt < 500) return;
    lastProgressAt = now;
    lastPct = pct;
    try {
      await progressCallback(downloaded, fileSize);
    } catch {
      /* ignore UI update errors */
    }
  };

  const fetchPart = async (offset) => {
    for (let attempt = 0; attempt < 6; attempt++) {
      if (shouldCancel?.()) {
        const err = new Error('DOWNLOAD_CANCELLED');
        err.code = 'DOWNLOAD_CANCELLED';
        throw err;
      }
      try {
        sender = await tgClient.getSender(sender.dcId || dcId);
        // A dropped connection leaves invoke() waiting forever: the job sat at
        // "Downloading… 100%" with one chunk outstanding. Time out and retry instead.
        const result = await withTimeout(tgClient.invokeWithSender(
          new Api.upload.GetFile({
            location,
            offset: bigInt(offset),
            limit: partSize,
          }),
          sender,
        ), CHUNK_TIMEOUT_MS, 'Chunk download');
        if (result?.className === 'upload.FileCdnRedirect' || result?.constructor?.name === 'FileCdnRedirect') {
          throw new Error('CDN redirect is not supported for this Telegram file.');
        }
        return result.bytes;
      } catch (err) {
        if (err?.code === 'DOWNLOAD_CANCELLED') throw err;
        if (err instanceof FileMigrateError || err?.newDc != null) {
          dcId = Number(err.newDc) || dcId;
          sender = await tgClient.getSender(dcId);
          continue;
        }
        const msg = String(err?.errorMessage || err?.message || '');
        if (/TIMEOUT|timed out|not connected/i.test(msg)) {
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
          // connect() pings the client and rebuilds it if the connection died.
          try { tgClient = await connect(); } catch { /* next attempt retries */ }
          continue;
        }
        const flood = msg.match(/FLOOD_WAIT_(\d+)/i);
        if (flood) {
          await new Promise((r) => setTimeout(r, ((Number(flood[1]) || 5) + 1) * 1000));
          continue;
        }
        if (attempt >= 5) throw err;
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }
    throw new Error(`Failed to download chunk at offset ${offset}`);
  };

  try {
    await fh.truncate(fileSize);

    const worker = async () => {
      while (true) {
        const i = nextPart++;
        if (i >= totalParts) return;
        if (shouldCancel?.()) {
          const err = new Error('DOWNLOAD_CANCELLED');
          err.code = 'DOWNLOAD_CANCELLED';
          throw err;
        }
        const offset = i * partSize;
        const bytes = await fetchPart(offset);
        const need = Math.min(bytes.length, fileSize - offset);
        if (need > 0) {
          await fh.write(bytes, 0, need, offset);
          downloaded += need;
          await reportProgress(false);
        }
      }
    };

    await Promise.all(Array.from({ length: workerCount }, () => worker()));
    await reportProgress(true);
  } finally {
    await fh.close().catch(() => {});
  }
}

async function downloadMediaToFolder(message, jobId, downloadFolder) {
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return;

  await updateJob(jobId, {
    state: JOB_STATES.DOWNLOADING,
    progress: 0,
    status: 'Forwarding file to Saved Messages…',
  });

  let destPath = null;

  try {
    const tgClient = await connect();
    // Always persist to Saved Messages first — bots erase the original quickly
    const savedMessage = await forwardToSavedMessages(
      tgClient,
      message,
      (status) => updateJob(jobId, { status })
    );

    let filename = getDocumentFileName(savedMessage) || getDocumentFileName(message);
    if (!filename) {
      const ext = savedMessage.media?.document?.mimeType?.includes('video') ? '.mp4' : '.bin';
      filename = `${job.movieName.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_')}${ext}`;
    }
    filename = filename.replace(/[<>:"/\\|?*]/g, '_');

    // Episodes live in "<Show>/Season NN/" so the library can group them into one
    // show tile; the filename always carries SxxExx so the server can parse it.
    let targetDir = downloadFolder;
    if (job.mediaType === 'webseries' && job.season != null) {
      const showName = String(job.title || job.movieName || 'Series')
        .replace(/[<>:"/\\|?*]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());
      // jobDownloadFolder() already points season jobs at "<root>/<Show>"; only add
      // the season folder then, otherwise build the whole "<Show>/Season NN" path.
      const alreadyInShowDir = path.basename(downloadFolder).toLowerCase() === showName.toLowerCase();
      targetDir = alreadyInShowDir
        ? path.join(downloadFolder, `Season ${pad2(job.season)}`)
        : path.join(downloadFolder, showName, `Season ${pad2(job.season)}`);
      const hasEpisodeTag = /\bS\d{1,2}[ ._-]?E\d{1,3}\b|\b\d{1,2}x\d{2,3}\b/i.test(filename);
      if (!hasEpisodeTag && job.episode != null) {
        filename = `${showName} S${pad2(job.season)}E${pad2(job.episode)} - ${filename}`;
      }
    } else if (job.mediaType !== 'webseries') {
      filename = movieFileName(job, filename);
    }
    await fsp.mkdir(targetDir, { recursive: true });
    destPath = path.join(targetDir, filename);

    // Track this path so the email watcher skips partial files.
    activeDownloadPaths.add(destPath);

    await updateJob(jobId, { status: 'Downloading at full speed…', progress: 0 });

    const document = savedMessage.media?.document;
    // A full drive used to leave a 0-byte file that the library then listed as a movie.
    await assertDownloadDiskSpace(targetDir, Number(document?.size) || 0);
    const shouldCancel = () => {
      const current = jobs.find((j) => j.id === jobId);
      return Boolean(current && current.state === JOB_STATES.CANCELLED);
    };
    const onProgress = (received, total) => {
      const pct = total > 0 ? Math.round((Number(received) / Number(total)) * 100) : 0;
      return updateJob(jobId, { progress: pct, status: `Downloading… ${pct}%` });
    };

    if (document && Number(document.size) > 0) {
      try {
        await downloadDocumentParallel(tgClient, document, destPath, {
          progressCallback: onProgress,
          shouldCancel,
        });
      } catch (err) {
        if (err?.code === 'DOWNLOAD_CANCELLED') throw err;
        console.warn(`Fast download failed (${err.message}); falling back to GramJS downloadMedia…`);
        await updateJob(jobId, { status: 'Retrying download…', progress: 0 });
        try { await fsp.unlink(destPath); } catch { /* ignore */ }
        const result = await tgClient.downloadMedia(savedMessage, {
          outputFile: destPath,
          progressCallback: (received, total) => {
            onProgress(received, total).catch(() => {});
          },
        });
        if (!result && !fs.existsSync(destPath)) {
          throw new Error('No downloadable media found in the message.');
        }
      }
    } else {
      const result = await tgClient.downloadMedia(savedMessage, {
        outputFile: destPath,
        progressCallback: (received, total) => {
          onProgress(received, total).catch(() => {});
        },
      });
      if (!result && !fs.existsSync(destPath)) {
        throw new Error('No downloadable media found in the message.');
      }
    }

    // Check if the job was cancelled while downloading
    const current = jobs.find((j) => j.id === jobId);
    if (current && current.state === JOB_STATES.CANCELLED) {
      try { await fsp.unlink(destPath); } catch { /* ignore */ }
      activeDownloadPaths.delete(destPath);
      return null;
    }

    // Release names lie: an untagged "original" turned out to be a Kannada dub. When
    // the job asked for a language, check the audio streams and reject the file so
    // the caller moves on to the next candidate instead of shipping the wrong dub.
    if (job && job.language) {
      await updateJob(jobId, { status: `Checking audio language (${job.language})…` });
      const check = await audioMatchesLanguage(destPath, job.language);
      if (!check.ok) {
        const found = check.langs.filter(Boolean).join(', ') || 'unknown';
        try { await fsp.unlink(destPath); } catch { /* ignore */ }
        activeDownloadPaths.delete(destPath);
        const err = new Error(`Audio is ${found}, not ${job.language} — skipped`);
        err.code = 'WRONG_LANGUAGE';
        throw err;
      }
    }

    await updateJob(jobId, {
      state: JOB_STATES.COMPLETED,
      progress: 100,
      status: `Downloaded to ${destPath}`,
      filePath: destPath,
      fileName: filename,
      completedAt: new Date().toISOString(),
      error: undefined, // a retried download must not keep the failed attempt's error
    });

    activeDownloadPaths.delete(destPath);
    console.log(`Movie downloaded: ${destPath}`);

    if (onDownloadComplete) {
      try { await onDownloadComplete(destPath, jobs.find((j) => j.id === jobId)); } catch (err) { console.warn(`Download-complete callback failed: ${err.message}`); }
    }

    return destPath;
  } catch (err) {
    if (destPath) {
      activeDownloadPaths.delete(destPath);
      try { await fsp.unlink(destPath); } catch { /* ignore */ }
    }
    const current = jobs.find((j) => j.id === jobId);
    if (err?.code === 'WRONG_LANGUAGE') {
      console.warn(`${err.message} (${path.basename(destPath || '')})`);
      await updateJob(jobId, { state: JOB_STATES.SEARCHING, status: `${err.message}. Trying the next file…`, progress: 0 });
      throw err;
    }
    if ((current && current.state === JOB_STATES.CANCELLED) || err?.code === 'DOWNLOAD_CANCELLED') {
      await updateJob(jobId, {
        state: JOB_STATES.CANCELLED,
        status: 'Download cancelled.',
        progress: 0,
        cancelledAt: new Date().toISOString(),
      });
      return null;
    }
    await updateJob(jobId, {
      state: JOB_STATES.FAILED,
      status: `Download failed: ${err.message}`,
      error: err.message,
    });
    throw err;
  }
}

// Headroom kept after a download so the server can still write its own state files.
const DOWNLOAD_MIN_FREE = 2 * 1024 ** 3;
async function assertDownloadDiskSpace(dir, fileBytes) {
  let free;
  try {
    const st = await fsp.statfs(dir);
    free = st.bavail * st.bsize;
  } catch { return; }
  if (free < fileBytes + DOWNLOAD_MIN_FREE) {
    const gb = (n) => (n / 1024 ** 3).toFixed(1);
    throw new Error(`Not enough disk space: ${gb(free)} GB free, this file needs ${gb(fileBytes)} GB plus ${gb(DOWNLOAD_MIN_FREE)} GB headroom.`);
  }
}

async function tryNavigateTextLinks(tgClient, message, job, downloadFolder) {
  const links = extractLinksFromMessage(message);
  if (!links.length) return false;

  await updateJob(job.id, {
    state: JOB_STATES.OPENING_LINK,
    status: `Opening link: ${links[0]}`,
    links,
  });

  for (const link of links) {
    const start = parseBotStartUrl(link);
    if (start) {
      const got = await obtainMediaFromBotStart(
        tgClient,
        start.bot,
        start.payload,
        (status) => updateJob(job.id, { status })
      );
      if (got.ok) {
        await downloadMediaToFolder(got.message, job.id, downloadFolder);
        return true;
      }
      continue;
    }

    const channelName = extractChannelFromLink(link);
    if (!channelName || channelName.startsWith('+')) {
      // Private invite — try joining then continue
      try {
        const status = await tryJoinInviteOrChannel(tgClient, link);
        if (status === 'pending') {
          console.warn(`Invite pending for ${link}`);
        }
      } catch (err) {
        console.warn(`Could not join ${link}: ${err.message}`);
      }
      continue;
    }

    try {
      const targetEntity = await tgClient.getEntity(channelName);
      let targetMessages = await tgClient.getMessages(targetEntity, { limit: 30 });
      // Pick the highest-quality matching media, not just the first one.
      let best = null;
      let bestScore = 0;
      for (const msg of targetMessages) {
        if (messageHasDownloadableMedia(msg)) {
          const s = scoreMessage(msg, job.title || job.movieName);
          if (s > bestScore) {
            bestScore = s;
            best = msg;
          }
        }
      }
      if (best) {
        await downloadMediaToFolder(best, job.id, downloadFolder);
        return true;
      }

      await updateJob(job.id, {
        state: JOB_STATES.JOINING_CHANNEL,
        status: `Joining ${channelName}…`,
      });
      try {
        await tgClient.invoke(new Api.channels.JoinChannel({ channel: targetEntity }));
      } catch (joinErr) {
        const code = joinErr.errorMessage || joinErr.message || '';
        if (!/USER_ALREADY_PARTICIPANT|ALREADY_PARTICIPANT/i.test(code)) {
          console.warn(`Join ${channelName}: ${code}`);
        }
      }

      targetMessages = await tgClient.getMessages(targetEntity, {
        limit: 50,
        search: jobSearchQuery(job),
      });
      best = null;
      bestScore = 0;
      for (const msg of targetMessages) {
        if (messageHasDownloadableMedia(msg)) {
          const s = scoreMessage(msg, job.title || job.movieName);
          if (s > bestScore) {
            bestScore = s;
            best = msg;
          }
        }
      }
      if (best) {
        await downloadMediaToFolder(best, job.id, downloadFolder);
        return true;
      }
    } catch (err) {
      console.warn(`Link navigation failed for ${link}: ${err.message}`);
    }
  }
  return false;
}

// ---------- Main job execution ----------
function applyJobScoreContext(job) {
  setScoreContext({
    mediaType: job.mediaType || 'movie',
    quality: job.quality || 'Best',
    season: job.season != null ? job.season : null,
    episode: job.episode != null ? job.episode : null,
    // "Title (2026)" lets scoreMessage award its year bonus, so a picked film beats
    // a same-named remake without putting the year into the bot query itself.
    matchTitle: job.year && job.title ? `${job.title} (${job.year})` : (job.title || job.matchTitle || job.movieName),
    language: job.language || '',
    year: job.mediaType === 'webseries' ? null : (job.year || null),
  });
}

function jobSearchQuery(job) {
  if (job.mediaType === 'webseries' && job.title && job.season != null && job.episode != null) {
    return buildSearchQuery({
      title: job.title,
      mediaType: 'webseries',
      quality: job.quality,
      season: job.season,
      episode: job.episode,
      downloadAllEpisodes: false,
    });
  }
  return String(job.searchQuery || job.movieName || '').trim();
}

/** Results that can actually produce a file (a bot file button or direct media). */
function hasDownloadableResult(results) {
  return (results || []).some((r) => r.kind === 'button' || r.kind === 'media' || r.hasMedia);
}

/**
 * A per-episode search that found no file falls back to the season query, which
 * the discover step already proved returns the whole season as "[S01E03] …"
 * buttons. Keep only the buttons for the wanted episode.
 */
async function searchEpisodeViaSeason(job, searchOpts, timeoutMs) {
  const seasonQuery = buildSearchQuery({
    title: job.title,
    mediaType: 'webseries',
    quality: job.quality,
    season: job.season,
    episode: null,
    downloadAllEpisodes: true,
  });
  await updateJob(job.id, { status: `No direct hit — searching season "${seasonQuery}" for E${pad2(job.episode)}…` });
  const found = await withTimeout(searchMovie(seasonQuery, searchOpts), timeoutMs, 'Telegram search')
    .catch((err) => { console.warn(`Season fallback search failed for "${seasonQuery}": ${err.message}`); return []; });
  const wanted = Number(job.episode);
  return found.filter((r) => {
    if (!(r.kind === 'button' || r.kind === 'media' || r.hasMedia)) return false;
    const text = `${r.buttonText || ''}
${r.text || ''}
${r.fileName || ''}`;
    return parseEpisodeNumber(text, job.season, { strict: true }) === wanted;
  });
}

function jobDownloadFolder(job, config) {
  if (job.downloadFolder) return job.downloadFolder;
  const root = config.downloadFolder || 'D:\\Movies';
  if (job.mediaType === 'webseries' && job.title) {
    // Title-cased so the library folder reads "True Detective", not what was typed.
    return path.join(root, sanitizeFolderName(String(job.title).replace(/\b\w/g, (c) => c.toUpperCase())));
  }
  return root;
}

/**
 * From season search results, pick the best candidate per episode number.
 * Only accepts high-confidence season+episode patterns (S01E02, 1x02, …).
 */
function pickBestEpisodeCandidates(results, season) {
  const bestByEpisode = new Map();
  for (const r of results) {
    const text = `${r.buttonText || ''}\n${r.text || ''}`;
    const ep = parseEpisodeNumber(text, season, { strict: true });
    if (ep == null || ep < 1 || ep > 60) continue;
    const prev = bestByEpisode.get(ep);
    if (!prev || (r.score || 0) > (prev.score || 0)) {
      bestByEpisode.set(ep, { ...r, episode: ep });
    }
  }
  return bestByEpisode;
}

/**
 * Build an ordered E01..Emax list so downloads always run in episode order.
 * Gaps missing from the season search still get their own per-episode search job.
 */
function buildOrderedEpisodePlan(bestByEpisode) {
  const found = [...bestByEpisode.keys()].filter((ep) => Number.isInteger(ep) && ep >= 1);
  if (!found.length) return [];
  // One or two mislabeled hits (an "E42" in a 24-episode season) would fabricate a
  // long tail of phantom episode jobs. Ignore a tiny island of episode numbers
  // sitting far above the rest of the found range.
  const sorted = [...found].sort((a, b) => a - b);
  for (let i = sorted.length - 1; i > 0; i--) {
    if (sorted[i] - sorted[i - 1] > 8) {
      const islandSize = sorted.length - i;
      if (islandSize <= 2) sorted.length = i;
      break;
    }
  }
  const maxEp = Math.min(60, sorted[sorted.length - 1]);
  const plan = [];
  for (let ep = 1; ep <= maxEp; ep += 1) {
    const hit = bestByEpisode.get(ep) || null;
    plan.push({
      episode: ep,
      preferredResult: hit
        ? {
            kind: hit.kind,
            channel: hit.channel,
            channelTitle: hit.channelTitle,
            messageId: hit.messageId,
            buttonIndex: hit.buttonIndex,
            buttonText: hit.buttonText,
            text: hit.text,
            score: hit.score,
          }
        : null,
    });
  }
  return plan;
}

async function enqueueEpisodeJobsFromDiscover(parentJob, plan) {
  const created = [];
  // Place the whole season block after any unrelated queued jobs, in E01..Emax order.
  let order = nextQueueOrder();
  for (const item of plan) {
    const episode = item.episode;
    const label = formatEpisodeLabel(parentJob.title, parentJob.season, episode);
    const searchQuery = buildSearchQuery({
      title: parentJob.title,
      mediaType: 'webseries',
      season: parentJob.season,
      episode,
      downloadAllEpisodes: false,
    });
    const child = {
      id: require('node:crypto').randomUUID(),
      movieName: label,
      title: parentJob.title,
      mediaType: 'webseries',
      quality: parentJob.quality || 'Best',
      season: parentJob.season,
      episode,
      downloadAllEpisodes: false,
      language: parentJob.language || '',
      searchQuery,
      downloadFolder: parentJob.downloadFolder,
      jobKind: 'download',
      parentJobId: parentJob.id,
      addedBy: parentJob.addedBy || '',
      preferredResult: item.preferredResult || undefined,
      state: JOB_STATES.QUEUED,
      status: 'Queued…',
      progress: 0,
      queueOrder: order,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    order += 1;
    jobs.push(child);
    created.push(child);
  }
  await refreshQueueStatuses();
  await saveJobs();
  emitJobs();
  return created;
}

async function executeDiscoverJob(job) {
  const config = getTelegramConfig();
  await connect();
  applyJobScoreContext(job);

  const query = jobSearchQuery(job);
  await updateJob(job.id, { state: JOB_STATES.SEARCHING, status: `Searching season: "${query}"…` });

  const results = await withTimeout(searchMovie(query, {
    mediaType: 'webseries',
    quality: job.quality || 'Best',
    season: job.season,
    episode: null,
    title: job.title,
    matchTitle: job.title,
    language: job.language || '',
  }), 3 * 60 * 1000, 'Telegram search').catch(async (err) => {
    if (/timed out/.test(err.message)) await dropClient();
    throw err;
  });

  if (!results.length) {
    await updateJob(job.id, {
      state: JOB_STATES.FAILED,
      status: `No results found for "${query}" in configured channels.`,
      error: 'No results found',
    });
    return;
  }

  await updateJob(job.id, {
    state: JOB_STATES.FOUND_LINKS,
    status: `Found ${results.length} result(s). Building E01… queue…`,
    results: results.slice(0, 40),
  });

  const bestByEpisode = pickBestEpisodeCandidates(results, job.season);
  const plan = buildOrderedEpisodePlan(bestByEpisode);
  if (!plan.length) {
    await updateJob(job.id, {
      state: JOB_STATES.FAILED,
      status: `Found results for "${query}", but could not identify episode numbers.`,
      error: 'No parseable episodes',
      results: results.slice(0, 40),
    });
    return;
  }

  // Ensure series folder exists before queuing downloads
  const destFolder = jobDownloadFolder(job, config);
  await fsp.mkdir(destFolder, { recursive: true });
  await updateJob(job.id, { downloadFolder: destFolder });

  const children = await enqueueEpisodeJobsFromDiscover(
    { ...job, downloadFolder: destFolder },
    plan
  );

  const maxEp = plan[plan.length - 1].episode;
  await updateJob(job.id, {
    state: JOB_STATES.COMPLETED,
    progress: 100,
    status: `Queued ${children.length} episode(s) in order (E01–E${pad2(maxEp)}) for ${job.title} S${pad2(job.season)}`,
    completedAt: new Date().toISOString(),
    episodeCount: children.length,
    childJobIds: children.map((c) => c.id),
  });
}

async function executeJob(job) {
  try {
    if (job.jobKind === 'discover') {
      await executeDiscoverJob(job);
      return;
    }

    const config = getTelegramConfig();
    const tgClient = await connect();
    applyJobScoreContext(job);

    const query = jobSearchQuery(job);
    const downloadFolder = jobDownloadFolder(job, config);
    if (job.mediaType === 'webseries') {
      await fsp.mkdir(downloadFolder, { recursive: true });
    }
    await updateJob(job.id, {
      downloadFolder,
      state: JOB_STATES.SEARCHING,
      status: `Searching for "${query}"…`,
    });

    const searchOpts = {
      mediaType: job.mediaType || 'movie',
      quality: job.quality || 'Best',
      season: job.season != null ? job.season : null,
      episode: job.episode != null ? job.episode : null,
      title: job.title,
      matchTitle: job.title || query,
      language: job.language || '',
      year: job.mediaType === 'webseries' ? null : (job.year || null),
    };
    // A connection that dies mid-search leaves Telegram calls pending forever, so
    // cap the search and retry once on a fresh connection before giving up.
    const SEARCH_TIMEOUT_MS = 3 * 60 * 1000;
    let results;
    // "Best" = 1080p BluRay. Filter bots only list their first page, so a bare
    // "rrr telugu" returned 720p rips; ask for 1080p and let scoring pick BluRay.
    const wantsBest1080 = searchOpts.mediaType === 'movie' && searchOpts.quality === 'Best'
      && !/\b(480p|720p|1080p|1440p|2160p|4k)\b/i.test(query);
    if (wantsBest1080) {
      const bestQuery = `${query} 1080p`;
      await updateJob(job.id, { status: `Searching for "${bestQuery}"…` });
      const found = await withTimeout(searchMovie(bestQuery, searchOpts), SEARCH_TIMEOUT_MS, 'Telegram search')
        .catch((err) => { console.warn(`1080p search failed for "${query}": ${err.message}`); return []; });
      if (found.some((r) => /1080p/i.test(`${r.text || ''} ${r.buttonText || ''} ${r.fileName || ''}`))) results = found;
      else await updateJob(job.id, { status: `No 1080p copy — searching for "${query}"…` });
    }
    // "… S01E03 telugu" only returns files that say so in their name; the plain
    // query (below) is the fallback when no source tags the language.
    if (!results && job.mediaType === 'webseries' && job.language) {
      const langQuery = `${query} ${job.language}`;
      await updateJob(job.id, { status: `Searching for "${langQuery}"…` });
      const found = await withTimeout(searchMovie(langQuery, searchOpts), SEARCH_TIMEOUT_MS, 'Telegram search')
        .catch((err) => { console.warn(`Language search failed for "${langQuery}": ${err.message}`); return []; });
      if (hasDownloadableResult(found)) results = found;
      else await updateJob(job.id, { status: `No file tagged ${job.language} — searching for "${query}"…` });
    }
    if (!results) {
      try {
        results = await withTimeout(searchMovie(query, searchOpts), SEARCH_TIMEOUT_MS, 'Telegram search');
      } catch (err) {
        if (!/timed out/.test(err.message)) throw err;
        console.warn(`${err.message} for "${query}" — reconnecting and retrying once.`);
        await dropClient();
        const cur = jobs.find((j) => j.id === job.id);
        if (cur && cur.state === JOB_STATES.CANCELLED) return;
        await updateJob(job.id, { status: `Reconnecting to Telegram — searching for "${query}" again…` });
        results = await withTimeout(searchMovie(query, searchOpts), SEARCH_TIMEOUT_MS, 'Telegram search');
      }
    }
    const isEpisodeJob = job.mediaType === 'webseries' && job.season != null && job.episode != null;
    if (isEpisodeJob && !hasDownloadableResult(results)) {
      const viaSeason = await searchEpisodeViaSeason(job, searchOpts, SEARCH_TIMEOUT_MS);
      if (viaSeason.length) results = viaSeason;
    }
    if (!results.length || (isEpisodeJob && !hasDownloadableResult(results))) {
      await updateJob(job.id, {
        state: JOB_STATES.FAILED,
        status: `No results found for "${query}" in configured channels.`,
        error: 'No results found',
      });
      return;
    }

    await updateJob(job.id, {
      state: JOB_STATES.FOUND_LINKS,
      status: `Found ${results.length} result(s). Trying best matches…`,
      results: results.slice(0, 15),
    });

    // Rank by score (quality + source) first; a direct file only breaks ties. Sorting
    // media first let a 720p attachment beat a 1080p BluRay button. Failed buttons
    // fall through to the next attempt anyway.
    const ranked = [...results].sort((a, b) => {
      const mediaRank = (r) => (r.kind === 'media' || r.hasMedia ? 3 : r.kind === 'button' ? 2 : 0);
      return b.score - a.score || mediaRank(b) - mediaRank(a) || (b.date || '').localeCompare(a.date || '');
    });

    // Prefer a discover-picked candidate first when present
    const attempts = [];
    if (job.preferredResult && job.preferredResult.messageId != null) {
      const pref = ranked.find((r) => (
        r.channel === job.preferredResult.channel
        && r.messageId === job.preferredResult.messageId
        && (job.preferredResult.buttonIndex == null || r.buttonIndex === job.preferredResult.buttonIndex)
      )) || job.preferredResult;
      attempts.push(pref);
    }

    const seenMsg = new Set();
    const maxPrimary = job.mediaType === 'webseries' ? 12 : 8;
    for (const r of ranked) {
      const key = `${r.channel}:${r.messageId}:${r.buttonIndex ?? ''}`;
      if (attempts.some((a) => `${a.channel}:${a.messageId}:${a.buttonIndex ?? ''}` === key)) continue;
      // Allow multiple buttons from the same reply (different qualities), but
      // still prefer exploring other bots/messages first for variety.
      if (r.kind === 'button' && seenMsg.has(`${r.channel}:${r.messageId}`) && attempts.length < 4) {
        // defer same-message extras until we've sampled other sources
        continue;
      }
      if (r.kind === 'button') seenMsg.add(`${r.channel}:${r.messageId}`);
      attempts.push(r);
      if (attempts.length >= maxPrimary) break;
    }
    // Fill remaining slots with next-best buttons (other qualities / same bots)
    for (const r of ranked) {
      if (attempts.length >= 20) break;
      if (attempts.includes(r)) continue;
      const key = `${r.channel}:${r.messageId}:${r.buttonIndex ?? ''}`;
      if (attempts.some((a) => `${a.channel}:${a.messageId}:${a.buttonIndex ?? ''}` === key)) continue;
      attempts.push(r);
    }

    const errors = [];
    const messageCache = new Map();
    const skipMessageIds = new Set(); // reply messages whose bot is force-sub locked
    let pendingCandidate = null;
    const refreshCandidate = makeFilterBotRefresher(tgClient, (status) => updateJob(job.id, { status }));
    const isDeletedMessageError = (err) => /MESSAGE_ID_INVALID|message not found|Button index \d+ not found/i.test(err?.message || '');

    async function loadMessage(channel, messageId) {
      const key = `${channel}:${messageId}`;
      if (messageCache.has(key)) return messageCache.get(key);
      const entity = await resolveChannelEntity(tgClient, channel);
      const messages = await tgClient.getMessages(entity, { ids: messageId });
      const message = messages[0] || null;
      messageCache.set(key, message);
      return message;
    }

    const FLOOD_MAX_WAIT_MS = 25 * 60 * 1000;
    for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) {
      // Every source needed a channel join and Telegram is rate-limiting joins.
      // Waiting here (instead of failing E01, E02, … one after another) keeps the
      // season download hands-free.
      const waitMs = inviteImportBlockedMs();
      if (waitMs <= 0 || waitMs > FLOOD_MAX_WAIT_MS) break;
      const until = Date.now() + waitMs + 3000;
      while (Date.now() < until) {
        const cur = jobs.find((j) => j.id === job.id);
        if (cur && cur.state === JOB_STATES.CANCELLED) return;
        const left = Math.ceil((until - Date.now()) / 1000);
        await updateJob(job.id, {
          state: JOB_STATES.JOINING_CHANNEL,
          status: `Telegram is rate-limiting channel joins — retrying in ${Math.floor(left / 60)}m ${left % 60}s…`,
        });
        await sleep(Math.min(10_000, Math.max(1000, until - Date.now())));
      }
      // Filter-bot result messages auto-delete within minutes, so the candidates we
      // hold are stale (MESSAGE_ID_INVALID). Put the job back at the front of the
      // queue so it runs a fresh search now that joins are allowed again.
      await updateJob(job.id, {
        state: JOB_STATES.QUEUED,
        status: 'Cooldown over — searching again…',
        progress: 0,
        queueOrder: -1,
        selectedResult: undefined,
        error: undefined,
      });
      return;
    }
    for (let candidate of attempts) {
      // Stop if the job was cancelled while searching / opening links.
      const currentJob = jobs.find((j) => j.id === job.id);
      if (currentJob && currentJob.state === JOB_STATES.CANCELLED) {
        return;
      }

      let msgKey = `${candidate.channel}:${candidate.messageId}`;
      if (skipMessageIds.has(msgKey)) continue;

      await updateJob(job.id, {
        selectedResult: candidate,
        status: candidate.kind === 'button'
          ? `Trying file: ${(candidate.buttonText || candidate.text || '').slice(0, 80)}`
          : `Trying result from ${candidate.channelTitle || candidate.channel}…`,
      });

      let message = await loadMessage(candidate.channel, candidate.messageId);
      let refreshed = false;
      if (!message) {
        // Filter-bot reply auto-deleted while we were still searching other channels.
        const again = await refreshCandidate(candidate).catch((err) => {
          console.warn(`Refresh of expired result failed: ${err.message}`);
          return null;
        });
        if (!again) {
          errors.push(candidate.query ? 'Result expired before download' : 'Message not found');
          continue;
        }
        candidate = again.candidate;
        message = again.message;
        refreshed = true;
        msgKey = `${candidate.channel}:${candidate.messageId}`;
        messageCache.set(msgKey, message);
        await updateJob(job.id, { selectedResult: candidate });
      }

      if (messageHasDownloadableMedia(message)) {
        await updateJob(job.id, {
          state: JOB_STATES.DOWNLOADING,
          status: 'Direct media found. Downloading…',
        });
        try {
          await downloadMediaToFolder(message, job.id, downloadFolder);
          return;
        } catch (err) {
          if (err?.code !== 'WRONG_LANGUAGE') throw err;
          errors.push(err.message);
          continue;
        }
      }

      if (candidate.kind === 'button' && candidate.buttonIndex != null) {
        try {
          await updateJob(job.id, { state: JOB_STATES.OPENING_LINK });
          let got;
          try {
            got = await obtainMediaFromButton(
              tgClient,
              message,
              candidate.buttonIndex,
              (status) => updateJob(job.id, { status })
            );
          } catch (clickErr) {
            // Reply vanished between loading it and clicking: re-ask the bot once.
            if (refreshed || !isDeletedMessageError(clickErr)) throw clickErr;
            const again = await refreshCandidate(candidate);
            if (!again) throw clickErr;
            candidate = again.candidate;
            message = again.message;
            refreshed = true;
            msgKey = `${candidate.channel}:${candidate.messageId}`;
            await updateJob(job.id, { selectedResult: candidate });
            got = await obtainMediaFromButton(
              tgClient,
              message,
              candidate.buttonIndex,
              (status) => updateJob(job.id, { status })
            );
          }
          if (got.ok && got.message) {
            await downloadMediaToFolder(got.message, job.id, downloadFolder);
            return;
          }
          const reason = got.reason || 'Button did not yield a file';
          errors.push(reason);
          console.warn(`Button attempt failed: ${reason}`);
          // If this bot is stuck behind force-sub, skip sibling buttons from the same reply
          // and remember it so we can retry after trying other sources.
          if (/force-subscribe|join request pending|could not join required|update-channel join request/i.test(reason)) {
            skipMessageIds.add(msgKey);
            if (got.pending || /pending approval/i.test(reason)) {
              pendingCandidate = pendingCandidate || { candidate, message, reason };
            }
          }
          continue;
        } catch (err) {
          errors.push(err.message);
          console.warn(`Button attempt error: ${err.message}`);
          continue;
        }
      }

      try {
        const ok = await tryNavigateTextLinks(tgClient, message, job, downloadFolder);
        if (ok) return;
      } catch (err) {
        errors.push(err.message);
      }
    }

    if (pass === 0 && inviteImportBlockedMs() <= 0) break; // not flood-blocked: no point retrying
    }

    // Last resort: if every source needed a pending join approval, wait once more
    // then retry the first pending candidate (user may have approved mid-loop).
    if (pendingCandidate) {
      await updateJob(job.id, {
        state: JOB_STATES.JOINING_CHANNEL,
        status: 'All sources need channel approval. Waiting for Telegram approval…',
      });
      const approved = await waitForPendingApprovals(
        tgClient,
        listPendingJoinKeys(),
        (status) => updateJob(job.id, { status })
      );
      if (approved) {
        try {
          await updateJob(job.id, { state: JOB_STATES.OPENING_LINK, status: 'Retrying after channel approval…' });
          const got = await obtainMediaFromButton(
            tgClient,
            pendingCandidate.message,
            pendingCandidate.candidate.buttonIndex,
            (status) => updateJob(job.id, { status })
          );
          if (got.ok && got.message) {
            await downloadMediaToFolder(got.message, job.id, downloadFolder);
            return;
          }
          if (got.reason) errors.push(got.reason);
        } catch (err) {
          errors.push(err.message);
        }
      }
    }

    // Blocked on a human approving the update-channel join: requeue and idle the
    // queue rather than failing this (and then every following) episode.
    const currentJob = jobs.find((j) => j.id === job.id);
    if (pendingCandidate && currentJob && currentJob.state !== JOB_STATES.CANCELLED) {
      const deferrals = (Number(currentJob.approvalDeferrals) || 0) + 1;
      if (deferrals <= MAX_APPROVAL_DEFERRALS) {
        approvalHoldUntil = Date.now() + APPROVAL_HOLD_MS;
        await updateJob(job.id, {
          state: JOB_STATES.QUEUED,
          approvalDeferrals: deferrals,
          queueOrder: nextQueueOrder(),
          progress: 0,
          status: `Waiting for the update channel to approve the join request — retrying automatically (${deferrals}/${MAX_APPROVAL_DEFERRALS}).`,
          error: '',
        });
        return;
      }
      errors.push('Gave up waiting for the update-channel join approval — approve it in Telegram, then Retry.');
    }

    const detail = errors.filter(Boolean).slice(0, 3).join(' | ') || 'No downloadable file found';
    await updateJob(job.id, {
      state: JOB_STATES.FAILED,
      status: `Could not download "${query}". ${detail}`,
      error: detail,
      selectedResult: attempts[0],
    });
  } catch (err) {
    const current = jobs.find((j) => j.id === job.id);
    if (current && current.state === JOB_STATES.CANCELLED) {
      return;
    }
    console.error(`Job ${job.id} failed:`, err);
    await updateJob(job.id, {
      state: JOB_STATES.FAILED,
      status: `Failed: ${err.message}`,
      error: err.message,
    });
  }
}

// ---------- Job management ----------
const ACTIVE_STATES = new Set([
  JOB_STATES.SEARCHING,
  JOB_STATES.FOUND_LINKS,
  JOB_STATES.OPENING_LINK,
  JOB_STATES.JOINING_CHANNEL,
  JOB_STATES.DOWNLOADING,
]);

let activeJobId = null;
let pumpRunning = false;
let pumpGen = 0;

function isActiveState(state) {
  return ACTIVE_STATES.has(state);
}

function getQueuedJobs() {
  return jobs
    .filter((j) => j.state === JOB_STATES.QUEUED && j.id !== activeJobId)
    .sort((a, b) => {
      // Same show + season: always download E01 before E02 before E03…
      const sameSeries = a.mediaType === 'webseries' && b.mediaType === 'webseries'
        && String(a.title || '').toLowerCase() === String(b.title || '').toLowerCase()
        && Number(a.season) === Number(b.season)
        && a.episode != null && b.episode != null;
      if (sameSeries) {
        const epDiff = Number(a.episode) - Number(b.episode);
        if (epDiff !== 0) return epDiff;
      }

      const ao = a.queueOrder != null ? a.queueOrder : Number.MAX_SAFE_INTEGER;
      const bo = b.queueOrder != null ? b.queueOrder : Number.MAX_SAFE_INTEGER;
      if (ao !== bo) return ao - bo;
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
    });
}

function nextQueueOrder() {
  const queued = getQueuedJobs();
  if (!queued.length) return 1;
  return Math.max(...queued.map((j) => Number(j.queueOrder) || 0)) + 1;
}

async function refreshQueueStatuses() {
  const queued = getQueuedJobs();
  const hasActive = Boolean(activeJobId) || jobs.some((j) => isActiveState(j.state));
  queued.forEach((job, index) => {
    job.queueOrder = index + 1;
    job.queuePosition = index + 1;
    job.queueLength = queued.length;
    if (job.state === JOB_STATES.QUEUED) {
      if (!hasActive && index === 0) {
        job.status = 'Next — starting soon…';
      } else {
        job.status = `Queued — #${index + 1} of ${queued.length}`;
      }
    }
  });
}

async function pumpQueue() {
  if (pumpRunning) return;
  pumpRunning = true;
  const myGen = pumpGen;
  try {
    while (true) {
      if (myGen !== pumpGen) return; // a watchdog restart took over
      if (activeJobId) {
        const current = jobs.find((j) => j.id === activeJobId);
        if (current && (isActiveState(current.state) || current.state === JOB_STATES.QUEUED)) {
          // Still owned by this runner
        } else {
          activeJobId = null;
        }
      }

      const orphan = jobs.find((j) => isActiveState(j.state) && j.id !== activeJobId);
      if (orphan && !activeJobId) {
        // Resume tracking an in-flight job (shouldn't normally happen)
        activeJobId = orphan.id;
      }

      if (activeJobId) break;

      const queued = getQueuedJobs();
      if (!queued.length) {
        await refreshQueueStatuses();
        await saveJobs();
        emitJobs();
        break;
      }

      // Jobs already deferred on a pending join approval idle behind the hold and
      // the channel is polled instead — but a fresh job (a movie, a different show)
      // may use ungated sources, so it jumps the hold and runs normally.
      // waitForPendingApprovals returns the moment the approval lands.
      let next = queued[0];
      if (approvalHoldUntil > Date.now() && listPendingJoinKeys().length) {
        const fresh = queued.find((j) => !j.approvalDeferrals);
        if (!fresh) {
          await refreshQueueStatuses();
          await saveJobs();
          emitJobs();
          try {
            const tgClient = await connect();
            const approved = await waitForPendingApprovals(
              tgClient,
              listPendingJoinKeys(),
              null,
              Math.max(5000, approvalHoldUntil - Date.now())
            );
            if (approved) console.log('Update-channel join approved — resuming the download queue.');
          } catch (err) {
            console.warn(`Approval hold check failed: ${err.message}`);
          }
          approvalHoldUntil = 0;
          continue;
        }
        next = fresh;
      }
      activeJobId = next.id;
      await updateJob(next.id, {
        state: JOB_STATES.SEARCHING,
        status: `Starting “${next.movieName}”…`,
        progress: 0,
      });
      await refreshQueueStatuses();
      await saveJobs();
      emitJobs();

      try {
        await executeJob(next);
      } catch (err) {
        console.error(`Queue job error: ${err.message}`);
        const stillThere = jobs.find((j) => j.id === next.id);
        if (stillThere && stillThere.state !== JOB_STATES.COMPLETED && stillThere.state !== JOB_STATES.CANCELLED) {
          await updateJob(next.id, {
            state: JOB_STATES.FAILED,
            status: `Failed: ${err.message}`,
            error: err.message,
          });
        }
      } finally {
        if (activeJobId === next.id) activeJobId = null;
      }
    }
  } finally {
    if (myGen === pumpGen) {
      pumpRunning = false;
      const hasQueued = jobs.some((j) => j.state === JOB_STATES.QUEUED);
      const hasActive = jobs.some((j) => isActiveState(j.state));
      if (hasQueued && !hasActive && !activeJobId) {
        setImmediate(() => {
          pumpQueue().catch((err) => console.error(`Queue pump error: ${err.message}`));
        });
      }
    }
  }
}

/**
 * Self-heal a stuck queue. The pump normally re-runs itself when a job ends, but a
 * download that never rejects (e.g. a cancel that the transport didn't surface) can
 * leave `activeJobId` / `pumpRunning` pointing at a dead job while queued movies wait
 * forever. This detects that precisely — activeJobId set to a job that is missing or
 * no longer in an active state, or an idle pump with queued work — and restarts.
 */
function forceRestartQueue() {
  pumpGen += 1;        // neutralise any wedged pump run
  pumpRunning = false;
  activeJobId = null;
  pumpQueue().catch((err) => console.error(`Queue restart error: ${err.message}`));
}

function healQueue() {
  const hasQueued = jobs.some((j) => j.state === JOB_STATES.QUEUED);
  if (!hasQueued) return;
  if (activeJobId) {
    const cur = jobs.find((j) => j.id === activeJobId);
    if (cur && isActiveState(cur.state)) return; // a real download is in flight
    console.log('Queue watchdog: active slot points at a finished/missing job — restarting queue.');
    forceRestartQueue();
    return;
  }
  const anyActive = jobs.some((j) => isActiveState(j.state));
  if (!anyActive) {
    // Queued work but nothing running and no owner — kick the pump.
    pumpQueue().catch((err) => console.error(`Queue pump error: ${err.message}`));
  }
}

async function createJob(input) {
  // Legacy: createJob('Inception') or new: createJob({ title, mediaType, ... })
  const opts = typeof input === 'string'
    ? { title: String(input || '').trim(), mediaType: 'movie', quality: 'Best' }
    : { ...(input || {}) };

  let title = String(opts.title || opts.movieName || '').trim();
  if (!title) {
    throw new Error('Title is required.');
  }

  const mediaType = opts.mediaType === 'webseries' ? 'webseries' : 'movie';
  // Movies keep the language in the query ("Jailer telugu" matches the file name);
  // series files are tagged per episode and often untagged, so prefer by score.
  let language = String(opts.language || '').trim();
  if (mediaType === 'webseries') {
    const split = extractLanguageFromTitle(title);
    title = split.title;
    if (!language) language = split.language;
  }
  const quality = mediaType === 'movie'
    ? (['Best', '720p', '1080p', '4K'].includes(opts.quality) ? opts.quality : 'Best')
    : 'Best';

  let season = null;
  let episode = null;
  let downloadAllEpisodes = false;
  let jobKind = 'download';

  if (mediaType === 'webseries') {
    season = Number(opts.season);
    if (!Number.isInteger(season) || season < 1) {
      throw new Error('A valid season number is required for webseries.');
    }
    downloadAllEpisodes = Boolean(opts.downloadAllEpisodes);
    if (downloadAllEpisodes) {
      jobKind = 'discover';
    } else {
      episode = Number(opts.episode);
      if (!Number.isInteger(episode) || episode < 1) {
        throw new Error('A valid episode number is required, or choose download all episodes.');
      }
    }
  }

  let searchQuery = opts.searchQuery || buildSearchQuery({
    title,
    mediaType,
    quality,
    season,
    episode,
    downloadAllEpisodes,
  });
  // A language picked in the UI goes into the movie query the way people type it
  // ("Sigma Telugu"), while job.title stays clean for the library file name.
  if (mediaType === 'movie' && language && !new RegExp(`\\b${language}\\b`, 'i').test(searchQuery)) {
    searchQuery = `${searchQuery} ${language}`;
  }

  const config = getTelegramConfig();
  const root = config.downloadFolder || 'D:\\Movies';
  const downloadFolder = mediaType === 'webseries'
    ? path.join(root, sanitizeFolderName(title))
    : root;

  let movieName = searchQuery;
  if (mediaType === 'webseries' && !downloadAllEpisodes) {
    movieName = formatEpisodeLabel(title, season, episode);
  } else if (mediaType === 'webseries' && downloadAllEpisodes) {
    movieName = `${title} S${pad2(season)} (all episodes)`;
  }

  const job = {
    id: require('node:crypto').randomUUID(),
    movieName,
    title,
    mediaType,
    quality,
    season,
    episode,
    downloadAllEpisodes,
    language: language || undefined,
    year: Number.isInteger(opts.year) ? opts.year : undefined,
    tmdbId: Number.isInteger(opts.tmdbId) ? opts.tmdbId : undefined,
    searchQuery,
    downloadFolder,
    jobKind,
    parentJobId: opts.parentJobId || null,
    addedBy: String(opts.addedBy || '').trim(),
    state: JOB_STATES.QUEUED,
    status: 'Queued…',
    progress: 0,
    queueOrder: nextQueueOrder(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  jobs.unshift(job);
  await refreshQueueStatuses();
  await saveJobs();
  emitJobs();

  pumpQueue().catch((err) => {
    console.error(`Job queue error: ${err.message}`);
  });

  return job;
}

async function getJobs() {
  healQueue();
  const active = jobs.filter((j) => isActiveState(j.state));
  const queued = getQueuedJobs();
  const done = jobs
    .filter((j) => j.state === JOB_STATES.COMPLETED || j.state === JOB_STATES.FAILED || j.state === JOB_STATES.CANCELLED)
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  return [...active, ...queued, ...done];
}

async function getJob(id) {
  return jobs.find((j) => j.id === id) || null;
}

async function retryJob(id) {
  const job = jobs.find((j) => j.id === id);
  if (!job) return null;
  if (isActiveState(job.state) || job.id === activeJobId) {
    throw new Error('This download is already running.');
  }

  Object.assign(job, {
    state: JOB_STATES.QUEUED,
    status: 'Queued for retry…',
    progress: 0,
    queueOrder: nextQueueOrder(),
    error: undefined,
    filePath: undefined,
    fileName: undefined,
    completedAt: undefined,
    cancelledAt: undefined,
    results: undefined,
    selectedResult: undefined,
    updatedAt: new Date().toISOString(),
  });
  await refreshQueueStatuses();
  await saveJobs();
  emitJobs();

  pumpQueue().catch((err) => {
    console.error(`Job queue error: ${err.message}`);
  });
  return job;
}

/**
 * Cancel an active download. Marks the job as cancelled and asks the
 * download to stop. Partial files in the download folder are removed.
 */
async function cancelJob(id) {
  const job = jobs.find((j) => j.id === id);
  if (!job) return null;
  if (!isActiveState(job.state) && job.id !== activeJobId) {
    throw new Error('Only an in-progress download can be cancelled.');
  }

  // Mark cancelled immediately so the download loop can detect it.
  job.state = JOB_STATES.CANCELLED;
  job.progress = 0;
  job.status = 'Cancelling…';
  job.cancelledAt = new Date().toISOString();
  job.updatedAt = new Date().toISOString();
  await saveJobs();
  emitJobs();

  // Remove any partial file(s) this job may have written.
  const partial = [...activeDownloadPaths];
  for (const p of partial) {
    if (p && job.filePath !== p) {
      activeDownloadPaths.delete(p);
      try { await fsp.unlink(p); } catch { /* ignore */ }
    }
  }

  // The running download should reject on its own, but if it doesn't (a transport that
  // swallows the cancel), the watchdog restarts the queue so the next job still starts.
  setImmediate(healQueue);
  return job;
}

async function deleteJob(id) {
  const index = jobs.findIndex((j) => j.id === id);
  if (index < 0) return false;
  const job = jobs[index];
  if (isActiveState(job.state) || job.id === activeJobId) {
    // Allow deleting an active job — this also cancels the in-progress download.
    await cancelJob(id);
  }
  // Remove any partial file the job might have left behind.
  if (job.filePath) {
    activeDownloadPaths.delete(job.filePath);
    try { await fsp.unlink(job.filePath); } catch { /* ignore */ }
  }
  jobs.splice(index, 1);
  await refreshQueueStatuses();
  await saveJobs();
  emitJobs();
  // Deleting the active/queued job must not strand the rest of the queue.
  setImmediate(healQueue);
  return true;
}

/**
 * Reorder queued jobs. `orderedIds` is the desired front-to-back queue order.
 * Active / finished jobs are ignored.
 */
async function reorderQueue(orderedIds) {
  const ids = (Array.isArray(orderedIds) ? orderedIds : [])
    .map((id) => String(id || '').trim())
    .filter(Boolean);
  const queued = getQueuedJobs();
  const queuedIds = new Set(queued.map((j) => j.id));

  const next = [];
  for (const id of ids) {
    if (queuedIds.has(id) && !next.includes(id)) next.push(id);
  }
  for (const job of queued) {
    if (!next.includes(job.id)) next.push(job.id);
  }

  next.forEach((id, i) => {
    const job = jobs.find((j) => j.id === id);
    if (job && job.state === JOB_STATES.QUEUED) {
      job.queueOrder = i + 1;
      job.updatedAt = new Date().toISOString();
    }
  });

  await refreshQueueStatuses();
  await saveJobs();
  emitJobs();
  return getQueuedJobs();
}

async function moveJobInQueue(id, direction) {
  const queued = getQueuedJobs();
  const idx = queued.findIndex((j) => j.id === id);
  if (idx < 0) {
    const err = new Error('Only queued movies can be reordered.');
    err.code = 'NOT_QUEUED';
    throw err;
  }
  const swapWith = direction === 'up' ? idx - 1 : direction === 'down' ? idx + 1 : -1;
  if (swapWith < 0 || swapWith >= queued.length) {
    return queued;
  }
  const order = queued.map((j) => j.id);
  [order[idx], order[swapWith]] = [order[swapWith], order[idx]];
  return reorderQueue(order);
}

// ---------- Download-complete hooks (for the email watcher) ----------
function setDownloadCompleteCallback(fn) {
  onDownloadComplete = fn;
}

function isActiveDownloadPath(filePath) {
  return activeDownloadPaths.has(filePath);
}

// ---------- List dialogs ----------
async function listDialogs() {
  const tgClient = await connect();
  const dialogs = await tgClient.getDialogs({ limit: 500 });
  const channels = [];
  for (const d of dialogs) {
    const entity = d.entity;
    if (!entity) continue;
    if (entity.className === 'Channel') {
      const rawId = entity.id ? String(entity.id) : '';
      channels.push({
        id: rawId ? '-100' + rawId : '',
        title: entity.title || '(untitled)',
        username: entity.username || '',
        type: entity.megagroup ? 'supergroup' : 'channel',
      });
    }
  }
  channels.sort((a, b) => a.title.localeCompare(b.title));
  return channels;
}

// ---------- Init ----------
async function init() {
  await loadJobs();
  await loadJoinStatus();

  // Recover downloads interrupted by a restart — put them back in the queue.
  let changed = false;
  for (const job of jobs) {
    if (isActiveState(job.state)) {
      // Remove any partial file this interrupted download may have left behind.
      if (job.filePath) {
        try { await fsp.unlink(job.filePath); } catch { /* ignore */ }
        job.filePath = undefined;
        job.fileName = undefined;
      }
      job.state = JOB_STATES.QUEUED;
      job.status = 'Interrupted — re-queued';
      job.progress = 0;
      if (job.queueOrder == null) job.queueOrder = nextQueueOrder();
      changed = true;
    }
  }
  const queued = getQueuedJobs();
  queued.forEach((job, i) => {
    job.queueOrder = i + 1;
  });
  await refreshQueueStatuses();
  if (changed) await saveJobs();
  emitJobs();

  const config = getTelegramConfig();
  if (config.enabled && config.apiId && config.apiHash && config.session) {
    connect().catch((err) => {
      console.warn(`Telegram bot auto-connect failed: ${err.message}`);
    });
  }

  pumpQueue().catch((err) => {
    console.error(`Queue start error: ${err.message}`);
  });
}

module.exports = {
  movieFileName,
  init,
  connect,
  buildSearchQuery,
  parseEpisodeNumber,
  extractLanguageFromTitle,
  _scoreForTest: (text, ctx) => { setScoreContext(ctx); return scoreTextAgainstMovie(text, ctx.matchTitle); },
  _exactForTest: (result, ctx) => { setScoreContext(ctx); return isExactMatch(result, ctx.matchTitle); },
  disconnect,
  createJob,
  getJobs,
  getJob,
  retryJob,
  deleteJob,
  cancelJob,
  reorderQueue,
  moveJobInQueue,
  onJobsChange,
  listDialogs,
  searchMovie,
  JOB_STATES,
  setDownloadCompleteCallback,
  isActiveDownloadPath,
};
