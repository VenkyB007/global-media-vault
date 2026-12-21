/* Home page selection logic: moods, Movie Roulette and Collections.
   Pure functions, no DOM. ES2015 only (old TV / Android WebViews parse this file
   directly): no optional chaining, nullish coalescing, async or object spread.
   Browser: window.HomeLogic. Node tests: require('../public/home-logic'). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HomeLogic = api;
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY_MS = 86400000;
  var NEW_DAYS = 14;

  var MOOD_GENRES = {
    laugh: ['Comedy'],
    thrill: ['Action', 'Thriller', 'Crime', 'Mystery', 'Horror', 'Science Fiction', 'Adventure'],
    love: ['Romance'],
    feel: ['Family', 'Comedy', 'Drama', 'Music', 'Animation'],
  };

  var MOODS = [
    { id: null, label: 'Any' },
    { id: 'laugh', label: 'Make me laugh' },
    { id: 'thrill', label: 'Thrill me' },
    { id: 'love', label: 'Romance' },
    { id: 'feel', label: 'Feel-good' },
  ];

  function moodsOf(genres) {
    var list = genres || [];
    return Object.keys(MOOD_GENRES).filter(function (mood) {
      return MOOD_GENRES[mood].some(function (g) { return list.indexOf(g) !== -1; });
    });
  }

  function teaser(overview) {
    var text = String(overview || '').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    var m = text.match(/^.+?[.!?](?=\s|$)/);
    var first = m ? m[0] : text;
    if (first.length <= 140) return first;
    var cut = first.slice(0, 140);
    var space = cut.lastIndexOf(' ');
    return (space > 60 ? cut.slice(0, space) : cut).replace(/[\s,;:]+$/, '') + '…';
  }

  function roulettePool(titles, filter) {
    var mood = filter && filter.mood;
    var lang = filter && filter.lang;
    return (titles || []).filter(function (t) {
      if (mood && moodsOf(t.genres).indexOf(mood) === -1) return false;
      if (lang && (t.languages || []).indexOf(lang) === -1) return false;
      return true;
    });
  }

  function pickIndex(len, rand) {
    if (!len) return -1;
    var r = (rand || Math.random)();
    return Math.min(len - 1, Math.floor(r * len));
  }

  /** Indices the reel shows, ending on target: two full rounds of a small pool,
      the last ~28 neighbours of the target in a big one (a spin stays a few seconds). */
  function reelSteps(len, target) {
    if (!len || target < 0) return [];
    var steps = [];
    var total = len * 2 <= 28 ? Math.max(2, Math.ceil(12 / len)) * len + target + 1 : 28;
    for (var i = total - 1; i >= 0; i--) steps.push(((target - i) % len + len) % len);
    return steps;
  }

  function addedBadge(addedMs, nowMs) {
    if (!addedMs) return '';
    var d = new Date(nowMs);
    var midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    if (addedMs >= midnight) return 'TODAY';
    if (nowMs - addedMs < NEW_DAYS * DAY_MS) return 'NEW';
    return '';
  }

  function countBy(titles, keysOf) {
    var counts = {};
    titles.forEach(function (t) {
      keysOf(t).forEach(function (k) { if (k) counts[k] = (counts[k] || 0) + 1; });
    });
    return Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
  }

  function byRating(a, b) { return (b.rating || 0) - (a.rating || 0) || (b.addedAt || 0) - (a.addedAt || 0); }
  function byNewest(a, b) { return (b.addedAt || 0) - (a.addedAt || 0); }
  function langsOf(t) { return t.languages || []; }

  function buildCollections(titles, nowMs) {
    var all = titles || [];
    var candidates = [];

    var recent = all.filter(function (t) { return t.addedAt && nowMs - t.addedAt < NEW_DAYS * DAY_MS; });
    countBy(recent, langsOf).slice(0, 1).forEach(function (lang) {
      candidates.push({ id: 'week-' + lang, name: lang + ' this week', sub: 'Fresh ' + lang + ' releases',
        titles: recent.filter(function (t) { return langsOf(t).indexOf(lang) !== -1; }).sort(byNewest) });
    });

    var dubbed = all.filter(function (t) { return t.originalLanguage === 'English'; });
    countBy(dubbed, function (t) { return langsOf(t).filter(function (l) { return l !== 'English'; }); })
      .slice(0, 1).forEach(function (lang) {
        candidates.push({ id: 'dub-' + lang, name: 'Hollywood in ' + lang, sub: 'Big films, dubbed',
          titles: dubbed.filter(function (t) { return langsOf(t).indexOf(lang) !== -1; }).sort(byRating) });
      });

    var great = all.filter(function (t) { return (t.rating || 0) >= 8; });
    countBy(great, langsOf).slice(0, 1).forEach(function (lang) {
      candidates.push({ id: 'gems-' + lang, name: lang + ' gems', sub: 'Rated 8 and up',
        titles: great.filter(function (t) { return langsOf(t).indexOf(lang) !== -1; }).sort(byRating) });
    });

    [['thrill', 'Edge of your seat', 'Thrillers, action and mystery'],
      ['feel', 'Feel-good picks', 'Warm films to unwind with'],
      ['love', 'Love stories', 'Romance in every language'],
      ['laugh', 'Laugh out loud', 'Comedies to cheer you up']].forEach(function (m) {
      candidates.push({ id: 'mood-' + m[0], name: m[1], sub: m[2],
        titles: all.filter(function (t) { return moodsOf(t.genres).indexOf(m[0]) !== -1; }).sort(byRating) });
    });

    var out = [];
    var seen = {};
    candidates.forEach(function (c) {
      if (out.length >= 4 || c.titles.length < 3) return;
      var sig = c.titles.map(function (t) { return t.key; }).sort().join('|');
      if (seen[sig]) return;
      seen[sig] = true;
      out.push(c);
    });
    return out;
  }

  return {
    MOODS: MOODS, moodsOf: moodsOf, teaser: teaser, roulettePool: roulettePool, pickIndex: pickIndex,
    reelSteps: reelSteps, addedBadge: addedBadge, buildCollections: buildCollections,
  };
}));
