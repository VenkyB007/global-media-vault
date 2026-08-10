/**
 * Telegram bot configuration management.
 * Reads settings from data/settings.json and environment variables.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const SETTINGS = path.join(DATA, 'settings.json');
const SESSION_FILE = path.join(DATA, 'telegram-session.json');

function getSettings() {
  try {
    return JSON.parse(fs.readFileSync(SETTINGS, 'utf8'));
  } catch {
    return {};
  }
}

function saveSettings(settings) {
  fs.writeFileSync(SETTINGS, JSON.stringify(settings, null, 2) + '\n');
}

function getTelegramConfig() {
  const settings = getSettings();
  const tg = settings.telegram || {};
  return {
    apiId: Number(process.env.TELEGRAM_API_ID || tg.apiId || 0),
    apiHash: process.env.TELEGRAM_API_HASH || tg.apiHash || '',
    phone: process.env.TELEGRAM_PHONE || tg.phone || '',
    session: process.env.TELEGRAM_SESSION || tg.session || '',
    movieChannels: Array.isArray(tg.movieChannels) ? tg.movieChannels : [],
    downloadFolder: process.env.TELEGRAM_DOWNLOAD_FOLDER || tg.downloadFolder || 'D:\\Movies',
    enabled: Boolean(tg.enabled || process.env.TELEGRAM_ENABLED === 'true'),
  };
}

function saveTelegramConfig(config) {
  const settings = getSettings();
  settings.telegram = {
    ...(settings.telegram || {}),
    ...config,
  };
  saveSettings(settings);
}

function getSession() {
  try {
    return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
  } catch {
    return null;
  }
}

function saveSession(session) {
  fs.writeFileSync(SESSION_FILE, JSON.stringify(session, null, 2) + '\n');
}

function clearSession() {
  try {
    fs.unlinkSync(SESSION_FILE);
  } catch {
    /* ignore */
  }
}

module.exports = {
  getTelegramConfig,
  saveTelegramConfig,
  getSession,
  saveSession,
  clearSession,
  SESSION_FILE,
};