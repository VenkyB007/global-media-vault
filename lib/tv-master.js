'use strict';

// TV apps before 1.15 have no Quality menu, so the remote cannot pick a rung.
// For them, drop variants taller than 720p from the HLS master playlist.
// shortcut: pre-1.15 TV apps only; drop once they have updated.
function capMasterForTv(text, userAgent) {
  const m = String(userAgent || '').match(/CinewaveTV\/(\d+)\.(\d+)/);
  if (!m) return text;
  const major = Number(m[1]);
  const minor = Number(m[2]);
  if (major > 1 || (major === 1 && minor >= 15)) return text;
  const lines = text.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const h = Number((lines[i].match(/^#EXT-X-STREAM-INF:.*RESOLUTION=\d+x(\d+)/) || [])[1]);
    if (h > 720) { i++; continue; } // skip the tag and its URI line
    out.push(lines[i]);
  }
  return out.some((l) => l.startsWith('#EXT-X-STREAM-INF:')) ? out.join('\n') : text;
}

module.exports = { capMasterForTv };
