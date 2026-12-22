'use strict';
/**
 * Resumable chunked uploads (Drive-style).
 *
 * One big POST per file broke for phone videos: Cloudflare rejects request bodies
 * over 100 MB, the server buffered the whole file in memory, and a dropped
 * connection (iPhone screen lock, Wi-Fi blip) threw away everything sent so far.
 *
 * Flow:  POST init  -> { uploadId, received, chunkSize }
 *        PUT chunk?offset=N (raw bytes, <= MAX_CHUNK) -> { received }
 *        GET status -> { received }          (client resumes from here)
 *        POST complete -> finalize() result  (file moved into place)
 *
 * Sessions are stored as <dir>/<id>.part + <id>.json so they survive a restart.
 */
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');

const CHUNK_SIZE = 8 * 1024 * 1024;
const MAX_CHUNK = 16 * 1024 * 1024;
const STALE_MS = 48 * 60 * 60 * 1000;

function createChunkUploads({ dir, maxBytes, finalize }) {
  const busy = new Set();

  const metaPath = (id) => path.join(dir, `${id}.json`);
  const partPath = (id) => path.join(dir, `${id}.part`);
  const validId = (id) => /^[0-9a-f-]{36}$/.test(String(id || ''));

  async function readMeta(id) {
    if (!validId(id)) return null;
    try { return JSON.parse(await fsp.readFile(metaPath(id), 'utf8')); } catch { return null; }
  }
  async function received(id) {
    try { return (await fsp.stat(partPath(id))).size; } catch { return 0; }
  }
  async function remove(id) {
    await fsp.rm(partPath(id), { force: true }).catch(() => {});
    await fsp.rm(metaPath(id), { force: true }).catch(() => {});
  }

  /** meta: { owner, name, size, mime, albumId, title, fingerprint } — validated by the caller. */
  async function init(meta) {
    const size = Number(meta.size);
    if (!Number.isFinite(size) || size <= 0) throw httpError(400, 'The file is empty.');
    if (size > maxBytes) throw httpError(413, `File is larger than the ${Math.round(maxBytes / 1024 ** 3)} GB limit.`);
    await fsp.mkdir(dir, { recursive: true });
    // Same owner + same file picked again (page reload, retry after a failure):
    // hand back the existing session so it resumes instead of starting over.
    if (meta.fingerprint) {
      for (const f of await fsp.readdir(dir).catch(() => [])) {
        if (!f.endsWith('.json')) continue;
        const id = f.slice(0, -5);
        const m = await readMeta(id);
        if (m && m.owner === meta.owner && m.fingerprint === meta.fingerprint && m.albumId === meta.albumId) {
          return { uploadId: id, received: await received(id), chunkSize: CHUNK_SIZE };
        }
      }
    }
    const id = crypto.randomUUID();
    await fsp.writeFile(partPath(id), Buffer.alloc(0), { flag: 'wx' });
    await fsp.writeFile(metaPath(id), JSON.stringify({ ...meta, size, createdAt: Date.now() }));
    return { uploadId: id, received: 0, chunkSize: CHUNK_SIZE };
  }

  async function owned(id, owner) {
    const meta = await readMeta(id);
    if (!meta) throw httpError(404, 'Upload session expired. Pick the file again.');
    if (meta.owner !== owner) throw httpError(403, 'Not your upload.');
    return meta;
  }

  async function status(id, owner) {
    const meta = await owned(id, owner);
    return { uploadId: id, received: await received(id), size: meta.size };
  }

  /** Streams one chunk to disk. Offset must equal bytes already stored, else 409 with the real offset. */
  async function putChunk(id, owner, offset, req) {
    const meta = await owned(id, owner);
    if (busy.has(id)) throw httpError(409, 'Chunk already in flight.', { received: await received(id) });
    busy.add(id);
    try {
      const have = await received(id);
      if (Number(offset) !== have) throw httpError(409, 'Offset mismatch.', { received: have });
      const declared = Number(req.headers['content-length']);
      if (!Number.isFinite(declared) || declared <= 0 || declared > MAX_CHUNK) throw httpError(400, 'Bad chunk size.');
      if (have + declared > meta.size) throw httpError(400, 'Chunk runs past the end of the file.');
      // Write to a side file first so a connection cut mid-chunk never leaves a
      // half chunk appended — the stored length always lands on a chunk boundary.
      const tmp = `${partPath(id)}.chunk`;
      let got = 0;
      await new Promise((resolve, reject) => {
        const out = fs.createWriteStream(tmp);
        req.on('data', (c) => { got += c.length; if (got > MAX_CHUNK) req.destroy(new Error('Chunk too large.')); });
        req.on('error', reject);
        req.on('aborted', () => reject(new Error('Chunk aborted.')));
        out.on('error', reject);
        out.on('finish', resolve);
        req.pipe(out);
      }).catch(async (err) => { await fsp.rm(tmp, { force: true }).catch(() => {}); throw err; });
      if (got !== declared) {
        await fsp.rm(tmp, { force: true }).catch(() => {});
        throw httpError(400, 'Chunk was cut short.', { received: have });
      }
      await new Promise((resolve, reject) => {
        const src = fs.createReadStream(tmp);
        const dst = fs.createWriteStream(partPath(id), { flags: 'a' });
        src.on('error', reject); dst.on('error', reject); dst.on('finish', resolve);
        src.pipe(dst);
      });
      await fsp.rm(tmp, { force: true }).catch(() => {});
      return { uploadId: id, received: have + got, size: meta.size };
    } finally {
      busy.delete(id);
    }
  }

  async function complete(id, owner) {
    const meta = await owned(id, owner);
    const have = await received(id);
    if (have !== meta.size) throw httpError(409, 'Upload is not finished yet.', { received: have });
    const result = await finalize(meta, partPath(id));
    await remove(id);
    return result;
  }

  async function cancel(id, owner) {
    await owned(id, owner);
    await remove(id);
  }

  async function sweep() {
    const now = Date.now();
    for (const f of await fsp.readdir(dir).catch(() => [])) {
      const full = path.join(dir, f);
      try {
        const st = await fsp.stat(full);
        if (now - st.mtimeMs > STALE_MS) await fsp.rm(full, { force: true });
      } catch { /* gone */ }
    }
  }

  return { init, status, putChunk, complete, cancel, sweep, CHUNK_SIZE };
}

function httpError(status, message, extra) {
  const err = new Error(message);
  err.status = status;
  err.extra = extra || null;
  return err;
}

module.exports = { createChunkUploads, httpError };
