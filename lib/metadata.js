'use strict';

/**
 * Film metadata: synopsis, genres, cast and ratings for library titles.
 *
 * Two sources, because no free one covers everything:
 *   TMDB  - synopsis, genres, runtime, certification, cast, artwork. Already keyed
 *           for posters, so this half works with no extra setup.
 *   OMDb  - IMDb and Rotten Tomatoes scores, which TMDB does not carry. Optional:
 *           without a key the sheet simply shows one less rating.
 *
 * Everything is cached to disk per item and served from there. A library of a few
 * dozen films costs a few dozen requests once, which keeps us far inside OMDb's
 * 1000/day free tier even if every viewer opens every title.
 */

const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p';
const OMDB_BASE = 'https://www.omdbapi.com/';

// Ratings drift slowly and synopses almost never change, so a long TTL keeps the
// sheet instant. Anything that failed is retried far sooner.
const TTL_OK_MS = 30 * 24 * 60 * 60 * 1000;
const TTL_MISS_MS = 6 * 60 * 60 * 1000;
// OMDb lags IMDb/RT for fresh releases: a matched film whose OMDb record has no
// scores yet re-checks daily rather than freezing TMDB-only ratings for a month.
const TTL_NO_SCORES_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 12000;

function safeId(id) {
  return String(id || '').replace(/[^a-zA-Z0-9_-]/g, '');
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

function minutesToLabel(mins) {
  const m = Number(mins) || 0;
  if (m <= 0) return '';
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (!h) return `${rest}m`;
  return rest ? `${h}h ${rest}m` : `${h}h`;
}

/** Age rating out of TMDB's per-country release list: Indian (U/A 13+) first, then US. */
function pickCertification(releaseDates) {
  const results = releaseDates?.results || [];
  const order = ['IN', 'US', 'GB', 'AU', 'CA'];
  for (const country of order) {
    const entry = results.find((r) => r.iso_3166_1 === country);
    const cert = (entry?.release_dates || [])
      .map((r) => String(r.certification || '').trim())
      .find(Boolean);
    if (cert) return country === 'US' ? cert : `${cert} (${country})`;
  }
  return '';
}

// TMDB only returns en-US videos unless asked; Indian releases tag theirs by language.
const VIDEO_LANGS = 'en,null,te,ta,hi,ml,kn';

/** Best YouTube trailer out of TMDB's video list: official trailer, original language first. */
function pickTrailer(videos, originalLanguage) {
  const list = (videos?.results || []).filter((v) => v.site === 'YouTube' && v.key);
  if (!list.length) return null;
  const score = (v) => (v.type === 'Trailer' ? 8 : v.type === 'Teaser' ? 4 : 0)
    + (v.official ? 2 : 0)
    + (v.iso_639_1 === originalLanguage ? 1 : 0);
  const best = list
    .filter((v) => v.type === 'Trailer' || v.type === 'Teaser')
    .sort((a, b) => score(b) - score(a))[0];
  return best ? { site: 'YouTube', key: best.key, name: best.name || '', type: best.type } : null;
}

/**
 * Score a TMDB search hit against what we parsed from the filename. Picking the
 * top result blindly gets remakes and same-name shorts, which then poisons the
 * synopsis for the whole entry.
 */
const NUMBER_WORDS = {
  one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7',
  eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12',
};

/** Dice coefficient over letter bigrams: 1 = same spelling, 0 = nothing shared. */
function titleSimilarity(a, b) {
  const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const grams = (s) => {
    const out = new Map();
    const t = ` ${norm(s).replace(/\s+/g, ' ')} `;
    for (let i = 0; i < t.length - 1; i += 1) {
      const g = t.slice(i, i + 2);
      out.set(g, (out.get(g) || 0) + 1);
    }
    return out;
  };
  if (!norm(a) || !norm(b)) return 0;
  const ga = grams(a);
  const gb = grams(b);
  let shared = 0;
  for (const [g, n] of ga) shared += Math.min(n, gb.get(g) || 0);
  let total = 0;
  for (const n of ga.values()) total += n;
  for (const n of gb.values()) total += n;
  return total ? (2 * shared) / total : 0;
}

function scoreHit(hit, wantTitle, wantYear, langCodes = []) {
  // Spelled-out numerals must fold to digits: TMDB lists "The Fantastic 4: First
  // Steps" while releases are named "Fantastic.Four.First.Steps", and without this
  // the real film scores zero on title while a making-of documentary matches.
  const norm = (s) => String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => NUMBER_WORDS[w] || w)
    .join(' ');
  const want = norm(wantTitle);
  const got = norm(hit.title);
  const gotOriginal = norm(hit.original_title);
  // norm() drops non-Latin letters, so "Hello 白小姐" would fold to "hello" and tie
  // the real "Hello!". A title that lost letters can only count as a partial match.
  const lostLetters = (s) => /[^\p{Script=Latin}\P{L}]/u.test(String(s || ''));
  const exact = (raw, n) => n === want && !lostLetters(raw);

  let score = 0;
  if (exact(hit.title, got) || exact(hit.original_title, gotOriginal)) score += 100;
  else if (got.startsWith(want) || want.startsWith(got)) score += 60;
  else if (got.includes(want) || want.includes(got)) score += 30;

  const year = Number(String(hit.release_date || '').slice(0, 4));
  if (wantYear && year) {
    const gap = Math.abs(year - wantYear);
    if (gap === 0) score += 50;
    else if (gap === 1) score += 25;      // release-year vs production-year drift
    else score -= gap * 6;
  }

  // The file's audio tracks / filename language: a Tamil+Telugu rip called
  // "Hello" is the Telugu film, not the Korean or English short of the same
  // name and year that popularity alone would pick. Bonus only — dubs (a Hindi
  // track on a Hollywood film) must not lose the real match.
  if (langCodes.length && langCodes.includes(String(hit.original_language || '').toLowerCase())) score += 30;

  // Popularity only breaks ties between otherwise equal candidates.
  score += Math.min(10, Math.log10((Number(hit.popularity) || 0) + 1) * 5);
  if (hit.poster_path) score += 4;
  return score;
}

