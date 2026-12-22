'use strict';

/**
 * TV series support: recognise episode files, group them into shows, and fetch
 * show / season metadata (synopsis, episode titles, stills) from TMDB.
 *
 * Episode detection works from the file's path relative to the library root:
 *   True Detective/Season 01/True.Detective.S01E01.mkv   → folder names win
 *   True Detective/True Detective S01 E01 1080p.mkv      → show folder + SxxExx
 *   True Detective S01E01 1080p.mkv                      → title before SxxExx
 *
 * Metadata is cached per show on disk (data/metadata/series-<key>.json) so the
 * sheet is a local read after the first open. Seasons are fetched lazily — only
 * the ones present in the library.
 */

const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { pickTrailer, VIDEO_LANGS } = require('./metadata');

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p';
const TTL_OK_MS = 7 * 24 * 60 * 60 * 1000;
const TTL_MISS_MS = 6 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 12000;

const EPISODE_PATTERNS = [
  /\bS(\d{1,2})[ ._-]?E(\d{1,3})\b/i,          // S01E02, S01 E02, S01.E02
  /\b(\d{1,2})x(\d{2,3})\b/i,                   // 1x02
  /\bSeason[ ._-]?(\d{1,2})[ ._-]*Episode[ ._-]?(\d{1,3})\b/i,
  /\bS(\d{1,2})[ ._-]*EP?[ ._-]?(\d{1,3})\b/i,  // S01 EP02
];

const RELEASE_TAGS = /[\s._-](480p|720p|1080p|1440p|2160p|4k|web[\s._-]?dl|webrip|web|bluray|blu-ray|bdrip|hdtv|hdrip|dvdrip|x264|x265|h\.?264|h\.?265|hevc|hdr10?|10bit|aac|ddp?5?\.?1|atmos|dual|multi|hin(di)?|eng(lish)?|tel(ugu)?|tam(il)?|esubs?|complete)\b/i;

