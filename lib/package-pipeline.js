'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { execFile, spawn } = require('node:child_process');
const https = require('node:https');
const http = require('node:http');

const PACKAGE_MAX_JOBS = Math.max(1, Number(process.env.PACKAGE_MAX_JOBS || 1) || 1);
const SHAKA_PACKAGER_ENV = String(process.env.SHAKA_PACKAGER || '').trim();
const PACKAGER_VERSION = 'v3.9.3';
const PACKAGER_URLS = {
  win32: `https://github.com/shaka-project/shaka-packager/releases/download/${PACKAGER_VERSION}/packager-win-x64.exe`,
  linux: `https://github.com/shaka-project/shaka-packager/releases/download/${PACKAGER_VERSION}/packager-linux-x64`,
  darwin: `https://github.com/shaka-project/shaka-packager/releases/download/${PACKAGER_VERSION}/packager-osx-x64`,
};

/**
 * Netflix-style VOD package pipeline:
 * ffmpeg mezzanine (H.265 + AAC) → Shaka Packager CMAF HLS → ready master.m3u8
 */
const { hevcCodecString, fixHevcCodecs } = require('./hevc-codec');

function createPackagePipeline(deps) {
  const {
    packagesDir,
    toolsDir,
    hasFfmpeg,
    probeMediaTracks,
    detectHlsVideoEncoder,
    videoEncodeArgs,
    canCopyH264,
    canCopyAacStereo,
    buildAacStereoAudioFilter,
    isHdrVideo,
    extractSubtitles,
    HLS_VIDEO_ENCODER,
    mediaFilePath,
    FFMPEG_BIN = 'ffmpeg',
    cudaDecodeArgs = () => [],
    gpuTonemapFor = async () => null,
    gpuTonemapFilter = () => '',
    liveTranscodeCount = () => 0,
    onPackageSettled = () => {},
    syncBuiltinSubtitles = async () => {},
  } = deps;
  // Don't start a package encode while this many live transcodes are running; the
  // queue is re-checked every 30 s. Live viewers come first.
  const PACKAGE_DEFER_AT_LIVE = Math.max(1, Number(process.env.PACKAGE_DEFER_AT_LIVE || 3) || 3);
  let deferTimer = null;

  /** @type {Map<string, object>} */
  const jobs = new Map();
  /** @type {Map<string, object>} */
  const itemRefs = new Map();
  const queue = [];
  let activeCount = 0;
  let packagerBinCache = null;
  let packagerDownloadPromise = null;

  // Scratch space for mezzanines. The library and packages share one laptop HDD, and
  // writing ~10 GB of intermediates to it while reading the source turned the encode
  // into a seek-bound crawl (0.8x realtime with the GPU idle, vs 12x from cache). The
  // OS temp dir is on the NVMe SSD. PACKAGE_WORK_DIR overrides it.
  const workRoot = String(process.env.PACKAGE_WORK_DIR || '').trim()
    || path.join(os.tmpdir(), 'cinewave-package-work');
  // Nothing is encoding at startup, so anything here is left over from a crash.
  fsp.rm(workRoot, { recursive: true, force: true }).catch(() => {});

  function packageDir(id) {
    return path.join(packagesDir, id);
  }

  /**
   * Copy the source into the (SSD) work dir before encoding, in 16 MB sequential reads.
   *
   * ffmpeg reads its input in small chunks, and on the library's laptop HDD each one
   * pays a seek whenever anything else touches the disk: measured 2026-09-25, a
   * 113-minute film encoded at 4.9x reading from D: with the GPU encoder 5% busy, while
   * the same ladder from the SSD runs at 18–23x. One big copy costs a few minutes and
   * the encode then runs at GPU speed. Falls back to the original path if the work
   * drive is short on space or the copy fails. PACKAGE_STAGE_SOURCE=0 turns it off.
   */
  async function stageSource(source, workDir, updateProgress) {
    if (process.env.PACKAGE_STAGE_SOURCE === '0') return source;
    // Already on the work drive (e.g. library on the SSD): nothing to gain.
    if (path.parse(path.resolve(source)).root.toLowerCase() === path.parse(path.resolve(workDir)).root.toLowerCase()) return source;
    let size = 0;
    try {
      size = (await fsp.stat(source)).size;
      const fsInfo = await fsp.statfs(workDir);
      // Room for the copy plus the mezzanines (~10 GB for a long film) plus a margin.
      if (fsInfo.bavail * fsInfo.bsize < size + 25 * 1024 ** 3) {
        console.warn(`Not staging ${path.basename(source)}: work drive too full.`);
        return source;
      }
    } catch {
      return source;
    }
    const staged = path.join(workDir, `source${path.extname(source)}`);
    const started = Date.now();
    try {
      await new Promise((resolve, reject) => {
        const input = fs.createReadStream(source, { highWaterMark: 16 * 1024 * 1024 });
        const output = fs.createWriteStream(staged, { highWaterMark: 16 * 1024 * 1024 });
        let copied = 0;
        let lastPct = -1;
        input.on('data', (chunk) => {
          copied += chunk.length;
          const pct = Math.floor((copied / size) * 100);
          if (pct !== lastPct && pct % 10 === 0) {
            lastPct = pct;
            updateProgress(5 + Math.floor(pct / 20), `copying to SSD ${pct}%`);
          }
        });
        input.on('error', reject);
        output.on('error', reject);
        output.on('finish', resolve);
        input.pipe(output);
      });
      const secs = (Date.now() - started) / 1000;
      console.log(`Staged ${path.basename(source)} to SSD: ${(size / 1024 ** 2).toFixed(0)} MB in ${secs.toFixed(0)} s (${(size / 1024 ** 2 / secs).toFixed(0)} MB/s)`);
      return staged;
    } catch (err) {
      console.warn(`Staging ${path.basename(source)} failed (${err.message}); encoding from the library drive.`);
      await fsp.rm(staged, { force: true }).catch(() => {});
      return source;
    }
  }

  /** rename() can't cross drives (SSD work dir -> HDD package dir). */
  async function moveFile(from, to) {
    try {
      await fsp.rename(from, to);
    } catch (err) {
      if (err.code !== 'EXDEV') throw err;
      await fsp.copyFile(from, to);
      await fsp.rm(from, { force: true });
    }
  }

  function manifestPath(id) {
    return path.join(packageDir(id), 'manifest.json');
  }

  async function ensurePackagesRoot() {
    await fsp.mkdir(packagesDir, { recursive: true });
  }

  async function readManifest(id) {
    try {
      return JSON.parse(await fsp.readFile(manifestPath(id), 'utf8'));
    } catch {
      return null;
    }
  }

  async function writeManifest(id, data) {
    await fsp.mkdir(packageDir(id), { recursive: true });
    const next = {
      ...data,
      id,
      updatedAt: new Date().toISOString(),
    };
    // Temp file + rename: an in-place write cut off by a server kill left manifests
    // as a run of NUL bytes that no longer parse.
    const file = manifestPath(id);
    const tmp = `${file}.${process.pid}.tmp`;
    const body = `${JSON.stringify(next, null, 2)}\n`;
    await fsp.writeFile(tmp, body);
    try {
      await fsp.rename(tmp, file);
    } catch {
      // Windows refuses the replace while a reader holds the file open.
      await fsp.rm(tmp, { force: true }).catch(() => {});
      await fsp.writeFile(file, body);
    }
    jobs.set(id, next);
    return next;
  }

  function getStatus(id) {
    return jobs.get(id) || null;
  }

  async function loadExistingStatuses() {
    await ensurePackagesRoot();
    let entries = [];
    try {
      entries = await fsp.readdir(packagesDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (!ent.isDirectory()) continue;
      const man = await readManifest(ent.name);
      if (!man) continue;
      if (man.status === 'processing') {
        man.status = 'pending';
        man.progress = 0;
        man.stage = 'queued';
        man.error = '';
        await writeManifest(ent.name, man).catch(() => {});
      }
      jobs.set(ent.name, man);
    }
  }

  /**
   * After a restart the in-memory queue is empty, so `pending` jobs used to sit until a
   * viewer happened to open each movie. Re-queue them (oldest first) for the items that
   * still exist. Ready/failed packages are left alone (failed ones retry on open).
   */
  function resumePending(items) {
    const byId = new Map((items || []).map((it) => [it.id, it]));
    let queued = 0;
    const pending = [...jobs.entries()]
      .filter(([, job]) => job?.status === 'pending')
      .sort((a, b) => String(a[1].updatedAt || '').localeCompare(String(b[1].updatedAt || '')));
    // Remember the item behind every known job (ready ones too) so later pruning can
    // check whether the source file still exists.
    for (const [id] of jobs) {
      const item = byId.get(id);
      if (item && !itemRefs.has(id)) itemRefs.set(id, item);
    }
    for (const [id] of pending) {
      const item = byId.get(id);
      if (!item || !String(item.mime || '').startsWith('video/')) continue;
      itemRefs.set(id, item);
      if (!queue.includes(id)) { queue.push(id); queued += 1; }
    }
    if (queued) {
      console.log(`Package queue resumed: ${queued} pending job(s).`);
      pump();
    }
    return queued;
  }

  /** Snapshot of every package job for the admin "Packaging" panel. */
  function listJobs() {
    const out = [];
    for (const [id, j] of jobs) {
      out.push({
        id,
        name: j?.name || itemRefs.get(id)?.name || id,
        status: j?.status || 'pending',
        progress: Number(j?.progress) || 0,
        stage: j?.stage || '',
        error: j?.error || '',
        encoder: j?.encoder || '',
        ladder: Array.isArray(j?.ladder) ? j.ladder.map((r) => r.name) : null,
        updatedAt: j?.updatedAt || null,
        queuePosition: queue.indexOf(id),
      });
    }
    return { jobs: out, active: activeCount, queued: queue.length, deferAtLive: PACKAGE_DEFER_AT_LIVE, liveNow: liveTranscodeCount() };
  }

  /** Drop one job (queue entry, status, package folder). A job mid-encode is left to finish/fail. */
  async function removeJob(id) {
    const job = jobs.get(id);
    if (!job) return false;
    if (job.status === 'processing') return false;
    const qi = queue.indexOf(id);
    if (qi >= 0) queue.splice(qi, 1);
    jobs.delete(id);
    itemRefs.delete(id);
    topRungChecked.delete(id);
    packageHealth.delete(id);
    await fsp.rm(packageDir(id), { recursive: true, force: true }).catch(() => {});
    return true;
  }

  /**
   * Movies deleted from the shared folder leave their package jobs behind (queued,
   * failed or ready). Called after every library scan: a job is dropped only when its
   * id is no longer in the library AND its source file is verifiably gone — a flaky
   * scan of the share must never wipe packages.
   */
  async function pruneMissing(liveIds) {
    let removed = 0;
    for (const [id, job] of [...jobs.entries()]) {
      if (liveIds && liveIds.has(id)) continue;
      const item = itemRefs.get(id);
      if (!item) continue;
      try {
        await fsp.access(mediaFilePath(item));
        continue;
      } catch { /* source is gone */ }
      if (job?.status === 'processing') continue;
      if (await removeJob(id)) removed += 1;
    }
    if (removed) console.log(`Package queue: dropped ${removed} job(s) whose movie was deleted.`);
    return removed;
  }

  /** Move a queued job to the front of the line. */
  function prioritize(id) {
    const i = queue.indexOf(id);
    if (i > 0) {
      queue.splice(i, 1);
      queue.unshift(id);
    }
    pump();
    return queue.indexOf(id);
  }

  function resolvePackagerCandidates() {
    const list = [];
    if (SHAKA_PACKAGER_ENV) list.push(SHAKA_PACKAGER_ENV);
    if (process.platform === 'win32') {
      list.push(path.join(toolsDir, 'packager-win-x64.exe'));
      list.push(path.join(toolsDir, 'packager.exe'));
    } else if (process.platform === 'darwin') {
      list.push(path.join(toolsDir, 'packager-osx-x64'));
      list.push(path.join(toolsDir, 'packager'));
    } else {
      list.push(path.join(toolsDir, 'packager-linux-x64'));
      list.push(path.join(toolsDir, 'packager'));
    }
    list.push('packager');
    return list;
  }

  function fileExists(p) {
    try {
      fs.accessSync(p, fs.constants.X_OK);
      return true;
    } catch {
      try {
        fs.accessSync(p, fs.constants.F_OK);
        return true;
      } catch {
        return false;
      }
    }
  }

  async function downloadFile(url, dest) {
    await fsp.mkdir(path.dirname(dest), { recursive: true });
    const tmp = `${dest}.download`;
    await new Promise((resolve, reject) => {
      const getter = url.startsWith('https:') ? https : http;
      const req = getter.get(url, { headers: { 'User-Agent': 'cinewave-packager' } }, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          downloadFile(res.headers.location, dest).then(resolve, reject);
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`Download failed HTTP ${res.statusCode}`));
          return;
        }
        const out = fs.createWriteStream(tmp);
        res.pipe(out);
        out.on('finish', () => out.close(() => resolve()));
        out.on('error', reject);
      });
      req.on('error', reject);
    });
    await fsp.rename(tmp, dest);
    if (process.platform !== 'win32') {
      try { await fsp.chmod(dest, 0o755); } catch { /* ignore */ }
    }
  }

  async function ensurePackager() {
    if (packagerBinCache && fileExists(packagerBinCache)) return packagerBinCache;
    for (const candidate of resolvePackagerCandidates()) {
      if (candidate === 'packager') continue;
      if (fileExists(candidate)) {
        packagerBinCache = candidate;
        return candidate;
      }
    }
    // PATH lookup
    const onPath = await new Promise((resolve) => {
      execFile(process.platform === 'win32' ? 'where' : 'which', ['packager'], { windowsHide: true }, (err, stdout) => {
        if (err) return resolve(null);
        const first = String(stdout || '').split(/\r?\n/).map((s) => s.trim()).find(Boolean);
        resolve(first || null);
      });
    });
    if (onPath && fileExists(onPath)) {
      packagerBinCache = onPath;
      return onPath;
    }

    const url = PACKAGER_URLS[process.platform];
    if (!url) throw new Error(`No Shaka Packager download URL for platform ${process.platform}`);
    const dest = process.platform === 'win32'
      ? path.join(toolsDir, 'packager-win-x64.exe')
      : path.join(toolsDir, process.platform === 'darwin' ? 'packager-osx-x64' : 'packager-linux-x64');

    if (!packagerDownloadPromise) {
      console.log(`Downloading Shaka Packager ${PACKAGER_VERSION}…`);
      packagerDownloadPromise = downloadFile(url, dest)
        .then(() => {
          packagerBinCache = dest;
          console.log(`Shaka Packager ready: ${dest}`);
          return dest;
        })
        .finally(() => { packagerDownloadPromise = null; });
    }
    return packagerDownloadPromise;
  }

  function runExec(bin, args, opts = {}) {
    return new Promise((resolve, reject) => {
      execFile(bin, args, {
        windowsHide: true,
        maxBuffer: 1024 * 1024 * 32,
        timeout: opts.timeout || 0,
        ...opts,
      }, (error, stdout, stderr) => {
        if (error) {
          const detail = String(stderr || error.message || '').split('\n').filter(Boolean).slice(-8).join(' | ');
          const err = new Error(detail || error.message);
          err.cause = error;
          return reject(err);
        }
        resolve({ stdout, stderr });
      });
    });
  }

  function runFfmpeg(args, onProgress, spawnOpts = {}, bin = FFMPEG_BIN) {
    return new Promise((resolve, reject) => {
      const child = spawn(bin, args, {
        windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'], ...spawnOpts,
      });
      let stderr = '';
      child.stderr.on('data', (buf) => {
        const chunk = buf.toString();
        stderr += chunk;
        if (stderr.length > 200000) stderr = stderr.slice(-100000);
        if (typeof onProgress === 'function') {
          const m = chunk.match(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/);
          if (m) {
            const sec = (Number(m[1]) * 3600) + (Number(m[2]) * 60) + Number(m[3]);
            onProgress(sec);
          }
        }
      });
      child.on('error', reject);
      child.on('close', (code) => {
        if (code === 0) resolve();
        else {
          const detail = stderr.split('\n').filter(Boolean).slice(-8).join(' | ');
          reject(new Error(detail || `ffmpeg exited ${code}`));
        }
      });
    });
  }

  function hlsLang(code) {
    const raw = String(code || '').trim().toLowerCase();
    if (!raw || raw === 'und') return 'und';
    if (raw.length === 3) {
      const map = {
        eng: 'en', hin: 'hi', tel: 'te', tam: 'ta', kan: 'kn', mal: 'ml',
        mar: 'mr', ben: 'bn', spa: 'es', fre: 'fr', fra: 'fr', ger: 'de',
        deu: 'de', ita: 'it', por: 'pt', rus: 'ru', jpn: 'ja', kor: 'ko',
        chi: 'zh', zho: 'zh', ara: 'ar',
      };
      return map[raw] || raw.slice(0, 2);
    }
    return raw.slice(0, 8);
  }

  function sanitizeHlsName(label, fallback) {
    const cleaned = String(label || fallback || 'Audio')
      .replace(/[^\w\s.+-]/g, '')
      .trim()
      .slice(0, 40);
    return cleaned || fallback || 'Audio';
  }

  /**
   * ABR ladder. Every rung is a full rendition of the movie; the player measures
   * throughput and buffer level and switches between them per segment. This is the
   * thing that stops a viewer on a weak connection from stalling - with a single
   * rendition there is nothing to drop down to.
   *
   * Bitrates are chosen so each rung roughly halves, which is what makes the switching
   * decision unambiguous for the player's estimator.
   */
  // Two rungs. The 480p rung was dropped to save ~15% disk per package: on this
  // install's connections the player essentially never selected it, and 720p at
  // 3 Mbps already covers a weak link.
  const ABR_LADDER = [
    { name: '1080p', width: 1920, height: 1080, maxrateK: 6000, cq: 21 },
    { name: '720p', width: 1280, height: 720, maxrateK: 3000, cq: 23 },
  ];

  // Shows packaged at 720p only: old SD-era sources gain nothing from a 1080p rung.
  // shortcut: hardcoded name list, move to settings if more shows need it.
  const MAX_720P = [/mahabharat.*1988|1988.*mahabharat/i];

  function selectLadder(video, item) {
    if (MAX_720P.some((re) => re.test(item?.name || ''))) return [ABR_LADDER[ABR_LADDER.length - 1]];
    const srcH = Number(video?.height) || 1080;
    const srcW = Number(video?.width) || 1920;
    // Never upscale - a 720p source gets just the 720p rung, not a fabricated 1080p one.
    // Match on width OR height: widescreen films are 1920x800-ish, and matching on
    // height alone used to drop their 1080p rung, so 2.39:1 movies were packaged at
    // 1280 wide max. The rung is scaled by width (`scale=W:-2`), so a 1920x804 source
    // gets a 1920x804 "1080p" rung — full resolution, no upscale.
    const rungs = ABR_LADDER.filter((r) => r.width <= srcW + 64 || r.height <= srcH + 32);
    return rungs.length ? rungs : [ABR_LADDER[ABR_LADDER.length - 1]];
  }

  /** Manifest record of what a package contains, used to detect stale ladders. */
  function describeLadder(videoOuts, video) {
    const srcW = Number(video?.width) || 0;
    const srcH = Number(video?.height) || 0;
    return (videoOuts || []).map(({ rung }) => {
      const w = srcW && srcW < rung.width ? srcW : rung.width;
      const h = srcW && srcH ? Math.round((w * srcH) / srcW / 2) * 2 : rung.height;
      return { name: rung.name, width: w, height: h };
    });
  }

  function nvencRungArgs(rung) {
    return [
      '-c:v', 'hevc_nvenc',
      // p1 without lookahead / spatial AQ: measured 2026-09-25 on this RTX 3060 (whose one
      // NVENC engine is the package bottleneck), full 1080p+720p ladder from SSD clips:
      //   p4 hq + lookahead 20 + spatial AQ:  9.0x realtime (H.264 src), 10.9x (HEVC src)
      //   p1 hq:                              18.3x,                     23.1x
      // 1080p VMAF 97.76 -> 97.43 (H.264 src) and slightly *up* on HEVC — far below a
      // visible difference. The CQ/maxrate caps below still bound quality and bitrate.
      '-preset', 'p1',
      '-tune', 'hq',
      '-rc', 'vbr',
      '-cq', String(rung.cq),
      '-b:v', '0',
      '-maxrate', `${rung.maxrateK}k`,
      '-bufsize', `${rung.maxrateK * 2}k`,
      // 8-bit Main: what every HEVC-capable TV/phone decodes; hvc1 tag is required by Apple.
      '-profile:v', 'main',
      '-tag:v', 'hvc1',
      '-g', '96',
      '-keyint_min', '96',
      '-force_key_frames', 'expr:gte(t,n_forced*4)',
      // Stamp bt709 into the VUI with a bitstream filter rather than the -color_*
      // output options: those make ffmpeg auto-insert a software colour conversion
      // that cannot take CUDA frames, which failed the all-GPU ladder for every SDR
      // source with unknown colour tags (and the sequential retry with it).
      '-bsf:v', 'hevc_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
    ];
  }

  function softRungArgs(rung) {
    return [
      '-c:v', 'libx265',
      '-preset', 'veryfast',
      '-crf', String(rung.cq),
      '-maxrate', `${rung.maxrateK}k`,
      '-bufsize', `${rung.maxrateK * 2}k`,
      '-profile:v', 'main',
      '-tag:v', 'hvc1',
      '-g', '96',
      '-keyint_min', '96',
      '-force_key_frames', 'expr:gte(t,n_forced*4)',
      '-color_primaries', 'bt709',
      '-color_trc', 'bt709',
      '-colorspace', 'bt709',
    ];
  }

  /**
   * One decode, N encodes. Splitting inside a single ffmpeg process means the source is
   * decoded once on the GPU and each rung is scaled and encoded from those same frames,
   * instead of re-reading a multi-GB file per rung.
   */
  function buildLadderFilter(rungs, video, useCuda, gpuTonemap = false) {
    const hdr = isHdrVideo(video);
    const n = rungs.length;
    const labels = rungs.map((_, i) => `s${i}`);
    const parts = [];

    if (useCuda && hdr && gpuTonemap) {
      // jellyfin-ffmpeg only: tonemap once on the GPU at the top rung's size, then
      // split and scale like SDR. Nothing leaves the GPU.
      const top = rungs[0];
      parts.push(`[0:v]scale_cuda=${top.width}:-2:format=p010,${gpuTonemapFilter(video)},split=${n}[${labels.join('][')}]`);
      rungs.forEach((r, i) => {
        parts.push(`[${labels[i]}]scale_cuda=${r.width}:-2[v${i}]`);
      });
      return parts.join(';');
    }

    if (useCuda && !hdr) {
      // Frames never leave the GPU: split hardware frames, scale_cuda each branch.
      parts.push(`[0:v]split=${n}[${labels.join('][')}]`);
      rungs.forEach((r, i) => {
        parts.push(`[${labels[i]}]scale_cuda=${r.width}:-2:format=yuv420p[v${i}]`);
      });
      return parts.join(';');
    }

    // Tonemap (or plain CPU decode) once, at the top rung's size, then split.
    const top = rungs[0];
    const pre = [];
    if (useCuda) {
      pre.push(`scale_cuda=${top.width}:-2`, 'hwdownload', 'format=p010le');
    }
    if (hdr) {
      pre.push(
        'zscale=t=linear:npl=100',
        'format=gbrpf32le',
        'zscale=p=bt709',
        'tonemap=tonemap=hable',
        'zscale=t=bt709:m=bt709:r=tv',
      );
    }
    if (!useCuda) {
      // Compute the width here rather than with an ffmpeg min() expression: the comma
      // inside min() would need escaping through two layers of quoting.
      const capped = Math.min(top.width, Number(video?.width) || top.width);
      pre.push(`scale=${capped}:-2`);
    }
    pre.push('format=yuv420p');
    parts.push(`[0:v]${pre.join(',')},split=${n}[${labels.join('][')}]`);
    rungs.forEach((r, i) => {
      parts.push(`[${labels[i]}]scale=${r.width}:-2[v${i}]`);
    });
    return parts.join(';');
  }
  async function encodeMezzanine(item, workDir, tracks, updateProgress, source = mediaFilePath(item)) {
    const encoder = await detectHlsVideoEncoder();
    const useCuda = cudaDecodeArgs(encoder, tracks.video).length > 0;
    const tonemapBin = useCuda ? await gpuTonemapFor(tracks.video) : null;
    if (tonemapBin) {
      try {
        return await encodeLadder(item, workDir, tracks, updateProgress, encoder, useCuda, tonemapBin, source);
      } catch (err) {
        console.warn(`GPU tonemap encode failed for ${item.name} (${err.message}); falling back to CPU tonemap.`);
      }
    }
    return encodeLadder(item, workDir, tracks, updateProgress, encoder, useCuda, null, source);
  }

  /** tonemapBin: jellyfin-ffmpeg for a GPU-tonemapped HDR encode, or null. */
  async function encodeLadder(item, workDir, tracks, updateProgress, encoder, useCuda, tonemapBin, source) {
    const rungs = selectLadder(tracks.video, item);
    const rungArgs = encoder === 'h264_nvenc' ? nvencRungArgs : softRungArgs;
    const bin = tonemapBin || FFMPEG_BIN;
    const gpuTm = !!tonemapBin;

    const videoOuts = rungs.map((rung) => {
      const file = path.join(workDir, `video_${rung.name}.mp4`);
      return { rung, file };
    });
    const audioFiles = tracks.audio.map((audio) => ({
      track: audio, file: path.join(workDir, `audio_${audio.index}.m4a`),
    }));
    const subtitleFiles = (tracks.subtitles || []).map((sub) => ({
      track: sub, file: path.join(workDir, `sub${sub.index}.vtt`),
    }));

    // Everything comes out of one read of the source: every video rung, every audio
    // track and the text subtitles. The source usually lives on a spinning disk, and
    // a second or third full read of a 20 GB remux cost more than the encode itself.
    // No +faststart: these are intermediates read once by the packager, and the moov
    // relocation rewrote each multi-GB file a second time.
    const buildArgs = (withSubs) => {
      const args = [
        '-hide_banner', '-y',
        '-drc_scale', '0',
        '-fflags', '+genpts',
      ];
      if (useCuda) args.push(...cudaDecodeArgs(encoder, tracks.video));
      args.push('-i', source);

      // One decode feeds every rung.
      args.push('-filter_complex', buildLadderFilter(rungs, tracks.video, useCuda, gpuTm));

      videoOuts.forEach(({ rung, file }, i) => {
        args.push('-map', `[v${i}]`, '-an', '-sn', '-dn');
        args.push(...rungArgs(rung));
        args.push(file);
      });

      // Audio outputs (one file each), shared by every video rung.
      for (const { track: audio, file: out } of audioFiles) {
        args.push('-map', `0:a:${audio.index}`, '-vn', '-sn', '-dn');
        if (canCopyAacStereo(audio)) {
          args.push('-c:a', 'copy');
        } else {
          const af = buildAacStereoAudioFilter(audio);
          args.push(
            '-c:a', 'aac',
            '-b:a', '256k',
            '-profile:a', 'aac_low',
            '-ar', '48000',
            '-ac', '2',
            '-sample_fmt', 'fltp',
            '-af', af,
          );
        }
        args.push(out);
      }

      if (withSubs) {
        for (const { track: sub, file } of subtitleFiles) {
          args.push('-map', `0:s:${sub.index}`, '-c:s', 'webvtt', file);
        }
      }
      return args;
    };

    const duration = Number(tracks.duration) || 0;
    const label = rungs.map((r) => r.name).join('+');
    const onProgress = (sec) => {
      if (!duration) return;
      const pct = 10 + Math.min(70, Math.floor((sec / duration) * 70));
      updateProgress(pct, `encoding ${label} (${encoder}${gpuTm ? '+tonemap_cuda' : ''})`);
    };

    let subsDone = subtitleFiles.length > 0;
    try {
      try {
        await runFfmpeg(buildArgs(subsDone), onProgress, {}, bin);
      } catch (error) {
        if (!subsDone) throw error;
        // A subtitle track ffmpeg can't convert must not push the whole encode onto the
        // slow sequential path; retry without them and let the caller extract them.
        console.warn(`Single-pass ladder with subtitles failed for ${item.name} (${error.message}); retrying without subtitles.`);
        subsDone = false;
        await runFfmpeg(buildArgs(false), onProgress, {}, bin);
      }
    } catch (error) {
      // A GPU-tonemap failure goes back to encodeMezzanine for the CPU-tonemap path.
      if (gpuTm) throw error;
      subsDone = false;
      // GeForce cards cap concurrent NVENC sessions (3 on this class of GPU), so a
      // multi-rung single-pass can fail when a live transcode already holds a session.
      // Fall back to one rung at a time: slower, but it always completes.
      console.warn(`Single-pass ladder failed for ${item.name} (${error.message}); encoding rungs sequentially.`);
      for (let i = 0; i < videoOuts.length; i++) {
        const { rung, file } = videoOuts[i];
        const solo = ['-hide_banner', '-y', '-drc_scale', '0', '-fflags', '+genpts'];
        if (useCuda) solo.push(...cudaDecodeArgs(encoder, tracks.video));
        solo.push('-i', source);
        solo.push('-filter_complex', buildLadderFilter([rung], tracks.video, useCuda));
        solo.push('-map', '[v0]', '-an', '-sn', '-dn');
        solo.push(...rungArgs(rung));
        solo.push(file);
        await runFfmpeg(solo, (sec) => {
          if (!duration) return;
          const share = 70 / videoOuts.length;
          const pct = 10 + Math.floor((i * share) + Math.min(share, (sec / duration) * share));
          updateProgress(pct, `encoding ${rung.name} (${encoder})`);
        });
      }
      // Audio was part of the failed command, so redo it on its own.
      if (audioFiles.length) {
        const aArgs = ['-hide_banner', '-y', '-drc_scale', '0', '-fflags', '+genpts', '-i', source];
        for (const { track: audio, file: out } of audioFiles) {
          aArgs.push('-map', `0:a:${audio.index}`, '-vn', '-sn', '-dn');
          if (canCopyAacStereo(audio)) {
            aArgs.push('-c:a', 'copy');
          } else {
            aArgs.push('-c:a', 'aac', '-b:a', '256k', '-profile:a', 'aac_low',
              '-ar', '48000', '-ac', '2', '-sample_fmt', 'fltp',
              '-af', buildAacStereoAudioFilter(audio));
          }
          aArgs.push(out);
        }
        await runFfmpeg(aArgs);
      }
    }

    return {
      videoOuts,
      videoOut: videoOuts[0].file, // top rung, for callers that want a single file
      audioFiles,
      subtitleFiles: subsDone ? subtitleFiles : [],
      encoder,
      copyVideo: false,
    };
  }
  async function runShakaPackager(outDir, workDir, mezz, tracks) {
    const packager = await ensurePackager();
    const streamArgs = [];

    // One video stream per ABR rung.
    const videoOuts = mezz.videoOuts || [{ rung: { name: 'video' }, file: mezz.videoOut }];
    for (const { rung, file } of videoOuts) {
      const dir = path.join(outDir, `video_${rung.name}`);
      await fsp.mkdir(dir, { recursive: true });
      streamArgs.push(
        `in=${file},stream=video,init_segment=${path.join(dir, 'init.mp4')},segment_template=${path.join(dir, '$Number$.m4s')},playlist_name=video_${rung.name}.m3u8`,
      );
    }

    for (const { track, file } of mezz.audioFiles) {
      const dir = path.join(outDir, `audio_${track.index}`);
      await fsp.mkdir(dir, { recursive: true });
      const name = sanitizeHlsName(track.label, `Audio ${track.index + 1}`);
      const lang = hlsLang(track.language);
      const isDefault = track.index === (tracks.audio[0]?.index ?? 0);
      streamArgs.push(
        `in=${file},stream=audio,hls_group_id=audio,hls_name=${name},language=${lang},hls_default=${isDefault},hls_autoselect=true,init_segment=${path.join(dir, 'init.mp4')},segment_template=${path.join(dir, '$Number$.m4s')},playlist_name=audio_${track.index}.m3u8`,
      );
    }

    const master = path.join(outDir, 'master.m3u8');
    const args = [
      ...streamArgs,
      '--hls_master_playlist_output', master,
      '--segment_duration', '4',
      '--hls_playlist_type', 'VOD',
    ];

    await runExec(packager, args, { timeout: 0 });

    // Fix relative paths in playlists if packager wrote absolute-ish paths — usually fine.
    // Ensure master exists.
    await fsp.access(master);

    // Move variant playlists next to master for simpler URLs when needed.
    // Packager writes playlist_name into cwd-relative locations; force them beside master.
    try {
      const videoPl = path.join(outDir, 'video.m3u8');
      if (!(await exists(videoPl))) {
        // Some packager versions write into the segment folder.
        const alt = path.join(outDir, 'video', 'video.m3u8');
        if (await exists(alt)) await fsp.copyFile(alt, videoPl);
      }
    } catch { /* ignore */ }

    for (const audio of tracks.audio) {
      const dest = path.join(outDir, `audio_${audio.index}.m3u8`);
      if (await exists(dest)) continue;
      const alt = path.join(outDir, `audio_${audio.index}`, `audio_${audio.index}.m3u8`);
      if (await exists(alt)) await fsp.copyFile(alt, dest).catch(() => {});
    }

    await normalizePlaylistUris(outDir);

    return master;
  }

  /**
   * Shaka Packager derives the master playlist's relative URIs from the output paths it
   * was given, so on Windows they come out as `stream_video\index.m3u8`. A backslash is
   * not a path separator in a URL — the browser requests it as a literal character and
   * gets a 404, Shaka throws, and the player silently falls back to live transcoding.
   * Every package built on Windows was unusable because of this.
   *
   * Also collapses DEFAULT=YES to a single audio rendition per group; HLS allows only
   * one, and the packager marks every track default.
   */
  /**
   * Move each CMAF init segment next to the segments that reference it. ffmpeg writes
   * them into its working directory using the bare -hls_fmp4_init_filename value, but
   * every variant playlist points at the name as a sibling of its own segments.
   */
  async function placeInitSegments(outDir) {
    let entries = [];
    try {
      entries = await fsp.readdir(outDir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const playlist = path.join(outDir, entry.name, 'index.m3u8');
      let text;
      try {
        text = await fsp.readFile(playlist, 'utf8');
      } catch {
        continue;
      }
      const m = text.match(/#EXT-X-MAP:URI="([^"]+)"/);
      if (!m) continue;
      const initName = m[1];
      const dest = path.join(outDir, entry.name, initName);
      if (await exists(dest)) continue;
      const src = path.join(outDir, initName);
      if (!(await exists(src))) continue;
      await fsp.copyFile(src, dest).catch(() => {});
    }
    // Drop the staging copies so a later run cannot pick up a stale init segment.
    for (const entry of entries) {
      if (entry.isDirectory() || !/^init.*\.mp4$/i.test(entry.name)) continue;
      await fsp.unlink(path.join(outDir, entry.name)).catch(() => {});
    }
  }
  async function normalizePlaylistUris(outDir) {
    const BS = String.fromCharCode(92);
    const NL = String.fromCharCode(10);
    let names = [];
    try {
      names = (await fsp.readdir(outDir)).filter((n) => n.endsWith('.m3u8'));
    } catch {
      return;
    }
    for (const name of names) {
      const file = path.join(outDir, name);
      let text;
      try {
        text = await fsp.readFile(file, 'utf8');
      } catch {
        continue;
      }
      let seenDefault = false;
      // ffmpeg's var_stream_map advertises each audio track twice: correctly as an
      // EXT-X-MEDIA rendition, and again as a standalone EXT-X-STREAM-INF with no
      // RESOLUTION. A player that drops to that "variant" under bandwidth pressure
      // gets audio over a black screen. Now that a real ABR ladder exists, that choice
      // is reachable, so strip the video-less variants and their URI lines.
      const lines = text.split(NL);
      const kept = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.startsWith('#EXT-X-STREAM-INF:') && line.indexOf('RESOLUTION=') === -1) {
          i++; // also drop the URI line that belongs to it
          continue;
        }
        kept.push(line);
      }
      const fixed = kept.map((line) => {
        let out = line.replace(/URI="([^"]+)"/g, (_, u) => 'URI="' + u.split(BS).join('/') + '"');
        if (!out.startsWith('#') && out.indexOf(BS) !== -1) out = out.split(BS).join('/');
        if (out.startsWith('#EXT-X-MEDIA:') && out.indexOf('DEFAULT=YES') !== -1) {
          if (seenDefault) out = out.replace('DEFAULT=YES', 'DEFAULT=NO');
          else seenDefault = true;
        }
        return out;
      }).join(NL);
      if (fixed !== text) await fsp.writeFile(file, fixed, 'utf8').catch(() => {});
    }
  }

  async function exists(p) {
    try {
      await fsp.access(p);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * ffmpeg HLS muxer arguments shared by both packaging routes: fMP4 segments, one
   * variant per rung, each carrying the shared audio group so the player can switch
   * video quality without re-picking a language. Writes into `dir` (run with cwd = dir).
   */
  function hlsMuxArgs(dir, rungNames, audioTracks) {
    const args = ['-f', 'hls',
      '-hls_time', '4',
      '-hls_playlist_type', 'vod',
      '-hls_segment_type', 'fmp4',
      '-hls_fmp4_init_filename', 'init.mp4',
      '-master_pl_name', 'master.m3u8',
      '-hls_flags', 'independent_segments',
    ];
    const varParts = rungNames.map((name, i) => (
      audioTracks.length ? `v:${i},agroup:aud,name:${name}` : `v:${i},name:${name}`
    ));
    audioTracks.forEach((track, i) => {
      const lang = hlsLang(track.language);
      const name = sanitizeHlsName(track.label, `a${track.index}`).replace(/\s+/g, '_');
      varParts.push(`a:${i},agroup:aud,language:${lang},name:${name}`);
    });
    args.push('-var_stream_map', varParts.join(' '));
    args.push(
      '-hls_segment_filename', path.join(dir, 'stream_%v', 'seg_%05d.m4s'),
      path.join(dir, 'stream_%v', 'index.m3u8'),
    );
    return args;
  }

  /** After an ffmpeg HLS run in `dir`: init segments in place, URIs fixed, master at the root. */
  async function finalizeFfmpegHls(dir) {
    await placeInitSegments(dir);
    await normalizePlaylistUris(dir);
    // ffmpeg writes master into the first stream dir's parent — with segment pattern
    // master_pl_name lands in cwd of first output parent.
    const masterCandidates = [
      path.join(dir, 'master.m3u8'),
      path.join(dir, 'stream_0', 'master.m3u8'),
    ];
    let master = null;
    for (const c of masterCandidates) {
      if (await exists(c)) {
        master = c;
        break;
      }
    }
    if (!master) throw new Error('ffmpeg HLS package did not produce master.m3u8');
    if (master !== path.join(dir, 'master.m3u8')) {
      await fsp.copyFile(master, path.join(dir, 'master.m3u8'));
    }
    await fixMasterHevcCodecs(dir);
  }

  /** Replace ffmpeg's malformed HEVC CODECS with the string built from each variant's hvcC. */
  async function fixMasterHevcCodecs(dir) {
    const masterPath = path.join(dir, 'master.m3u8');
    const text = await fsp.readFile(masterPath, 'utf8');
    const codecs = new Map();
    for (const m of text.matchAll(/^#EXT-X-STREAM-INF:[^\n]*CODECS="[^"]*\bhvc1\.[^\n]*\n([^\n#]+)/gm)) {
      const uri = m[1].trim();
      try {
        const variant = path.join(dir, uri);
        const map = (await fsp.readFile(variant, 'utf8')).match(/#EXT-X-MAP:URI="([^"]+)"/);
        if (map) codecs.set(uri, hevcCodecString(await fsp.readFile(path.join(path.dirname(variant), map[1]))));
      } catch { /* leave this variant's CODECS as ffmpeg wrote it */ }
    }
    const fixed = fixHevcCodecs(text, (uri) => codecs.get(uri) || null);
    if (fixed !== text) await fsp.writeFile(masterPath, fixed, 'utf8');
  }

  /**
   * Fallback when Shaka Packager is unavailable: ffmpeg fMP4 multi-variant HLS.
   */
  async function runFfmpegHlsPackage(outDir, workDir, mezz, tracks, updateProgress) {
    const videoOuts = mezz.videoOuts || [{ rung: { name: 'video' }, file: mezz.videoOut }];
    const args = ['-hide_banner', '-y'];
    // Inputs: every video rung first, then every audio track.
    for (const { file } of videoOuts) {
      args.push('-i', file);
    }
    for (const { file } of mezz.audioFiles) {
      args.push('-i', file);
    }

    videoOuts.forEach((_, i) => {
      args.push('-map', `${i}:v:0`);
    });
    mezz.audioFiles.forEach((_, i) => {
      args.push('-map', `${videoOuts.length + i}:a:0`);
    });

    args.push('-c', 'copy', ...hlsMuxArgs(outDir, videoOuts.map(({ rung }) => rung.name), mezz.audioFiles.map((e) => e.track)));

    updateProgress(88, 'packaging with ffmpeg');
    // cwd = outDir: ffmpeg resolves -hls_fmp4_init_filename relative to the process
    // working directory, so with a bare name the CMAF init segments were landing in
    // the repo root — where the next movie's packaging run overwrote them. Every
    // package ended up referencing an init segment that was missing or belonged to a
    // different encode, which is why no package was ever playable.
    await runFfmpeg(args, undefined, { cwd: outDir });
    await finalizeFfmpegHls(outDir);
  }

  /**
   * One pass, no packaging step: decode once, encode every rung and audio track, and
   * mux straight to HLS — plus the text subtitles — in a single ffmpeg run.
   *
   * The old route wrote mezzanine MP4s and then remuxed them into HLS in a second pass;
   * that pass alone was ~3.75 min of a ~10 min package (2026-09-25). HLS is written to
   * the SSD work dir, then published into the package dir by publishHls(), so the
   * encode never waits on the HDD and an existing package is never half-replaced.
   *
   * Throws on any failure; the caller falls back to the mezzanine route, which keeps
   * every older fallback (no-subtitle retry, rung-by-rung, CPU tonemap).
   */
  async function encodeDirectHls(item, workDir, tracks, updateProgress, source) {
    const encoder = await detectHlsVideoEncoder();
    const useCuda = cudaDecodeArgs(encoder, tracks.video).length > 0;
    const tonemapBin = useCuda ? await gpuTonemapFor(tracks.video) : null;
    const rungs = selectLadder(tracks.video, item);
    const rungArgs = encoder === 'h264_nvenc' ? nvencRungArgs : softRungArgs;
    const hlsDir = path.join(workDir, 'hls');
    await fsp.mkdir(hlsDir, { recursive: true });

    const args = ['-hide_banner', '-y', '-drc_scale', '0', '-fflags', '+genpts'];
    if (useCuda) args.push(...cudaDecodeArgs(encoder, tracks.video));
    args.push('-i', source);
    args.push('-filter_complex', buildLadderFilter(rungs, tracks.video, useCuda, !!tonemapBin));

    // All streams go into one HLS output, so every per-rung option needs a stream
    // specifier: `-cq 21` becomes `-cq:v:0 21`, `-bsf:v …` becomes `-bsf:v:1 …`.
    rungs.forEach((rung, i) => {
      args.push('-map', `[v${i}]`);
      const opts = rungArgs(rung);
      for (let k = 0; k < opts.length; k += 2) {
        args.push(`${opts[k].replace(/:v$/, '')}:v:${i}`, opts[k + 1]);
      }
    });
    tracks.audio.forEach((audio, i) => {
      args.push('-map', `0:a:${audio.index}`);
      if (canCopyAacStereo(audio)) {
        args.push(`-c:a:${i}`, 'copy');
      } else {
        args.push(
          `-c:a:${i}`, 'aac',
          `-b:a:${i}`, '256k',
          `-profile:a:${i}`, 'aac_low',
          `-ar:a:${i}`, '48000',
          `-ac:a:${i}`, '2',
          `-sample_fmt:a:${i}`, 'fltp',
          `-filter:a:${i}`, buildAacStereoAudioFilter(audio),
        );
      }
    });
    args.push(...hlsMuxArgs(hlsDir, rungs.map((r) => r.name), tracks.audio));

    const subtitleFiles = (tracks.subtitles || []).map((sub) => ({
      track: sub, file: path.join(workDir, `sub${sub.index}.vtt`),
    }));
    for (const { track: sub, file } of subtitleFiles) {
      args.push('-map', `0:s:${sub.index}`, '-c:s', 'webvtt', file);
    }

    const duration = Number(tracks.duration) || 0;
    const label = `encoding ${rungs.map((r) => r.name).join('+')} (${encoder}${tonemapBin ? '+tonemap_cuda' : ''}, one pass)`;
    await runFfmpeg(args, (sec) => {
      if (!duration) return;
      updateProgress(10 + Math.min(76, Math.floor((sec / duration) * 76)), label);
    }, { cwd: hlsDir }, tonemapBin || FFMPEG_BIN);
    await finalizeFfmpegHls(hlsDir);

    return {
      direct: true,
      hlsDir,
      videoOuts: rungs.map((rung) => ({ rung, file: null })),
      audioFiles: [],
      subtitleFiles,
      encoder,
    };
  }

  /**
   * Copy a finished HLS tree from the work dir into the package dir: each stream folder
   * replaced whole, master.m3u8 last so a player never sees a master whose streams
   * aren't all there yet.
   */
  async function publishHls(hlsDir, outDir) {
    const entries = await fsp.readdir(hlsDir, { withFileTypes: true });
    for (const e of entries) {
      if (!e.isDirectory()) continue;
      const dst = path.join(outDir, e.name);
      await fsp.rm(dst, { recursive: true, force: true });
      await fsp.cp(path.join(hlsDir, e.name), dst, { recursive: true });
    }
    for (const e of entries) {
      if (e.isDirectory() || e.name === 'master.m3u8') continue;
      await fsp.copyFile(path.join(hlsDir, e.name), path.join(outDir, e.name));
    }
    await fsp.copyFile(path.join(hlsDir, 'master.m3u8'), path.join(outDir, 'master.m3u8'));
  }


  // Packages run to ~3x the source (1080p + 720p rungs + audio). Refuse to start on a
  // nearly full drive: a build that dies on ENOSPC half-way leaves a broken package and
  // the failure message says nothing about the real cause.
  const PACKAGE_MIN_FREE = 5 * 1024 ** 3;
  async function assertPackageDiskSpace(outDir, sourceBytes) {
    let free;
    try {
      const st = await fsp.statfs(outDir);
      free = st.bavail * st.bsize;
    } catch { return; }
    const need = Math.max(PACKAGE_MIN_FREE, sourceBytes * 3);
    if (free < need) {
      const gb = (n) => (n / 1024 ** 3).toFixed(1);
      throw new Error(`Disk full: ${gb(free)} GB free on the package drive, this title needs about ${gb(need)} GB. Free up space and retry.`);
    }
  }

  async function processItem(item) {
    const id = item.id;
    if (!(await hasFfmpeg())) {
      throw new Error('ffmpeg is required to build playback packages.');
    }

    const outDir = packageDir(id);
    const workDir = path.join(workRoot, id);
    await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
    await fsp.mkdir(workDir, { recursive: true });
    await fsp.mkdir(outDir, { recursive: true });
    try {
      return await buildPackage(item, id, outDir, workDir);
    } finally {
      // Mezzanines run to ~10 GB for a long film; never leave one behind on the SSD.
      await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  async function buildPackage(item, id, outDir, workDir) {

    const updateProgress = async (progress, stage) => {
      const cur = jobs.get(id) || {};
      await writeManifest(id, {
        ...cur,
        status: 'processing',
        progress,
        stage: stage || cur.stage || '',
        name: item.name,
        error: '',
      });
    };

    await updateProgress(5, 'probing');
    const source = mediaFilePath(item);
    const sourceStat = await fsp.stat(source);
    if (!sourceStat.size) throw new Error('File is empty (0 bytes): its download did not finish.');
    await assertPackageDiskSpace(outDir, sourceStat.size);
    const tracks = await probeMediaTracks(source);
    if (!tracks.video) throw new Error('No video stream found.');

    const staged = await stageSource(source, workDir, updateProgress);
    await updateProgress(10, 'encoding');
    let mezz;
    try {
      mezz = await encodeDirectHls(item, workDir, tracks, updateProgress, staged);
    } catch (err) {
      console.warn(`One-pass HLS encode failed for ${item.name} (${err.message}); using the mezzanine route.`);
      await fsp.rm(path.join(workDir, 'hls'), { recursive: true, force: true }).catch(() => {});
      mezz = await encodeMezzanine(item, workDir, tracks, updateProgress, staged);
    }

    await updateProgress(82, 'subtitles');
    for (const { track, file } of mezz.subtitleFiles) {
      await moveFile(file, path.join(outDir, `sub${track.index}.vtt`));
    }
    // Only when the encode pass couldn't carry them (or didn't produce one).
    const missingSubs = [];
    for (const sub of tracks.subtitles) {
      if (!(await exists(path.join(outDir, `sub${sub.index}.vtt`)))) missingSubs.push(sub);
    }
    if (missingSubs.length) {
      await extractSubtitles(staged, outDir, missingSubs);
    }

    let packagerUsed = 'shaka';
    if (mezz.direct) {
      await updateProgress(88, 'copying to library');
      await publishHls(mezz.hlsDir, outDir);
      packagerUsed = 'ffmpeg-onepass';
    } else {
      await updateProgress(86, 'packaging');
      try {
        await runShakaPackager(outDir, workDir, mezz, tracks);
      } catch (err) {
        console.warn(`Shaka Packager failed for ${item.name}: ${err.message}; trying ffmpeg HLS fallback.`);
        packagerUsed = 'ffmpeg';
        await runFfmpegHlsPackage(outDir, workDir, mezz, tracks, updateProgress);
      }
    }

    // Freshly built: re-verify rather than trusting a cached verdict from the old files.
    forgetPackageHealth(id);

    // A release's own subtitle can be timed for another cut. Fix it before anyone can
    // play (and cache) it, reading the soundtrack from the SSD copy while it's there.
    if (tracks.subtitles.length) {
      await updateProgress(95, 'syncing subtitles');
      try {
        await syncBuiltinSubtitles({ item, id, source: staged, tracks });
      } catch (err) {
        console.warn(`Subtitle sync failed for ${item.name}: ${err.message}`);
      }
    }

    const ready = await writeManifest(id, {
      status: 'ready',
      progress: 100,
      stage: 'ready',
      name: item.name,
      error: '',
      duration: tracks.duration || 0,
      audio: tracks.audio.length
        ? tracks.audio
        : [{ index: 0, label: 'Default', language: '', codec: 'aac' }],
      subtitles: tracks.subtitles,
      encoder: mezz.encoder,
      packager: packagerUsed,
      master: 'master.m3u8',
      ladder: describeLadder(mezz.videoOuts, tracks.video),
      sourceWidth: Number(tracks.video?.width) || 0,
      sourceHeight: Number(tracks.video?.height) || 0,
      createdAt: new Date().toISOString(),
    });
    console.log(`Package ready ${item.name} encoder=${mezz.encoder} packager=${packagerUsed}`);
    return ready;
  }

  function pump() {
    while (activeCount < PACKAGE_MAX_JOBS && queue.length) {
      if (liveTranscodeCount() >= PACKAGE_DEFER_AT_LIVE) {
        if (!deferTimer) {
          deferTimer = setTimeout(() => { deferTimer = null; pump(); }, 30000);
        }
        return;
      }
      const id = queue.shift();
      const job = jobs.get(id);
      if (!job) continue;
      if (job.status === 'ready' || job.status === 'processing') continue;
      const item = itemRefs.get(id);
      if (!item) {
        writeManifest(id, { ...(job || {}), status: 'failed', error: 'Missing media item', progress: 0 }).catch(() => {});
        continue;
      }
      activeCount += 1;
      writeManifest(id, {
        ...job,
        status: 'processing',
        progress: Math.max(1, Number(job.progress) || 0),
        stage: 'starting',
        error: '',
      }).then(() => processItem(item))
        .catch(async (err) => {
          console.warn(`Package failed ${item.name}: ${err.message}`);
          await writeManifest(id, {
            status: 'failed',
            progress: 0,
            stage: 'failed',
            name: item.name,
            error: err.message || 'Package failed',
          }).catch(() => {});
        })
        .finally(() => {
          activeCount -= 1;
          try { onPackageSettled(id); } catch { /* the hook never stops the queue */ }
          pump();
        });
    }
  }

  function enqueue(item, { force = false } = {}) {
    if (!item?.id || !String(item.mime || '').startsWith('video/')) {
      return Promise.resolve(null);
    }
    const id = item.id;
    itemRefs.set(id, item);
    const existing = jobs.get(id);
    if (!force && existing) {
      if (existing.status === 'ready' || existing.status === 'processing' || existing.status === 'pending') {
        if (existing.status === 'pending' && !queue.includes(id)) {
          queue.push(id);
          pump();
        }
        return Promise.resolve(existing);
      }
    }
    if (force) {
      for (let i = queue.length - 1; i >= 0; i--) {
        if (queue[i] === id) queue.splice(i, 1);
      }
    }

    const pending = {
      id,
      status: 'pending',
      progress: 0,
      stage: 'queued',
      name: item.name,
      error: '',
      createdAt: new Date().toISOString(),
    };
    jobs.set(id, pending);
    writeManifest(id, pending).catch(() => {});
    if (!queue.includes(id)) queue.push(id);
    pump();
    return Promise.resolve(pending);
  }

  // A manifest saying 'ready' is not proof the package can be played. Packages built
  // before the init-segment fix reference an #EXT-X-MAP that was never written into
  // the variant directory, so Shaka retries the 404 with backoff and the viewer sits
  // at 0:00. Verify the files exist before advertising the package, otherwise the
  // player should just use live HLS.
  const packageHealth = new Map(); // id -> boolean

  async function isPackagePlayable(id) {
    if (packageHealth.has(id)) return packageHealth.get(id);
    let ok = false;
    try {
      const outDir = packageDir(id);
      const master = path.join(outDir, 'master.m3u8');
      const text = await fsp.readFile(master, 'utf8');
      const BS = String.fromCharCode(92);
      const NL = String.fromCharCode(10);
      const refs = [];
      for (const line of text.split(NL)) {
        const quoted = line.match(/URI="([^"]+)"/);
        if (quoted && quoted[1].endsWith('.m3u8')) refs.push(quoted[1]);
        else if (!line.startsWith('#') && line.trim().endsWith('.m3u8')) refs.push(line.trim());
      }
      ok = refs.length > 0;
      // A build interrupted mid-encode (server killed during packaging) can still
      // leave a tidy-looking playlist with an ENDLIST — e.g. 55s of a 101-minute
      // film — so file existence alone is not proof. Compare each playlist's real
      // length against the source duration recorded in the manifest.
      let expected = 0;
      try {
        expected = Number(JSON.parse(await fsp.readFile(path.join(outDir, 'manifest.json'), 'utf8')).duration) || 0;
      } catch { /* older package without a manifest — skip the duration check */ }
      for (const ref of refs) {
        if (ref.indexOf(BS) !== -1) { ok = false; break; }
        const playlist = path.join(outDir, ref);
        let body;
        try {
          body = await fsp.readFile(playlist, 'utf8');
        } catch {
          ok = false; break;
        }
        const map = body.match(/#EXT-X-MAP:URI="([^"]+)"/);
        if (map && !(await exists(path.join(path.dirname(playlist), map[1])))) { ok = false; break; }
        if (expected > 60) {
          let total = 0;
          for (const m of body.matchAll(/#EXTINF:([\d.]+)/g)) total += Number(m[1]) || 0;
          if (total < expected * 0.95 && total < expected - 30) {
            console.warn(`Package ${id} playlist ${ref} covers ${Math.round(total)}s of ${Math.round(expected)}s — truncated build.`);
            ok = false; break;
          }
        }
      }
    } catch {
      ok = false;
    }
    packageHealth.set(id, ok);
    return ok;
  }

  function forgetPackageHealth(id) {
    packageHealth.delete(id);
  }

  const topRungChecked = new Map(); // id -> boolean (misses top rung)
  async function packageMissesTopRung(id, tracks, item) {
    if (topRungChecked.has(id)) return topRungChecked.get(id);
    let misses = false;
    try {
      const video = tracks?.video || (await probeMediaTracks(mediaFilePath(item))).video;
      const srcW = Number(video?.width) || 0;
      const wantW = Math.min(srcW, ABR_LADDER[0].width);
      if (srcW) {
        const text = await fsp.readFile(path.join(packageDir(id), 'master.m3u8'), 'utf8');
        let maxW = 0;
        for (const m of text.matchAll(/RESOLUTION=(\d+)x(\d+)/g)) maxW = Math.max(maxW, Number(m[1]) || 0);
        misses = maxW > 0 && maxW < wantW - 64;
      }
    } catch { misses = false; }
    topRungChecked.set(id, misses);
    return misses;
  }
  async function getInfo(item) {
    const id = item.id;
    itemRefs.set(id, item);
    let man = jobs.get(id) || await readManifest(id);
    if (man) jobs.set(id, man);

    const source = mediaFilePath(item);
    const tracks = man?.status === 'ready' && Array.isArray(man.audio)
      ? {
        audio: man.audio,
        subtitles: man.subtitles || [],
        duration: man.duration || 0,
      }
      : await probeMediaTracks(source);

    if (!man || man.status === 'failed') {
      enqueue(item).catch(() => {});
      man = jobs.get(id) || man;
    } else if (man.status === 'pending' || man.status === 'processing') {
      if (man.status === 'pending' && !queue.includes(id)) {
        queue.push(id);
        pump();
      }
    }

    let ready = man?.status === 'ready' && await isPackagePlayable(id);
    if (ready && !man.ladder && await packageMissesTopRung(id, tracks, item)) {
      // Built by the old height-matched ladder: a 1920x800 film got no 1080p rung. Rebuild
      // at full resolution; viewers get live HLS until it is done.
      console.warn(`Package for ${item.name} has no full-resolution rung; rebuilding.`);
      forgetPackageHealth(id);
      enqueue(item, { force: true }).catch(() => {});
      man = jobs.get(id) || man;
      ready = false;
    }
    if (man?.status === 'ready' && !ready) {
      // Self-heal: the manifest claims ready but the files cannot be played (the old
      // init-segment bug). Live HLS covers this viewer while it rebuilds itself.
      console.warn(`Package for ${item.name} is incomplete; rebuilding and serving live HLS meanwhile.`);
      forgetPackageHealth(id);
      enqueue(item, { force: true }).catch(() => {});
      man = jobs.get(id) || man;
    }

    return {
      id,
      name: item.name,
      duration: tracks.duration || man?.duration || 0,
      audio: tracks.audio.length ? tracks.audio : [{ index: 0, label: 'Default', language: '', codec: '' }],
      subtitles: tracks.subtitles || [],
      packageStatus: ready ? 'ready' : (man?.status === 'ready' ? 'stale' : (man?.status || 'pending')),
      packageProgress: Number(man?.progress) || 0,
      packageStage: man?.stage || '',
      packageError: man?.error || '',
      packageReady: ready,
      masterUrl: ready ? `/packages/${id}/master.m3u8` : null,
    };
  }

  async function deletePackage(id) {
    forgetPackageHealth(id);
    jobs.delete(id);
    itemRefs.delete(id);
    for (let i = queue.length - 1; i >= 0; i--) {
      if (queue[i] === id) queue.splice(i, 1);
    }
    await fsp.rm(packageDir(id), { recursive: true, force: true }).catch(() => {});
    return true;
  }

  function isSafePackagePath(rel) {
    if (!rel || rel.includes('..')) return false;
    return /^[A-Za-z0-9._/-]+\.(m3u8|m4s|mp4|vtt|m4a|json)$/i.test(rel)
      || /^[A-Za-z0-9._/-]+\/init\.mp4$/i.test(rel);
  }

  async function resolvePackageFile(id, relPath) {
    const rel = String(relPath || '').replace(/^\/+/, '').replace(/\\/g, '/');
    if (!isSafePackagePath(rel)) return null;
    const base = packageDir(id);
    const full = path.join(base, ...rel.split('/'));
    if (!full.startsWith(base)) return null;
    try {
      const st = await fsp.stat(full);
      if (!st.isFile()) return null;
      return full;
    } catch {
      return null;
    }
  }

  function mimeForPackageFile(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.m3u8') return 'application/vnd.apple.mpegurl';
    if (ext === '.m4s' || ext === '.mp4') return 'video/mp4';
    if (ext === '.vtt') return 'text/vtt; charset=utf-8';
    if (ext === '.m4a') return 'audio/mp4';
    if (ext === '.json') return 'application/json; charset=utf-8';
    return 'application/octet-stream';
  }

  return {
    PACKAGE_MAX_JOBS,
    ensurePackagesRoot,
    loadExistingStatuses,
    enqueue,
    getInfo,
    resumePending,
    listJobs,
    prioritize,
    removeJob,
    pruneMissing,
    getStatus,
    deletePackage,
    resolvePackageFile,
    mimeForPackageFile,
    packageDir,
    ensurePackager,
  };
}

module.exports = { createPackagePipeline, PACKAGE_MAX_JOBS };
