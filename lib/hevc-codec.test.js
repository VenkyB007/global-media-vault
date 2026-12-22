'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { hevcCodecString, fixHevcCodecs } = require('./hevc-codec');

// hvcC header bytes read from a real hevc_nvenc init segment (Main, level 4.0).
const NVENC_1080 = Buffer.from('01014000000090000000000078', 'hex');
const X265_MAIN = Buffer.from('01016000000090000000000078', 'hex');

function initWith(hvcC) {
  return Buffer.concat([Buffer.from('....ftyp....hvcC'), hvcC, Buffer.alloc(20)]);
}

test('builds the RFC 6381 string from hvcC', () => {
  assert.equal(hevcCodecString(initWith(NVENC_1080)), 'hvc1.1.2.L120.90');
  assert.equal(hevcCodecString(initWith(X265_MAIN)), 'hvc1.1.6.L120.90');
});

test('returns null when there is no hvcC box', () => {
  assert.equal(hevcCodecString(Buffer.from('ftyp avc1 avcC')), null);
});

test('rewrites only the hvc1 entry of a variant', () => {
  const master = [
    '#EXTM3U',
    '#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=1920x1080,CODECS="hvc1.1.4.L120.B01,mp4a.40.2",AUDIO="a"',
    'stream_1080p/index.m3u8',
    '#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=1280x720,CODECS="avc1.64001f,mp4a.40.2",AUDIO="a"',
    'stream_720p/index.m3u8',
  ].join('\n');
  const out = fixHevcCodecs(master, (uri) => (uri === 'stream_1080p/index.m3u8' ? 'hvc1.1.2.L120.90' : null));
  assert.match(out, /CODECS="hvc1\.1\.2\.L120\.90,mp4a\.40\.2"/);
  assert.match(out, /CODECS="avc1\.64001f,mp4a\.40\.2"/);
});
