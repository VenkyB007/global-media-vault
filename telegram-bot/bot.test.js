const test = require('node:test');
const assert = require('node:assert/strict');
const { buildSearchQuery, parseEpisodeNumber, movieFileName } = require('./bot');

test('episode search uses the compact S01E03 tag that release names carry', () => {
  const q = buildSearchQuery({ title: 'Least eligible bachelor', mediaType: 'webseries', season: 1, episode: 3 });
  assert.equal(q, 'Least eligible bachelor S01E03');
});

test('season (all episodes) search keeps the bare season tag', () => {
  const q = buildSearchQuery({ title: 'Least eligible bachelor', mediaType: 'webseries', season: 1, downloadAllEpisodes: true });
  assert.equal(q, 'Least eligible bachelor S01');
});

test('episode number parses from filter-bot button text', () => {
  assert.equal(parseEpisodeNumber('[1.04 GB] [S01E03] Least Eligible Bachelor Tom and Jerry 1080p NF WE', 1, { strict: true }), 3);
  assert.equal(parseEpisodeNumber(' 559.37 MB ◾ [S01E06] Least Eligible Bachelor 720p NF WEB DL ...', 1, { strict: true }), 6);
  assert.equal(parseEpisodeNumber('Least Eligible Bachelor 1080p NF Hindi', 1, { strict: true }), null);
});

const { extractLanguageFromTitle, _scoreForTest } = require('./bot');

test('a language word in a series title becomes the wanted audio, not part of the name', () => {
  assert.deepEqual(extractLanguageFromTitle('Least eligible bachelor telugu'), { title: 'Least eligible bachelor', language: 'Telugu' });
  assert.deepEqual(extractLanguageFromTitle('Least eligible bachelor'), { title: 'Least eligible bachelor', language: '' });
  assert.deepEqual(extractLanguageFromTitle('English'), { title: 'English', language: '' });
});

test('with Telugu wanted, the untagged Telugu original outranks the Hindi-only dub', () => {
  const ctx = { mediaType: 'webseries', season: 1, episode: 1, matchTitle: 'Least eligible bachelor', language: 'Telugu' };
  const hindi = _scoreForTest('1.27 GB | Least.Eligible.Bachelor.S01E01.1080p.NF.WEB-DL.Hindi.mkv', ctx);
  const telugu = _scoreForTest('1.14 GB | Least.Eligible.Bachelor.S01E01.Aa.Okkati.Adakku.1080p.NF.mkv', ctx);
  const tagged = _scoreForTest('470 MB | Least.Eligible.Bachelor.S01E01.720p.NF.WEB-DL.Hindi.Telugu.mkv', ctx);
  assert.ok(telugu > hindi, `telugu ${telugu} should beat hindi ${hindi}`);
  assert.ok(tagged > hindi, `tagged ${tagged} should beat hindi ${hindi}`);
});

test('movie files lead with the requested title so channel tags never become the title', () => {
  const tg = '@TG_Movies4u_Premam_2015_Malayalam_1080p_BDRip_DD5_1_384Kbps_x264.mkv';
  assert.equal(movieFileName({ movieName: 'premam 2015' }, tg), `Premam (2015) - ${tg}`);
  assert.equal(movieFileName({ movieName: 'premam' }, tg), tg); // no year → leave as is
  assert.equal(movieFileName({ title: 'Premam (2015)' }, 'Premam (2015) 1080p.mkv'), 'Premam (2015) 1080p.mkv');
});

test('a longer title is not the movie: "lenin telugu 2026" never picks Lenin Pandiyan', () => {
  const ctx = { mediaType: 'movie', matchTitle: 'lenin telugu 2026' };
  assert.equal(_scoreForTest(' 2.17 GB ◾ Lenin Pandiyan 2026 1080p Telugu - x264 - DD+5', ctx), 0);
  assert.equal(_scoreForTest('[2.17 GB] Lenin Pandiyan 2026 1080p Telugu - x264 - DD+5', ctx), 0);
  assert.equal(_scoreForTest('Lenin 2 2026 1080p Telugu.mkv', ctx), 0);
  assert.ok(_scoreForTest('️2.70 GB | Lenin 2026 Telugu TRUE WEB-DL - 1080p - AVC - DD+5.1 - 192K.mkv', ctx) > 0);
  assert.ok(_scoreForTest(' 3.66 GB ◾ Lenin 2026 1080p HS Hindi-Telugu x2', ctx) > 0);
  assert.ok(_scoreForTest('Lenin.Telugu.HQ.HDRip.mkv', ctx) > 0);
});

