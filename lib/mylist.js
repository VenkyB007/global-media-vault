'use strict';

/**
 * "My List" — the titles each viewer saved to watch later, Netflix style.
 *
 * Stored as { [viewerKey]: [{ ref, addedAt }] }, newest first. A ref is
 * `i:<mediaId>` for a film or upload and `s:<seriesKey>` for a whole show, so a
 * saved series survives new episodes being added. Refs to titles that were
 * deleted are left in place; the client simply skips what it cannot find.
 */

const fsp = require('node:fs/promises');

const REF_RE = /^[is]:[^\s]{1,300}$/;
const MAX_PER_VIEWER = 1000;

function createMyList({ file }) {
  let cache = null;
  let writing = Promise.resolve();

  async function load() {
    if (cache) return cache;
    try {
      cache = JSON.parse(await fsp.readFile(file, 'utf8'));
    } catch {
      cache = {};
    }
    if (!cache || typeof cache !== 'object' || Array.isArray(cache)) cache = {};
    return cache;
  }

  function save() {
    // Write to a sibling and rename so a crash mid-write never leaves a torn file.
    const data = JSON.stringify(cache || {}, null, 2);
    const tmp = `${file}.${process.pid}.tmp`;
    writing = writing
      .then(() => fsp.writeFile(tmp, data))
      .then(() => fsp.rename(tmp, file))
      .catch((err) => console.warn(`My List save failed: ${err.message}`));
    return writing;
  }

  function isValidRef(ref) {
    return typeof ref === 'string' && REF_RE.test(ref);
  }

  async function list(viewer) {
    if (!viewer) return [];
    const store = await load();
    return Array.isArray(store[viewer]) ? store[viewer] : [];
  }

  /** Add (`on` true) or remove a title; returns the viewer's updated list. */
  async function set(viewer, ref, on) {
    if (!viewer || !isValidRef(ref)) return null;
    const store = await load();
    const current = Array.isArray(store[viewer]) ? store[viewer] : [];
    const without = current.filter((entry) => entry.ref !== ref);
    if (on) {
      const existing = current.find((entry) => entry.ref === ref);
      without.unshift(existing || { ref, addedAt: new Date().toISOString() });
    }
    const next = without.slice(0, MAX_PER_VIEWER);
    if (next.length) store[viewer] = next;
    else delete store[viewer];
    await save();
    return next;
  }

  return { list, set, isValidRef };
}

module.exports = { createMyList };
