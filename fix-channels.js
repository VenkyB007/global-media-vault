const fs = require('fs');
const f = 'd:\\apps\\global-media-vault\\telegram-bot\\index.js';
let c = fs.readFileSync(f, 'utf8');

// Use regex to find and replace the movieChannels handling block
const oldPattern = /if \(body\.movieChannels !== undefined\) \{\s*\n\s*next\.movieChannels = \(Array\.isArray\(body\.movieChannels\) \? body\.movieChannels : \[\]\)\s*\n\s*\.map\(\(c\) => String\(c\)\.trim\(\)\)\s*\n\s*\.filter\(Boolean\);\s*\n\s*\}/;

const replacement = `if (body.movieChannels !== undefined) {
    const raw = body.movieChannels;
    const list = Array.isArray(raw)
      ? raw
      : String(raw || '').split(/[\\n,;]+/);
    next.movieChannels = list
      .map((c) => String(c).trim())
      .filter(Boolean);
  }`;

if (!oldPattern.test(c)) {
  console.error('Pattern not found!');
  process.exit(1);
}

c = c.replace(oldPattern, replacement);
fs.writeFileSync(f, c, 'utf8');
console.log('Fixed movieChannels string-to-array conversion');