function createMetadataStore({ dir, getSettings, sanitizeTitle = (s) => s, log = () => {}, getLangCodes = async () => [] }) {
  fs.mkdirSync(dir, { recursive: true });

  const inFlight = new Map();

  const cachePath = (id) => path.join(dir, `${safeId(id)}.json`);
  const backdropPath = (id) => path.join(dir, `${safeId(id)}.backdrop.jpg`);

  async function readCache(id) {
    try {
      return JSON.parse(await fsp.readFile(cachePath(id), 'utf8'));
    } catch {
      return null;
    }
  }

  async function writeCache(id, data) {
    const tmp = `${cachePath(id)}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(data, null, 2));
    await fsp.rename(tmp, cachePath(id));
  }

  async function keys() {
    let settings = {};
    try { settings = (await getSettings()) || {}; } catch { /* defaults below */ }
    return {
      tmdb: String(process.env.TMDB_API_KEY || settings.tmdbApiKey || '').trim(),
      omdb: String(process.env.OMDB_API_KEY || settings.omdbApiKey || '').trim(),
    };
  }

  async function searchTmdb(tmdbKey, title, year, langCodes = []) {
    const query = sanitizeTitle(title);
    if (!query) return null;

    // Second pass drops any subtitle after a colon/dash, which is how a lot of
    // release names differ from the catalogue title.
    const attempts = [{ query, year }];
    const short = query.split(/[:\-–—]/)[0].trim();
    if (short.length >= 3 && short !== query) attempts.push({ query: short, year });
    if (year) attempts.push({ query, year: null });

    for (const attempt of attempts) {
      const url = new URL(`${TMDB_BASE}/search/movie`);
      url.searchParams.set('api_key', tmdbKey);
      url.searchParams.set('query', attempt.query);
      url.searchParams.set('include_adult', 'false');
      if (attempt.year) url.searchParams.set('year', String(attempt.year));

      const data = await getJson(url.toString());
      const results = data?.results || [];
      if (!results.length) continue;

      const best = results
        .map((hit) => ({ hit, score: scoreHit(hit, query, year, langCodes) }))
        .sort((a, b) => b.score - a.score)[0];
      // A weak best match is worse than none: it shows a confident synopsis for
      // the wrong film, which nobody thinks to question.
      if (best && best.score >= 45) return best.hit;
    }
    return null;
  }

  /**
   * Poster picker for the download queue: TMDB search for movies or TV, returned
   * as small cards. Not cached — it is a typeahead, and TMDB search is cheap.
   */
  async function searchTitles(query, { type = 'movie', limit = 8 } = {}) {
    const q = String(query || '').trim();
    if (q.length < 2) return [];
    const { tmdb } = await keys();
    if (!tmdb) return [];
    const isTv = type === 'webseries';

    const toCard = (hit) => {
      const title = isTv ? (hit.name || hit.original_name) : (hit.title || hit.original_title);
      const original = isTv ? hit.original_name : hit.original_title;
      const date = isTv ? hit.first_air_date : hit.release_date;
      return {
        tmdbId: hit.id,
        mediaType: isTv ? 'webseries' : 'movie',
        title: String(title || '').trim(),
        originalTitle: original && original !== title ? String(original).trim() : '',
        year: date && /^\d{4}/.test(date) ? Number(date.slice(0, 4)) : null,
        language: String(hit.original_language || '').trim(),
        overview: String(hit.overview || '').trim().slice(0, 180),
        poster: hit.poster_path ? `${TMDB_IMG}/w185${hit.poster_path}` : null,
        popularity: Number(hit.popularity) || 0,
      };
    };
    // TMDB pads results with stubs that have neither a poster nor a date.
    const usable = (r) => r.title && (r.poster || r.year);

    const tmdbSearch = async (text) => {
      const url = new URL(`${TMDB_BASE}/search/${isTv ? 'tv' : 'movie'}`);
      url.searchParams.set('api_key', tmdb);
      url.searchParams.set('query', text);
      url.searchParams.set('include_adult', 'false');
      const data = await getJson(url.toString(), { timeout: 6000 });
      return Array.isArray(data?.results) ? data.results : [];
    };

    const exact = (await tmdbSearch(q)).map(toCard).filter(usable);
    if (exact.length) return exact.slice(0, limit);

    // TMDB matches words exactly, so one misspelt word ("comrad kalyan") returns
    // nothing. Search each word on its own, pool the hits, and rank them by how
    // close their title is to what was typed.
    const words = [...new Set(q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3))]
      .sort((a, b) => b.length - a.length)
      .slice(0, 3);
    if (words.length < 1 || (words.length === 1 && words[0] === q.toLowerCase())) return [];
    const pools = await Promise.all(words.map((w) => tmdbSearch(w).catch(() => [])));
    const seen = new Set();
    const pooled = [];
    for (const hits of pools) {
      for (const hit of hits) {
        if (seen.has(hit.id)) continue;
        seen.add(hit.id);
        const card = toCard(hit);
        if (usable(card)) pooled.push(card);
      }
    }
    return pooled
      .map((r) => ({ r, sim: Math.max(titleSimilarity(q, r.title), titleSimilarity(q, r.originalTitle)) }))
      .filter((x) => x.sim >= 0.34)
      .sort((a, b) => b.sim - a.sim || b.r.popularity - a.r.popularity)
      .slice(0, limit)
      .map((x) => ({ ...x.r, approx: true }));
  }

  async function fetchTmdbDetail(tmdbKey, tmdbId) {
    const url = new URL(`${TMDB_BASE}/movie/${tmdbId}`);
    url.searchParams.set('api_key', tmdbKey);
    url.searchParams.set('append_to_response', 'credits,release_dates,external_ids,videos');
    url.searchParams.set('include_video_language', VIDEO_LANGS);
    return getJson(url.toString());
  }

  async function fetchOmdb(omdbKey, imdbId, title, year) {
    if (!omdbKey) return null;
    const url = new URL(OMDB_BASE);
    url.searchParams.set('apikey', omdbKey);
    if (imdbId) url.searchParams.set('i', imdbId);
    else {
      url.searchParams.set('t', sanitizeTitle(title));
      if (year) url.searchParams.set('y', String(year));
    }
    const data = await getJson(url.toString());
    if (!data || data.Response === 'False') return null;
    return data;
  }

  /** Cache the backdrop locally so the sheet renders without calling out to TMDB. */
  async function cacheBackdrop(id, backdropPathFragment) {
    if (!backdropPathFragment) return false;
    try {
      const res = await fetch(`${TMDB_IMG}/w1280${backdropPathFragment}`);
      if (!res.ok) return false;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1024) return false;
      await fsp.writeFile(backdropPath(id), buf);
      return true;
    } catch {
      return false;
    }
  }

  function omdbRating(omdb, source) {
    const entry = (omdb?.Ratings || []).find((r) => r.Source === source);
    return entry?.Value || '';
  }

  async function build(item, parsed, { remote = false } = {}) {
    const { tmdb: tmdbKey, omdb: omdbKey } = await keys();
    const title = parsed?.title || item.movieTitle || item.name || '';
    const year = parsed?.year || null;

    const out = {
      id: item.id,
      fetchedAt: Date.now(),
      status: 'none',
      query: { title, year },
      sources: { tmdb: false, omdb: false },
      hasBackdrop: false,
    };

    if (!tmdbKey) {
      out.status = 'no-key';
      return out;
    }

    let langCodes = [];
    try { langCodes = (await getLangCodes(item)) || []; } catch { langCodes = []; }
    if (langCodes.length) out.query.langs = langCodes;

    // An admin can pin the exact TMDB entry when search keeps picking the wrong
    // film; otherwise search and score.
    const forcedId = Number(parsed?.tmdbId) || 0;
    const hit = forcedId ? { id: forcedId } : await searchTmdb(tmdbKey, title, year, langCodes);
    if (!hit) {
      out.status = 'not-found';
      return out;
    }
    if (forcedId) out.query.tmdbId = forcedId;

    let detail = await fetchTmdbDetail(tmdbKey, hit.id);
    if (!detail || !detail.id) {
      if (forcedId) { out.status = 'not-found'; return out; }
      detail = hit; // search hit alone still gives title/overview/year
    }
    out.sources.tmdb = true;
    out.status = 'ok';

    const credits = detail.credits || {};
    const crew = credits.crew || [];
    out.tmdbId = detail.id;
    out.imdbId = detail.imdb_id || detail.external_ids?.imdb_id || '';
    out.title = detail.title || hit.title || title;
    out.originalTitle = detail.original_title || '';
    out.tagline = detail.tagline || '';
    out.overview = detail.overview || hit.overview || '';
    out.year = Number(String(detail.release_date || hit.release_date || '').slice(0, 4)) || year || null;
    out.releaseDate = detail.release_date || '';
    out.runtime = Number(detail.runtime) || 0;
    out.runtimeLabel = minutesToLabel(detail.runtime);
    out.genres = (detail.genres || []).map((g) => g.name).filter(Boolean);
    out.certification = pickCertification(detail.release_dates);
    out.language = detail.original_language || '';
    out.countries = (detail.production_countries || []).map((c) => c.name);
    out.directors = crew.filter((c) => c.job === 'Director').map((c) => c.name).slice(0, 3);
    // One person often holds both Story and Screenplay credits: list each name once.
    out.writers = [...new Set(crew
      .filter((c) => c.job === 'Screenplay' || c.job === 'Writer' || c.job === 'Story')
      .map((c) => c.name))]
      .slice(0, 3);
    out.cast = (credits.cast || []).slice(0, 12).map((c) => ({
      name: c.name,
      character: c.character || '',
      profile: c.profile_path ? `${TMDB_IMG}/w185${c.profile_path}` : '',
    }));

    out.trailer = pickTrailer(detail.videos, detail.original_language);

    out.ratings = [];
    if (Number(detail.vote_average) > 0) {
      out.ratings.push({
        source: 'TMDB',
        value: Number(detail.vote_average).toFixed(1),
        scale: '/10',
        votes: Number(detail.vote_count) || 0,
      });
    }

    const omdb = await fetchOmdb(omdbKey, out.imdbId, out.title, out.year);
    if (omdb) {
      out.sources.omdb = true;
      if (omdb.imdbRating && omdb.imdbRating !== 'N/A') {
        out.ratings.unshift({
          source: 'IMDb',
          value: omdb.imdbRating,
          scale: '/10',
          votes: Number(String(omdb.imdbVotes || '').replace(/[^0-9]/g, '')) || 0,
        });
      }
      const tomato = omdbRating(omdb, 'Rotten Tomatoes');
      if (tomato) out.ratings.push({ source: 'Rotten Tomatoes', value: tomato, scale: '' });
      const meta = omdbRating(omdb, 'Metacritic');
      if (meta) out.ratings.push({ source: 'Metacritic', value: meta.replace('/100', ''), scale: '/100' });

      if (!out.overview && omdb.Plot && omdb.Plot !== 'N/A') out.overview = omdb.Plot;
      if (!out.certification && omdb.Rated && omdb.Rated !== 'N/A') out.certification = omdb.Rated;
      if (!out.directors.length && omdb.Director && omdb.Director !== 'N/A') {
        out.directors = omdb.Director.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3);
      }
      if (omdb.Awards && omdb.Awards !== 'N/A') out.awards = omdb.Awards;
      if (omdb.BoxOffice && omdb.BoxOffice !== 'N/A') out.boxOffice = omdb.BoxOffice;
    } else if (!omdbKey) {
      // Distinguishes "no key configured" from "key set but the film wasn't found",
      // so the settings screen can say something useful.
      out.omdbMissingKey = true;
    }

    // Fixed order regardless of which source answered first, so the row reads the
    // same on every title: the scores people recognise, then the rest.
    const RATING_ORDER = ['IMDb', 'Rotten Tomatoes', 'Metacritic', 'TMDB'];
    out.ratings.sort((a, b) => RATING_ORDER.indexOf(a.source) - RATING_ORDER.indexOf(b.source));

    const backdrop = detail.backdrop_path || hit.backdrop_path;
    // remote: a film not in the library (OTT releases) — link TMDB's image, store nothing.
    if (remote) out.backdropUrl = backdrop ? `${TMDB_IMG}/w1280${backdrop}` : '';
    else out.hasBackdrop = await cacheBackdrop(item.id, backdrop);
    return out;
  }

  const remoteCache = new Map(); // tmdbId -> { at, data }
  /** Details for any TMDB film, library or not: the same shape as get(), kept in memory for 6 h. */
  async function lookup(tmdbId) {
    const id = Number(tmdbId) || 0;
    if (!id) return { status: 'not-found' };
    const hit = remoteCache.get(id);
    if (hit && Date.now() - hit.at < 6 * 60 * 60 * 1000) return hit.data;
    const data = await build({ id: `tmdb-${id}` }, { tmdbId: id }, { remote: true });
    if (remoteCache.size >= 300) remoteCache.delete(remoteCache.keys().next().value);
    if (data.status === 'ok') remoteCache.set(id, { at: Date.now(), data });
    return data;
  }

  function isFresh(cached) {
    if (!cached?.fetchedAt) return false;
    // Entries cached before trailers existed refetch once to pick theirs up.
    if (cached.status === 'ok' && cached.trailer === undefined) return false;
    let ttl = cached.status === 'ok' ? TTL_OK_MS : TTL_MISS_MS;
    if (cached.status === 'ok'
      && !(cached.ratings || []).some((r) => r.source === 'IMDb' || r.source === 'Rotten Tomatoes')) {
      ttl = TTL_NO_SCORES_MS;
    }
    return Date.now() - cached.fetchedAt < ttl;
  }

  /**
   * Metadata for one item. Concurrent callers share a single fetch, so ten viewers
   * opening the same title on movie night cost one round trip, not ten.
   */
  async function get(item, parsed, { refresh = false } = {}) {
    const id = item.id;
    const cached = await readCache(id);
    if (!refresh) {
      // A miss cached under an older (worse) parse of the filename refetches now.
      const reparsed = cached && cached.status !== 'ok' && parsed?.title
        && String(cached.query?.title || '').toLowerCase() !== String(parsed.title).toLowerCase();
      if (cached && isFresh(cached) && !reparsed) return cached;
      // A stale-but-usable entry still beats a spinner if the refetch fails.
      if (cached && inFlight.has(id)) return cached;
    }
    // An admin's pinned TMDB id outlives cache expiry and plain refreshes; only an
    // explicit new title or tmdbId (including 0 = unpin) replaces it.
    const pinned = Number(cached?.query?.tmdbId) || 0;
    if (pinned && parsed && parsed.tmdbId === undefined && !parsed.override) {
      parsed = { ...parsed, tmdbId: pinned };
    }

    if (inFlight.has(id)) return inFlight.get(id);

    const job = (async () => {
      try {
        const data = await build(item, parsed);
        await writeCache(id, data);
        return data;
      } catch (error) {
        log(`metadata lookup failed for ${item.name}: ${error.message}`);
        const cached = await readCache(id);
        return cached || { id, status: 'error', fetchedAt: Date.now(), sources: {} };
      } finally {
        inFlight.delete(id);
      }
    })();

    inFlight.set(id, job);
    return job;
  }

  async function peek(id) {
    return readCache(id);
  }

  function backdropFile(id) {
    const file = backdropPath(id);
    return fs.existsSync(file) ? file : null;
  }

  async function remove(id) {
    await fsp.rm(cachePath(id), { force: true });
    await fsp.rm(backdropPath(id), { force: true });
  }

  /**
   * Drop every cached record, keeping the downloaded backdrops. Used when an API
   * key changes: the stored entries were built without that source, and they would
   * otherwise stay authoritative for the full TTL.
   */
  async function invalidateAll() {
    let removed = 0;
    let entries = [];
    try { entries = await fsp.readdir(dir); } catch { return 0; }
    for (const name of entries) {
      if (!name.endsWith('.json')) continue;
      await fsp.rm(path.join(dir, name), { force: true });
      removed++;
    }
    return removed;
  }

  return { get, peek, backdropFile, remove, invalidateAll, minutesToLabel, searchTitles, lookup };
}

module.exports = { createMetadataStore, pickTrailer, VIDEO_LANGS };
