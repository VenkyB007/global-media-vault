'use strict';

/*
 * Manage library: find and delete movies, whole series, seasons or single
 * episodes. Only the superadmin and admins granted the "delete" permission see
 * it (the server enforces the same rule on every call).
 *
 * Pattern: a show → season → episode tree with tri-state checkboxes and a sticky
 * selection bar, and a GitHub-style type-to-confirm dialog whose Delete button
 * stays disabled until the title (or "delete N files") is typed exactly.
 */
(function () {
  const sheet = document.querySelector('#manage-sheet');
  const confirmDlg = document.querySelector('#manage-confirm');
  if (!sheet || !confirmDlg) return;

  const $ = (sel) => document.querySelector(sel);
  const navBtn = $('#manage-nav');
  const menuBtn = $('#manage-btn');
  const listEl = $('#manage-list');
  const emptyEl = $('#manage-empty');
  const subEl = $('#manage-sub');
  const searchEl = $('#manage-search');
  const sortEl = $('#manage-sort');
  const barEl = $('#manage-bar');
  const barText = $('#manage-bar-text');
  const historyList = $('#manage-history-list');
  const historyBox = $('#manage-history');
  const orphanBox = h('div', { class: 'manage-orphans', hidden: true });
  listEl.before(orphanBox);

  let items = [];
  let deletions = [];
  let filter = 'all';
  let query = '';
  let loading = false;
  let sizing = false;
  let orphans = { count: 0, bytes: 0 };
  let pollTimer = 0;
  const selected = new Set();
  const expanded = new Set();
  let byId = new Map();

  /* ---------------------------------------------------------------- helpers */
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }
  function bytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return `${n} B`;
    const units = ['KB', 'MB', 'GB', 'TB'];
    let v = n / 1024;
    let i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i += 1; }
    return `${v.toFixed(v < 10 ? 1 : 0)} ${units[i]}`;
  }
  function when(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    const days = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 30) return `${days} days ago`;
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const pad = (n) => String(n).padStart(2, '0');
  const sum = (ids, f) => ids.reduce((s, id) => s + (Number(f(byId.get(id))) || 0), 0);
  const fileOf = (ids) => sum(ids, (it) => it?.size);
  const pkgOf = (ids) => sum(ids, (it) => it?.pkg?.total);
  /** File on disk plus its stream package (all quality rungs + audio). */
  const sizeOf = (ids) => fileOf(ids) + pkgOf(ids);
  /** "1080p 2.1 GB · 720p 1.0 GB · audio 90 MB" across the given files. */
  function rungBreakdown(ids) {
    const rungs = {};
    let audio = 0;
    for (const id of ids) {
      const p = byId.get(id)?.pkg;
      if (!p) continue;
      for (const [name, n] of Object.entries(p.rungs || {})) rungs[name] = (rungs[name] || 0) + n;
      audio += Number(p.audio) || 0;
    }
    const parts = Object.entries(rungs)
      .sort((a, b) => parseInt(b[0], 10) - parseInt(a[0], 10))
      .map(([name, n]) => `${name} ${bytes(n)}`);
    if (audio) parts.push(`audio ${bytes(audio)}`);
    return parts;
  }
  const dirOf = (p) => { const i = String(p).replace(/\\/g, '/').lastIndexOf('/'); return i < 0 ? '' : String(p).replace(/\\/g, '/').slice(0, i); };
  const baseOf = (p) => String(p).replace(/\\/g, '/').split('/').pop();
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  /** Short name for a copy's folder: the top folder, without a "www.site.tld - " prefix. */
  function folderLabel(dir) {
    const top = dir.split('/')[0] || '(library root)';
    return top.replace(/^\s*(www\.)?[a-z0-9-]+\.[a-z.]{2,}\s*-\s*/i, '').slice(0, 60);
  }

  /* ------------------------------------------------------------- data model */
  function buildModel() {
    byId = new Map(items.map((it) => [it.id, it]));
    const shows = new Map();
    const movies = [];
    const movieCount = new Map();
    for (const it of items) {
      if (it.series) {
        let show = shows.get(it.series.key);
        if (!show) {
          show = { type: 'show', key: it.series.key, title: it.series.title, seasons: new Map(), ids: [] };
          shows.set(it.series.key, show);
        }
        let season = show.seasons.get(it.series.season);
        if (!season) {
          season = { season: it.series.season, episodes: new Map(), ids: [] };
          show.seasons.set(it.series.season, season);
        }
        if (!season.episodes.has(it.series.episode)) season.episodes.set(it.series.episode, []);
        season.episodes.get(it.series.episode).push(it.id);
        season.ids.push(it.id);
        show.ids.push(it.id);
      } else {
        const k = `${norm(it.title)}|${it.year || ''}`;
        movieCount.set(k, (movieCount.get(k) || 0) + 1);
        movies.push({ type: 'movie', key: it.id, title: it.title, item: it, ids: [it.id], dupKey: k });
      }
    }
    for (const m of movies) m.dupe = movieCount.get(m.dupKey) > 1;
    for (const show of shows.values()) {
      show.dupe = false;
      for (const season of show.seasons.values()) {
        season.dupeEps = new Set([...season.episodes].filter(([, ids]) => ids.length > 1).map(([n]) => n));
        if (season.dupeEps.size) show.dupe = true;
      }
    }
    return { shows: [...shows.values()], movies };
  }

  function episodeMatches(it, q) {
    const label = `s${pad(it.series.season)}e${pad(it.series.episode)}`;
    return norm(it.path).includes(q) || label.includes(q.replace(/\s/g, ''));
  }

  /** Entries to show after search + filter, each with the ids actually visible under it. */
  function visibleEntries(model) {
    const q = norm(query);
    const out = [];
    if (filter !== 'movies') {
      for (const show of model.shows) {
        if (filter === 'dupes' && !show.dupe) continue;
        const titleHit = !q || norm(show.title).includes(q);
        const seasons = [];
        for (const season of [...show.seasons.values()].sort((a, b) => a.season - b.season)) {
          const eps = [];
          for (const [epNo, ids] of [...season.episodes].sort((a, b) => a[0] - b[0])) {
            if (filter === 'dupes' && ids.length < 2) continue;
            const shown = titleHit ? ids : ids.filter((id) => episodeMatches(byId.get(id), q));
            if (shown.length) eps.push({ epNo, ids: shown, dupe: ids.length > 1 });
          }
          if (eps.length) seasons.push({ season, eps, ids: eps.flatMap((e) => e.ids) });
        }
        if (!seasons.length) continue;
        out.push({ ...show, shownSeasons: seasons, shownIds: seasons.flatMap((s) => s.ids), forceOpen: (!titleHit && !!q) || filter === 'dupes' });
      }
    }
    if (filter !== 'series') {
      for (const m of model.movies) {
        if (filter === 'dupes' && !m.dupe) continue;
        if (q && !norm(m.title).includes(q) && !norm(m.item.path).includes(q)) continue;
        out.push({ ...m, shownIds: m.ids });
      }
    }
    const newest = (e) => e.shownIds.reduce((mx, id) => { const a = byId.get(id).createdAt || ''; return a > mx ? a : mx; }, '');
    const views = (e) => sum(e.ids, (it) => it.views);
    const sort = sortEl.value;
    out.sort((a, b) => {
      if (sort === 'largest') return sizeOf(b.ids) - sizeOf(a.ids);
      if (sort === 'least') return views(a) - views(b) || newest(a).localeCompare(newest(b));
      if (sort === 'name') return a.title.localeCompare(b.title);
      return newest(b).localeCompare(newest(a));
    });
    return out;
  }

  /* -------------------------------------------------------------- rendering */
  function checkbox(ids, label) {
    const on = ids.filter((id) => selected.has(id)).length;
    const box = h('input', { type: 'checkbox', class: 'manage-check', 'aria-label': `Select ${label}`, 'data-ids': ids.join(',') });
    box.checked = on > 0 && on === ids.length;
    box.indeterminate = on > 0 && on < ids.length;
    return box;
  }
  function trashBtn(ids, label) {
    return h('button', { type: 'button', class: 'manage-row-del', 'data-del': ids.join(','), title: `Delete ${label}`, 'aria-label': `Delete ${label}` },
      h('span', { 'aria-hidden': 'true', class: 'manage-trash' }));
  }
  function caret(key, open, label) {
    return h('button', { type: 'button', class: `manage-caret${open ? ' is-open' : ''}`, 'data-toggle': key, 'aria-expanded': String(open), 'aria-label': `${open ? 'Collapse' : 'Expand'} ${label}` });
  }
  function thumb(id) {
    const img = h('img', { class: 'manage-thumb', src: `/thumb/${id}`, alt: '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => img.classList.add('is-missing'));
    return img;
  }
  function stats(ids) {
    const v = sum(ids, (it) => it.views);
    const last = ids.map((id) => byId.get(id).lastWatched).filter(Boolean).sort().pop();
    const added = ids.map((id) => byId.get(id).createdAt).filter(Boolean).sort().pop();
    const file = fileOf(ids);
    const pkg = pkgOf(ids);
    const packaged = ids.filter((id) => byId.get(id).pkg).length;
    const parts = rungBreakdown(ids);
    const rungTitle = packaged
      ? `Stream package${packaged < ids.length ? ` (${packaged} of ${ids.length} files packaged)` : ''}: ${parts.join(', ')}`
      : (sizing ? 'Measuring…' : 'Not packaged yet');
    return [
      h('span', { class: 'manage-col manage-file-size', title: 'Original file', text: bytes(file) }),
      h('span', { class: 'manage-col manage-rungs', title: rungTitle },
        h('span', { text: packaged ? bytes(pkg) : (sizing ? '…' : '—') }),
        parts.length ? h('small', { text: parts.slice(0, 2).map((p) => p.replace(/ .*/, '')).join(' · ') }) : null),
      h('span', { class: 'manage-col manage-size', title: `File ${bytes(file)} + rungs ${bytes(pkg)}` },
        h('span', { text: bytes(file + pkg) }),
        h('small', { class: 'manage-size-split', text: `${bytes(file)} + ${bytes(pkg)}` })),
      h('span', { class: 'manage-col manage-views', title: last ? `Last watched ${when(last)}` : 'Never watched', text: v ? `${v} view${v === 1 ? '' : 's'}` : 'Unwatched' }),
      h('span', { class: 'manage-col manage-added', title: added || '', text: when(added) }),
    ];
  }

  function renderShow(entry) {
    const key = `show:${entry.key}`;
    const open = expanded.has(key) || entry.forceOpen;
    const seasonsTotal = entry.seasons.size;
    const epsTotal = [...entry.seasons.values()].reduce((s, x) => s + x.episodes.size, 0);
    const row = h('div', { class: 'manage-row manage-row--show', role: 'treeitem', 'aria-expanded': String(open) },
      checkbox(entry.shownIds, entry.title),
      caret(key, open, entry.title),
      thumb(entry.ids[0]),
      h('div', { class: 'manage-name' },
        h('strong', { text: entry.title }),
        h('small', {}, `Series · ${seasonsTotal} season${seasonsTotal === 1 ? '' : 's'} · ${epsTotal} episode${epsTotal === 1 ? '' : 's'}`,
          entry.ids.length > epsTotal ? h('span', { class: 'manage-badge', text: `${entry.ids.length - epsTotal} duplicate file${entry.ids.length - epsTotal === 1 ? '' : 's'}` }) : null)),
      ...stats(entry.ids),
      trashBtn(entry.ids, `the whole series ${entry.title}`));
    const wrap = h('div', { class: 'manage-group' }, row);
    if (!open) return wrap;
    for (const s of entry.shownSeasons) wrap.append(renderSeason(entry, s));
    return wrap;
  }

  function renderSeason(show, s) {
    const key = `season:${show.key}:${s.season.season}`;
    const open = expanded.has(key) || show.forceOpen || s.season.dupeEps.size > 0 && filter === 'dupes';
    const label = `${show.title} season ${s.season.season}`;
    const allIds = s.season.ids;
    const row = h('div', { class: 'manage-row manage-row--season', role: 'treeitem', 'aria-expanded': String(open) },
      checkbox(s.ids, label),
      caret(key, open, label),
      h('div', { class: 'manage-name' },
        h('strong', { text: `Season ${s.season.season}` }),
        h('small', {}, `${s.season.episodes.size} episode${s.season.episodes.size === 1 ? '' : 's'}`,
          s.season.dupeEps.size ? h('span', { class: 'manage-badge', text: `${s.season.dupeEps.size} with 2+ copies` }) : null)),
      ...stats(allIds),
      trashBtn(allIds, label));
    const wrap = h('div', { class: 'manage-subgroup' }, row);

    // Two copies of the same season (e.g. a Telegram download and a hand-copied
    // pack): let the admin pick one copy by its folder in one click.
    const folders = new Map();
    for (const id of allIds) {
      const d = dirOf(byId.get(id).path);
      if (!folders.has(d)) folders.set(d, []);
      folders.get(d).push(id);
    }
    if (folders.size > 1 && s.season.dupeEps.size) {
      wrap.append(h('div', { class: 'manage-copies' },
        h('span', { class: 'manage-copies-label', text: 'Copies:' }),
        [...folders].map(([d, ids]) => h('button', {
          type: 'button', class: 'manage-copy', 'data-select': ids.join(','), title: `Select every file in ${d || 'the library root'}`,
        }, h('span', { class: 'manage-copy-name', text: folderLabel(d) }), h('small', { text: `${ids.length} file${ids.length === 1 ? '' : 's'} · ${bytes(sizeOf(ids))}` })))));
    }
    if (!open) return wrap;
    for (const ep of s.eps) {
      for (const id of ep.ids) {
        const it = byId.get(id);
        const epLabel = `S${pad(it.series.season)}E${pad(it.series.episode)}`;
        wrap.append(h('div', { class: `manage-row manage-row--episode${ep.dupe ? ' is-dupe' : ''}`, role: 'treeitem' },
          checkbox([id], `${show.title} ${epLabel}`),
          h('span', { class: 'manage-ep', text: `E${pad(it.series.episode)}` }),
          h('div', { class: 'manage-name' },
            h('span', { class: 'manage-file', title: it.path, text: baseOf(it.path) }),
            h('small', { title: it.path }, dirOf(it.path) || 'Library root', it.addedBy ? ` · added by ${it.addedBy}` : '',
              ep.dupe ? h('span', { class: 'manage-badge', text: 'Duplicate' }) : null)),
          ...stats([id]),
          trashBtn([id], `${show.title} ${epLabel}`)));
      }
    }
    return wrap;
  }

  function renderMovie(entry) {
    const it = entry.item;
    const name = it.year ? `${entry.title} (${it.year})` : entry.title;
    return h('div', { class: 'manage-group' },
      h('div', { class: 'manage-row manage-row--movie', role: 'treeitem' },
        checkbox([it.id], name),
        h('span', { class: 'manage-caret-spacer' }),
        thumb(it.id),
        h('div', { class: 'manage-name' },
          h('strong', { text: name }),
          h('small', { title: it.path }, it.source === 'upload' ? 'Upload' : 'Movie', ' · ', it.path, it.addedBy ? ` · added by ${it.addedBy}` : '',
            entry.dupe ? h('span', { class: 'manage-badge', text: 'Duplicate' }) : null)),
        ...stats([it.id]),
        trashBtn([it.id], name)));
  }

  function render() {
    const model = buildModel();
    const entries = visibleEntries(model);
    const head = h('div', { class: 'manage-row manage-row--head', 'aria-hidden': 'true' },
      h('span', {}), h('span', {}), h('span', {}), h('span', { text: 'Title' }),
      h('span', { class: 'manage-col manage-file-size', text: 'File' }),
      h('span', { class: 'manage-col manage-rungs', text: 'Rungs' }),
      h('span', { class: 'manage-col manage-size', text: 'Total' }),
      h('span', { class: 'manage-col manage-views', text: 'Views' }),
      h('span', { class: 'manage-col manage-added', text: 'Added' }),
      h('span', {}));
    listEl.replaceChildren(...(entries.length ? [head] : []), ...entries.map((e) => (e.type === 'show' ? renderShow(e) : renderMovie(e))));
    emptyEl.hidden = loading || entries.length > 0;
    emptyEl.textContent = items.length ? 'Nothing matches.' : 'The library is empty.';
    const titles = model.shows.length + model.movies.length;
    subEl.textContent = loading && !items.length ? 'Loading…'
      : `${model.shows.length} series · ${model.movies.length} movies · ${items.length} files. `
        + `Files ${bytes(fileOf(items.map((i) => i.id)))} + rungs ${bytes(pkgOf(items.map((i) => i.id)))} = ${bytes(sizeOf(items.map((i) => i.id)))}`
        + (sizing ? ' (still measuring rungs…)' : '')
        ;
    renderOrphans();
    if (!titles && !loading) subEl.textContent = 'The library is empty.';
    renderBar();
  }

  function renderOrphans() {
    const n = orphans.count || 0;
    orphanBox.hidden = !n || filter === 'series' || filter === 'movies';
    if (orphanBox.hidden) return;
    orphanBox.replaceChildren(
      h('div', { class: 'manage-orphans-text' },
        h('strong', { text: `${n} leftover stream package${n === 1 ? '' : 's'} · ${bytes(orphans.bytes)}` }),
        h('small', { text: 'Rungs built for files that were later renamed, moved or deleted. Nothing plays them. The server also clears these a few minutes after it starts.' })),
      h('button', { type: 'button', class: 'manage-btn-danger', onclick: openOrphanConfirm }, 'Review and remove…'));
  }

  function renderBar() {
    for (const id of [...selected]) if (!byId.has(id)) selected.delete(id);
    barEl.hidden = selected.size === 0;
    const ids = [...selected];
    barText.textContent = `${ids.length} file${ids.length === 1 ? '' : 's'} selected · ${bytes(sizeOf(ids))}`;
  }

  function renderHistory() {
    historyBox.hidden = deletions.length === 0;
    historyList.replaceChildren(...deletions.map((entry) => {
      const files = entry.files || [];
      return h('li', {},
        h('details', {},
          h('summary', {},
            h('strong', { text: `${entry.count} file${entry.count === 1 ? '' : 's'} · ${bytes(entry.bytes)}` }),
            ` by ${entry.by || 'unknown'} · ${new Date(entry.at).toLocaleString()}`),
          h('ul', { class: 'manage-history-files' }, files.slice(0, 50).map((f) => h('li', { text: f })),
            files.length > 50 ? h('li', { text: `…and ${files.length - 50} more` }) : null)));
    }));
  }

  /* ------------------------------------------------------------------ data */
  async function load() {
    loading = true;
    render();
    try {
      const r = await fetch('/api/manage/library', { cache: 'no-store' });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || `Could not load the library (${r.status}).`);
      items = body.items || [];
      deletions = body.history || [];
      sizing = Boolean(body.sizing);
      orphans = body.orphans || { count: 0, bytes: 0 };
    } catch (err) {
      subEl.textContent = err.message;
    } finally {
      loading = false;
    }
    render();
    renderHistory();
    // The first rung scan can take a minute; refresh quietly until it is done.
    clearTimeout(pollTimer);
    if (sizing && sheet.open) pollTimer = setTimeout(quietReload, 4000);
  }

  /** Re-fetch sizes without flashing "Loading…" or losing selection / expansion. */
  async function quietReload() {
    if (!sheet.open) return;
    try {
      const r = await fetch('/api/manage/library', { cache: 'no-store' });
      if (!r.ok) return;
      const body = await r.json();
      items = body.items || items;
      sizing = Boolean(body.sizing);
      orphans = body.orphans || orphans;
      render();
    } catch { /* next tick retries */ }
    clearTimeout(pollTimer);
    if (sizing && sheet.open) pollTimer = setTimeout(quietReload, 4000);
  }

  /* ---------------------------------------------------------- confirmation */
  const cList = $('#manage-confirm-list');
  const cTitle = $('#manage-confirm-title');
  const cTotal = $('#manage-confirm-total');
  const cGo = $('#manage-confirm-go');
  const cStatus = $('#manage-confirm-status');
  const cWarn = confirmDlg.querySelector('.manage-warn');
  const cViewers = $('#manage-confirm-viewers');
  let pending = null; // { kind, ids }

  /** "Show — Season 1: E01–E06 (6 files)" / "Movie (2024)" lines for the dialog. */
  function describe(ids) {
    const lines = new Map();
    for (const id of ids) {
      const it = byId.get(id);
      if (!it) continue;
      if (it.series) {
        const k = `${it.series.key}:${it.series.season}`;
        if (!lines.has(k)) lines.set(k, { show: it.series.title, season: it.series.season, eps: [], files: 0 });
        const l = lines.get(k);
        l.eps.push(it.series.episode);
        l.files += 1;
      } else {
        lines.set(`m:${id}`, { movie: it.year ? `${it.title} (${it.year})` : it.title, files: 1 });
      }
    }
    return [...lines.values()].map((l) => {
      if (l.movie) return l.movie;
      const eps = [...new Set(l.eps)].sort((a, b) => a - b);
      const range = eps.length === 1 ? `E${pad(eps[0])}` : `E${pad(eps[0])}–E${pad(eps[eps.length - 1])}`;
      return `${l.show} — Season ${l.season}: ${range} (${l.files} file${l.files === 1 ? '' : 's'})`;
    });
  }

  function openConfirm(ids) {
    ids = ids.filter((id) => byId.has(id));
    if (!ids.length) return;
    const titles = new Set(ids.map((id) => byId.get(id).title));
    const n = ids.length;
    pending = { kind: 'media', ids };
    cWarn.textContent = 'The files are removed from the PC permanently. This cannot be undone.';
    cTitle.textContent = titles.size === 1 ? `Delete ${[...titles][0]}?` : `Delete ${n} files?`;
    const lines = describe(ids);
    cList.replaceChildren(...lines.slice(0, 8).map((l) => h('li', { text: l })),
      lines.length > 8 ? h('li', { class: 'manage-more', text: `…and ${lines.length - 8} more` }) : '');
    cTotal.textContent = `${n} file${n === 1 ? '' : 's'}. ${bytes(sizeOf(ids))} will be freed: ${bytes(fileOf(ids))} of files and ${bytes(pkgOf(ids))} of stream rungs.`;
    cGo.disabled = false;
    cGo.textContent = `Delete ${n} file${n === 1 ? '' : 's'}`;
    cStatus.textContent = '';
    showViewers(ids);
    confirmDlg.showModal();
    $('#manage-confirm-cancel').focus();
  }

  /** Live streams and part-watched resume points for the titles about to go. */
  async function showViewers(ids) {
    const token = (showViewers.token = (showViewers.token || 0) + 1);
    cViewers.hidden = false;
    cViewers.replaceChildren(h('p', { class: 'viewer-checking', text: 'Checking who’s watching…' }));
    const data = typeof fetchViewers === 'function' ? await fetchViewers(ids) : null;
    if (token !== showViewers.token || !pending) return;
    if (!data) {
      cViewers.replaceChildren(h('p', { class: 'viewer-checking', text: 'Couldn’t check who’s watching.' }));
      return;
    }
    const multi = ids.length > 1;
    const label = (id) => {
      const it = byId.get(id);
      if (!multi || !it) return '';
      return it.series ? `${it.series.title} S${pad(it.series.season)}E${pad(it.series.episode)}` : it.title;
    };
    cViewers.replaceChildren(viewerGroupsNode(data, label));
  }

  function openOrphanConfirm() {
    const list = orphans.items || [];
    if (!list.length) return;
    const n = list.length;
    pending = { kind: 'orphans', ids: list.map((o) => o.id) };
    cViewers.hidden = true;
    cTitle.textContent = `Remove ${n} leftover stream package${n === 1 ? '' : 's'}?`;
    cWarn.textContent = 'Only these unused streaming copies are removed. No movie or episode file is touched, and every title in the library keeps its own rungs.';
    cList.replaceChildren(...list.map((o) => h('li', {},
      `${o.name ? baseOf(o.name) : 'Unfinished encode (no name)'} · ${bytes(o.bytes)}`,
      h('small', { class: 'manage-orphan-meta', text: ` ${o.status === 'ready' ? 'built' : o.status} ${when(o.modified).toLowerCase()}` }))));
    cTotal.textContent = `${bytes(orphans.bytes)} will be freed.`;
    cGo.disabled = false;
    cGo.textContent = `Remove ${n} package${n === 1 ? '' : 's'}`;
    cStatus.textContent = '';
    confirmDlg.showModal();
    $('#manage-confirm-cancel').focus();
  }

  $('#manage-confirm-cancel').addEventListener('click', () => confirmDlg.close());
  confirmDlg.addEventListener('close', () => { pending = null; });
  $('#manage-confirm-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!pending) return;
    const { ids, kind } = pending;
    cGo.disabled = true;
    cStatus.textContent = kind === 'orphans' ? 'Removing…' : 'Deleting…';
    if (kind === 'orphans') {
      try {
        const r = await fetch('/api/manage/orphans/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids, confirmCount: ids.length }),
        });
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error || `Remove failed (${r.status}).`);
        confirmDlg.close();
        await load();
        subEl.textContent = `Removed ${body.removed} leftover package${body.removed === 1 ? '' : 's'}, freed ${bytes(body.bytes)}.`
          + (body.skipped ? ` ${body.skipped} were skipped because they are no longer leftovers.` : '');
      } catch (err) {
        cStatus.textContent = err.message;
        cGo.disabled = false;
      }
      return;
    }
    try {
      const r = await fetch('/api/manage/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, confirmCount: ids.length }),
      });
      let body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || `Delete failed (${r.status}).`);
      // A long delete keeps running on the server; follow it instead of holding one request open.
      let misses = 0;
      while (body.pending) {
        cStatus.textContent = `Deleting… ${body.done} of ${body.total} done. Keep this open.`;
        await new Promise((resolve) => setTimeout(resolve, 2000));
        try {
          const p = await fetch(`/api/manage/delete/${body.job}`);
          const next = await p.json().catch(() => null);
          if (p.status === 404 || p.status === 403 || p.status === 500) throw Object.assign(new Error((next && next.error) || `Delete failed (${p.status}).`), { final: true });
          if (!p.ok || !next) throw new Error(`Lost contact with the server (${p.status}).`);
          body = next;
          misses = 0;
        } catch (err) {
          misses += 1;
          if (err.final || misses > 30) throw err.final ? err : new Error('Lost contact with the server. The delete may still be running: reload in a minute to check.');
        }
      }
      cStatus.textContent = '';
      for (const d of body.deleted || []) selected.delete(d.id);
      const failed = body.failed || [];
      confirmDlg.close();
      await load();
      subEl.textContent = `Deleted ${(body.deleted || []).length} file${(body.deleted || []).length === 1 ? '' : 's'}, freed ${bytes(body.freed)}.`
        + (failed.length ? ` ${failed.length} could not be deleted: ${failed[0].error}` : '');
      if (typeof window.refreshLibraryItems === 'function') window.refreshLibraryItems();
    } catch (err) {
      cStatus.textContent = err.message;
      cGo.disabled = false;
    }
  });

  /* ---------------------------------------------------------------- events */
  listEl.addEventListener('change', (e) => {
    const box = e.target.closest('.manage-check');
    if (!box) return;
    const ids = box.dataset.ids.split(',').filter(Boolean);
    const on = box.checked;
    for (const id of ids) on ? selected.add(id) : selected.delete(id);
    render();
  });
  listEl.addEventListener('click', (e) => {
    const t = e.target.closest('[data-toggle]');
    if (t) {
      const key = t.dataset.toggle;
      expanded.has(key) ? expanded.delete(key) : expanded.add(key);
      render();
      return;
    }
    const del = e.target.closest('[data-del]');
    if (del) { openConfirm(del.dataset.del.split(',')); return; }
    const pick = e.target.closest('[data-select]');
    if (pick) {
      const ids = pick.dataset.select.split(',');
      const all = ids.every((id) => selected.has(id));
      for (const id of ids) all ? selected.delete(id) : selected.add(id);
      render();
    }
  });
  let searchTimer = 0;
  searchEl.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { query = searchEl.value; render(); }, 120);
  });
  sortEl.addEventListener('change', render);
  sheet.querySelectorAll('[data-filter]').forEach((chip) => chip.addEventListener('click', () => {
    filter = chip.dataset.filter;
    sheet.querySelectorAll('[data-filter]').forEach((c) => {
      const on = c === chip;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    render();
  }));
  $('#manage-clear').addEventListener('click', () => { selected.clear(); render(); });
  $('#manage-delete-selected').addEventListener('click', () => openConfirm([...selected]));
  $('#manage-refresh').addEventListener('click', load);

  function openSheet() {
    if (!sheet.open) sheet.showModal();
    document.body.classList.add('sheet-open');
    load();
    setTimeout(() => searchEl.focus(), 50);
  }
  function closeSheet() {
    clearTimeout(pollTimer);
    if (sheet.open) sheet.close();
    document.body.classList.remove('sheet-open');
    if (location.hash === '#manage') window.history.replaceState(null, '', location.pathname + location.search);
  }
  $('#manage-close').addEventListener('click', closeSheet);
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  navBtn?.addEventListener('click', openSheet);
  menuBtn?.addEventListener('click', openSheet);

  /* ------------------------------------------------------------ visibility */
  fetch('/api/whoami', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((me) => {
      const allowed = Boolean(me && me.canManageLibrary);
      if (navBtn) navBtn.hidden = !allowed;
      if (menuBtn) menuBtn.hidden = !allowed;
      if (allowed && location.hash === '#manage') openSheet();
    })
    .catch(() => {});
}());
