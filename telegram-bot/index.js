/**
 * Telegram bot API routes for the Cinewave server.
 */
const bot = require('./bot');
const { getTelegramConfig, saveTelegramConfig } = require('./config');

function publicConfig(config) {
  return {
    enabled: Boolean(config.enabled),
    apiId: config.apiId || '',
    apiHash: config.apiHash ? '••••••••' : '',
    hasApiHash: Boolean(config.apiHash),
    phone: config.phone || '',
    hasSession: Boolean(config.session),
    movieChannels: config.movieChannels || [],
    downloadFolder: config.downloadFolder || 'D:\\Movies',
  };
}

async function handleGetConfig() {
  return publicConfig(getTelegramConfig());
}

async function handleSaveConfig(body) {
  const current = getTelegramConfig();
  const next = { ...current };

  if (body.enabled !== undefined) next.enabled = Boolean(body.enabled);
  if (body.apiId !== undefined) next.apiId = Number(body.apiId) || 0;
  if (body.apiHash !== undefined && String(body.apiHash).trim()) {
    next.apiHash = String(body.apiHash).trim();
  }
  if (body.phone !== undefined) next.phone = String(body.phone || '').trim();
  if (body.session !== undefined && String(body.session).trim()) {
    next.session = String(body.session).trim();
  }
  if (body.movieChannels !== undefined) {
    const raw = body.movieChannels;
    const list = Array.isArray(raw)
      ? raw
      : String(raw || '').split(/[\n,;]+/);
    next.movieChannels = list
      .map((c) => String(c).trim())
      .filter(Boolean);
  }
  if (body.downloadFolder !== undefined) {
    next.downloadFolder = String(body.downloadFolder || '').trim() || 'D:\\Movies';
  }

  saveTelegramConfig(next);

  // If enabled and we have credentials, try to connect
  if (next.enabled && next.apiId && next.apiHash && next.session) {
    bot.connect().catch((err) => {
      console.warn(`Telegram connect after config save failed: ${err.message}`);
    });
  }

  return publicConfig(next);
}

async function handleTestConnection() {
  try {
    await bot.connect();
    return { ok: true, message: 'Connected to Telegram successfully.' };
  } catch (err) {
    return { ok: false, message: err.message };
  }
}

async function handleDisconnect() {
  await bot.disconnect();
  return { ok: true };
}

async function handleCreateJob(body) {
  const title = String(body.title || body.movieName || '').trim();
  if (!title) {
    return { error: 'Title is required.', status: 400 };
  }

  const mediaType = String(body.mediaType || 'movie').toLowerCase() === 'webseries'
    ? 'webseries'
    : 'movie';

  const opts = {
    title,
    mediaType,
    // Set by the server route from the authenticated identity, never by the client.
    addedBy: String(body.addedBy || '').trim(),
  };
  // Picked from the poster list: the year disambiguates remakes when scoring files.
  const year = Number(body.year);
  if (Number.isInteger(year) && year >= 1900 && year <= 2100) opts.year = year;
  const tmdbId = Number(body.tmdbId);
  if (Number.isInteger(tmdbId) && tmdbId > 0) opts.tmdbId = tmdbId;
  const language = String(body.language || '').trim().replace(/[^A-Za-z]/g, '').slice(0, 20);
  if (language) opts.language = language.charAt(0).toUpperCase() + language.slice(1).toLowerCase();

  if (mediaType === 'movie') {
    const quality = String(body.quality || 'Best').trim();
    const allowed = new Set(['Best', '720p', '1080p', '4K']);
    opts.quality = allowed.has(quality) ? quality : 'Best';
  } else {
    const season = Number(body.season);
    if (!Number.isInteger(season) || season < 1) {
      return { error: 'A valid season number is required for webseries.', status: 400 };
    }
    opts.season = season;
    opts.downloadAllEpisodes = Boolean(body.downloadAllEpisodes);
    if (!opts.downloadAllEpisodes) {
      const episode = Number(body.episode);
      if (!Number.isInteger(episode) || episode < 1) {
        return { error: 'Enter an episode number, or choose download all episodes.', status: 400 };
      }
      opts.episode = episode;
    }
  }

  try {
    const job = await bot.createJob(opts);
    return { job };
  } catch (err) {
    return { error: err.message || 'Could not create job.', status: 400 };
  }
}

async function handleGetJobs() {
  return { jobs: await bot.getJobs() };
}

async function handleRetryJob(id) {
  try {
    const job = await bot.retryJob(id);
    if (!job) return { error: 'Job not found.', status: 404 };
    return { job };
  } catch (err) {
    return { error: err.message, status: 409 };
  }
}

async function handleCancelJob(id) {
  try {
    const job = await bot.cancelJob(id);
    if (!job) return { error: 'Job not found.', status: 404 };
    return { job };
  } catch (err) {
    return { error: err.message, status: 409 };
  }
}

async function handleDeleteJob(id) {
  try {
    const ok = await bot.deleteJob(id);
    if (!ok) return { error: 'Job not found.', status: 404 };
    return { ok: true };
  } catch (err) {
    return { error: err.message, status: err.code === 'JOB_IN_PROGRESS' ? 409 : 400 };
  }
}

async function handleMoveJob(id, body) {
  const direction = String(body?.direction || '').toLowerCase();
  if (direction !== 'up' && direction !== 'down') {
    return { error: 'direction must be "up" or "down".', status: 400 };
  }
  try {
    const queue = await bot.moveJobInQueue(id, direction);
    return { jobs: await bot.getJobs(), queue };
  } catch (err) {
    return { error: err.message, status: err.code === 'NOT_QUEUED' ? 409 : 400 };
  }
}

async function handleReorderJobs(body) {
  const ids = body?.ids;
  if (!Array.isArray(ids)) {
    return { error: 'ids must be an array of job ids.', status: 400 };
  }
  try {
    const queue = await bot.reorderQueue(ids);
    return { jobs: await bot.getJobs(), queue };
  } catch (err) {
    return { error: err.message, status: 400 };
  }
}

async function handleListDialogs() {
  try {
    const channels = await bot.listDialogs();
    return { channels };
  } catch (err) {
    return { error: err.message, status: 500 };
  }
}

module.exports = {
  handleGetConfig,
  handleSaveConfig,
  handleTestConnection,
  handleDisconnect,
  handleCreateJob,
  handleGetJobs,
  handleRetryJob,
  handleCancelJob,
  handleDeleteJob,
  handleMoveJob,
  handleReorderJobs,
  handleListDialogs,
  init: bot.init,
  onJobsChange: bot.onJobsChange,
  setDownloadCompleteCallback: bot.setDownloadCompleteCallback,
  isActiveDownloadPath: bot.isActiveDownloadPath,
};
