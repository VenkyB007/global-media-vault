/**
 * Drop Telegram/site uploader tags that channels prepend to filenames:
 * "@TG_Movies4u_Premam_2015…", "[@Channel] Title…", "[DFBC] Title…", "www.Site.com - Title…".
 * Underscored handles are ambiguous, so after "@First" we only keep eating
 * tokens that carry a digit (Movies4u, HD4u) and aren't a year.
 */
function stripUploaderTags(base) {
  let s = String(base || '').trim();
  for (let i = 0; i < 3; i += 1) {
    const before = s;
    s = s
      .replace(/^[\[(]\s*@?[^\])]*?[\])][\s._-]*/, (m) => (/@|www\.|\.(com|in|net|org|me|co|to|xyz)\b|t\.me/i.test(m) || /^[\[(](?!(?:19|20)\d{2}[\])])[A-Za-z0-9-]{1,12}[\])]/.test(m) ? '' : m))
      // "www." sites rotate TLDs (5MovieRulz.phd/.company/.gs), so any TLD goes there.
      .replace(/^(?:www\.[a-z0-9-]+\.[a-z]{2,10}|[a-z0-9-]+\.(?:com|in|net|org|me|co|to|xyz|lol|cc))\b[\s._-]*(?:-[\s._]*)?/i, '')
      .replace(/^@[A-Za-z0-9]+(?:_(?!(?:19|20)\d{2}(?:[_\s.-]|$))[A-Za-z]*\d[A-Za-z0-9]*)*[\s._-]*/, '')
      .trim();
    if (s === before) break;
  }
  return s;
}

/** True when a filename starts with an uploader tag that older parses kept in the title. */
function hasUploaderTag(name) {
  const base = String(name || '').replace(/\.[a-z0-9]{2,4}$/i, '').trim();
  return stripUploaderTags(base) !== base;
}

module.exports = { stripUploaderTags, hasUploaderTag };
