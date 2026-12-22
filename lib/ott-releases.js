'use strict';

// Week-by-week list of films that reached OTT in India, from TMDB's digital
// release dates (release type 4, region IN). Feeds Settings → Add to Cinewave →
// OTT releases. Nothing here queues anything: the page's Add button posts to
// /api/telegram/jobs like the search box does.

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p';
const REGION = 'IN';
const DIGITAL = 4;
const MAX_PAGES = 5; // 20 a page; a busy week in India is ~60
const WEEK_TTL_MS = 60 * 60 * 1000;
const DETAIL_TTL_MS = 6 * 60 * 60 * 1000;

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Monday–Sunday (local dates) of the week `offset` weeks from the one holding `now`. */
function weekRange(offset = 0, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + offset * 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return { from: ymd(start), to: ymd(end) };
}

/** India digital release inside [from, to], else the earliest India digital one: { date, note }. */
function digitalRelease(releaseDates, from, to) {
  const india = (releaseDates?.results || []).find((r) => r.iso_3166_1 === REGION);
  const list = (india?.release_dates || [])
    .filter((r) => r.type === DIGITAL && r.release_date)
    .map((r) => ({ date: r.release_date.slice(0, 10), note: String(r.note || '').trim() }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return list.find((r) => r.date >= from && r.date <= to) || list[0] || { date: '', note: '' };
}

/** First subscription service in India, else first rent/buy one, else ''. */
function ottName(providers) {
  const india = providers?.results?.[REGION];
  const pick = india?.flatrate?.[0] || india?.ads?.[0] || india?.free?.[0] || india?.rent?.[0] || india?.buy?.[0];
  return pick?.provider_name || '';
}

function createOttReleases({ getTmdbKey, fetchImpl = fetch }) {
  const weekCache = new Map(); // from -> { at, items }
  const detailCache = new Map(); // tmdbId -> { at, detail }

  async function tmdb(path, params, key) {
    const url = new URL(`${TMDB_BASE}/${path}`);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
    url.searchParams.set('api_key', key);
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(12000) });
    if (!res.ok) throw new Error(`TMDB ${path} answered ${res.status}`);
    return res.json();
  }

  async function detail(id, key) {
    const hit = detailCache.get(id);
    if (hit && Date.now() - hit.at < DETAIL_TTL_MS) return hit.detail;
    const d = await tmdb(`movie/${id}`, { append_to_response: 'release_dates,watch/providers' }, key);
    if (detailCache.size >= 2000) detailCache.delete(detailCache.keys().next().value);
    detailCache.set(id, { at: Date.now(), detail: d });
    return d;
  }

  /** Films whose India digital release falls in the week; cached an hour. */
  async function week(offset) {
    const { from, to } = weekRange(offset);
    const cached = weekCache.get(from);
    if (cached && Date.now() - cached.at < WEEK_TTL_MS) return { from, to, items: cached.items };
    const key = await getTmdbKey();
    if (!key) {
      const err = new Error('No TMDB key configured.');
      err.status = 503;
      throw err;
    }
    const hits = [];
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const data = await tmdb('discover/movie', {
        region: REGION, with_release_type: DIGITAL,
        'release_date.gte': from, 'release_date.lte': to,
        sort_by: 'popularity.desc', include_adult: 'false', page,
      }, key);
      hits.push(...(data.results || []));
      if (page >= (data.total_pages || 1)) break;
    }
    const items = [];
    // A few details at a time: TMDB allows ~40 requests a second.
    for (let i = 0; i < hits.length; i += 6) {
      const batch = await Promise.all(hits.slice(i, i + 6).map(async (h) => {
        let d = null;
        try { d = await detail(h.id, key); } catch { /* list it without date or service */ }
        const rel = digitalRelease(d?.release_dates, from, to);
        return {
          tmdbId: h.id,
          title: String(h.title || h.original_title || '').trim(),
          originalTitle: h.original_title && h.original_title !== h.title ? h.original_title : '',
          year: /^\d{4}/.test(h.release_date || '') ? Number(h.release_date.slice(0, 4)) : null,
          language: String(h.original_language || ''),
          rating: h.vote_count >= 5 ? Math.round(h.vote_average * 10) / 10 : null,
          poster: h.poster_path ? `${TMDB_IMG}/w342${h.poster_path}` : null,
          date: rel.date || from,
          // TMDB editors name the service in the release note ("Netflix", "JioHotstar (extended version)").
          ott: rel.note.replace(/\s*\(.*\)$/, '') || ottName(d?.['watch/providers']),
        };
      }));
      items.push(...batch.filter((x) => x.title));
    }
    if (weekCache.size >= 20) weekCache.delete(weekCache.keys().next().value);
    weekCache.set(from, { at: Date.now(), items });
    return { from, to, items };
  }

  return { week };
}

module.exports = { createOttReleases, weekRange, digitalRelease, ottName };
