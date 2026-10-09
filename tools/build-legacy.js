'use strict';

/**
 * Legacy client build for old smart-TV / set-top browsers.
 *
 * app.js / theatre.js / tv.js use modern syntax (optional chaining, nullish
 * coalescing, async/await) that engines older than ~Chrome 80 cannot even
 * parse — the page renders its static header and then nothing. This script
 * lowers them to ES2015 (Chrome 51+) as *.legacy.js. index.html feature-detects
 * the running engine and loads the legacy files (plus legacy-polyfills.js and
 * the ES5 build of hls.js) only when the modern syntax fails to parse.
 *
 * Run manually with `npm run build:legacy`; the server also runs it at startup
 * whenever a source file is newer than its legacy build.
 */

const path = require('node:path');
const fs = require('node:fs');
const esbuild = require('esbuild');

const PUBLIC = path.join(__dirname, '..', 'public');
const SOURCES = ['app.js', 'theatre.js', 'tv.js'];

function isStale(src, out) {
  try {
    return fs.statSync(src).mtimeMs > fs.statSync(out).mtimeMs;
  } catch {
    return true; // no build yet
  }
}

async function buildLegacy({ force = false } = {}) {
  const built = [];
  for (const name of SOURCES) {
    const src = path.join(PUBLIC, name);
    const out = path.join(PUBLIC, name.replace(/\.js$/, '.legacy.js'));
    if (!force && !isStale(src, out)) continue;
    await esbuild.build({
      entryPoints: [src],
      outfile: out,
      bundle: false,
      minify: false,
      target: 'es2015',
      charset: 'utf8',
      logLevel: 'silent',
    });
    built.push(name);
  }
  return built;
}

module.exports = { buildLegacy };

if (require.main === module) {
  buildLegacy({ force: process.argv.includes('--force') })
    .then((built) => {
      console.log(built.length ? `Legacy build done: ${built.join(', ')}` : 'Legacy builds already up to date.');
    })
    .catch((err) => {
      console.error(`Legacy build failed: ${err.message}`);
      process.exit(1);
    });
}