function cleanTitle(value) {
  return String(value || '')
    .replace(/\[[^\]]*\]/g, ' ')        // [1.86 GB], [Group]
    .replace(/\([^)]*\)/g, ' ')         // (2014)
    .replace(/[[\]{}()]/g, ' ')         // unbalanced leftovers
    .replace(/[._]+/g, ' ')
    .replace(/\s*[-–—:]\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * A season pack copied in by hand arrives in a folder such as
 * "www.site.company - Show (2026) 720p S01 EP (01-06) TRUE WEB-DL - … - ESub".
 * Keep only the show name: drop the site prefix, then cut at the first release
 * tag or season token so it groups with the show's other episodes.
 */
function cleanShowFolder(dir) {
  let s = String(dir || '').replace(/^\s*(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+\s*[-–—:]\s*/i, '');
  s = cleanTitle(s);
  const seasonAt = s.search(/\s(?:S\d{1,2}\b|Season\s*\d{1,2}\b|EP?\s*\d{1,3}\b)/i);
  const tagAt = s.search(RELEASE_TAGS);
  const cuts = [seasonAt, tagAt].filter((i) => i > 0);
  if (cuts.length) s = s.slice(0, Math.min(...cuts));
  return s.replace(/\s*[-–—:]\s*$/g, '').trim();
}

function titleCase(value) {
  return String(value || '')
    .split(' ')
    .map((w) => (w.length > 2 || /^[a-z]/.test(w) ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
}

function seriesKey(title) {
  return String(title || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function matchEpisode(base) {
  for (const re of EPISODE_PATTERNS) {
    const m = base.match(re);
    if (m) return { index: m.index, season: Number(m[1]), episode: Number(m[2]) };
  }
  return null;
}

/**
 * Parse an episode from a library-relative file path.
 * @returns {{ title: string, key: string, season: number, episode: number } | null}
 */
function parseEpisode(relName) {
  const rel = String(relName || '').replace(/\\/g, '/');
  if (!rel) return null;
  const segments = rel.split('/').filter(Boolean);
  const file = segments[segments.length - 1];
  const base = path.basename(file, path.extname(file));
  const hit = matchEpisode(base);
  if (!hit || !(hit.season >= 0) || !(hit.episode > 0)) return null;

  const dirs = segments.slice(0, -1);
  let title = '';
  if (dirs.length) {
    let showDir = dirs[dirs.length - 1];
    if (/^(season|series|s)[ ._-]?\d{1,2}$/i.test(showDir) || /^specials?$/i.test(showDir)) {
      showDir = dirs.length >= 2 ? dirs[dirs.length - 2] : '';
    }
    title = cleanShowFolder(showDir);
  }
  if (!title) {
    // "[1.86 GB] True Detective S01E01 …" → show name sits before the token.
    title = cleanTitle(base.slice(0, hit.index));
  }
  if (!title || /^\d+(\.\d+)?\s*(mb|gb)$/i.test(title)) {
    // "[S01E01] True Detective 1080p …" → show name sits after the token, up to the
    // first release tag.
    const after = base.slice(hit.index).replace(EPISODE_PATTERNS[0], '').replace(/^[\]\s._-]+/, '');
    const cut = after.search(RELEASE_TAGS);
    title = cleanTitle(cut >= 0 ? after.slice(0, cut) : after);
  }
  // Year in the name ("Mahabharat 1988/" or "Mahabharat S01E01 (1988)") picks the right
  // show among remakes. It is cut from the title so both spellings share one show key.
  const titled = title.match(/^(.{2,}?)\s*\(?((?:19|20)\d{2})\)?$/);
  if (titled) title = titled[1];
  if (title.length < 2) return null;
  title = titleCase(title);
  const y = titled ? titled : base.match(/(?:^|[\s.(\[_-])((?:19|20)\d{2})(?=[\s.)\]_-]|$)/);
  return { title, key: seriesKey(title), season: hit.season, episode: hit.episode, year: y ? Number(y[titled ? 2 : 1]) : null };
}

function safeKey(key) {
  return String(key || '').replace(/[^a-z0-9-]/g, '');
}

async function getJson(url, { timeout = REQUEST_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getImage(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > 512 ? buf : null;
  } catch {
    return null;
  }
}

function minutesToLabel(mins) {
  const m = Number(mins) || 0;
  if (m <= 0) return '';
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (!h) return `${rest}m`;
  return rest ? `${h}h ${rest}m` : `${h}h`;
}

function createSeriesStore({ dir, getTmdbKey, log = () => {} }) {
  fs.mkdirSync(dir, { recursive: true });
  const inFlight = new Map();
  const cachePath = (key) => path.join(dir, `series-${safeKey(key)}.json`);
  const backdropPath = (key) => path.join(dir, `series-${safeKey(key)}.backdrop.jpg`);

  async function readCache(key) {
    try { return JSON.parse(await fsp.readFile(cachePath(key), 'utf8')); } catch { return null; }
  }
  async function writeCache(key, data) {
    const tmp = `${cachePath(key)}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(data, null, 2));
    await fsp.rename(tmp, cachePath(key));
  }

  async function searchTv(tmdbKey, title, year) {
    const names = [title];
    const short = title.split(/[:\-–—]/)[0].trim();
    if (short.length >= 3 && short !== title) names.push(short);
    // With a year first; a wrong year (a show named "1923") falls back to no year.
    const attempts = year ? [...names.map((q) => [q, year]), ...names.map((q) => [q])] : names.map((q) => [q]);
    for (const [query, yr] of attempts) {
      const url = new URL(`${TMDB_BASE}/search/tv`);
      url.searchParams.set('api_key', tmdbKey);
      url.searchParams.set('query', query);
      url.searchParams.set('include_adult', 'false');
      if (yr) url.searchParams.set('first_air_date_year', String(yr));
      const data = await getJson(url.toString());
      const results = data?.results || [];
      if (!results.length) continue;
      const want = query.toLowerCase();
      const exact = results.find((r) => String(r.name || '').toLowerCase() === want)
        || results.find((r) => String(r.original_name || '').toLowerCase() === want);
      return exact || results.sort((a, b) => (b.popularity || 0) - (a.popularity || 0))[0];
    }
    return null;
  }

  async function fetchShow(tmdbKey, tmdbId) {
    const url = new URL(`${TMDB_BASE}/tv/${tmdbId}`);
    url.searchParams.set('api_key', tmdbKey);
    url.searchParams.set('append_to_response', 'external_ids,content_ratings,credits,videos');
    url.searchParams.set('include_video_language', VIDEO_LANGS);
    return getJson(url.toString());
  }

  async function fetchSeason(tmdbKey, tmdbId, season) {
    const url = new URL(`${TMDB_BASE}/tv/${tmdbId}/season/${season}`);
    url.searchParams.set('api_key', tmdbKey);
    const data = await getJson(url.toString());
    if (!data) return null;
    return {
      number: Number(data.season_number),
      name: data.name || `Season ${season}`,
      overview: data.overview || '',
      airDate: data.air_date || '',
      episodes: (data.episodes || []).map((e) => ({
        number: Number(e.episode_number),
        name: e.name || '',
        overview: e.overview || '',
        airDate: e.air_date || '',
        runtime: Number(e.runtime) || 0,
        runtimeLabel: minutesToLabel(e.runtime),
        still: e.still_path ? `${TMDB_IMG}/w400${e.still_path}` : '',
        rating: Number(e.vote_average) > 0 ? Number(e.vote_average).toFixed(1) : '',
      })),
    };
  }

  function pickCertification(ratings) {
    const list = ratings?.results || [];
    const pick = list.find((r) => r.iso_3166_1 === 'US') || list.find((r) => r.iso_3166_1 === 'IN') || list[0];
    return pick?.rating || '';
  }

  async function build(key, title, seasons, previous, year, backdropPin) {
    const tmdbKey = await getTmdbKey();
    const out = {
      key,
      title,
      fetchedAt: Date.now(),
      status: 'none',
      seasons: {},
      hasBackdrop: false,
    };
    if (!tmdbKey) { out.status = 'no-key'; return out; }

    const hit = previous?.tmdbId ? { id: previous.tmdbId } : await searchTv(tmdbKey, title, year);
    if (!hit) { out.status = 'not-found'; return out; }

    const show = await fetchShow(tmdbKey, hit.id);
    if (!show) { out.status = 'not-found'; return out; }

    out.status = 'ok';
    out.tmdbId = show.id;
    out.imdbId = show.external_ids?.imdb_id || '';
    out.title = show.name || title;
    out.tagline = show.tagline || '';
    out.overview = show.overview || '';
    out.year = Number(String(show.first_air_date || '').slice(0, 4)) || null;
    out.endYear = show.status === 'Ended' || show.status === 'Canceled'
      ? Number(String(show.last_air_date || '').slice(0, 4)) || null
      : null;
    out.showStatus = show.status || '';
    out.genres = (show.genres || []).map((g) => g.name).filter(Boolean);
    out.language = show.original_language || '';
    out.certification = pickCertification(show.content_ratings);
    out.seasonCount = Number(show.number_of_seasons) || 0;
    out.episodeCount = Number(show.number_of_episodes) || 0;
    out.creators = (show.created_by || []).map((c) => c.name).slice(0, 3);
    out.networks = (show.networks || []).map((n) => n.name).slice(0, 2);
    out.cast = (show.credits?.cast || []).slice(0, 12).map((c) => ({
      name: c.name,
      character: c.character || '',
      profile: c.profile_path ? `${TMDB_IMG}/w185${c.profile_path}` : '',
    }));
    out.trailer = pickTrailer(show.videos, show.original_language);
    out.ratings = [];
    if (Number(show.vote_average) > 0) {
      out.ratings.push({ source: 'TMDB', value: Number(show.vote_average).toFixed(1), scale: '/10', votes: Number(show.vote_count) || 0 });
    }
    out.posterPath = show.poster_path || '';

    for (const season of seasons) {
      const s = await fetchSeason(tmdbKey, show.id, season);
      if (s) out.seasons[String(season)] = s;
    }

    // backdropPin: hand-picked TMDB image for shows whose default backdrop is wrong
    // (Mahabharat 1988 on TMDB carries the 2013 remake's art). Set in the cache file.
    if (backdropPin) out.backdropPin = backdropPin;
    const backdrop = backdropPin || show.backdrop_path;
    if (backdrop) {
      const buf = await getImage(`${TMDB_IMG}/w1280${backdrop}`);
      if (buf) {
        await fsp.writeFile(backdropPath(key), buf);
        out.hasBackdrop = true;
      }
    } else if (previous?.hasBackdrop) {
      out.hasBackdrop = true;
    }
    return out;
  }

  function isFresh(cached, seasons) {
    if (!cached?.fetchedAt) return false;
    const ttl = cached.status === 'ok' ? TTL_OK_MS : TTL_MISS_MS;
    if (Date.now() - cached.fetchedAt > ttl) return false;
    if (cached.status !== 'ok') return true;
    if (cached.trailer === undefined) return false; // cached before trailers existed
    return seasons.every((s) => cached.seasons && cached.seasons[String(s)]);
  }

  /**
   * Show metadata plus the requested seasons' episode lists.
   * @param {string} key
   * @param {string} title
   * @param {number[]} seasons
   */
  async function info(key, title, seasons, { refresh = false, year = null } = {}) {
    const wanted = [...new Set(seasons.map(Number).filter((n) => n >= 0))].sort((a, b) => a - b);
    const cached = await readCache(key);
    if (!refresh && isFresh(cached, wanted)) return cached;
    if (inFlight.has(key)) return inFlight.get(key);
    const job = (async () => {
      try {
        const data = await build(key, title, wanted, refresh ? null : cached, year, cached?.backdropPin);
        // Keep previously fetched seasons that were not requested this time.
        if (cached?.status === 'ok' && data.status === 'ok') {
          for (const [num, season] of Object.entries(cached.seasons || {})) {
            if (!data.seasons[num]) data.seasons[num] = season;
          }
        }
        await writeCache(key, data);
        return data;
      } catch (err) {
        log(`Series metadata failed for "${title}": ${err.message}`);
        return cached || { key, title, status: 'error', seasons: {}, hasBackdrop: false };
      } finally {
        inFlight.delete(key);
      }
    })();
    inFlight.set(key, job);
    return job;
  }

  /** Show poster (w500) as a Buffer, or null. */
  async function poster(key, title, year) {
    const tmdbKey = await getTmdbKey();
    if (!tmdbKey) return null;
    const cached = await readCache(key);
    let posterPath = cached?.posterPath || '';
    if (!posterPath) {
      const hit = await searchTv(tmdbKey, title, year);
      posterPath = hit?.poster_path || '';
    }
    if (!posterPath) return null;
    return getImage(`${TMDB_IMG}/w500${posterPath}`);
  }

  function backdropFile(key) {
    const file = backdropPath(key);
    return fs.existsSync(file) ? file : null;
  }

  return { info, poster, backdropFile, peek: readCache };
}

module.exports = { parseEpisode, seriesKey, createSeriesStore, titleCase };
