'use strict';

/**
 * Measure how far a subtitle drifts from a film's audio, and by how much.
 *
 * Downloaded subtitles are frequently timed for a different cut — an extra
 * distributor logo, a longer edit, a 25fps vs 23.976fps transfer — which shows up
 * as a constant offset between when a line is spoken and when it appears.
 *
 * The method: build a "someone is speaking" mask from short-term audio energy, and
 * a "a cue is on screen" mask from the subtitle. Slide one against the other and
 * take the shift with the best agreement. Several windows spread through the film
 * are measured independently; a genuine constant offset shows the same peak in all
 * of them, while a subtitle for a different cut produces scattered, disagreeing
 * peaks. That disagreement is the signal we use to refuse rather than guess, since
 * applying a wrong offset makes a bad subtitle worse.
 */

const { spawn } = require('child_process');

const SAMPLE_RATE = 8000;
const FRAME_MS = 100;
const SAMPLES_PER_FRAME = (SAMPLE_RATE * FRAME_MS) / 1000;

const WINDOW_SEC = 900;
const MAX_WINDOWS = 5;
const DEFAULT_MAX_SHIFT_SEC = 60;

// A window votes only if its peak correlation is both meaningful on its own and
// clearly above the average across all shifts. Correlation of two speech-shaped
// masks is modest even when perfectly aligned, so the bar is low in absolute terms
// but the peak must stand out.
const MIN_CORRELATION = 0.03;
const MIN_PROMINENCE = 0.08;
const CLUSTER_TOLERANCE_SEC = 0.6;
const MIN_CUE_FRAMES = 120;      // ~12s of subtitle in a 15 minute window
// A subtitle whose last line lands far short of the end is for something else
// entirely - a featurette, an episode, or the wrong film.
const MIN_COVERAGE = 0.6;

function runCapture(bin, args, { timeoutMs = 120000, maxBytes = 1 << 28 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { windowsHide: true });
    const chunks = [];
    let bytes = 0;
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { child.kill(); } catch { /* already gone */ }
      reject(new Error('audio analysis timed out'));
    }, timeoutMs);

    child.stdout.on('data', (c) => {
      bytes += c.length;
      if (bytes > maxBytes) {
        try { child.kill(); } catch { /* already gone */ }
        return;
      }
      chunks.push(c);
    });
    child.stderr.on('data', () => { /* ffmpeg chatter; the exit code is what matters */ });
    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(Buffer.concat(chunks));
    });
  });
}

