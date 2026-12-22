const test = require('node:test');
const assert = require('node:assert/strict');
const { parseEpisode } = require('./series');

test('episodes in "<Show>/Season NN/" take the show folder name', () => {
  const ep = parseEpisode('Least eligible bachelor/Season 01/Least Eligible Bachelor S01E06 - x.mkv');
  assert.equal(ep.title, 'Least Eligible Bachelor');
  assert.equal(ep.key, 'least-eligible-bachelor');
  assert.deepEqual([ep.season, ep.episode], [1, 6]);
});

test('a hand-copied season pack folder reduces to the show name', () => {
  const dir = 'www.5MovieRulz.company - Least Eligible Bachelor (2026) 720p S01 EP (01-06) TRUE WEB-DL - AVC - [Tel + Tam + Hin + Mal + Kan] - (AAC2.0) - 2GB - ESub';
  const ep = parseEpisode(`${dir}/Least Eligible Bachelor S01E01.mkv`);
  assert.equal(ep.title, 'Least Eligible Bachelor');
  assert.equal(ep.key, 'least-eligible-bachelor');
  assert.deepEqual([ep.season, ep.episode], [1, 1]);
});

test('ordinary show folders are left alone', () => {
  assert.equal(parseEpisode('True Detective/True.Detective.S01E01.mkv').title, 'True Detective');
  assert.equal(parseEpisode('Mr. Robot/Season 02/Mr.Robot.S02E03.mkv').title, 'Mr Robot');
  assert.equal(parseEpisode('The Family Man S01/The.Family.Man.S01E02.mkv').title, 'The Family Man');
});

test('parseEpisode reads the show year', () => {
  assert.equal(parseEpisode('Mahabharat S01E01 (1988) - Mahabharat.1988.S01E01.1080p.Zee5.WEB-DL.mkv').year, 1988);
  assert.equal(parseEpisode('True Detective S01E01 1080p.mkv').year, null);
});

test('a year in the show folder is cut from the title and kept as the year', () => {
  const ep = parseEpisode('Mahabharat 1988/Season 01/Mahabharat.1988.S01E02.1080p.Zee5.WEB-DL.mkv');
  assert.equal(ep.key, 'mahabharat');
  assert.equal(ep.year, 1988);
  assert.equal(parseEpisode('1923/Season 01/1923 S01E01.mkv').title, '1923');
});
