'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../public/home-logic');

const DAY = 86400000;
const NOW = new Date(2026, 11, 21, 15, 0, 0).getTime(); // 21 Dec 2026, 3 pm local

function title(key, o) {
  return Object.assign({ key, genres: [], languages: [], originalLanguage: '', rating: 0, addedAt: 0 }, o);
}

test('moodsOf maps genres to moods; comedy counts as laugh and feel-good', () => {
  assert.deepEqual(H.moodsOf(['Comedy']).sort(), ['feel', 'laugh']);
  assert.deepEqual(H.moodsOf(['Science Fiction', 'Romance']).sort(), ['love', 'thrill']);
  assert.deepEqual(H.moodsOf(['Documentary']), []);
  assert.deepEqual(H.moodsOf(undefined), []);
});

test('MOODS starts with Any', () => {
  assert.equal(H.MOODS[0].id, null);
  assert.deepEqual(H.MOODS.map((m) => m.id), [null, 'laugh', 'thrill', 'love', 'feel']);
});

test('teaser keeps the first sentence and caps it at 140 chars', () => {
  assert.equal(H.teaser('A boy traps a gangster. Then they bond.'), 'A boy traps a gangster.');
  assert.equal(H.teaser(''), '');
  assert.equal(H.teaser(null), '');
  const long = H.teaser('word '.repeat(60).trim());
  assert.ok(long.length <= 141, long.length);
  assert.ok(long.endsWith('…'));
  assert.ok(!/\s…$/.test(long));
});

test('roulettePool filters by mood and language', () => {
  const t = [
    title('a', { genres: ['Comedy'], languages: ['Telugu'] }),
    title('b', { genres: ['Thriller'], languages: ['Telugu', 'Hindi'] }),
    title('c', { genres: ['Romance'], languages: ['Tamil'] }),
  ];
  assert.deepEqual(H.roulettePool(t, { mood: null, lang: null }).map((x) => x.key), ['a', 'b', 'c']);
  assert.deepEqual(H.roulettePool(t, { mood: 'thrill', lang: null }).map((x) => x.key), ['b']);
  assert.deepEqual(H.roulettePool(t, { mood: null, lang: 'Hindi' }).map((x) => x.key), ['b']);
  assert.deepEqual(H.roulettePool(t, { mood: 'love', lang: 'Telugu' }), []);
});

test('pickIndex stays in range and handles empty', () => {
  assert.equal(H.pickIndex(0), -1);
  assert.equal(H.pickIndex(5, () => 0), 0);
  assert.equal(H.pickIndex(5, () => 0.9999), 4);
});

test('reelSteps ends on the target and spins at least two rounds', () => {
  const s = H.reelSteps(5, 3);
  assert.equal(s[s.length - 1], 3);
  assert.ok(s.length >= 10);
  s.forEach((v) => assert.ok(v >= 0 && v < 5));
  assert.deepEqual(H.reelSteps(1, 0).slice(-1), [0]);
  assert.deepEqual(H.reelSteps(0, -1), []);
});

test('reelSteps stays short for a big library', () => {
  const s = H.reelSteps(70, 41);
  assert.equal(s[s.length - 1], 41);
  assert.ok(s.length >= 20 && s.length <= 32, s.length);
  s.forEach((v) => assert.ok(v >= 0 && v < 70));
});

test('addedBadge: TODAY since local midnight, NEW within 14 days', () => {
  const midnight = new Date(2026, 11, 21).getTime();
  assert.equal(H.addedBadge(midnight + 1000, NOW), 'TODAY');
  assert.equal(H.addedBadge(midnight - 1000, NOW), 'NEW');
  assert.equal(H.addedBadge(NOW - 13 * DAY, NOW), 'NEW');
  assert.equal(H.addedBadge(NOW - 15 * DAY, NOW), '');
  assert.equal(H.addedBadge(0, NOW), '');
});

test('buildCollections: rules, min 3 titles, max 4, no duplicates', () => {
  const t = [
    title('t1', { languages: ['Telugu'], addedAt: NOW - DAY, genres: ['Comedy'], rating: 8.2 }),
    title('t2', { languages: ['Telugu'], addedAt: NOW - 2 * DAY, genres: ['Comedy'], rating: 8.5 }),
    title('t3', { languages: ['Telugu'], addedAt: NOW - 3 * DAY, genres: ['Thriller'], rating: 9 }),
    title('h1', { languages: ['Hindi'], originalLanguage: 'English', genres: ['Action'] }),
    title('h2', { languages: ['Hindi', 'English'], originalLanguage: 'English', genres: ['Science Fiction'] }),
    title('h3', { languages: ['Hindi'], originalLanguage: 'English', genres: ['Adventure'] }),
    title('x1', { languages: ['Tamil'], genres: ['Thriller'] }),
  ];
  const cols = H.buildCollections(t, NOW);
  const names = cols.map((c) => c.name);
  assert.ok(names.includes('Telugu this week'), names.join());
  assert.ok(names.includes('Hollywood in Hindi'), names.join());
  assert.ok(cols.length <= 4);
  cols.forEach((c) => assert.ok(c.titles.length >= 3, c.name));
  const sets = cols.map((c) => c.titles.map((x) => x.key).sort().join());
  assert.equal(new Set(sets).size, sets.length);
  assert.deepEqual(H.buildCollections([], NOW), []);
});