function createSubSync({ ffmpegPath, ffprobePath }) {
  async function probeDuration(file) {
    try {
      const out = await runCapture(ffprobePath, [
        '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1', file,
      ], { timeoutMs: 20000 });
      const n = Number(String(out).trim());
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch {
      return 0;
    }
  }

  /**
   * 1 where the soundtrack is above its own noise floor, 0 elsewhere. Thresholding
   * at a percentile rather than a fixed level keeps this working across a quiet
   * drama and a loud action mix without tuning.
   */
  async function audioMask(file, startSec, lenSec, targetDuty = 0.45) {
    const pcm = await runCapture(ffmpegPath, [
      '-hide_banner', '-v', 'error',
      '-ss', String(startSec), '-i', file, '-t', String(lenSec),
      '-map', '0:a:0', '-ac', '1', '-ar', String(SAMPLE_RATE), '-f', 's16le', '-',
    ]);

    const frames = Math.floor(pcm.length / 2 / SAMPLES_PER_FRAME);
    if (frames < 100) return null;

    const energy = new Float64Array(frames);
    for (let f = 0; f < frames; f++) {
      let sum = 0;
      const base = f * SAMPLES_PER_FRAME * 2;
      for (let i = 0; i < SAMPLES_PER_FRAME; i++) {
        const v = pcm.readInt16LE(base + (i * 2)) / 32768;
        sum += v * v;
      }
      energy[f] = Math.sqrt(sum / SAMPLES_PER_FRAME);
    }

    // Threshold so that roughly the same share of frames is "loud" as the subtitle
    // marks "on screen"; a fixed percentile skews one way on quiet films and the
    // other on loud ones, and a lopsided pair correlates poorly even when aligned.
    const duty = Math.min(0.8, Math.max(0.15, targetDuty));
    const sorted = Array.from(energy).sort((a, b) => a - b);
    const threshold = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * (1 - duty)))];
    return Float64Array.from(energy, (e) => (e > threshold ? 1 : 0));
  }

  /** Cue ranges in seconds. Accepts both HH:MM:SS.mmm and MM:SS.mmm stamps. */
  function parseVttCues(text) {
    const cues = [];
    const re = /(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})/g;
    let m;
    while ((m = re.exec(String(text)))) {
      const a = (Number(m[1] || 0) * 3600) + (Number(m[2]) * 60) + Number(m[3]) + (Number(m[4]) / 1000);
      const b = (Number(m[5] || 0) * 3600) + (Number(m[6]) * 60) + Number(m[7]) + (Number(m[8]) / 1000);
      if (b > a) cues.push([a, b]);
    }
    return cues;
  }

  function cueMask(cues, frames, startSec) {
    const mask = new Float64Array(frames);
    let active = 0;
    for (const [a, b] of cues) {
      const s = Math.floor(((a - startSec) * 1000) / FRAME_MS);
      const e = Math.ceil(((b - startSec) * 1000) / FRAME_MS);
      for (let i = Math.max(0, s); i < Math.min(frames, e); i++) {
        if (!mask[i]) active++;
        mask[i] = 1;
      }
    }
    return { mask, active };
  }

  /** Slide the cue mask across the audio mask and report the best-correlating shift. */
  function bestOffset(audio, cue, maxShiftSec) {
    const maxShift = Math.round((maxShiftSec * 1000) / FRAME_MS);
    // Shifts that leave only a sliver overlapping produce wild correlations on a
    // handful of frames, which showed up as spurious peaks pinned to the extremes
    // of the search range. Require most of the window to still overlap.
    const minOverlap = Math.floor(cue.length * 0.85);

    let best = { shift: 0, r: -2 };
    let total = 0;
    let count = 0;

    for (let sh = -maxShift; sh <= maxShift; sh++) {
      let n = 0;
      let sx = 0;
      let sy = 0;
      let sxy = 0;
      for (let i = 0; i < cue.length; i++) {
        const j = i + sh;
        if (j < 0 || j >= audio.length) continue;
        const x = cue[i];
        const y = audio[j];
        n++;
        sx += x;
        sy += y;
        sxy += x * y;
      }
      if (n < minOverlap) continue;

      // Both series are 0/1, so sum(x*x) === sum(x) and the variances simplify.
      const mx = sx / n;
      const my = sy / n;
      const vx = mx - (mx * mx);
      const vy = my - (my * my);
      if (vx <= 1e-9 || vy <= 1e-9) continue;
      const r = ((sxy / n) - (mx * my)) / Math.sqrt(vx * vy);

      total += r;
      count++;
      if (r > best.r) best = { shift: sh, r };
    }

    if (!count) return { offsetSec: 0, correlation: 0, prominence: 0 };
    const mean = total / count;
    return {
      offsetSec: (best.shift * FRAME_MS) / 1000,
      correlation: best.r,
      prominence: best.r - mean,
    };
  }

  function pickWindows(durationSec) {
    // Stay clear of opening logos and end credits, where dialogue is sparse and
    // subtitle files often carry translator credits that match nothing.
    const from = durationSec * 0.08;
    const to = durationSec * 0.92;
    const span = Math.max(0, to - from);
    if (span < WINDOW_SEC) return [{ start: Math.max(0, from), len: Math.max(120, span || durationSec) }];

    const count = Math.max(2, Math.min(MAX_WINDOWS, Math.floor(span / WINDOW_SEC)));
    const step = (span - WINDOW_SEC) / Math.max(1, count - 1);
    const windows = [];
    for (let i = 0; i < count; i++) {
      windows.push({ start: Math.round(from + (step * i)), len: WINDOW_SEC });
    }
    return windows;
  }

  function median(nums) {
    const s = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  /**
   * @returns {{ok: boolean, offsetSec?: number, reason?: string, windows: object[]}}
   */
  async function measure({ mediaFile, vttText, maxShiftSec = DEFAULT_MAX_SHIFT_SEC }) {
    const cues = parseVttCues(vttText);
    if (cues.length < 20) {
      return { ok: false, reason: 'This subtitle has too few lines to analyse.', windows: [] };
    }

    const duration = await probeDuration(mediaFile);
    if (!duration) {
      return { ok: false, reason: 'Could not read the film’s duration.', windows: [] };
    }

    const lastCueEnd = cues[cues.length - 1][1];
    if (lastCueEnd < duration * MIN_COVERAGE) {
      const mins = (n) => `${Math.floor(n / 60)} min`;
      return {
        ok: false,
        coverage: Number((lastCueEnd / duration).toFixed(2)),
        reason: `This subtitle only covers the first ${mins(lastCueEnd)} of a ${mins(duration)} film, so it is not for this cut — it looks like a featurette or the wrong release. Try a different subtitle.`,
        windows: [],
      };
    }

    const windows = [];
    for (const w of pickWindows(duration)) {
      const probe = cueMask(cues, Math.round((w.len * 1000) / FRAME_MS), w.start);
      if (probe.active < MIN_CUE_FRAMES) {
        windows.push({ start: w.start, skipped: 'no subtitles in this stretch' });
        continue;
      }
      // Build the audio mask to the subtitle's own duty cycle in this window.
      const duty = probe.active / Math.max(1, Math.round((w.len * 1000) / FRAME_MS));
      const audio = await audioMask(mediaFile, w.start, w.len, duty);
      if (!audio) continue;
      const { mask } = cueMask(cues, audio.length, w.start);
      const r = bestOffset(audio, mask, maxShiftSec);
      windows.push({
        start: w.start,
        offsetSec: r.offsetSec,
        correlation: Number(r.correlation.toFixed(3)),
        prominence: Number(r.prominence.toFixed(3)),
        counted: r.correlation >= MIN_CORRELATION && r.prominence >= MIN_PROMINENCE,
      });

      // Two windows already agreeing is the whole test, and each further window
      // costs another audio decode. Stop as soon as the answer is settled — this is
      // a button someone is waiting on.
      const done = windows.filter((x) => x.counted);
      if (done.length >= 2) {
        const lead = done.reduce((a, b) => (b.prominence > a.prominence ? b : a));
        const agree = done.filter((x) => Math.abs(x.offsetSec - lead.offsetSec) <= CLUSTER_TOLERANCE_SEC);
        if (agree.length >= 2) break;
      }
    }

    const measured = windows.filter((w) => w.counted);
    if (measured.length < 2) {
      return {
        ok: false,
        reason: 'Could not get a clear read on the timing from the audio.',
        windows,
      };
    }

    // Anchor on the most confident window, then see who agrees with it.
    const anchor = measured.reduce((a, b) => (b.prominence > a.prominence ? b : a));
    const cluster = measured.filter(
      (w) => Math.abs(w.offsetSec - anchor.offsetSec) <= CLUSTER_TOLERANCE_SEC,
    );
    if (cluster.length < 2) {
      // Every window found a confident but different answer: the subtitle is timed
      // for a different cut, and no single shift will fix it.
      return {
        ok: false,
        reason: 'This subtitle drifts — it looks like it was timed for a different version, so no single shift will line it up. Try a different subtitle.',
        windows,
      };
    }

    const offsetSec = Math.round(median(cluster.map((w) => w.offsetSec)) * 10) / 10;
    return {
      ok: true,
      offsetSec,
      correlation: Number(median(cluster.map((w) => w.correlation)).toFixed(3)),
      windowsUsed: cluster.length,
      windows,
    };
  }

  return { measure, parseVttCues, probeDuration };
}

module.exports = { createSubSync };
