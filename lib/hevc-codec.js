'use strict';

/**
 * ffmpeg's HLS muxer writes a malformed HEVC CODECS value (e.g. "hvc1.1.4.L120.B01" for
 * a stream whose hvcC says "hvc1.1.2.L120.90"). Chrome's MediaSource rejects it, so
 * Shaka drops every variant and the movie fails with error 4032. These helpers rebuild
 * the RFC 6381 string from the init segment's hvcC box and patch the master playlist.
 */

function reverseBits32(n) {
  let r = 0;
  for (let i = 0; i < 32; i++) {
    r = (r << 1) | (n & 1);
    n >>>= 1;
  }
  return r >>> 0;
}

/** RFC 6381 "hvc1.…" string from an init segment buffer, or null if it has no hvcC. */
function hevcCodecString(init) {
  const at = init.indexOf('hvcC');
  if (at < 0 || init.length < at + 4 + 13) return null;
  const h = init.subarray(at + 4, at + 4 + 13); // configurationVersion + 12 bytes of PTL
  const space = h[1] >> 6;
  const tier = (h[1] >> 5) & 1;
  const profile = h[1] & 0x1f;
  const compat = reverseBits32(h.readUInt32BE(2)).toString(16).toUpperCase();
  const constraint = [...h.subarray(6, 12)];
  while (constraint.length && constraint[constraint.length - 1] === 0) constraint.pop();
  const parts = [
    'hvc1',
    `${['', 'A', 'B', 'C'][space]}${profile}`,
    compat,
    `${tier ? 'H' : 'L'}${h[12]}`,
    ...constraint.map((b) => b.toString(16).toUpperCase()),
  ];
  return parts.join('.');
}

/**
 * Replace the hvc1/hev1 entry of each variant's CODECS. `codecFor(uri)` returns the
 * correct string for that variant playlist URI, or null to leave the line alone.
 */
function fixHevcCodecs(master, codecFor) {
  const lines = master.split('\n');
  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].startsWith('#EXT-X-STREAM-INF:') || !/CODECS="[^"]*\b(hvc1|hev1)\./.test(lines[i])) continue;
    const codec = codecFor(lines[i + 1].trim());
    if (!codec) continue;
    lines[i] = lines[i].replace(/CODECS="([^"]*)"/, (_, list) => `CODECS="${list.split(',')
      .map((c) => (/^(hvc1|hev1)\./.test(c) ? codec : c)).join(',')}"`);
  }
  return lines.join('\n');
}

module.exports = { hevcCodecString, fixHevcCodecs };
