'use strict';

/**
 * User-added subtitles.
 *
 * A viewer who finds a movie has no usable subtitle can ask the vault to fetch one.
 * The result is stored per movie and shown to everyone afterwards, so the next person
 * to open that title just picks it from the list.
 *
 * Sources, tried in order:
 *   1. A sidecar .srt/.vtt sitting next to the movie file (free, instant, offline).
 *   2. OpenSubtitles over XML-RPC - no key, no account, and it can match the exact
 *      release by hash the way VLC's VLSub does.
 *   3. SubDL, if an admin configured a key.
 *
 * Note on providers: opensubtitles.COM is court-order blocked on Indian ISPs (verified
 * from this host - it returns an Airtel block page), but api.opensubtitles.ORG is
 * reachable and accepts anonymous logins, provided the User-Agent is a registered one.
 */

const crypto = require('crypto');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const zlib = require('zlib');
const https = require('https');
const { stripUploaderTags, hasUploaderTag } = require('./release-name');

// External subtitles start well above any embedded track index so the two can never
// collide in the player's track list.
const EXTERNAL_INDEX_BASE = 100;
const MAX_SUBTITLE_BYTES = 6 * 1024 * 1024;
// OpenSubtitles only serves registered user agents; anything else is rejected outright.
// Overridable per install via settings.subtitles.userAgent once you register your own.
const DEFAULT_OS_USER_AGENT = 'VLSub 0.10.2';

