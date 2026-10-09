'use strict';

/**
 * Line-by-line subtitle alignment against a film's dialogue.
 *
 * Downloaded subtitles are mostly timed for some other release of the film: a CAM or
 * telesync whose speed differs slightly from the WEB copy, a cut with an extra logo or
 * a scene trimmed, a 25 fps transfer. A single offset fixes none of that - the error
 * grows through the film, or jumps at each cut - which is why "auto-sync" used to give
 * up or land the subtitle right for one scene and wrong for the next.
 *
 * Instead every cue gets its own shift:
 *   1. Decode the dialogue (the centre channel when there is one, where speech lives
 *      in a 5.1 mix) and mark each 100 ms frame as speech or not.
 *   2. Pick the speed (1.0, or one of the usual frame-rate ratios) and the rough
 *      offset that line the subtitle up with the speech overall.
 *   3. Run a Viterbi pass over the cues: each cue chooses a shift near that offset,
 *      scored by how much of it lands on speech. Keeping the previous cue's shift is
 *      free, small steps are cheap (that follows a gradual drift), and a big jump costs
 *      enough that it only happens where several lines in a row agree on it (a cut).
 *
 * The result is a re-timed WebVTT. If the alignment does not clearly beat the original
 * timing it is reported as not confident and the caller keeps the original.
 */

const { spawn } = require('child_process');

const SAMPLE_RATE = 8000;
const FRAME_MS = 100;
const FPS = 1000 / FRAME_MS;
const SAMPLES_PER_FRAME = (SAMPLE_RATE * FRAME_MS) / 1000;

const COARSE_RANGE_SEC = 600;     // first, rough search: up to 10 minutes either way
const FINE_RANGE_SEC = 150;       // per-cue shifts explored around the rough offset
const STEP_FRAMES = Number(process.env.SA_SF || 4);            // a small step: up to this many frames
const STEP_COST = Number(process.env.SA_STEP || 1.2);            // per frame of a small step
const JUMP_COST = Number(process.env.SA_JUMP || 400);           // any larger change between neighbouring cues
const SPEEDS = [1, 25 / 23.976, 23.976 / 25, 24 / 23.976, 23.976 / 24, 25 / 24, 24 / 25];

function runCapture(bin, args, { timeoutMs = 15 * 60 * 1000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { windowsHide: true });
    const chunks = [];
    let err = '';
    const timer = setTimeout(() => { try { child.kill(); } catch { /* gone */ } }, timeoutMs);
    child.stdout.on('data', (c) => chunks.push(c));
    child.stderr.on('data', (c) => { if (err.length < 4000) err += c; });
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0 && !chunks.length) reject(new Error(err.trim().split('\n').pop() || `ffmpeg exited ${code}`));
      else resolve(Buffer.concat(chunks));
    });
  });
}

// ------------------------------------------------------------------ subtitle text

const STAMP = /(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{3})/;
const CUE_LINE = /^\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{3})\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{3})(.*)$/;

function stampToSec(s) {
  const m = STAMP.exec(s);
  if (!m) return NaN;
  return (Number(m[1] || 0) * 3600) + (Number(m[2]) * 60) + Number(m[3]) + (Number(m[4]) / 1000);
}

