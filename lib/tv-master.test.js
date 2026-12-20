'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { capMasterForTv } = require('./tv-master');

const MASTER = [
  '#EXTM3U',
  '#EXT-X-VERSION:7',
  '#EXT-X-STREAM-INF:BANDWIDTH=7400000,AVERAGE-BANDWIDTH=5000000,RESOLUTION=1920x1016,CODECS="avc1.640028,mp4a.40.2"',
  'stream_1080p/index.m3u8',
  '#EXT-X-STREAM-INF:BANDWIDTH=3800000,AVERAGE-BANDWIDTH=2400000,RESOLUTION=1280x678,CODECS="avc1.64001f,mp4a.40.2"',
  'stream_720p/index.m3u8',
  '',
].join('\n');

const ONLY_1080 = [
  '#EXTM3U',
  '#EXT-X-STREAM-INF:BANDWIDTH=7400000,RESOLUTION=1920x1016',
  'stream_1080p/index.m3u8',
  '',
].join('\n');

for (const v of ['1.13', '1.14']) {
  test(`TV ${v} gets only the 720p variant`, () => {
    const out = capMasterForTv(MASTER, `CinewaveTV/${v} (Android TV)`);
    assert.match(out, /stream_720p/);
    assert.doesNotMatch(out, /stream_1080p/);
    assert.doesNotMatch(out, /1920x1016/);
  });
}

for (const v of ['1.15', '1.20', '2.0']) {
  test(`TV ${v} (has a Quality menu) gets the full master`, () => {
    assert.equal(capMasterForTv(MASTER, `CinewaveTV/${v} (Android TV)`), MASTER);
  });
}

test('browser UA gets the full master', () => {
  assert.equal(capMasterForTv(MASTER, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), MASTER);
});

test('missing UA gets the full master', () => {
  assert.equal(capMasterForTv(MASTER, undefined), MASTER);
});

test('a 1080p-only master is left alone so old TVs can still play', () => {
  assert.equal(capMasterForTv(ONLY_1080, 'CinewaveTV/1.13 (Android TV)'), ONLY_1080);
});