function createSubtitleStore({ subtitlesDir, mediaFilePath, runFfmpeg, getSettings, probeDuration }) {
  async function ensureDir(itemId) {
    const dir = path.join(subtitlesDir, itemId);
    await fsp.mkdir(dir, { recursive: true });
    return dir;
  }

  function indexPath(itemId) {
    return path.join(subtitlesDir, itemId, 'index.json');
  }

  async function readIndex(itemId) {
    try {
      const raw = JSON.parse(await fsp.readFile(indexPath(itemId), 'utf8'));
      return Array.isArray(raw.items) ? raw.items : [];
    } catch {
      return [];
    }
  }

  async function writeIndex(itemId, items) {
    await ensureDir(itemId);
    await fsp.writeFile(indexPath(itemId), JSON.stringify({ items }, null, 2));
  }

  /** Subtitles previously added for this movie, in the shape the player expects. */
  async function listExternal(itemId) {
    const items = await readIndex(itemId);
    const out = [];
    for (const entry of items) {
      const file = path.join(subtitlesDir, itemId, entry.file);
      try {
        await fsp.access(file);
      } catch {
        continue; // dropped from disk; skip rather than advertise a 404
      }
      // Viewers get the copy re-timed against the film's audio when there is one; the
      // download itself is kept so the alignment can always be redone from scratch.
      let served = entry.file;
      if (entry.sync?.file) {
        try {
          await fsp.access(path.join(subtitlesDir, itemId, entry.sync.file));
          served = entry.sync.file;
        } catch { /* fall back to the original */ }
      }
      out.push({
        index: entry.index,
        label: entry.label,
        language: entry.language || 'eng',
        codec: 'webvtt',
        external: true,
        // Server-side callers (auto-sync) need the name on disk; the URL below
        // already contains it, so this exposes nothing new.
        file: entry.file,
        // Re-aligning rewrites the same file name, so the version busts the hour-long cache.
        url: `/subs/${itemId}/${served}${served !== entry.file ? `?v=${Date.parse(entry.sync.checkedAt) || 0}` : ''}`,
        offsetSec: Number(entry.offsetSec) || 0,
        release: entry.release || '',
        synced: served !== entry.file,
        syncCheckedAt: entry.sync?.checkedAt || '',
      });
    }
    return out;
  }

  async function resolveFile(itemId, name) {
    if (!/^[A-Za-z0-9._-]+\.vtt$/.test(name)) return null;
    const file = path.join(subtitlesDir, itemId, name);
    try {
      await fsp.access(file);
      return file;
    } catch {
      return null;
    }
  }

  // ---------------------------------------------------------------- conversion

  /** Convert whatever we downloaded into WebVTT, which is all the browser accepts. */
  async function toVtt(srcFile, destFile) {
    if (/\.vtt$/i.test(srcFile)) {
      await fsp.copyFile(srcFile, destFile);
      return;
    }
    await runFfmpeg(['-y', '-sub_charenc', 'UTF-8', '-i', srcFile, '-c:s', 'webvtt', destFile]);
  }

  async function looksLikeSubtitle(file) {
    try {
      const stat = await fsp.stat(file);
      return stat.size > 64 && stat.size < MAX_SUBTITLE_BYTES;
    } catch {
      return false;
    }
  }

  /** End time of the last cue, in seconds. Reads both SRT and WebVTT stamps. */
  function lastCueEnd(text) {
    const re = /(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{3})/g;
    let max = 0;
    let m;
    while ((m = re.exec(String(text)))) {
      const h = m[1] ? Number(m[1]) : 0;
      const t = (h * 3600) + (Number(m[2]) * 60) + Number(m[3]) + (Number(m[4]) / 1000);
      if (t > max) max = t;
    }
    return max;
  }

  /**
   * Identify subtitle CONTENT, not the listing it came from. OpenSubtitles carries the
   * same file re-uploaded under many IDs, so skipping by listing id still handed back
   * a byte-identical subtitle when the viewer asked for a different one. Fingerprint
   * the cue timings instead - stable across .srt/.vtt conversion.
   */
  function timingFingerprint(text) {
    // Must normalise, not string-match: SRT writes 00:00:15,569 while WebVTT writes a
    // sub-hour cue as 00:15.569. Comparing raw strings made the same subtitle look
    // different once converted, so duplicates slipped past the skip list.
    const re = /(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{3})/g;
    const secs = [];
    let m;
    while ((m = re.exec(String(text))) && secs.length < 60) {
      const h = m[1] ? Number(m[1]) : 0;
      secs.push(((h * 3600) + (Number(m[2]) * 60) + Number(m[3]) + (Number(m[4]) / 1000)).toFixed(1));
    }
    if (secs.length < 4) return '';
    return crypto.createHash('md5').update(secs.join('|')).digest('hex');
  }
  // ---------------------------------------------------------------- zip reader

  /**
   * Minimal ZIP extraction. Providers ship a single .srt in a zip, and pulling in a
   * dependency for that is not worth it: read the central directory, inflate the one
   * entry we want.
   */
  function unzipEntries(buf) {
    const entries = [];
    // End of central directory record, scanned from the tail.
    let eocd = -1;
    for (let i = buf.length - 22; i >= 0 && i > buf.length - 66000; i--) {
      if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return entries;
    const count = buf.readUInt16LE(eocd + 10);
    let ptr = buf.readUInt32LE(eocd + 16);

    for (let i = 0; i < count; i++) {
      if (ptr + 46 > buf.length || buf.readUInt32LE(ptr) !== 0x02014b50) break;
      const method = buf.readUInt16LE(ptr + 10);
      const compSize = buf.readUInt32LE(ptr + 20);
      const nameLen = buf.readUInt16LE(ptr + 28);
      const extraLen = buf.readUInt16LE(ptr + 30);
      const commentLen = buf.readUInt16LE(ptr + 32);
      const localOff = buf.readUInt32LE(ptr + 42);
      const name = buf.slice(ptr + 46, ptr + 46 + nameLen).toString('utf8');
      ptr += 46 + nameLen + extraLen + commentLen;

      if (buf.readUInt32LE(localOff) !== 0x04034b50) continue;
      const lNameLen = buf.readUInt16LE(localOff + 26);
      const lExtraLen = buf.readUInt16LE(localOff + 28);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      const raw = buf.slice(dataStart, dataStart + compSize);
      let data;
      try {
        data = method === 0 ? raw : zlib.inflateRawSync(raw);
      } catch {
        continue;
      }
      entries.push({ name, data });
    }
    return entries;
  }

  // ---------------------------------------------------------------- http

  function httpGet(url, { userAgent = 'cinewave/1.0', redirects = 0 } = {}) {
    return new Promise((resolve, reject) => {
      if (redirects > 4) return reject(new Error('Too many redirects.'));
      const req = https.get(url, {
        // The agent matters on downloads too, not just the API call: OpenSubtitles
        // serves 403 to unregistered agents, which silently looked like "no subtitle".
        headers: { 'User-Agent': userAgent, Accept: '*/*' },
        timeout: 25000,
      }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          const next = new URL(res.headers.location, url).toString();
          return resolve(httpGet(next, { userAgent, redirects: redirects + 1 }));
        }
        const chunks = [];
        let total = 0;
        res.on('data', (c) => {
          total += c.length;
          if (total > 25 * 1024 * 1024) {
            req.destroy();
            return;
          }
          chunks.push(c);
        });
        res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks) }));
      });
      req.on('timeout', () => { req.destroy(new Error('Subtitle request timed out.')); });
      req.on('error', reject);
    });
  }

  // ---------------------------------------------------------------- opensubtitles

  /**
   * OSDb movie hash - the same one VLC's VLSub uses. It is filesize plus the 64-bit
   * sum of the first and last 64 KB, which identifies an exact release without
   * uploading anything. A hash match means the subtitle was timed against this very
   * file, so it is in sync; a name match is only ever a guess.
   */
  async function computeMovieHash(file) {
    const CHUNK = 65536;
    const handle = await fsp.open(file, 'r');
    try {
      const { size } = await handle.stat();
      if (size < CHUNK * 2) return null;
      const mask = (1n << 64n) - 1n;
      let hash = BigInt(size) & mask;
      const buf = Buffer.allocUnsafe(CHUNK);
      for (const pos of [0, size - CHUNK]) {
        await handle.read(buf, 0, CHUNK, pos);
        for (let i = 0; i < CHUNK; i += 8) {
          hash = (hash + buf.readBigUInt64LE(i)) & mask;
        }
      }
      return { hash: hash.toString(16).padStart(16, '0'), size };
    } finally {
      await handle.close();
    }
  }

  function xmlEscape(v) {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function xmlValue(v) {
    if (typeof v === 'number') return `<value><int>${v}</int></value>`;
    if (Array.isArray(v)) {
      return `<value><array><data>${v.map(xmlValue).join('')}</data></array></value>`;
    }
    if (v && typeof v === 'object') {
      const members = Object.entries(v)
        .map(([k, val]) => `<member><name>${xmlEscape(k)}</name>${xmlValue(val)}</member>`)
        .join('');
      return `<value><struct>${members}</struct></value>`;
    }
    return `<value><string>${xmlEscape(v)}</string></value>`;
  }

  /** Tiny XML-RPC value reader - enough for the shapes this API returns. */
  function parseXmlValues(xml) {
    let pos = 0;
    const decode = (t) => t
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
      .replace(/&amp;/g, '&');
    function skipWs() { while (pos < xml.length && /\s/.test(xml[pos])) pos++; }
    function tagAt() {
      if (xml[pos] !== '<') return null;
      const end = xml.indexOf('>', pos);
      return end < 0 ? null : xml.slice(pos, end + 1);
    }
    function readValue() {
      skipWs();
      if (!xml.startsWith('<value>', pos)) return undefined;
      pos += 7;
      skipWs();
      const t = tagAt();
      let out;
      if (t === '<struct>') {
        pos += 8;
        out = {};
        while (true) {
          skipWs();
          if (xml.startsWith('</struct>', pos)) { pos += 9; break; }
          if (!xml.startsWith('<member>', pos)) { pos = xml.indexOf('</struct>', pos) + 9; break; }
          pos += 8;
          skipWs();
          const nameEnd = xml.indexOf('</name>', pos);
          const name = xml.slice(xml.indexOf('<name>', pos) + 6, nameEnd);
          pos = nameEnd + 7;
          out[name] = readValue();
          skipWs();
          if (xml.startsWith('</member>', pos)) pos += 9;
        }
      } else if (t === '<array>') {
        pos = xml.indexOf('<data>', pos) + 6;
        out = [];
        while (true) {
          skipWs();
          if (xml.startsWith('</data>', pos)) { pos += 7; break; }
          const before = pos;
          const v = readValue();
          if (v === undefined || pos === before) { pos = xml.indexOf('</data>', pos) + 7; break; }
          out.push(v);
        }
        const arrEnd = xml.indexOf('</array>', pos);
        pos = arrEnd < 0 ? pos : arrEnd + 8;
      } else if (t.endsWith('/>')) {
        // Self-closing empty value, e.g. <string/>. Deriving a closing tag from this
        // yields '</string/>', which never matches - the cursor then stalls and every
        // remaining member of the struct is silently lost.
        out = '';
        pos += t.length;
      } else if (!t || t === '</value>') {
        // XML-RPC permits a bare string with no type tag, and an empty <value></value>.
        // Mishandling this used to desynchronise the cursor, which silently truncated
        // every following struct member and array element.
        const end = xml.indexOf('</value>', pos);
        out = decode(xml.slice(pos, end));
        pos = end;
      } else {
        const close = t.replace('<', '</');
        const end = xml.indexOf(close, pos);
        if (end < 0) { out = ''; } else {
          out = decode(xml.slice(pos + t.length, end));
          pos = end + close.length;
        }
      }
      skipWs();
      if (xml.startsWith('</value>', pos)) pos += 8;
      return out;
    }
    pos = xml.indexOf('<value>');
    return pos < 0 ? null : readValue();
  }
  function xmlRpc(method, params, userAgent) {
    const body = `<?xml version="1.0"?><methodCall><methodName>${method}</methodName>`
      + `<params>${params.map((v) => `<param>${xmlValue(v)}</param>`).join('')}</params></methodCall>`;
    return new Promise((resolve, reject) => {
      const req = https.request('https://api.opensubtitles.org/xml-rpc', {
        method: 'POST',
        headers: {
          'Content-Type': 'text/xml',
          'User-Agent': userAgent,
          'Content-Length': Buffer.byteLength(body),
        },
        timeout: 25000,
      }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          try {
            resolve(parseXmlValues(Buffer.concat(chunks).toString('utf8')));
          } catch (err) {
            reject(err);
          }
        });
      });
      req.on('timeout', () => req.destroy(new Error('Subtitle service timed out.')));
      req.on('error', reject);
      req.end(body);
    });
  }
  // ---------------------------------------------------------------- title parsing

  /** Turn "The.Movie.Name.2019.1080p.WEB-DL.x265.mkv" into {title, year}. */
  function parseTitle(name) {
    let base = stripUploaderTags(String(name || '').replace(/\.[a-z0-9]{2,4}$/i, ''));
    base = base.replace(/[._]+/g, ' ');
    const yearMatch = base.match(/\b(19\d{2}|20\d{2})\b/);
    const year = yearMatch ? Number(yearMatch[1]) : null;
    if (yearMatch) base = base.slice(0, yearMatch.index);
    base = base
      .replace(/\b(2160p|1080p|720p|480p|4k|uhd|hdr\w*|dv|bluray|blu-ray|web-?dl|webrip|hdrip|dvdrip|remux|proper|repack|imax|extended|uncut|remastered)\b.*$/i, '')
      .replace(/\b(x264|x265|h ?264|h ?265|hevc|avc|aac\S*|ac3|eac3|dd\S*|dts\S*|atmos|10bit|8ch|6ch|multi|dual)\b.*$/i, '')
      .replace(/[([{].*$/, '')
      .replace(/[-_]+$/, '')
      .replace(/\s+/g, ' ')
      .trim();
    return { title: base, year };
  }

  // ---------------------------------------------------------------- sources

  /** A .srt/.vtt the uploader left beside the movie. Free and exact. */
  async function findSidecar(item) {
    const source = mediaFilePath(item);
    const dir = path.dirname(source);
    const stem = path.basename(source).replace(/\.[^.]+$/, '').toLowerCase();
    let names = [];
    try {
      names = await fsp.readdir(dir);
    } catch {
      return null;
    }
    const candidates = names.filter((n) => /\.(srt|vtt|ass|ssa)$/i.test(n));
    // Prefer an exact stem match, then anything that names the movie and English.
    const exact = candidates.find((n) => n.toLowerCase().startsWith(stem));
    const english = candidates.find((n) => /\b(en|eng|english)\b/i.test(n)
      && n.toLowerCase().includes(stem.slice(0, Math.min(12, stem.length))));
    const hit = exact || english;
    return hit ? path.join(dir, hit) : null;
  }

  /**
   * OpenSubtitles, the way VLC's VLSub does it: anonymous login over XML-RPC, search
   * by movie hash first and fall back to title. No API key, no account.
   *
   * The User-Agent matters - OpenSubtitles only accepts registered agents and rejects
   * anything else with 401/415. It is configurable so this install can use its own
   * once registered.
   */
  async function fetchFromOpenSubtitles(item, userAgent, workDir, skipIds = [], skipPrints = []) {
    // Searching by title pulls in subtitles for featurettes and bonus discs that
    // carry the film's name. They download fine and look valid, but only cover the
    // first few minutes, so they can never be synced. Knowing the film's runtime
    // lets us reject them here instead of handing the viewer a broken subtitle.
    let filmSeconds = 0;
    if (probeDuration) {
      try { filmSeconds = await probeDuration(mediaFilePath(item)); } catch { filmSeconds = 0; }
    }
    const login = await xmlRpc('LogIn', ['', '', 'eng', userAgent], userAgent);
    const token = login && login.token;
    if (!token) {
      throw new Error(`Subtitle service rejected the connection (${(login && login.status) || 'no token'}).`);
    }

    const source = mediaFilePath(item);
    let results = [];
    let matchedBy = '';

    // 1) Exact release, by hash. These are the ones that are actually in sync.
    let fingerprint = null;
    try {
      fingerprint = await computeMovieHash(source);
    } catch { /* unreadable file; fall through to the title search */ }
    if (fingerprint) {
      const byHash = await xmlRpc('SearchSubtitles', [token, [{
        moviehash: fingerprint.hash,
        moviebytesize: String(fingerprint.size),
        sublanguageid: 'eng',
      }]], userAgent);
      if (byHash && Array.isArray(byHash.data) && byHash.data.length) {
        results = byHash.data;
        matchedBy = 'hash';
      }
    }

    // 2) Fall back to title and year. Also done when the viewer is asking for a
    //    different subtitle: the hash candidates are often the same file re-uploaded,
    //    so breadth has to come from the title search. A thin hash result gets the
    //    same: one bad hash hit (a partial upload) must not block the title results.
    const wantBreadth = skipIds.length > 0 || skipPrints.length > 0 || results.length < 3;
    if (!results.length || wantBreadth) {
      const { title, year } = parseTitle(item.name);
      // Punctuation hurts this fulltext search badly. "Spider-Man No Way Home"
      // returns Spider in the Web, Spider-Man 2 and a pile of bonus-disc
      // featurettes; the same words with the hyphen as a space return the actual
      // film with a million downloads. So try the de-punctuated form too.
      const queries = [];
      if (title) {
        queries.push(title);
        const plain = title.replace(/[-–—:.]+/g, ' ').replace(/\s+/g, ' ').trim();
        if (plain && plain.toLowerCase() !== title.toLowerCase()) queries.push(plain);
      }

      for (const query of queries) {
        const byName = await xmlRpc('SearchSubtitles',
          [token, [{ query, sublanguageid: 'eng' }]], userAgent);
        if (!byName || !Array.isArray(byName.data)) continue;
        const wanted = year ? String(year) : null;
        const sameYear = wanted
          ? byName.data.filter((r) => String(r.MovieYear || '') === wanted)
          : [];
        const named = sameYear.length ? sameYear : byName.data;
        // Keep any hash matches ahead of title matches.
        const seenIds = new Set(results.map((r) => String(r.IDSubtitleFile)));
        results = [...results, ...named.filter((r) => !seenIds.has(String(r.IDSubtitleFile)))];
        if (!matchedBy) matchedBy = 'name';
      }
    }

    await xmlRpc('LogOut', [token], userAgent).catch(() => {});
    if (!results.length) return null;

    // Prefer a hash match, then whatever the most people have downloaded.
    results.sort((a, b) => {
      const hashA = a.MatchedBy === 'moviehash' ? 1 : 0;
      const hashB = b.MatchedBy === 'moviehash' ? 1 : 0;
      if (hashA !== hashB) return hashB - hashA;
      return (Number(b.SubDownloadsCnt) || 0) - (Number(a.SubDownloadsCnt) || 0);
    });

    const skip = new Set(skipIds.map(String));
    const fresh = results.filter((r) => !skip.has(String(r.IDSubtitleFile)));
    // Try further down the list when earlier ones turn out to be duplicates.
    for (const pick of (fresh.length ? fresh : results).slice(0, 14)) {
      const link = pick.SubDownloadLink;
      if (!link) continue;
      try {
        const dl = await httpGet(link, { userAgent });
        if (dl.status !== 200 || !dl.body.length) continue;
        // SubDownloadLink always serves gzip.
        const raw = zlib.gunzipSync(dl.body);
        const text = raw.toString('utf8');
        const print = timingFingerprint(text);
        if (print && skipPrints.includes(print)) continue; // same subtitle, different listing
        if (filmSeconds) {
          const covers = lastCueEnd(text);
          if (covers && covers < filmSeconds * 0.6) continue; // featurette or wrong title
        }
        const ext = /\.(ass|ssa|vtt)$/i.test(pick.SubFileName || '')
          ? path.extname(pick.SubFileName)
          : '.srt';
        const tmp = path.join(workDir, `os_${Date.now()}${ext}`);
        await fsp.writeFile(tmp, raw);
        return {
          file: tmp,
          matchedBy: pick.MatchedBy === 'moviehash' ? 'hash' : matchedBy,
          providerId: String(pick.IDSubtitleFile || ''),
          release: String(pick.MovieReleaseName || pick.SubFileName || ''),
          fingerprint: print,
        };
      } catch {
        // try the next candidate
      }
    }
    return null;
  }
  /** SubDL search + download. Returns a temp file path, or null. */
  async function fetchFromSubdl(item, apiKey, workDir) {
    const { title, year } = parseTitle(item.name);
    if (!title) return null;
    const params = new URLSearchParams({
      api_key: apiKey,
      film_name: title,
      languages: 'EN',
      subs_per_page: '10',
    });
    if (year) params.set('year', String(year));

    const search = await httpGet(`https://api.subdl.com/api/v1/subtitles?${params}`);
    let payload;
    try {
      payload = JSON.parse(search.body.toString('utf8'));
    } catch {
      throw new Error('Subtitle provider returned an unreadable response.');
    }
    if (payload.status === false) {
      const msg = payload.error === 'not_authorized'
        ? 'Subtitle API key is missing or invalid.'
        : (payload.message || 'Subtitle search failed.');
      throw new Error(msg);
    }
    const list = Array.isArray(payload.subtitles) ? payload.subtitles : [];
    const english = list.filter((s) => /^(en|english)$/i.test(String(s.lang || s.language || '')));
    const pick = (english.length ? english : list)[0];
    if (!pick || !pick.url) return null;

    const zipUrl = new URL(pick.url, 'https://dl.subdl.com').toString();
    const dl = await httpGet(zipUrl);
    if (dl.status !== 200 || !dl.body.length) return null;

    const entries = unzipEntries(dl.body)
      .filter((e) => /\.(srt|vtt|ass|ssa)$/i.test(e.name))
      .sort((a, b) => b.data.length - a.data.length);
    if (!entries.length) return null;

    const tmp = path.join(workDir, `dl_${Date.now()}${path.extname(entries[0].name) || '.srt'}`);
    await fsp.writeFile(tmp, entries[0].data);
    return tmp;
  }

  // ---------------------------------------------------------------- entry point

  /**
   * Add an English subtitle for a movie and persist it for every future viewer.
   * Returns the new track descriptor, or throws with a message safe to show a user.
   */
  async function addEnglish(item, { addedBy = '', retry = false } = {}) {
    const dir = await ensureDir(item.id);
    const existing = await readIndex(item.id);
    const nextIndex = existing.reduce((m, e) => Math.max(m, e.index), EXTERNAL_INDEX_BASE - 1) + 1;
    const outName = `ext_${nextIndex}.vtt`;
    const outFile = path.join(dir, outName);

    let picked = null;
    let source = '';
    let lastError = '';
    let providerId = '';
    let release = '';
    let fingerprint = '';
    // "Try another" must not hand back the same file that was already rejected.
    const rejected = await readRejected(item.id);
    const triedIds = [...existing.map((e) => e.providerId).filter(Boolean), ...rejected.ids];
    const triedPrints = [...rejected.prints];
    for (const e of existing) {
      if (e.fingerprint) { triedPrints.push(e.fingerprint); continue; }
      // Entries added before fingerprinting existed: derive it from what is on disk.
      try {
        const text = await fsp.readFile(path.join(dir, e.file), 'utf8');
        const print = timingFingerprint(text);
        if (print) triedPrints.push(print);
      } catch { /* file gone */ }
    }

    const sidecar = retry ? null : await findSidecar(item);
    if (sidecar && await looksLikeSubtitle(sidecar)) {
      picked = sidecar;
      source = 'file beside the movie';
    }

    const settings = await getSettings();
    const subs = settings?.subtitles || {};

    // OpenSubtitles first: no key needed, and it can match the exact release by hash.
    if (!picked && subs.openSubtitles !== false) {
      const ua = String(subs.userAgent || '').trim() || DEFAULT_OS_USER_AGENT;
      try {
        const hit = await fetchFromOpenSubtitles(item, ua, dir, triedIds, triedPrints);
        if (hit) {
          picked = hit.file;
          providerId = hit.providerId;
          release = hit.release;
          fingerprint = hit.fingerprint || '';
          source = hit.matchedBy === 'hash'
            ? 'OpenSubtitles (exact release match)'
            : 'OpenSubtitles (title match)';
        }
      } catch (err) {
        lastError = err.message;
      }
    }

    // SubDL as a backup, if an admin configured a key.
    if (!picked) {
      const apiKey = String(subs.subdlApiKey || '').trim();
      if (apiKey) {
        try {
          picked = await fetchFromSubdl(item, apiKey, dir);
          if (picked) source = 'SubDL';
        } catch (err) {
          lastError = err.message;
        }
      }
    }

    if (!picked) {
      throw new Error(lastError || 'No English subtitle found for this title.');
    }

    try {
      await toVtt(picked, outFile);
    } catch {
      throw new Error('Downloaded subtitle could not be converted.');
    }
    if (!(await looksLikeSubtitle(outFile))) {
      await fsp.unlink(outFile).catch(() => {});
      throw new Error('Downloaded subtitle looked empty.');
    }
    // Only clean up files we created ourselves - never the user's sidecar.
    if (picked !== sidecar) await fsp.unlink(picked).catch(() => {});

    const label = existing.length ? `English ${existing.length + 1} (added)` : 'English (added)';
    const entry = {
      index: nextIndex,
      label,
      language: 'eng',
      file: outName,
      source,
      release,
      providerId,
      fingerprint,
      offsetSec: 0,
      addedBy,
      addedAt: new Date().toISOString(),
    };
    await writeIndex(item.id, [...existing, entry]);
    return {
      index: entry.index,
      label: entry.label,
      language: 'eng',
      codec: 'webvtt',
      external: true,
      url: `/subs/${item.id}/${outName}`,
      source,
      release,
      offsetSec: 0,
    };
  }

  /**
   * Nudge a subtitle's timing. Stored with the subtitle rather than per viewer: if one
   * person lines it up, everyone after gets it right.
   */
  async function setOffset(itemId, index, offsetSec) {
    const items = await readIndex(itemId);
    const entry = items.find((e) => e.index === Number(index));
    if (!entry) return null;
    const clamped = Math.max(-120, Math.min(120, Number(offsetSec) || 0));
    entry.offsetSec = Math.round(clamped * 100) / 100;
    await writeIndex(itemId, items);
    return entry.offsetSec;
  }

  /**
   * Record the outcome of aligning a subtitle to the film. With `vtt`, the re-timed
   * copy replaces the original for viewers, and any hand nudge is cleared because it
   * was correcting the timing that has just been fixed. Without it (the alignment was
   * not confident) the original stays and the attempt is only noted, so the start-up
   * sweep does not keep retrying it.
   */
  async function saveSync(itemId, index, { vtt = null, info = {} } = {}) {
    const items = await readIndex(itemId);
    const entry = items.find((e) => e.index === Number(index));
    if (!entry) return null;
    const sync = { ...info, checkedAt: new Date().toISOString() };
    if (vtt) {
      const name = entry.file.replace(/\.vtt$/i, '.sync.vtt');
      await fsp.writeFile(path.join(subtitlesDir, itemId, name), vtt);
      sync.file = name;
      entry.offsetSec = 0;
    } else if (entry.sync?.file) {
      sync.file = entry.sync.file; // keep an earlier good alignment
    }
    entry.sync = sync;
    await writeIndex(itemId, items);
    return entry;
  }

  // ------------------------------------------------ built-in (embedded) subtitles
  //
  // A release's own subtitle track can be off as well (Evil Dead Burn's As-Encodes
  // track ran a second early). Its untouched text is kept as builtin_<n>.orig.vtt, so
  // every re-run starts from the release's own timing, and builtin_<n>.sync.vtt holds
  // the re-timed copy viewers get. builtin.json records each attempt, keyed by the
  // track's subtitle-stream index.
  function builtinOrigPath(itemId, index) {
    return path.join(subtitlesDir, itemId, `builtin_${Number(index)}.orig.vtt`);
  }

  async function readBuiltin(itemId) {
    try {
      const raw = JSON.parse(await fsp.readFile(path.join(subtitlesDir, itemId, 'builtin.json'), 'utf8'));
      return raw && raw.tracks && typeof raw.tracks === 'object' ? raw.tracks : {};
    } catch {
      return {};
    }
  }

  /**
   * Record aligning a built-in track. With `vtt` the re-timed copy is stored; without
   * it an earlier good alignment is kept, unless `reset` (the track was just re-extracted
   * from the film, so an alignment of the previous copy no longer applies).
   */
  async function saveBuiltinSync(itemId, index, { vtt = null, info = {}, reset = false } = {}) {
    const dir = await ensureDir(itemId);
    const tracks = await readBuiltin(itemId);
    const key = String(Number(index));
    const prev = tracks[key] || {};
    const sync = { ...info, checkedAt: new Date().toISOString() };
    if (vtt) {
      const name = `builtin_${key}.sync.vtt`;
      await fsp.writeFile(path.join(dir, name), vtt);
      sync.file = name;
    } else if (prev.file && !reset) {
      sync.file = prev.file;
    } else if (prev.file) {
      await fsp.unlink(path.join(dir, prev.file)).catch(() => {});
    }
    tracks[key] = sync;
    await fsp.writeFile(path.join(dir, 'builtin.json'), JSON.stringify({ tracks }, null, 2));
    return sync;
  }

  /**
   * Point built-in tracks that have a re-timed copy at it. The version in the URL busts
   * the hour-long cache when a track is aligned again.
   */
  async function decorateBuiltin(itemId, subtitles) {
    const tracks = await readBuiltin(itemId);
    const out = [];
    for (const t of subtitles || []) {
      const sync = t && !t.external ? tracks[String(t.index)] : null;
      if (sync?.file && await resolveFile(itemId, sync.file)) {
        out.push({ ...t, url: `/subs/${itemId}/${sync.file}?v=${Date.parse(sync.checkedAt) || 0}`, synced: true });
      } else {
        out.push(t);
      }
    }
    return out;
  }

  /** Every film that has added subtitles, for the start-up alignment sweep. */
  async function listAllExternal() {
    let dirs = [];
    try { dirs = await fsp.readdir(subtitlesDir); } catch { return []; }
    const out = [];
    for (const itemId of dirs) {
      for (const entry of await readIndex(itemId)) out.push({ itemId, entry });
    }
    return out;
  }

  // Downloads that turned out not to match the film. Remembered after the file is
  // deleted, so "try a different subtitle" never hands the same one back.
  function rejectedPath(itemId) {
    return path.join(subtitlesDir, itemId, 'rejected.json');
  }

  async function readRejected(itemId) {
    try {
      const raw = JSON.parse(await fsp.readFile(rejectedPath(itemId), 'utf8'));
      return { ids: Array.isArray(raw.ids) ? raw.ids : [], prints: Array.isArray(raw.prints) ? raw.prints : [] };
    } catch {
      return { ids: [], prints: [] };
    }
  }

  /** The automatic new-movie subtitle runs once per film; this records that it did. */
  async function wasAutoTried(itemId, item) {
    let rec;
    try { rec = JSON.parse(await fsp.readFile(path.join(subtitlesDir, itemId, 'auto.json'), 'utf8')); } catch { return false; }
    if (!item || /^(added|has a built-in)/i.test(String(rec?.outcome || ''))) return true;
    // A miss searched under an older parse of the name ("@TG Movies4u Premam") runs again.
    const title = parseTitle(item.name).title;
    return rec?.title !== undefined ? rec.title === title : !hasUploaderTag(item.name);
  }

  async function markAutoTried(itemId, outcome, item) {
    await ensureDir(itemId);
    const title = item ? parseTitle(item.name).title : undefined;
    await fsp.writeFile(path.join(subtitlesDir, itemId, 'auto.json'), JSON.stringify({ at: new Date().toISOString(), outcome, title }, null, 2));
  }

  /** Delete a subtitle that does not match the film, and remember not to fetch it again. */
  async function reject(itemId, index) {
    const items = await readIndex(itemId);
    const entry = items.find((e) => e.index === Number(index));
    if (!entry) return false;
    const r = await readRejected(itemId);
    if (entry.providerId && !r.ids.includes(entry.providerId)) r.ids.push(entry.providerId);
    let print = entry.fingerprint;
    if (!print) {
      try { print = timingFingerprint(await fsp.readFile(path.join(subtitlesDir, itemId, entry.file), 'utf8')); } catch { print = ''; }
    }
    if (print && !r.prints.includes(print)) r.prints.push(print);
    await ensureDir(itemId);
    await fsp.writeFile(rejectedPath(itemId), JSON.stringify(r, null, 2));
    return remove(itemId, index);
  }

  /**
   * One good subtitle per film: keep `index`, delete every other added one, and give
   * the survivor the plain label.
   */
  async function keepOnly(itemId, index) {
    const items = await readIndex(itemId);
    const keep = items.find((e) => e.index === Number(index));
    if (!keep) return false;
    for (const e of items) {
      if (e.index === keep.index) continue;
      if (e.sync?.file) await fsp.unlink(path.join(subtitlesDir, itemId, e.sync.file)).catch(() => {});
      await fsp.unlink(path.join(subtitlesDir, itemId, e.file)).catch(() => {});
    }
    keep.label = 'English (added)';
    await writeIndex(itemId, [keep]);
    return true;
  }

  async function remove(itemId, index) {
    const items = await readIndex(itemId);
    const entry = items.find((e) => e.index === Number(index));
    if (!entry) return false;
    if (entry.sync?.file) await fsp.unlink(path.join(subtitlesDir, itemId, entry.sync.file)).catch(() => {});
    await fsp.unlink(path.join(subtitlesDir, itemId, entry.file)).catch(() => {});
    await writeIndex(itemId, items.filter((e) => e.index !== Number(index)));
    return true;
  }

  async function removeAll(itemId) {
    await fsp.rm(path.join(subtitlesDir, itemId), { recursive: true, force: true }).catch(() => {});
  }

  return {
    listExternal, resolveFile, addEnglish, remove, removeAll, setOffset, saveSync, listAllExternal,
    reject, keepOnly, wasAutoTried, markAutoTried,
    builtinOrigPath, readBuiltin, saveBuiltinSync, decorateBuiltin,
    parseTitle, unzipEntries, computeMovieHash, fetchFromOpenSubtitles, lastCueEnd,
    timingFingerprint,
    xmlRpc, parseXmlValues,
  };
}

module.exports = { createSubtitleStore, EXTERNAL_INDEX_BASE };