test('release tags right after the title still match', () => {
  const ctx = { mediaType: 'movie', matchTitle: 'uyir telugu' };
  assert.ok(_scoreForTest('Uyir 2026 1080p Telugu HQ HDRip', ctx) > 0);
  assert.ok(_scoreForTest('@TG_Movies4u_Uyir_Telugu_1080p_WEB-DL.mkv', ctx) > 0);
  const series = { mediaType: 'webseries', season: 1, episode: 1, matchTitle: 'Least eligible bachelor', language: 'Telugu' };
  assert.ok(_scoreForTest('1.14 GB | Least.Eligible.Bachelor.S01E01.Aa.Okkati.Adakku.1080p.NF.mkv', series) > 0);
});

test('punctuation in the title does not block a match: "Pushpa: The Rise"', () => {
  const ctx = { mediaType: 'movie', quality: 'Best', matchTitle: 'Pushpa: The Rise', language: 'Telugu' };
  assert.ok(_scoreForTest('[2.5 GB] Pushpa The Rise (2021) 1080p Telugu BluRay x264', ctx) > 0);
  assert.ok(_scoreForTest('Pushpa.The.Rise.Part.1.2021.1080p.Telugu', ctx) > 0);
  assert.equal(_scoreForTest('Pushpa The Rise Part 2 2021 1080p Telugu', ctx), 0);
  assert.equal(_scoreForTest('Pushpa The Rule 2024 1080p Telugu', ctx), 0);
});

test('a sequel never takes the original: "Jailer 2" (2026) rejects Jailer 2023', () => {
  const ctx = { mediaType: 'movie', quality: 'Best', matchTitle: 'Jailer 2', language: 'Telugu', year: 2026 };
  assert.equal(_scoreForTest('3.12 GB | Jailer 2023 Telugu TRUE WEB DL 1080p AVC (DD 5 1 mkv', ctx), 0);
  assert.equal(_scoreForTest('1.55 GB | Jailer 2023 Telugu HQ HDRip 1080p HEVC AAC 2 0 mkv', ctx), 0);
  assert.ok(_scoreForTest('2.9 GB | Jailer 2 2026 Telugu 1080p WEB-DL', ctx) > 0);
  assert.ok(_scoreForTest('Jailer.2.Telugu.1080p.WEB-DL', ctx) > 0);
});

test('a file naming a different year is a different film', () => {
  const ctx = { mediaType: 'movie', quality: 'Best', matchTitle: 'Pushpa: The Rise', language: 'Telugu', year: 2021 };
  assert.ok(_scoreForTest('Pushpa The Rise 2021 1080p Telugu', ctx) > 0);
  assert.ok(_scoreForTest('Pushpa The Rise 2022 1080p Telugu', ctx) > 0); // ±1 tolerance
  assert.equal(_scoreForTest('Pushpa The Rise 2018 1080p Telugu', ctx), 0);
});

const { _exactForTest } = require('./bot');

test('search stops early only on the exact file the job wants', () => {
  const ep = { mediaType: 'webseries', season: 1, episode: 10, matchTitle: 'Person of Interest', quality: 'Best', language: 'English' };
  const btn = (text) => ({ kind: 'button', buttonText: text, text });
  assert.equal(_exactForTest(btn('629 MB | Person.Of.Interest.S01E10.BluRay.1080p.10bit.5.1.x265.mkv'), ep), true);
  assert.equal(_exactForTest(btn('629 MB | Person.Of.Interest.S01E11.BluRay.1080p.x265.mkv'), ep), false, 'wrong episode');
  assert.equal(_exactForTest(btn('[1.7 GB] [S01E10] Person of Interest 2011 Number Crunch 1080p AMZN'), ep), false, 'WEB-DL keeps looking for BluRay');
  assert.equal(_exactForTest(btn('Person.Of.Interest.S01E10.BluRay.720p.mkv'), ep), false, '720p');
  assert.equal(_exactForTest(btn('Person.Of.Interest.S01E10.BluRay.1080p.Hindi.mkv'), ep), false, 'other language');
  assert.equal(_exactForTest({ kind: 'message', text: 'Person.Of.Interest.S01E10.BluRay.1080p' }, ep), false, 'not downloadable');
  assert.equal(_exactForTest(btn('Person.Of.Interest.S01.BluRay.1080p'), { ...ep, episode: null }), false, 'season discover never stops early');

  const movie = { mediaType: 'movie', matchTitle: 'Jailer 2', quality: 'Best', language: 'Telugu', year: 2026 };
  assert.equal(_exactForTest(btn('[3 GB] Jailer 2 2026 1080p BluRay Telugu x264'), movie), true);
  assert.equal(_exactForTest(btn('[3 GB] Jailer 2026 1080p BluRay Telugu x264'), movie), false, 'base film, not the sequel');
  assert.equal(_exactForTest(btn('[3 GB] Jailer 2 2026 1080p BluRay x264'), movie), false, 'language not stated');
  assert.equal(_exactForTest(btn('[9 GB] Jailer 2 2026 2160p BluRay Telugu'), movie), false, '4K is not Best');
});