function secToStamp(t) {
  const ms = Math.max(0, Math.round(t * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(h)}:${p(m)}:${p(s)}.${p(r, 3)}`;
}

/** Cues with the line index of their timing row, so the file can be rewritten in place. */
function parseCues(text) {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  const cues = [];
  for (let i = 0; i < lines.length; i++) {
    const m = CUE_LINE.exec(lines[i]);
    if (!m) continue;
    const start = stampToSec(m[1]);
    const end = stampToSec(m[2]);
    if (!(end > start)) continue;
    cues.push({ line: i, start, end, settings: m[3] || '' });
  }
  return { lines, cues };
}

// ------------------------------------------------------------------ audio

async function speechFrames({ ffmpegPath, ffprobePath, mediaFile, audioIndex = 0 }) {
  let channels = 2;
  try {
    const out = await runCapture(ffprobePath, [
      '-v', 'error', '-select_streams', `a:${audioIndex}`,
      '-show_entries', 'stream=channels', '-of', 'csv=p=0', mediaFile,
    ], { timeoutMs: 30000 });
    channels = Number(String(out).trim()) || 2;
  } catch { /* assume stereo */ }

  // Speech band only: rumble and hiss carry most of an action mix's energy.
  const band = 'highpass=f=200,lowpass=f=3500';
  const decode = (mix) => runCapture(ffmpegPath, [
    '-hide_banner', '-v', 'error', '-i', mediaFile, '-map', `0:a:${audioIndex}`, '-vn', '-sn', '-dn',
    '-af', mix ? `${mix},${band}` : band, '-ac', '1', '-ar', String(SAMPLE_RATE), '-f', 's16le', '-',
  ]);
  let pcm = null;
  if (channels >= 3) {
    try { pcm = await decode('pan=mono|c0=FC'); } catch { pcm = null; }
  }
  if (!pcm || pcm.length < SAMPLE_RATE * 60) pcm = await decode('');

  const frames = Math.floor(pcm.length / 2 / SAMPLES_PER_FRAME);
  const level = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    const base = f * SAMPLES_PER_FRAME * 2;
    for (let i = 0; i < SAMPLES_PER_FRAME; i++) {
      const v = pcm.readInt16LE(base + (i * 2)) / 32768;
      sum += v * v;
    }
    level[f] = Math.log10(Math.sqrt(sum / SAMPLES_PER_FRAME) + 1e-7);
  }
  return level;
}

/**
 * Loudness swings across a film, so "speech" is decided against the neighbourhood: in
 * every 2-minute block the loudest `duty` share of frames counts as speech, with duty
 * matched to how much of the film the subtitle has on screen.
 */
function speechMask(level, duty) {
  const n = level.length;
  const mask = new Int8Array(n);
  const BLOCK = 120 * FPS;
  const share = Math.min(0.75, Math.max(0.2, duty));
  for (let b = 0; b < n; b += BLOCK / 2) {
    const from = Math.max(0, b - (BLOCK / 4));
    const to = Math.min(n, b + BLOCK - (BLOCK / 4));
    const slice = Array.from(level.subarray(from, to)).sort((x, y) => x - y);
    if (!slice.length) continue;
    const th = slice[Math.min(slice.length - 1, Math.floor(slice.length * (1 - share)))];
    // Ignore the near-silence floor: a quiet block must not have half of it "speech".
    const floor = slice[Math.floor(slice.length * 0.05)] + 0.35;
    const cut = Math.max(th, floor);
    for (let f = b; f < Math.min(n, b + (BLOCK / 2)); f++) mask[f] = level[f] > cut ? 1 : 0;
  }
  return mask;
}

// ------------------------------------------------------------------ alignment

function prefixScore(mask) {
  // +1 on speech, -1 off it: a cue is pulled onto speech and pushed off silence.
  const p = new Float64Array(mask.length + 1);
  for (let i = 0; i < mask.length; i++) p[i + 1] = p[i] + (mask[i] ? 1 : -1);
  return p;
}

function cueFrames(cues, speed) {
  return cues.map((c) => [Math.round(c.start * speed * FPS), Math.max(1, Math.round((c.end - c.start) * speed * FPS))]);
}

/** Sum of the score over [a, a+len) with out-of-film frames counted as silence. */
function spanScore(P, a, len) {
  const n = P.length - 1;
  const lo = Math.max(0, Math.min(n, a));
  const hi = Math.max(0, Math.min(n, a + len));
  return (P[hi] - P[lo]) - (len - (hi - lo));
}

/** Best single shift (frames) for the whole subtitle, searched on a 1 s grid then refined. */
function coarseOffset(P, frames, rangeSec) {
  const evalShift = (sh) => {
    let s = 0;
    for (const [a, len] of frames) s += spanScore(P, a + sh, len);
    return s;
  };
  let best = { shift: 0, score: -Infinity };
  const R = rangeSec * FPS;
  const grid = [];
  for (let sh = -R; sh <= R; sh += FPS) {
    const s = evalShift(sh);
    grid.push([sh, s]);
    if (s > best.score) best = { shift: sh, score: s };
  }
  // How far the peak stands above every other offset, in standard deviations. A
  // subtitle for this film has one sharp peak; one for another film (or a featurette)
  // only finds a slightly better patch of noise.
  const rest = grid.filter(([sh]) => Math.abs(sh - best.shift) > 10 * FPS).map(([, s]) => s);
  const mean = rest.reduce((a, b) => a + b, 0) / Math.max(1, rest.length);
  const sd = Math.sqrt(rest.reduce((a, b) => a + ((b - mean) ** 2), 0) / Math.max(1, rest.length)) || 1;
  for (let sh = best.shift - FPS; sh <= best.shift + FPS; sh++) {
    const s = evalShift(sh);
    if (s > best.score) best = { shift: sh, score: s };
  }
  best.peak = (best.score - mean) / sd;
  return best;
}

function viterbi(P, frames, center, rangeFrames) {
  const K = (rangeFrames * 2) + 1;
  const N = frames.length;
  let prev = new Float64Array(K);
  let cur = new Float64Array(K);
  const back = new Int32Array(N * K);

  for (let k = 0; k < K; k++) {
    const [a, len] = frames[0];
    prev[k] = spanScore(P, a + center + k - rangeFrames, len);
  }
  for (let j = 1; j < N; j++) {
    let bestAll = -Infinity;
    let bestAllK = 0;
    for (let k = 0; k < K; k++) if (prev[k] > bestAll) { bestAll = prev[k]; bestAllK = k; }
    const [a, len] = frames[j];
    const row = j * K;
    for (let k = 0; k < K; k++) {
      let best = bestAll - JUMP_COST;
      let from = bestAllK;
      const lo = Math.max(0, k - STEP_FRAMES);
      const hi = Math.min(K - 1, k + STEP_FRAMES);
      for (let q = lo; q <= hi; q++) {
        const v = prev[q] - (STEP_COST * Math.abs(q - k));
        if (v > best) { best = v; from = q; }
      }
      cur[k] = best + spanScore(P, a + center + k - rangeFrames, len);
      back[row + k] = from;
    }
    const t = prev; prev = cur; cur = t;
  }
  let k = 0;
  for (let q = 1; q < K; q++) if (prev[q] > prev[k]) k = q;
  const shifts = new Int32Array(N);
  for (let j = N - 1; j >= 0; j--) {
    shifts[j] = center + k - rangeFrames;
    if (j > 0) k = back[(j * K) + k];
  }
  return shifts;
}

/** Share of the subtitle's on-screen time that lands on speech. */
function hitRate(mask, frames, shiftOf) {
  let on = 0;
  let total = 0;
  frames.forEach(([a, len], j) => {
    const s = a + shiftOf(j);
    for (let f = s; f < s + len; f++) {
      total++;
      if (f >= 0 && f < mask.length && mask[f]) on++;
    }
  });
  return total ? on / total : 0;
}

/**
 * @returns {{ ok, vtt?, before, after, speed, offsetSec, drift, jumps, reason? }}
 */
function alignToLevels(level, vttText) {
  const { lines, cues } = parseCues(vttText);
  if (cues.length < 20) return { ok: false, reason: 'This subtitle has too few lines to align.' };

  const filmSec = level.length / FPS;
  let onScreen = 0;
  for (const c of cues) onScreen += c.end - c.start;
  const duty = onScreen / Math.max(1, Math.min(filmSec, cues[cues.length - 1].end));
  const mask = speechMask(level, duty);
  const P = prefixScore(mask);

  // Speed + rough offset.
  let pick = null;
  for (const speed of SPEEDS) {
    const frames = cueFrames(cues, speed);
    const r = coarseOffset(P, frames, COARSE_RANGE_SEC);
    if (!pick || r.score > pick.score) pick = { speed, frames, ...r };
  }
  const { speed, frames } = pick;

  const range = FINE_RANGE_SEC * FPS;
  const raw = viterbi(P, frames, pick.shift, range);

  // The per-cue path wobbles by a frame or two chasing breaths and sound effects, and
  // now and then parks a lone cue (a credit, a song lyric) somewhere odd. A running
  // median over the neighbouring lines removes both and still keeps a real cut sharp.
  const HALF = 8;
  const shifts = new Int32Array(raw.length);
  for (let j = 0; j < raw.length; j++) {
    const win = Array.from(raw.subarray(Math.max(0, j - HALF), Math.min(raw.length, j + HALF + 1))).sort((x, y) => x - y);
    shifts[j] = win[win.length >> 1];
  }

  const before = hitRate(mask, cueFrames(cues, 1), () => 0);
  const after = hitRate(mask, frames, (j) => shifts[j]);

  // Independent check: cut the subtitle into ~15-minute stretches and let each find its
  // own best offset with no knowledge of the path. For the right film most stretches
  // land where the path put them; a subtitle for something else fits noise, and its
  // stretches scatter.
  const SEGMENT_SEC = 900;
  let segments = 0;
  let agreeing = 0;
  for (let from = 0; from < cues.length;) {
    let to = from;
    while (to < cues.length && cues[to].start - cues[from].start < SEGMENT_SEC) to++;
    if (to - from >= 40) {
      const seg = coarseOffset(P, frames.slice(from, to), COARSE_RANGE_SEC);
      const path = Array.from(shifts.subarray(from, to)).sort((x, y) => x - y)[(to - from) >> 1];
      segments++;
      if (Math.abs(seg.shift - path) <= 2 * FPS) agreeing++;
    }
    from = to;
  }
  const agreement = segments ? agreeing / segments : 0;

  let jumps = 0;
  for (let j = 1; j < shifts.length; j++) if (Math.abs(shifts[j] - shifts[j - 1]) > STEP_FRAMES) jumps++;
  const firstShift = shifts[0] / FPS;
  const lastShift = shifts[shifts.length - 1] / FPS;

  // Rewrite only the timing rows; text, styling and cue settings stay as they were.
  const out = lines.slice();
  cues.forEach((c, j) => {
    const start = (c.start * speed) + (shifts[j] / FPS);
    const end = (c.end * speed) + (shifts[j] / FPS);
    // A line pushed before the film starts would never show anyway.
    out[c.line] = `${secToStamp(Math.max(0, start))} --> ${secToStamp(Math.max(0.001, end))}${c.settings}`;
  });
  if (!/^WEBVTT/.test(out[0] || '')) out.unshift('WEBVTT', '');

  // Speech detection is noisy, so the original timing is only replaced when the new
  // one is clearly better; an already-correct subtitle comes back near-unchanged anyway.
  // matched: this subtitle belongs to this film (in sync already, or fixable).
  const matched = agreeing >= 2 && agreement >= 0.25;
  const confident = matched && after - before >= 0.03;
  return {
    ok: true,
    matched,
    confident,
    vtt: out.join('\n'),
    before: Number(before.toFixed(3)),
    after: Number(after.toFixed(3)),
    speed: Number(speed.toFixed(5)),
    offsetSec: Number(firstShift.toFixed(1)),
    endOffsetSec: Number(lastShift.toFixed(1)),
    jumps,
    cues: cues.length,
    peak: Number(pick.peak.toFixed(1)),
    agreement: `${agreeing}/${segments}`,
  };
}

function createSubAligner({ ffmpegPath, ffprobePath }) {
  // One film's dialogue is reused for every subtitle of that film (a viewer often adds
  // several in a row); the cache holds just the most recent film.
  let cached = null;
  async function levelsFor(mediaFile) {
    if (cached && cached.file === mediaFile) return cached.levels;
    const levels = speechFrames({ ffmpegPath, ffprobePath, mediaFile });
    cached = { file: mediaFile, levels };
    try {
      return await levels;
    } catch (err) {
      if (cached && cached.levels === levels) cached = null;
      throw err;
    }
  }

  async function align({ mediaFile, vttText }) {
    const level = await levelsFor(mediaFile);
    if (level.length < 60 * FPS) return { ok: false, reason: 'Could not read the film’s audio.' };
    return alignToLevels(level, vttText);
  }

  return { align };
}

module.exports = { createSubAligner, alignToLevels, parseCues, speechFrames };
