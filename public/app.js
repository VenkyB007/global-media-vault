const gallery = document.querySelector('#gallery');
const fileInput = document.querySelector('#file-input');
const browseFile = document.querySelector('#browse-file');
const uploadBtn = document.querySelector('#upload-btn');
const openUpload = document.querySelector('#open-upload');
const closeUpload = document.querySelector('#close-upload');
const uploadSheet = document.querySelector('#upload-sheet');
const albumPicker = document.querySelector('#album-picker');
const albumRail = document.querySelector('#album-rail');
const langRail = document.querySelector('#lang-rail');
const primaryNav = document.querySelector('#primary-nav');
const tabbar = document.querySelector('#tabbar');
const newAlbumName = document.querySelector('#new-album-name');
const createAlbumBtn = document.querySelector('#create-album');
const fileList = document.querySelector('#file-list');
const status = document.querySelector('#status');
const folderForm = document.querySelector('#folder-form');
const folderPath = document.querySelector('#folder-path');
const folderStatus = document.querySelector('#folder-status');
const notifyForm = document.querySelector('#notify-form');
const notifyStatus = document.querySelector('#notify-status');
const notifyEnabled = document.querySelector('#notify-enabled');
const notifyTo = document.querySelector('#notify-to');
const notifyFrom = document.querySelector('#notify-from');
const notifyVaultUrl = document.querySelector('#notify-vault-url');
const notifySmtpHost = document.querySelector('#notify-smtp-host');
const notifySmtpPort = document.querySelector('#notify-smtp-port');
const notifySmtpSecure = document.querySelector('#notify-smtp-secure');
const notifySmtpUser = document.querySelector('#notify-smtp-user');
const notifySmtpPass = document.querySelector('#notify-smtp-pass');
const notifyPassHint = document.querySelector('#notify-pass-hint');
const libraryCount = document.querySelector('#library-count');
const librarySearch = document.querySelector('#library-search');
const librarySearchInput = document.querySelector('#library-search-input');
const librarySearchClear = document.querySelector('#library-search-clear');
const playerSheet = document.querySelector('#player-sheet');
const playerList = document.querySelector('#player-list');
const playerSheetFile = document.querySelector('#player-sheet-file');
const lightbox = document.querySelector('#lightbox');
const lightboxImg = document.querySelector('#lightbox-img');
const lightboxCaption = document.querySelector('#lightbox-caption');
const lightboxDownload = document.querySelector('#lightbox-download');
const closeLightboxBtn = document.querySelector('#close-lightbox');
const copySheet = document.querySelector('#copy-sheet');
const copyLinkInput = document.querySelector('#copy-link-input');
const copyLinkBtn = document.querySelector('#copy-link-btn');
const closeCopySheet = document.querySelector('#close-copy-sheet');
const notifyBtn = document.querySelector('#notify-btn');
const themeColorMeta = document.querySelector('#theme-color-meta');
const selectionBar = document.querySelector('#selection-bar');
const selectAllCheckbox = document.querySelector('#select-all');
const selectionCount = document.querySelector('#selection-count');
const downloadSelectedBtn = document.querySelector('#download-selected');
const clearSelectionBtn = document.querySelector('#clear-selection');
const downloadSheet = document.querySelector('#download-sheet');
const downloadSheetCount = document.querySelector('#download-sheet-count');
const closeDownloadSheet = document.querySelector('#close-download-sheet');
const downloadAsZipBtn = document.querySelector('#download-as-zip');
const downloadIndividualBtn = document.querySelector('#download-individual');
const allowlistForm = null;
const allowlistIps = null;
const allowlistStatus = null;
const allowlistYourIp = null;
const allowlistAddMine = null;
const accessPanel = document.querySelector('#access-panel');
const accessAdminSection = document.querySelector('#access-admin-section');
const accessGuestSection = document.querySelector('#access-guest-section');
const accessAdminIps = document.querySelector('#access-admin-ips');
const accessGuestIps = document.querySelector('#access-guest-ips');
const accessPendingList = document.querySelector('#access-pending-list');
const accessAdminGrants = document.querySelector('#access-admin-grants');
const accessGuestGrants = document.querySelector('#access-guest-grants');
const accessAdminPicker = document.querySelector('#access-admin-picker');
const accessAddAdmin = document.querySelector('#access-add-admin');
const accessAddGuest = document.querySelector('#access-add-guest');
const accessGuestAddForm = document.querySelector('#access-guest-add-form');
const accessGuestIpInput = document.querySelector('#access-guest-ip-input');
const accessGuestIpSave = document.querySelector('#access-guest-ip-save');
const accessGuestIpCancel = document.querySelector('#access-guest-ip-cancel');
const accessStatus = document.querySelector('#access-status');
const logoutBtn = document.querySelector('#logout-btn');
const folderPanel = document.querySelector('#folder-panel');
const emailPanel = document.querySelector('#email-panel');
const telegramPanel = document.querySelector('#telegram-panel');
const downloadsPanel = document.querySelector('#downloads-panel');
// Topbar shortcut straight to the download queue (Settings → Add to Cinewave).
const openDownloads = document.querySelector('#open-downloads');
openDownloads?.addEventListener('click', () => {
  document.dispatchEvent(new CustomEvent('cinewave:open-settings', { detail: { panel: 'downloads-panel' } }));
  setTimeout(() => document.querySelector('#telegram-movie-name')?.focus(), 50);
});
const packagingPanel = document.querySelector('#packaging-panel');
const packagingList = document.querySelector('#packaging-list');
const packagingSummary = document.querySelector('#packaging-summary');
let packagingTimer = 0;
const metadataPanel = document.querySelector('#metadata-panel');
const metadataForm = document.querySelector('#metadata-form');
const metadataStatus = document.querySelector('#metadata-status');
const omdbKeyInput = document.querySelector('#omdb-key');
const omdbKeyHint = document.querySelector('#omdb-key-hint');
const folderSection = document.querySelector('#folder-section');
const ACCESS_FEATURE_LABELS = {
  delete: 'Delete media / albums',
  folder: 'Share a PC folder',
  email: 'Movie email alerts',
  telegram: 'Telegram movie bot',
  rename: 'Rename titles',
};
const telegramForm = document.querySelector('#telegram-form');
const telegramStatus = document.querySelector('#telegram-status');
const telegramEnabled = document.querySelector('#telegram-enabled');
const telegramApiId = document.querySelector('#telegram-api-id');
const telegramApiHash = document.querySelector('#telegram-api-hash');
const telegramSession = document.querySelector('#telegram-session');
const telegramChannels = document.querySelector('#telegram-channels');
const telegramDownloadFolder = document.querySelector('#telegram-download-folder');
const telegramTestBtn = document.querySelector('#telegram-test');
const telegramListDialogsBtn = document.querySelector('#telegram-list-dialogs');
const telegramDialogs = document.querySelector('#telegram-dialogs');
const telegramMovieForm = document.querySelector('#telegram-movie-form');
const telegramMovieName = document.querySelector('#telegram-movie-name');
const telegramMovieStatus = document.querySelector('#telegram-movie-status');
const telegramWebseriesOptions = document.querySelector('#telegram-webseries-options');
const telegramSeason = document.querySelector('#telegram-season');
const telegramEpisode = document.querySelector('#telegram-episode');
const telegramEpisodeField = document.querySelector('#telegram-episode-field');
const telegramAddBtn = document.querySelector('#telegram-add-btn');
const telegramJobsList = document.querySelector('#telegram-jobs-list');
let telegramJobs = [];
let telegramJobsTimer = 0;

const THEME_KEY = 'cinewave-theme';
const PLAYER_KEY = 'cinewave-preferred-player';
const ALBUM_KEY = 'cinewave-album';
const SEARCH_KEY = 'cinewave-search';
const SEEN_KEY = 'cinewave-seen-at';
const ALERTS_KEY = 'cinewave-alerts';
const ACCESS_SEEN_KEY = 'cinewave-access-seen-at';
const REQUEST_SEEN_KEY = 'cinewave-requests-seen-at';

const LEGACY_STORAGE_KEYS = {
  [THEME_KEY]: 'media-vault-theme',
  [PLAYER_KEY]: 'media-vault-preferred-player',
  [ALBUM_KEY]: 'media-vault-album',
  [SEARCH_KEY]: 'media-vault-search',
  [SEEN_KEY]: 'media-vault-seen-at',
  [ALERTS_KEY]: 'media-vault-alerts',
};

function storageGet(key) {
  const value = localStorage.getItem(key);
  if (value != null && value !== '') return value;
  const legacy = LEGACY_STORAGE_KEYS[key];
  if (!legacy) return value;
  const old = localStorage.getItem(legacy);
  if (old != null && old !== '') {
    try { localStorage.setItem(key, old); } catch { /* ignore */ }
    return old;
  }
  return value;
}

function storageSet(key, value) {
  localStorage.setItem(key, value);
}

function storageRemove(key) {
  localStorage.removeItem(key);
  const legacy = LEGACY_STORAGE_KEYS[key];
  if (legacy) localStorage.removeItem(legacy);
}
const BROWSER_VIDEO = new Set(['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v']);

/** True when the browser can play this video natively (no transcoding needed). */
function isBrowserPlayable(mime) {
  return BROWSER_VIDEO.has(mime);
}

let mediaItems = [];
// itemId -> {position,duration}: how far this viewer got, for the resume bar on tiles.
let watchProgress = {};
// My List: ref ('i:<id>' film, 's:<seriesKey>' show) -> addedAt, newest first.
let myList = new Map();

async function loadWatchProgress() {
  try {
    const r = await fetch('/api/progress');
    watchProgress = r.ok ? await r.json() : {};
  } catch {
    watchProgress = {};
  }
}

function watchedFraction(itemId) {
  const entry = watchProgress[itemId];
  if (!entry) return 0;
  const pos = Number(entry.position) || 0;
  const dur = Number(entry.duration) || 0;
  if (dur <= 0 || pos <= 0) return 0;
  return Math.min(1, pos / dur);
}

// YouTube-style resume bar pinned to the bottom of the thumbnail.
function applyWatchBar(tile, itemId) {
  const preview = tile.querySelector('.preview');
  if (!preview) return;
  const existing = preview.querySelector('.tile-progress');
  const fraction = watchedFraction(itemId);
  if (!fraction) {
    existing?.remove();
    return;
  }
  const bar = existing || document.createElement('div');
  if (!existing) {
    bar.className = 'tile-progress';
    bar.innerHTML = '<span></span>';
    preview.append(bar);
  }
  const fill = bar.querySelector('span');
  // Always show a sliver once started, so "barely begun" still reads as in-progress.
  fill.style.width = `${Math.max(2, Math.round(fraction * 100))}%`;
  const entry = watchProgress[itemId] || {};
  bar.title = `Watched ${formatPlayerTime(entry.position)} of ${formatPlayerTime(entry.duration)}`;
}
let albumItems = [];
let selectedAlbumId = ''; // for upload destination; '' = general
let activeAlbum = storageGet(ALBUM_KEY) || 'all';
let searchQuery = storageGet(SEARCH_KEY) || '';
const LANG_KEY = 'cinewave-language';
let activeLanguage = storageGet(LANG_KEY) || 'all';
// Netflix-style top navigation: Home keeps the folder/language views, the rest are browse pages.
const TAB_KEY = 'cinewave-tab';
const BROWSE_TABS = ['home', 'series', 'movies', 'mylist', 'languages'];
let activeTab = BROWSE_TABS.includes(storageGet(TAB_KEY)) ? storageGet(TAB_KEY) : 'home';
let pendingFiles = [];
let playerToastTimer = 0;
let isAdmin = false;
let isHost = false;
let userRole = 'guest';
let canManageAccess = false;
let canManageAdmins = false;
let permissions = { delete: false, folder: false, email: false, telegram: false, rename: false };
let accessState = null;
let selectedAdminIp = '';
let selectedGuestIp = '';
let updateTimer = 0;
let alertsEnabled = storageGet(ALERTS_KEY) === '1';
let suppressUpdateUntil = 0;
const selectedIds = new Set();
let pendingDownloadItems = [];
let myIp = '';
let myEmail = '';
let authMode = 'ip';

function subjectId(entry) {
  if (!entry) return '';
  if (typeof entry === 'string') return entry;
  return entry.id || entry.email || entry.ip || '';
}

function isEmailAuthMode() {
  return authMode === 'cloudflare' || authMode === 'password';
}

function accessSubjectLabel() {
  return isEmailAuthMode() ? 'email' : 'IP';
}

function accessPayloadKey(id) {
  return isEmailAuthMode() ? { email: id, ip: id } : { ip: id };
}

function syncAccessLabels() {
  const intro = document.querySelector('#access-intro-copy');
  const adminTitle = document.querySelector('#access-admin-title');
  const guestTitle = document.querySelector('#access-guest-title');
  const pendingTitle = document.querySelector('#access-pending-title');
  const guestInput = accessGuestIpInput;
  if (authMode === 'password') {
    if (intro) {
      intro.textContent = 'New people ask to join from the sign-in page. Approve them here. Only Superadmin can make someone an Admin.';
    }
    if (adminTitle) adminTitle.textContent = 'Admin emails';
    if (guestTitle) guestTitle.textContent = 'Guest emails';
    if (pendingTitle) pendingTitle.textContent = 'Pending requests';
    if (guestInput) {
      guestInput.placeholder = 'friend@example.com';
      guestInput.type = 'email';
      guestInput.inputMode = 'email';
    }
  } else if (authMode === 'cloudflare') {
    if (intro) {
      intro.textContent = 'Guests watch, Admins manage Guests. Guests must also be allowed in your Cloudflare Access policy.';
    }
    if (adminTitle) adminTitle.textContent = 'Admin emails';
    if (guestTitle) guestTitle.textContent = 'Guest emails';
    if (pendingTitle) pendingTitle.textContent = 'Pending requests';
    if (guestInput) {
      guestInput.placeholder = 'friend@example.com';
      guestInput.type = 'email';
      guestInput.inputMode = 'email';
    }
  } else {
    if (intro) {
      intro.textContent = 'Guests watch, Admins manage Guests. Only Superadmin can make someone an Admin.';
    }
    if (adminTitle) adminTitle.textContent = 'Admin IPs';
    if (guestTitle) guestTitle.textContent = 'Guest IPs';
    if (pendingTitle) pendingTitle.textContent = 'Pending requests';
    if (guestInput) {
      guestInput.placeholder = '100.x.x.x';
      guestInput.type = 'text';
      guestInput.inputMode = 'text';
    }
  }
}

const fmt = (n) => {
  const mb = n / 1024 / 1024;
  if (n < 1024 * 1024) return `${Math.ceil(n / 1024)} KB`;
  // Movies run to several gigabytes — "3520.8 MB" is noise, "3.4 GB" is a size.
  if (mb >= 1024) return `${(mb / 1024).toFixed(mb / 1024 >= 10 ? 0 : 1)} GB`;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
};

const escapeHtml = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const typeLabel = (mime) => {
  if (mime.startsWith('image/')) return 'Photo';
  if (mime.startsWith('video/')) return 'Video';
  if (mime.startsWith('audio/')) return 'Audio';
  if (mime === 'application/pdf') return 'PDF';
  return 'File';
};

function setStatus(el, message, kind = '') {
  el.textContent = message;
  el.classList.remove('is-error', 'is-ok');
  if (kind) el.classList.add(kind === 'error' ? 'is-error' : 'is-ok');
}

/* —— Theme —— */
function resolvedTheme(pref) {
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(pref) {
  const resolved = resolvedTheme(pref);
  document.documentElement.dataset.theme = pref;
  document.documentElement.dataset.resolved = resolved;
  storageSet(THEME_KEY, pref);
  if (themeColorMeta) themeColorMeta.content = resolved === 'dark' ? '#141416' : '#fafafc';
  document.querySelectorAll('[data-theme-set]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.themeSet === pref));
  });
}

function initTheme() {
  const pref = storageGet(THEME_KEY) || 'system';
  applyTheme(pref);
  document.querySelectorAll('[data-theme-set]').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeSet));
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if ((storageGet(THEME_KEY) || 'system') === 'system') applyTheme('system');
  });
}

/* —— External players —— */
function isAndroid() {
  return /Android/i.test(navigator.userAgent);
}

function isIOS() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isWindows() {
  return /Windows/i.test(navigator.userAgent);
}

/** Android intent that opens a network stream in a specific app (or the system chooser). */
function androidIntent(url, mime, pkg) {
  const u = new URL(url);
  const pathAndQuery = `${u.host}${u.pathname}${u.search}`;
  const parts = [
    `intent://${pathAndQuery}#Intent`,
    `scheme=${u.protocol.replace(':', '')}`,
    `type=${mime && mime.startsWith('video/') ? 'video/*' : (mime || '*/*')}`,
    'action=android.intent.action.VIEW',
  ];
  if (pkg) parts.push(`package=${pkg}`);
  parts.push('end');
  return parts.join(';');
}

/**
 * VLC deep links:
 * - Android: intent:// to the VLC package
 * - iOS: official x-callback stream URL
 * - Desktop: weblink?url= (avoids Chrome stripping the colon from vlc://http://…)
 *   Note: stock Windows VLC often has no vlc:// handler — we always copy + show fallback.
 */
function vlcHref(absolute) {
  const encoded = encodeURIComponent(absolute);
  if (isAndroid()) return androidIntent(absolute, 'video/*', 'org.videolan.vlc');
  if (isIOS()) return `vlc-x-callback://x-callback-url/stream?url=${encoded}`;
  return `vlc://weblink?url=${encoded}`;
}

function playerOptions(absolute, mime) {
  const noScheme = absolute.replace(/^https?:\/\//, '');
  const encoded = encodeURIComponent(absolute);
  const options = [
    {
      id: 'system',
      label: 'Choose installed app',
      hint: isAndroid() ? 'Pick MX Player, VLC, or any player on this phone' : 'Opens the stream URL — your OS may offer a player',
      href: isAndroid() ? androidIntent(absolute, mime) : absolute,
      target: isAndroid() ? undefined : '_blank',
    },
    {
      id: 'mx',
      label: 'MX Player',
      hint: 'Android',
      href: androidIntent(absolute, mime, 'com.mxtech.videoplayer.ad'),
      androidOnly: true,
    },
    {
      id: 'mx-pro',
      label: 'MX Player Pro',
      hint: 'Android',
      href: androidIntent(absolute, mime, 'com.mxtech.videoplayer.pro'),
      androidOnly: true,
    },
    {
      id: 'vlc',
      label: 'VLC',
      hint: isWindows()
        ? 'Copies the link — paste in VLC: Media → Open Network Stream'
        : 'Desktop & mobile',
      href: vlcHref(absolute),
    },
    {
      id: 'nplayer',
      label: 'nPlayer',
      hint: 'iOS & Android',
      href: absolute.startsWith('https')
        ? `nplayer-https://${noScheme}`
        : `nplayer-http://${noScheme}`,
    },
    {
      id: 'infuse',
      label: 'Infuse',
      hint: 'Apple devices',
      href: `infuse://x-callback-url/play?url=${encoded}`,
    },
    {
      id: 'iina',
      label: 'IINA',
      hint: 'Mac',
      href: `iina://weblink?url=${encoded}`,
    },
    {
      id: 'potplayer',
      label: 'PotPlayer',
      hint: 'Windows',
      href: `potplayer://${absolute}`,
    },
    {
      id: 'copy',
      label: 'Copy stream link',
      hint: isWindows()
        ? 'Then in VLC: Media → Open Network Stream (Ctrl+N) → Paste → Play'
        : 'Paste into any player that supports network URLs',
      action: 'copy',
    },
    {
      id: 'download',
      label: 'Download file',
      hint: 'Open the downloaded file in your preferred player',
      action: 'download',
    },
  ];

  if (!isAndroid()) return options.filter((o) => !o.androidOnly);
  return options;
}

function initials(label) {
  return label.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

function ensurePlayerToast() {
  let el = document.querySelector('#player-toast');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'player-toast';
  el.className = 'player-toast';
  el.setAttribute('role', 'status');
  el.hidden = true;
  document.body.append(el);
  return el;
}

function showPlayerToast(message, { ms = 9000 } = {}) {
  const el = ensurePlayerToast();
  el.textContent = message;
  el.hidden = false;
  el.classList.add('is-visible');
  el.onclick = () => {
    clearTimeout(playerToastTimer);
    el.classList.remove('is-visible');
    el.hidden = true;
  };
  clearTimeout(playerToastTimer);
  playerToastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
    el.hidden = true;
  }, ms);
}

function openCopyLinkDialog(absolute) {
  copyLinkInput.value = absolute;
  copyLinkBtn.textContent = 'Copy';
  copyLinkBtn.classList.remove('is-copied');
  if (typeof copySheet.showModal === 'function') copySheet.showModal();
  else copySheet.setAttribute('open', '');
  // Select text so long-press / Ctrl+C still works as backup.
  requestAnimationFrame(() => {
    copyLinkInput.focus();
    copyLinkInput.select();
  });
}

function closeCopyLinkDialog() {
  if (typeof copySheet.close === 'function') copySheet.close();
  else copySheet.removeAttribute('open');
}

function copyViaExecCommand(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  document.body.append(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

async function copyStreamLink(absolute, { forceDialog = false } = {}) {
  if (!forceDialog) {
    try {
      await navigator.clipboard.writeText(absolute);
      return true;
    } catch {
      // Clipboard API needs HTTPS (or localhost). On LAN http://IP it fails — try legacy copy.
      if (copyViaExecCommand(absolute)) return true;
    }
  }
  openCopyLinkDialog(absolute);
  return false;
}

function openExternalHref(href, { target } = {}) {
  if (!href) return;
  const isHttp = /^https?:/i.test(href);

  if (target === '_blank' || isHttp) {
    window.open(href, target || '_blank', 'noopener');
    return;
  }

  // Custom / intent schemes: avoid navigating the whole page away.
  // Hidden iframe + fallback location assignment covers more browsers.
  try {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
    iframe.src = href;
    document.body.append(iframe);
    setTimeout(() => iframe.remove(), 2500);
  } catch {
    /* ignore */
  }

  const a = document.createElement('a');
  a.href = href;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.append(a);
  a.click();
  a.remove();
}

async function runPlayerAction(opt, absolute, name) {
  if (!opt.action) storageSet(PLAYER_KEY, opt.id);

  if (opt.action === 'copy') {
    const ok = await copyStreamLink(absolute);
    if (ok) {
      showPlayerToast(
        isWindows()
          ? 'Link copied. Open VLC → Media → Open Network Stream (Ctrl+N) → Paste → Play.'
          : 'Stream link copied — paste it in your player.',
      );
      if (playerSheet.open) playerSheetFile.textContent = 'Link copied';
    } else if (playerSheet.open) {
      playerSheet.close();
    }
    return;
  }

  if (opt.action === 'download') {
    const a = document.createElement('a');
    a.href = `${absolute}?download=1`;
    a.download = name;
    a.rel = 'noopener';
    document.body.append(a);
    a.click();
    a.remove();
    if (playerSheet.open) playerSheet.close();
    return;
  }

  if (!opt.href) return;

  const customScheme = !/^https?:/i.test(opt.href);

  // Desktop browsers rarely have a working vlc:// handler. Always copy so playback still works.
  let copied = false;
  if (!isAndroid() && customScheme) {
    copied = await copyStreamLink(absolute);
  }

  openExternalHref(opt.href, { target: opt.target });

  if (!isAndroid() && customScheme && copied) {
    if (opt.id === 'vlc') {
      showPlayerToast(
        isWindows() || !isIOS()
          ? 'Stream link copied. If VLC did not open: Media → Open Network Stream (Ctrl+N), paste, Play.'
          : 'Opening VLC… If nothing happens, paste the copied link in VLC.',
      );
    } else {
      showPlayerToast(
        `Trying to open ${opt.label}… If nothing happens, use “Copy stream link” and paste it in the app.`,
      );
    }
  }

  if (playerSheet.open) playerSheet.close();
}

function openPlayerSheet(url, name, mime) {
  const absolute = new URL(url, location.origin).href;
  const preferred = storageGet(PLAYER_KEY);
  playerSheetFile.textContent = name;
  playerList.innerHTML = '';

  const options = playerOptions(absolute, mime);
  // Preferred first
  options.sort((a, b) => {
    if (a.id === preferred) return -1;
    if (b.id === preferred) return 1;
    return 0;
  });

  for (const opt of options) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'player-row' + (opt.id === preferred ? ' is-preferred' : '');
    row.setAttribute('role', 'listitem');
    row.innerHTML = `
      <span class="player-icon" aria-hidden="true">${initials(opt.label)}</span>
      <span class="player-meta">
        ${opt.label}
        <small>${opt.hint}</small>
      </span>
      ${opt.id === preferred ? '<span class="preferred-tag">Usual</span>' : ''}`;
    row.addEventListener('click', () => runPlayerAction(opt, absolute, name));
    playerList.append(row);
  }

  if (typeof playerSheet.showModal === 'function') playerSheet.showModal();
  else playerSheet.setAttribute('open', '');
}

function closeAllTileMenus(except = null) {
  document.querySelectorAll('.tile-menu.is-open').forEach((menu) => {
    if (menu === except) return;
    menu.classList.remove('is-open');
    const panel = menu.querySelector('.tile-menu-panel');
    const btn = menu.querySelector('.tile-menu-btn');
    if (panel) { panel.hidden = true; panel.removeAttribute('style'); }
    else if (menu._detachedPanel) {
      // Shelf menus float at body level while open; put the panel back home.
      const detached = menu._detachedPanel;
      detached.hidden = true;
      detached.removeAttribute('style');
      detached.classList.remove('is-detached');
      menu.append(detached);
      menu._detachedPanel = null;
    }
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
}

/** Inside a horizontal shelf the rail clips overflow and the tile is transformed, so the
 *  panel is lifted to <body> and pinned to the viewport next to its button while open. */
function placeTileMenuPanel(menu, btn, panel) {
  panel.removeAttribute('style');
  if (!menu.closest('.shelf-track')) return;
  const r = btn.getBoundingClientRect();
  menu._detachedPanel = panel;
  panel.classList.add('is-detached');
  document.body.append(panel);
  panel.style.position = 'fixed';
  panel.style.right = 'auto';
  panel.style.zIndex = '1200';
  panel.style.top = `${Math.round(r.bottom + 6)}px`;
  const width = panel.offsetWidth || 200;
  const height = panel.offsetHeight || 0;
  panel.style.left = `${Math.max(8, Math.min(Math.round(r.right - width), window.innerWidth - width - 8))}px`;
  if (r.bottom + 6 + height > window.innerHeight - 8) panel.style.top = `${Math.max(8, Math.round(r.top - 6 - height))}px`;
}

function buildTileMenuItems(item, externalOpts = null) {
  const items = [];
  if (externalOpts?.url) {
    const absolute = new URL(externalOpts.url, location.origin).href;
    const preferredId = storageGet(PLAYER_KEY);
    const preferredOpt = preferredId
      ? playerOptions(absolute, externalOpts.mime).find((o) => o.id === preferredId && !o.action)
      : null;

    if (preferredOpt) {
      items.push({
        label: preferredOpt.id === 'vlc' && isWindows()
          ? 'Play in VLC (copy link)'
          : `Play in ${preferredOpt.label}`,
        primary: true,
        onClick: () => runPlayerAction(preferredOpt, absolute, externalOpts.name),
      });
    }

    items.push({
      label: preferredOpt ? 'Other player…' : 'Open with…',
      onClick: () => openPlayerSheet(externalOpts.url, externalOpts.name, externalOpts.mime),
    });

    if (externalOpts.allowDownload !== false && isDownloadable(item)) {
      items.push({
        label: 'Download',
        href: `${externalOpts.url}?download=1`,
        download: externalOpts.name || item.name || 'download',
      });
    }
  } else if (isDownloadable(item)) {
    items.push({
      label: 'Download',
      href: `/media/${item.id}?download=1`,
      download: item.name || 'download',
    });
  }
  if (isLibraryVideo(item)) {
    // An episode saves its whole show, the way Netflix lists series.
    const ref = myListRefFor(item);
    items.unshift({
      label: () => (inMyList(ref) ? 'Remove from My List' : 'Add to My List'),
      onClick: () => setMyList(ref, !inMyList(ref)),
    });
  }
  // Touch screens hide the on-poster trash button, so Delete lives in the menu as well.
  if (permissions.delete && (item.source !== 'folder' || isAdmin)) {
    items.push({ label: 'Delete', danger: true, onClick: () => deleteMediaItem(item) });
  }
  return items;
}

function addTileOverflowMenu(tile, item, externalOpts = null) {
  const entries = buildTileMenuItems(item, externalOpts);
  if (!entries.length) return;

  const metaRow = tile.querySelector('.meta-row');
  if (!metaRow || metaRow.querySelector('.tile-menu')) return;

  const menu = document.createElement('div');
  menu.className = 'tile-menu';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tile-menu-btn';
  btn.setAttribute('aria-label', `Actions for ${displayTitle(item) || item.name}`);
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="4" cy="10" r="1.6" fill="currentColor"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/><circle cx="16" cy="10" r="1.6" fill="currentColor"/></svg>';

  const panel = document.createElement('div');
  panel.className = 'tile-menu-panel';
  panel.setAttribute('role', 'menu');
  panel.hidden = true;

  const liveLabels = []; // rows whose text depends on state, relabelled on open
  for (const entry of entries) {
    let row;
    if (entry.href) {
      row = document.createElement('a');
      row.href = entry.href;
      row.download = entry.download || '';
      row.className = 'tile-menu-item';
    } else {
      row = document.createElement('button');
      row.type = 'button';
      row.className = `tile-menu-item${entry.primary ? ' is-primary' : ''}${entry.danger ? ' is-danger' : ''}`;
      row.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeAllTileMenus();
        entry.onClick?.();
      });
    }
    row.setAttribute('role', 'menuitem');
    if (typeof entry.label === 'function') {
      liveLabels.push([row, entry.label]);
      row.textContent = entry.label();
    } else {
      row.textContent = entry.label;
    }
    row.addEventListener('click', (e) => e.stopPropagation());
    panel.append(row);
  }

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const willOpen = panel.hidden;
    if (willOpen) liveLabels.forEach(([row, label]) => { row.textContent = label(); });
    closeAllTileMenus(menu);
    panel.hidden = !willOpen;
    menu.classList.toggle('is-open', willOpen);
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    if (willOpen) placeTileMenuPanel(menu, btn, panel);
  });

  menu.append(btn, panel);
  metaRow.append(menu);
}

function externalActions(url, name, mime, { allowDownload = true } = {}) {
  // Kept for compatibility; tiles now use addTileOverflowMenu.
  const wrap = document.createElement('div');
  wrap.className = 'external-links';
  wrap.hidden = true;
  wrap.dataset.url = url;
  wrap.dataset.name = name;
  wrap.dataset.mime = mime;
  wrap.dataset.allowDownload = allowDownload ? '1' : '0';
  return wrap;
}

function playBadge() {
  const badge = document.createElement('span');
  badge.className = 'play-badge';
  badge.setAttribute('aria-hidden', 'true');
  badge.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg>';
  return badge;
}

/**
 * Age rating as viewers read it. TMDB's non-US ratings carry a country tag ("15 (GB)"
 * looked like a file size); bare UK numbers become ages, and "not rated" says nothing.
 */
function certLabel(raw) {
  let c = String(raw || '').replace(/\s*\([A-Z]{2}\)$/, '').trim();
  if (!c || /^(NR|N\/A|Not Rated|Unrated)$/i.test(c)) return '';
  if (/^\d+A?$/.test(c)) c = `${parseInt(c, 10)}+`;
  return c;
}

function formatPlayerTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function isAppleTouchDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/**
 * The element that actually goes fullscreen. It outlives a single player, so when one
 * episode hands over to the next the screen stays fullscreen (a fresh shell could not
 * re-enter on its own — the Fullscreen API needs a user gesture).
 */
function playerFsHost() {
  let host = document.getElementById('nf-fs-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'nf-fs-host';
    document.body.append(host);
  }
  return host;
}

function isFsActive(shell, video) {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
  if (fsEl && shell && (fsEl === shell || shell.contains(fsEl) || fsEl.contains(shell))) return true;
  // iPhone/iPad native video fullscreen (hides Safari chrome).
  if (video && video.webkitDisplayingFullscreen) return true;
  if (shell?.classList?.contains('nf-player--fs')) return true;
  return false;
}

function syncMobileViewport(shell) {
  if (!shell) return;
  if (!shell.classList.contains('nf-player--mobile') && !shell.classList.contains('nf-player--fs')) return;
  const vv = window.visualViewport;
  if (!vv) {
    shell.style.top = '0';
    shell.style.left = '0';
    shell.style.width = '100%';
    shell.style.height = '100dvh';
    return;
  }
  shell.style.position = 'fixed';
  if (shell.classList.contains('nf-player--rotated')) {
    // Turned a quarter: the box takes the viewport's size with the sides swapped and is
    // centred on it, so the CSS rotate(90deg) lands it exactly over the screen.
    shell.style.top = `${Math.round(vv.offsetTop + (vv.height - vv.width) / 2)}px`;
    shell.style.left = `${Math.round(vv.offsetLeft + (vv.width - vv.height) / 2)}px`;
    shell.style.width = `${Math.round(vv.height)}px`;
    shell.style.height = `${Math.round(vv.width)}px`;
    return;
  }
  shell.style.top = `${Math.round(vv.offsetTop)}px`;
  shell.style.left = `${Math.round(vv.offsetLeft)}px`;
  shell.style.width = `${Math.round(vv.width)}px`;
  shell.style.height = `${Math.round(vv.height)}px`;
}

function enableMobilePlayerLayout(shell) {
  if (!shell) return;
  shell.classList.add('nf-player--mobile');
  document.documentElement.classList.add('nf-player-mobile');
  document.body.classList.add('nf-player-mobile');
  syncMobileViewport(shell);
}

function disableMobilePlayerLayout(shell) {
  document.documentElement.classList.remove('nf-player-mobile');
  document.body.classList.remove('nf-player-mobile');
  if (!shell) return;
  shell.classList.remove('nf-player--mobile');
  if (!shell.classList.contains('nf-player--fs')) {
    shell.style.top = '';
    shell.style.left = '';
    shell.style.width = '';
    shell.style.height = '';
  }
}

function enterCssFullscreen(shell) {
  if (!shell) return;
  shell.classList.add('nf-player--fs');
  document.documentElement.classList.add('nf-player-fs');
  document.body.classList.add('nf-player-fs');
  enableMobilePlayerLayout(shell);
  syncMobileViewport(shell);
  // Nudge mobile browsers to collapse URL chrome where possible.
  try {
    window.scrollTo(0, 1);
    setTimeout(() => window.scrollTo(0, 1), 50);
  } catch { /* ignore */ }
}

function exitCssFullscreen(shell) {
  document.documentElement.classList.remove('nf-player-fs');
  document.body.classList.remove('nf-player-fs');
  if (!shell) return;
  shell.classList.remove('nf-player--fs');
  if (!shell.classList.contains('nf-player--mobile')) {
    shell.style.top = '';
    shell.style.left = '';
    shell.style.width = '';
    shell.style.height = '';
  } else {
    syncMobileViewport(shell);
  }
}

async function waitForVideoMetadata(video, ms = 800) {
  if (!video || video.readyState >= 1) return;
  await new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      video.removeEventListener('loadedmetadata', done);
      resolve();
    };
    video.addEventListener('loadedmetadata', done);
    setTimeout(done, ms);
  });
}

async function lockLandscapeOrientation() {
  try {
    const orient = screen.orientation;
    if (orient?.lock) {
      for (const mode of ['landscape', 'landscape-primary', 'landscape-secondary']) {
        try {
          await orient.lock(mode);
          return true;
        } catch {
          /* try next mode / browser may require fullscreen first */
        }
      }
    }
  } catch { /* ignore */ }
  try {
    const lock = screen.lockOrientation || screen.mozLockOrientation || screen.msLockOrientation;
    if (typeof lock === 'function') {
      const ok = lock.call(screen, ['landscape-primary', 'landscape-secondary', 'landscape']);
      if (ok !== false) return true;
    }
  } catch { /* ignore */ }
  return false;
}

function unlockOrientation() {
  try {
    if (screen.orientation?.unlock) screen.orientation.unlock();
  } catch { /* ignore */ }
  try {
    const unlock = screen.unlockOrientation || screen.mozUnlockOrientation || screen.msUnlockOrientation;
    if (typeof unlock === 'function') unlock.call(screen);
  } catch { /* ignore */ }
}

async function ensurePlaying(video) {
  if (!video) return;
  // A theatre guest whose room is paused must not be started by a fullscreen change.
  if (typeof video.__cwHold === 'function' && video.__cwHold()) return;
  try {
    if (video.ended) video.currentTime = Math.max(0, video.currentTime - 0.05);
    if (video.paused) await video.play();
  } catch { /* autoplay / gesture restrictions */ }
}

async function enterFullscreen(shell, video) {
  let mode = 'css';
  // A vertical clip stays vertical: only a landscape picture turns the screen.
  const landscape = !(video && video.videoWidth > 0 && video.videoHeight > video.videoWidth);

  // Android/desktop: Fullscreen API on the player shell keeps our custom controls
  // and hides browser chrome.
  const allowElementFs = !isAppleTouchDevice();
  if (allowElementFs) {
    const target = shell.parentElement?.id === 'nf-fs-host' ? shell.parentElement : shell;
    const req = target.requestFullscreen
      || target.webkitRequestFullscreen
      || target.webkitRequestFullScreen
      || target.mozRequestFullScreen
      || target.msRequestFullscreen;
    if (req) {
      try {
        const result = req.call(target, { navigationUI: 'hide' });
        if (result && typeof result.then === 'function') await result;
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          mode = 'native';
        }
      } catch (err) {
        console.warn('Fullscreen API failed', err);
      }
    }
  }

  // iPhone/iPad Safari: only video.webkitEnterFullscreen() hides the browser chrome.
  if (mode === 'css' && video && typeof video.webkitEnterFullscreen === 'function') {
    try {
      // Synchronously while we still hold the tap's gesture; only wait when there is
      // nothing loaded yet (WebKit refuses fullscreen before metadata).
      if (video.readyState < 1) await waitForVideoMetadata(video);
      video.webkitEnterFullscreen();
      mode = 'ios-video';
    } catch (err) {
      console.warn('iOS video fullscreen failed', err);
    }
  }

  // Last resort: maximize inside the visual viewport (Safari chrome may remain).
  if (mode === 'css') enterCssFullscreen(shell);

  // Lock landscape + keep playback going on every fullscreen path.
  // Orientation lock usually requires an active fullscreen document (Android Chrome).
  await ensurePlaying(video);
  if (landscape) await lockLandscapeOrientation();
  setTimeout(() => {
    if (landscape) lockLandscapeOrientation();
    ensurePlaying(video);
  }, 150);
  setTimeout(() => {
    if (landscape) lockLandscapeOrientation();
    ensurePlaying(video);
  }, 400);

  return mode;
}

async function exitFullscreen(shell, video) {
  try {
    if (video?.webkitDisplayingFullscreen && typeof video.webkitExitFullscreen === 'function') {
      video.webkitExitFullscreen();
    }
  } catch { /* ignore */ }
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      const exit = document.exitFullscreen
        || document.webkitExitFullscreen
        || document.webkitCancelFullScreen
        || document.mozCancelFullScreen
        || document.msExitFullscreen;
      if (exit) {
        const result = exit.call(document);
        if (result && typeof result.then === 'function') await result;
      }
    }
  } catch { /* ignore */ }
  exitCssFullscreen(shell);
  unlockOrientation();
}

const NF_ICONS = {
  back: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7L8 5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><path fill="currentColor" d="M6 5h4v14H6V5zm8 0h4v14h-4V5z"/></svg>',
  rewind: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M12.5 3C17.15 3 21 6.85 21 11.5S17.15 20 12.5 20 4 16.15 4 11.5h2A6.5 6.5 0 1 0 8.1 6.4L6 4.5 11 3v5.2L8.85 6.2A8.45 8.45 0 0 1 12.5 3z"/><text x="12.5" y="14.2" text-anchor="middle" fill="currentColor" font-size="6.5" font-weight="700" font-family="Arial,sans-serif">10</text></svg>',
  forward: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M11.5 3C6.85 3 3 6.85 3 11.5S6.85 20 11.5 20 20 16.15 20 11.5h-2a6.5 6.5 0 1 1-2.4-5.1L18 4.5 13 3v5.2l2.15-2A8.45 8.45 0 0 0 11.5 3z"/><text x="11.5" y="14.2" text-anchor="middle" fill="currentColor" font-size="6.5" font-weight="700" font-family="Arial,sans-serif">10</text></svg>',
  volumeHigh: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M3 10v4h4l5 5V5L7 10H3zm13.5 2A4.5 4.5 0 0 0 14 8.67v6.66A4.47 4.47 0 0 0 16.5 12zM14 4.23v2.06a6.5 6.5 0 0 1 0 11.42v2.06c3.45-.8 6-3.9 6-7.55s-2.55-6.75-6-7.55z"/></svg>',
  volumeLow: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M3 10v4h4l5 5V5L7 10H3zm13.5 2A4.5 4.5 0 0 0 14 8.67v6.66A4.47 4.47 0 0 0 16.5 12z"/></svg>',
  volumeMute: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M16.5 12A4.5 4.5 0 0 0 14 8.67v2.89l2.45 2.45c.03-.16.05-.33.05-.51zM19 12c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-3.65-2.55-6.75-6-7.55v2.06c2.89.67 5 3.26 5 5.49zM4.27 3 3 4.27 7.73 9H3v4h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>',
  audioSub: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM4 12h4v2H4v-2zm10 6H4v-2h10v2zm6 0h-4v-2h4v2zm0-4H10v-2h10v2z"/></svg>',
  fullscreen: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>',
  nextEpisode: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>',
  episodes: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12z"/></svg>',
  fillScreen: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M3 5h18v14H3V5zm2 2v10h14V7H5zm2 2h3v1.6H8.6V12H7V9zm10 6h-3v-1.6h1.4V12H17v3z"/></svg>',
  fitScreen: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M3 5h18v14H3V5zm2 2v10h14V7H5zm5 2v3H7v-1.6h1.4V9H10zm4 6v-3h3v1.6h-1.4V15H14z"/></svg>',
  rotate: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M16.48 2.52c3.27 1.55 5.61 4.72 5.97 8.48h1.5C23.44 4.84 18.29 0 12 0l-.66.03 3.81 3.81 1.33-1.32zm-6.25-.77a1.49 1.49 0 0 0-2.12 0L1.75 8.11a1.49 1.49 0 0 0 0 2.12l12.02 12.02c.59.59 1.54.59 2.12 0l6.36-6.36c.59-.59.59-1.54 0-2.12L10.23 1.75zm4.6 19.44L2.81 9.17l6.36-6.36 12.02 12.02-6.36 6.36zm-7.31.29C4.25 19.94 1.91 16.76 1.55 13H.05C.56 19.16 5.71 24 12 24l.66-.03-3.81-3.81-1.33 1.32z"/></svg>',
  exitFs: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>',
};

/* —— Download → encode → stream ——
   A movie plays from its pre-built stream package. While it is still downloading or
   encoding, Play opens this dialog instead of the slow live transcode: it shows the
   steps with live progress and offers download / external player meanwhile. */
let pipelineState = { downloads: [], finished: [], encoding: [] };
let pipelineTimer = null;
let pipelineKeys = '';
const PIPE_POLL_MS = 3000;
const PIPE_IDLE_POLL_MS = 15000;

async function fetchPipeline() {
  try {
    const r = await fetch('/api/pipeline');
    if (r.ok) pipelineState = await r.json();
  } catch { /* keep the last known state */ }
  return pipelineState;
}

/** Downloaded, but its stream package is not built yet. */
function stillEncoding(item) {
  return Boolean(item && String(item.mime || '').startsWith('video/')
    && (item.pkg === 'pending' || item.pkg === 'processing'));
}

/** Where a download / movie is right now: download → encode → ready (or failed / gone). */
function pipelineModel(ref) {
  const s = pipelineState;
  let itemId = ref.itemId || null;
  const dl = ref.jobId
    ? s.downloads.find((d) => d.id === ref.jobId)
    : (itemId ? s.downloads.find((d) => d.itemId === itemId) : null);
  if (!itemId && ref.jobId) itemId = dl?.itemId || s.finished.find((f) => f.id === ref.jobId)?.itemId || null;
  if (dl) return { stage: 'download', dl, itemId };
  const enc = itemId ? s.encoding.find((e) => e.id === itemId) : null;
  if (enc?.status === 'failed') return { stage: 'failed', itemId };
  if (enc) return { stage: 'encode', enc, itemId };
  if (itemId) return { stage: 'ready', itemId };
  return { stage: 'gone' };
}

/** "about 12 min left" from the first progress sample; '' until the rate is known. */
function pipeEta(sample, pct) {
  if (!sample || pct <= sample.p || pct < 2) return '';
  const rate = (pct - sample.p) / ((Date.now() - sample.t) / 1000);
  if (!(rate > 0)) return '';
  const min = Math.ceil((100 - pct) / rate / 60);
  return min <= 1 ? 'about a minute left' : `about ${min} min left`;
}

let pipeDialog = null;
function ensurePipeDialog() {
  if (pipeDialog) return pipeDialog;
  const dlg = document.createElement('dialog');
  dlg.className = 'sheet pipe-sheet';
  dlg.setAttribute('aria-labelledby', 'pipe-title');
  const step = (key, label) => `
    <li class="pipe-step" data-step="${key}">
      <span class="pipe-dot" aria-hidden="true"></span>
      <div class="pipe-step-body">
        <strong>${label}</strong>
        <small class="pipe-step-note"></small>
        <div class="pipe-bar" hidden><i></i></div>
      </div>
    </li>`;
  dlg.innerHTML = `
    <div class="sheet-inner">
      <header class="sheet-header">
        <div>
          <h2 id="pipe-title">Getting it ready</h2>
          <p class="sheet-sub pipe-name"></p>
        </div>
        <button type="button" class="icon-btn pipe-close" aria-label="Close">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L8.94 10l-4.72 4.72a.75.75 0 1 0 1.06 1.06L10 11.06l4.72 4.72a.75.75 0 1 0 1.06-1.06L11.06 10l4.72-4.72a.75.75 0 0 0-1.06-1.06L10 8.94 5.28 4.22Z"/></svg>
        </button>
      </header>
      <ol class="pipe-steps">
        ${step('download', 'Downloading')}
        ${step('encode', 'Preparing for streaming')}
        ${step('ready', 'Ready to stream')}
      </ol>
      <p class="pipe-lead" role="status" aria-live="polite"></p>
      <div class="pipe-actions"></div>
    </div>`;
  dlg.querySelector('.pipe-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => {
    clearInterval(dlg._timer);
    dlg._timer = null;
  });
  document.body.append(dlg);
  pipeDialog = dlg;
  return dlg;
}

function pipeButton(label, cls, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
}

async function openExternalForItem(item) {
  try {
    const r = await fetch(`/api/media/${item.id}/external-link`);
    const body = await r.json();
    if (!r.ok) throw new Error(body.error || 'Could not create a player link.');
    if (pipeDialog?.open) pipeDialog.close();
    openPlayerSheet(new URL(body.path, location.origin).href, displayTitle(item) || item.name, item.mime);
  } catch (err) {
    showPlayerToast(err.message || 'Could not create a player link.');
  }
}

function playReadyItem(item) {
  const group = item.series?.key ? seriesGroupFor(item.series.key) : null;
  if (group) playEpisode(group, item);
  else inlinePlayer(item, null, { skipEncodeGate: true });
}

function downloadItemFile(item) {
  const a = document.createElement('a');
  a.href = `/media/${item.id}?download=1`;
  a.download = String(item.name || '').split(/[\\/]/).pop();
  document.body.append(a);
  a.click();
  a.remove();
}

/**
 * ref: { itemId?, jobId?, title, play? } — `play` resumes the exact call that was
 * gated (episode chaining, resume point); without it a ready item plays from the library.
 */
function openPipelineDialog(ref) {
  const dlg = ensurePipeDialog();
  const samples = {};
  let refreshedLibrary = false;
  dlg.querySelector('.pipe-name').textContent = ref.title || '';

  const setStep = (key, state, note = '', pct = null) => {
    const li = dlg.querySelector(`.pipe-step[data-step="${key}"]`);
    li.dataset.state = state;
    li.querySelector('.pipe-step-note').textContent = note;
    const bar = li.querySelector('.pipe-bar');
    bar.hidden = pct == null;
    if (pct != null) bar.firstElementChild.style.width = `${Math.max(2, Math.min(100, pct))}%`;
  };
  const stopPolling = () => {
    clearInterval(dlg._timer);
    dlg._timer = null;
  };

  const render = async () => {
    const m = pipelineModel(ref);
    const actions = dlg.querySelector('.pipe-actions');
    const lead = dlg.querySelector('.pipe-lead');

    if (m.stage === 'download') {
      const { dl } = m;
      if (dl.state === 'downloading' && !samples.dl) samples.dl = { t: Date.now(), p: dl.progress };
      let note = 'Finding the best copy…';
      if (dl.state === 'queued') note = dl.queuePosition > 1 ? `Waiting — #${dl.queuePosition} in the Add to Cinewave queue` : 'Starting soon';
      else if (dl.state === 'downloading') note = [`${dl.progress}%`, pipeEta(samples.dl, dl.progress)].filter(Boolean).join(' · ');
      setStep('download', 'active', note, dl.state === 'downloading' ? dl.progress : null);
      setStep('encode', 'todo');
      setStep('ready', 'todo');
      lead.textContent = 'You can stream it once these steps finish. Feel free to close this — it shows up in your library when it is ready.';
      actions.replaceChildren();
      return;
    }

    if (m.stage === 'encode') {
      const { enc } = m;
      const queued = enc.status === 'pending';
      if (!queued && !samples.enc) samples.enc = { t: Date.now(), p: enc.progress };
      let note = [`${enc.progress}%`, pipeEta(samples.enc, enc.progress)].filter(Boolean).join(' · ');
      if (queued) note = enc.queuePosition > 0 ? `Waiting — ${enc.queuePosition} ahead of it` : 'Starting soon';
      setStep('download', 'done', 'Done');
      setStep('encode', 'active', note, queued ? null : enc.progress);
      setStep('ready', 'todo');
      lead.textContent = 'Streaming opens when this finishes. Until then you can download it, or play it in VLC / MX Player.';
      if (!refreshedLibrary && !mediaItems.some((x) => x.id === m.itemId)) {
        refreshedLibrary = true;
        await refreshLibraryItems();
      }
      const it = mediaItems.find((x) => x.id === m.itemId);
      // Rebuild buttons only when the set changes, so a tap is never lost to a re-render.
      if (it && actions.dataset.mode !== `encode:${it.id}`) {
        actions.dataset.mode = `encode:${it.id}`;
        actions.replaceChildren();
        if (isDownloadable(it)) actions.append(pipeButton('Download', 'secondary', () => downloadItemFile(it)));
        actions.append(pipeButton('Open in external player', 'secondary', () => openExternalForItem(it)));
        if (isAdmin) {
          actions.append(pipeButton('Play anyway (live)', 'secondary pipe-admin', () => {
            dlg.close();
            if (ref.play) ref.play();
            else inlinePlayer(it, null, { skipEncodeGate: true });
          }));
        }
      }
      return;
    }

    if (m.stage === 'ready' || m.stage === 'failed') {
      stopPolling();
      const failed = m.stage === 'failed';
      // The library copy still says "encoding" — pull the fresh state before Play.
      await refreshLibraryItems();
      const it = mediaItems.find((x) => x.id === m.itemId);
      setStep('download', 'done', 'Done');
      setStep('encode', failed ? 'failed' : 'done', failed ? 'Could not prepare it — it will stream directly instead' : 'Done');
      setStep('ready', 'done', failed ? 'Plays with live streaming' : '');
      lead.textContent = failed ? 'It may take a moment to start, and seeking is slower.' : 'All set.';
      actions.dataset.mode = m.stage;
      actions.replaceChildren();
      if (it) {
        actions.append(pipeButton(failed ? 'Play' : 'Play now', 'primary', () => {
          dlg.close();
          if (ref.play) ref.play();
          else playReadyItem(it);
        }));
      }
      return;
    }

    stopPolling();
    setStep('download', 'failed', 'This download stopped');
    setStep('encode', 'todo');
    setStep('ready', 'todo');
    lead.textContent = 'The download was cancelled or failed. An admin can retry it from Downloads.';
    actions.dataset.mode = 'gone';
    actions.replaceChildren();
  };

  stopPolling();
  const actions = dlg.querySelector('.pipe-actions');
  actions.dataset.mode = '';
  actions.replaceChildren();
  fetchPipeline().then(render);
  dlg._timer = setInterval(() => {
    if (!dlg.open) return stopPolling();
    fetchPipeline().then(render);
  }, PIPE_POLL_MS);
  if (!dlg.open) {
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }
}

async function refreshLibraryItems() {
  try {
    const r = await fetch('/api/media');
    if (!r.ok) return;
    mediaItems = await r.json();
    renderLibrary();
  } catch { /* next poll retries */ }
}

/** Downloads in flight, one card per movie / per show season. */
function pendingDownloadEntries() {
  const seen = new Map();
  for (const dl of pipelineState.downloads || []) {
    const key = dl.mediaType === 'webseries' ? `s:${dl.title.toLowerCase()}:${dl.season}` : `j:${dl.id}`;
    const prev = seen.get(key);
    if (prev) { prev.count += 1; continue; }
    seen.set(key, { type: 'pending', dl, count: 1 });
  }
  return [...seen.values()];
}

/** "Coming soon": downloading now, plus downloaded titles still being prepared. */
function comingSoonShelf(list) {
  const pending = pendingDownloadEntries();
  const encoding = list.filter(stillEncoding).map((item) => ({ type: 'item', item }));
  const entries = [...pending, ...encoding];
  if (!entries.length) return null;
  return { id: 'coming', kind: 'coming', title: 'Coming Soon', sub: 'Downloading and getting ready to stream', entries };
}

function encodingNote(itemId) {
  const enc = (pipelineState.encoding || []).find((e) => e.id === itemId);
  if (!enc || enc.status === 'pending') return 'Downloaded · preparing soon';
  return `Preparing to stream · ${enc.progress}%`;
}

function pendingNote(dl) {
  if (dl.state === 'queued') return dl.queuePosition > 1 ? `In queue · #${dl.queuePosition}` : 'Starting soon';
  if (dl.state === 'downloading') return `Downloading · ${dl.progress}%`;
  return 'Finding the best copy…';
}

function pendingDetail(entry) {
  return entry.count > 1 ? `${entry.count} episodes · ${pendingNote(entry.dl)}` : pendingNote(entry.dl);
}

function mountPendingTile(entry, index) {
  const { dl } = entry;
  const card = document.querySelector('#card').content.cloneNode(true);
  const tile = card.querySelector('.tile');
  tile.classList.add('tile--poster', 'tile--pending');
  tile.dataset.jobId = dl.id;
  tile.dataset.count = String(entry.count);
  tile.style.animationDelay = `${Math.min(index, 12) * 40}ms`;
  tile.tabIndex = 0;
  const title = dl.mediaType === 'webseries'
    ? `${dl.title}${dl.season != null ? ` · S${dl.season}` : ''}`
    : dl.title;
  const art = document.createElement('div');
  art.className = 'pending-art';
  art.innerHTML = '<span class="pending-title"></span><span class="pending-bar"><i></i></span>';
  art.querySelector('.pending-title').textContent = title;
  art.querySelector('.pending-bar i').style.width = `${Math.max(2, dl.progress || 0)}%`;
  tile.querySelector('.preview').append(art);
  tile.querySelector('.name').textContent = title;
  tile.querySelector('.type-badge').hidden = true;
  tile.querySelector('.detail').textContent = pendingDetail(entry);
  const open = () => openPipelineDialog({ jobId: dl.id, title });
  tile.addEventListener('click', open);
  tile.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
  tile.setAttribute('role', 'button');
  tile.setAttribute('aria-label', `${title}: ${pendingNote(dl)}`);
  return card;
}

function pipelineKeyOf(state) {
  return [
    ...(state.downloads || []).map((d) => `${d.id}:${d.state}`),
    ...(state.encoding || []).map((e) => `${e.id}:${e.status}`),
  ].join('|');
}

/** Keep "Coming soon" live: progress in place, re-render when something lands. */
function startPipelineTicker() {
  pipelineKeys = pipelineKeyOf(pipelineState);
  if (pipelineTimer) return;
  pipelineTimer = setInterval(async () => {
    if (document.hidden) return;
    await fetchPipeline();
    const keys = pipelineKeyOf(pipelineState);
    if (keys !== pipelineKeys) {
      // A download started / finished or an encode completed — re-read the library.
      pipelineKeys = keys;
      await refreshLibraryItems();
      return;
    }
    for (const dl of pipelineState.downloads || []) {
      const tile = document.querySelector(`.tile--pending[data-job-id="${dl.id}"]`);
      if (!tile) continue;
      tile.querySelector('.pending-bar i').style.width = `${Math.max(2, dl.progress || 0)}%`;
      tile.querySelector('.detail').textContent = pendingDetail({ dl, count: Number(tile.dataset.count) || 1 });
    }
    for (const enc of pipelineState.encoding || []) {
      const detail = document.querySelector(`.shelf-track[data-shelf="coming"] .tile[data-item-id="${enc.id}"] .detail`);
      if (detail) detail.textContent = encodingNote(enc.id);
    }
  }, PIPE_IDLE_POLL_MS);
}

/** Netflix-style full-viewport video player with custom controls. */
/** After a reload, reopen the movie named in the URL hash (#watch=<id>). */
function openWatchFromHash() {
  const m = String(location.hash || '').match(/^#watch=([0-9a-f-]{32,36})$/i);
  if (!m) return;
  const item = mediaItems.find((x) => x.id === m[1]);
  if (!item || !String(item.mime || '').startsWith('video/')) return;
  if (document.querySelector('.nf-player')) return;
  if (typeof Theatre !== 'undefined' && Theatre.active()) return;
  // Episodes go through playEpisode so a deep link still rolls into the next one.
  const group = item.series?.key ? seriesGroupFor(item.series.key) : null;
  if (group) playEpisode(group, item);
  else inlinePlayer(item);
}

let playerHandoverCssFs = false; // the chained player should come up CSS-fullscreen too
let mediaSessionOwner = null; // the open player's media-key handler (navigator.mediaSession is page-global)
let playerHandover = false; // set by a chaining destroy(); the next inlinePlayer reuses its history entry
function inlinePlayer(item, onClose, opts = {}) {
  const url = `/media/${item.id}`;
  // Theatre (shared viewing) integration. `party` is absent for a normal solo play.
  //  locked          guest in a theatre: the host owns play / pause / seek / speed
  //  startAt()       position to open at (overrides the saved resume point)
  //  holdPlayback()  true while the room is paused — autoplay after a (re)attach is
  //                  held so a late joiner does not run ahead of the host
  //  onIntent(e)     host: a deliberate play / pause / seek / rate change
  //  onReady(ctrl)   controller handed back once the element exists
  //  onAutoplayBlocked()  play() was refused without a gesture — show a "tap to join"
  //  beforeClose()   may return false (or a promise of false) to keep the player open
  //  hud             element mounted in the top bar (members pill)
  const party = opts.party || null;
  // Still encoding: wait dialog instead of the live transcode (theatre rooms excepted —
  // the host already chose the film for everyone).
  if (!party && !opts.skipEncodeGate && stillEncoding(item)) {
    openPipelineDialog({
      itemId: item.id,
      title: displayTitle(item) || item.name,
      play: () => inlinePlayer(item, onClose, { ...opts, skipEncodeGate: true }),
    });
    return null;
  }
  const locked = Boolean(party?.locked);
  const browserPlayable = isBrowserPlayable(item.mime);
  const title = (item.movieTitle || item.name || 'Video') + (item.episodeLabel ? ` · ${item.episodeLabel}` : '');

  const shell = document.createElement('div');
  shell.className = 'nf-player';
  shell.setAttribute('role', 'dialog');
  shell.setAttribute('aria-label', `Playing ${title}`);

  const v = document.createElement('video');
  v.className = 'nf-video';
  v.autoplay = !(party && party.holdPlayback && party.holdPlayback());
  v.playsInline = true;
  v.preload = 'metadata';
  v.poster = `/thumb/${item.id}`;
  v.setAttribute('playsinline', '');
  v.setAttribute('webkit-playsinline', '');
  if (party) v.__cwHold = () => Boolean(party.holdPlayback && party.holdPlayback());

  const overlay = document.createElement('div');
  overlay.className = 'nf-overlay';

  // —— Top bar (back + title) ——
  const top = document.createElement('div');
  top.className = 'nf-top';
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'nf-btn nf-back';
  backBtn.setAttribute('aria-label', 'Back');
  backBtn.innerHTML = NF_ICONS.back;
  const titleEl = document.createElement('span');
  titleEl.className = 'nf-title';
  titleEl.textContent = title;
  top.append(backBtn, titleEl);
  if (party?.hud) {
    party.hud.classList.add('nf-hud-slot');
    top.append(party.hud);
  }

  // —— Bottom controls ——
  const bottom = document.createElement('div');
  bottom.className = 'nf-bottom';

  const progressWrap = document.createElement('div');
  progressWrap.className = 'nf-progress-wrap';
  const progress = document.createElement('div');
  progress.className = 'nf-progress';
  progress.setAttribute('role', 'slider');
  progress.setAttribute('aria-label', 'Seek');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  progress.setAttribute('aria-valuenow', '0');
  progress.tabIndex = 0;
  const bufferedBar = document.createElement('div');
  bufferedBar.className = 'nf-buffered';
  const playedBar = document.createElement('div');
  playedBar.className = 'nf-played';
  const knob = document.createElement('div');
  knob.className = 'nf-knob';
  const seekCursor = document.createElement('div');
  seekCursor.className = 'nf-seek-cursor';
  seekCursor.hidden = true;
  const seekPreview = document.createElement('div');
  seekPreview.className = 'nf-seek-preview';
  seekPreview.hidden = true;
  const seekThumb = document.createElement('div');
  seekThumb.className = 'nf-seek-thumb';
  const seekTimeEl = document.createElement('div');
  seekTimeEl.className = 'nf-seek-time';
  seekTimeEl.textContent = '0:00';
  seekPreview.append(seekThumb, seekTimeEl);
  progress.append(bufferedBar, playedBar, knob, seekCursor, seekPreview);

  const timeRow = document.createElement('div');
  timeRow.className = 'nf-time-row';
  const currentEl = document.createElement('span');
  currentEl.className = 'nf-time-current';
  currentEl.textContent = '0:00';
  const durationEl = document.createElement('span');
  durationEl.className = 'nf-time-duration';
  durationEl.textContent = '0:00';
  timeRow.append(currentEl, durationEl);
  progressWrap.append(progress, timeRow);

  const controls = document.createElement('div');
  controls.className = 'nf-controls';

  const leftControls = document.createElement('div');
  leftControls.className = 'nf-controls-left';

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'nf-btn nf-play';
  playBtn.setAttribute('aria-label', 'Pause');
  playBtn.innerHTML = NF_ICONS.pause;

  const rewindBtn = document.createElement('button');
  rewindBtn.type = 'button';
  rewindBtn.className = 'nf-btn';
  rewindBtn.setAttribute('aria-label', 'Rewind 10 seconds');
  rewindBtn.innerHTML = NF_ICONS.rewind;

  const forwardBtn = document.createElement('button');
  forwardBtn.type = 'button';
  forwardBtn.className = 'nf-btn';
  forwardBtn.setAttribute('aria-label', 'Forward 10 seconds');
  forwardBtn.innerHTML = NF_ICONS.forward;

  leftControls.append(playBtn, rewindBtn, forwardBtn);

  const volumeWrap = document.createElement('div');
  volumeWrap.className = 'nf-volume';
  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.className = 'nf-btn nf-mute';
  muteBtn.setAttribute('aria-label', 'Mute');
  muteBtn.innerHTML = NF_ICONS.volumeHigh;
  const volumeSlider = document.createElement('input');
  volumeSlider.type = 'range';
  volumeSlider.className = 'nf-volume-slider';
  volumeSlider.min = '0';
  volumeSlider.max = '1';
  volumeSlider.step = '0.05';
  volumeSlider.setAttribute('aria-label', 'Volume');
  volumeWrap.append(muteBtn, volumeSlider);
  leftControls.append(volumeWrap);

  const rightControls = document.createElement('div');
  rightControls.className = 'nf-controls-right';

  const audioSubBtn = document.createElement('button');
  audioSubBtn.type = 'button';
  audioSubBtn.className = 'nf-btn nf-audio-sub-btn';
  audioSubBtn.setAttribute('aria-label', 'Audio and subtitles');
  audioSubBtn.setAttribute('aria-expanded', 'false');
  audioSubBtn.innerHTML = NF_ICONS.audioSub;
  audioSubBtn.hidden = true;

  const fsBtn = document.createElement('button');
  fsBtn.type = 'button';
  fsBtn.className = 'nf-btn';
  fsBtn.setAttribute('aria-label', 'Full screen');
  fsBtn.innerHTML = NF_ICONS.fullscreen;
  // iPhone/iPad: the only fullscreen WebKit gives a video is its own native player, which
  // drops ours (audio/subtitle picker, quality, episodes). The player already fills the
  // screen there, so the button is left out rather than hand the film to that player.
  if (isAppleTouchDevice()) fsBtn.hidden = true;

  // Fit ↔ fill: letterboxed whole picture, or zoomed to cover a tall phone screen.
  const fitBtn = document.createElement('button');
  fitBtn.type = 'button';
  fitBtn.className = 'nf-btn nf-fit-btn';
  fitBtn.hidden = !(isAppleTouchDevice() || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));
  const syncFitBtn = () => {
    const fill = shell.classList.contains('nf-player--fill');
    fitBtn.innerHTML = fill ? NF_ICONS.fitScreen : NF_ICONS.fillScreen;
    fitBtn.setAttribute('aria-label', fill ? 'Fit to screen' : 'Fill screen');
    fitBtn.title = fill ? 'Fit to screen' : 'Fill screen';
  };
  try { shell.classList.toggle('nf-player--fill', localStorage.getItem('cw-player-fit') === 'fill'); } catch { /* ignore */ }
  syncFitBtn();

  // iPhone, held upright with a landscape film: turn the picture by hand (Portrait Lock on),
  // and a one-time nudge to turn the phone instead.
  const rotateBtn = document.createElement('button');
  rotateBtn.type = 'button';
  rotateBtn.className = 'nf-btn nf-rotate-btn';
  rotateBtn.setAttribute('aria-label', 'Rotate to landscape');
  rotateBtn.title = 'Rotate';
  rotateBtn.innerHTML = NF_ICONS.rotate;
  rotateBtn.hidden = true;
  const turnHint = document.createElement('div');
  turnHint.className = 'nf-turn-hint';
  turnHint.hidden = true;
  turnHint.innerHTML = `${NF_ICONS.rotate}<span>Turn your phone sideways for full screen</span>`;
  let turnHintDone = false;
  setTimeout(() => { turnHintDone = true; turnHint.hidden = true; }, 5000);

  // Playback speed (0.5×–2×). Lives in its own wrapper so the menu can anchor above it.
  const speedWrap = document.createElement('div');
  speedWrap.className = 'nf-speed-wrap';
  const speedBtn = document.createElement('button');
  speedBtn.type = 'button';
  speedBtn.className = 'nf-btn nf-speed-btn';
  speedBtn.setAttribute('aria-label', 'Playback speed');
  speedBtn.setAttribute('aria-haspopup', 'menu');
  speedBtn.setAttribute('aria-expanded', 'false');
  speedBtn.textContent = '1×';
  const speedMenu = document.createElement('div');
  speedMenu.className = 'nf-speed-menu';
  speedMenu.hidden = true;
  speedMenu.setAttribute('role', 'menu');
  speedMenu.setAttribute('aria-label', 'Playback speed');
  speedWrap.append(speedBtn, speedMenu);

  // Quality (Auto / 1080p / 720p). Only meaningful for packaged (multi-rung) streams;
  // hidden otherwise. Reuses the speed control's look.
  const qualityWrap = document.createElement('div');
  qualityWrap.className = 'nf-speed-wrap nf-quality-wrap';
  qualityWrap.hidden = true;
  const qualityBtn = document.createElement('button');
  qualityBtn.type = 'button';
  qualityBtn.className = 'nf-btn nf-speed-btn nf-quality-btn';
  qualityBtn.setAttribute('aria-label', 'Video quality');
  qualityBtn.setAttribute('aria-haspopup', 'menu');
  qualityBtn.setAttribute('aria-expanded', 'false');
  qualityBtn.textContent = 'Auto';
  const qualityMenu = document.createElement('div');
  qualityMenu.className = 'nf-speed-menu nf-quality-menu';
  qualityMenu.hidden = true;
  qualityMenu.setAttribute('role', 'menu');
  qualityMenu.setAttribute('aria-label', 'Video quality');
  qualityWrap.append(qualityBtn, qualityMenu);

  // Series (solo play): skip to the next episode, and an episode list to jump around.
  const seriesNav = !party && opts.series?.group ? opts.series : null;
  const nextEpBtn = document.createElement('button');
  nextEpBtn.type = 'button';
  nextEpBtn.className = 'nf-btn nf-next-ep-btn';
  nextEpBtn.setAttribute('aria-label', 'Next episode');
  nextEpBtn.innerHTML = NF_ICONS.nextEpisode;
  nextEpBtn.hidden = !seriesNav || !opts.upNext || typeof opts.onEnded !== 'function';
  if (opts.upNext) nextEpBtn.title = `Next: ${opts.upNext.code}`;
  const epWrap = document.createElement('div');
  epWrap.className = 'nf-speed-wrap nf-ep-wrap';
  epWrap.hidden = !seriesNav || seriesNav.group.episodes.length < 2;
  const epBtn = document.createElement('button');
  epBtn.type = 'button';
  epBtn.className = 'nf-btn nf-ep-btn';
  epBtn.setAttribute('aria-label', 'Episodes');
  epBtn.setAttribute('aria-haspopup', 'menu');
  epBtn.setAttribute('aria-expanded', 'false');
  epBtn.innerHTML = NF_ICONS.episodes;
  const epMenu = document.createElement('div');
  epMenu.className = 'nf-speed-menu nf-ep-menu';
  epMenu.hidden = true;
  epMenu.setAttribute('role', 'dialog');
  epMenu.setAttribute('aria-label', 'Episodes');
  epWrap.append(epBtn);

  rightControls.append(nextEpBtn, epWrap, qualityWrap, speedWrap, audioSubBtn, fitBtn, rotateBtn, fsBtn);
  shell.append(turnHint);
  if (locked) {
    // Guests keep what is theirs (volume, tracks, quality, full screen); everything
    // that moves the shared clock is simply not there, and the scrubber becomes a
    // read-only progress line.
    playBtn.hidden = true;
    rewindBtn.hidden = true;
    forwardBtn.hidden = true;
    speedWrap.hidden = true;
    progress.classList.add('is-locked');
    progress.removeAttribute('role');
    progress.tabIndex = -1;
    progress.setAttribute('aria-label', 'Progress (controlled by the host)');
  }
  controls.append(leftControls, rightControls);
  bottom.append(progressWrap, controls);
  // YouTube-style big play/pause in the middle of the picture; rides with the chrome.
  const centerPlayBtn = document.createElement('button');
  centerPlayBtn.type = 'button';
  centerPlayBtn.className = 'nf-btn nf-center-play';
  centerPlayBtn.setAttribute('aria-label', 'Pause');
  centerPlayBtn.innerHTML = NF_ICONS.pause;
  centerPlayBtn.hidden = locked;
  overlay.append(top, centerPlayBtn, bottom, epMenu);

  const centerFlash = document.createElement('div');
  centerFlash.className = 'nf-center-flash';
  centerFlash.setAttribute('aria-hidden', 'true');

  const tapLayer = document.createElement('div');
  tapLayer.className = 'nf-tap-layer';
  tapLayer.setAttribute('aria-hidden', 'true');

  // Cues are painted here rather than by the browser. The native text-track display
  // lives in the video's shadow DOM, where its size can't be changed at runtime and
  // Chromium hides it whenever it reflows the built-in control chrome.
  const subLayer = document.createElement('div');
  subLayer.className = 'nf-subs';
  subLayer.setAttribute('aria-hidden', 'true');
  const subBox = document.createElement('div');
  subBox.className = 'nf-subs-box';
  subLayer.append(subBox);

  // —— Audio & Subtitles panel (Netflix-style) ——
  const panel = document.createElement('div');
  panel.className = 'nf-track-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Audio and Subtitles');

  const panelInner = document.createElement('div');
  panelInner.className = 'nf-track-panel-inner';
  const audioCol = document.createElement('div');
  audioCol.className = 'nf-track-col';
  const audioHeading = document.createElement('h3');
  audioHeading.textContent = 'Audio';
  const audioList = document.createElement('ul');
  audioList.className = 'nf-track-list';
  audioList.setAttribute('role', 'listbox');
  audioList.setAttribute('aria-label', 'Audio');
  audioCol.append(audioHeading, audioList);

  const subCol = document.createElement('div');
  subCol.className = 'nf-track-col';
  const subHeading = document.createElement('h3');
  subHeading.textContent = 'Subtitles';
  const subList = document.createElement('ul');
  subList.className = 'nf-track-list';
  subList.setAttribute('role', 'listbox');
  subList.setAttribute('aria-label', 'Subtitles');
  subCol.append(subHeading, subList);
  panelInner.append(audioCol, subCol);
  panel.append(panelInner);

  // Seek feedback for double-tap / arrow keys / skip buttons: a soft bloom on the side
  // the viewer is moving toward, three chevrons sweeping in that direction and the
  // accumulated amount ("20 seconds" after two quick taps). Purely an overlay — it never
  // brings up the control bar, so the picture stays clean while skipping.
  const skipInd = document.createElement('div');
  skipInd.className = 'nf-skip-ind';
  skipInd.setAttribute('aria-hidden', 'true');
  skipInd.innerHTML = '<div class="nf-skip-ind-inner"><span class="nf-skip-chevrons"><i></i><i></i><i></i></span><span class="nf-skip-label"></span></div>';
  const skipLabel = skipInd.querySelector('.nf-skip-label');

  if (party) shell.classList.add('nf-player--party');
  if (locked) shell.classList.add('nf-player--locked');
  // Volume pop-up: a pill that appears on keyboard volume changes and fades away.
  const volHud = document.createElement('div');
  volHud.className = 'nf-vol-hud';
  volHud.setAttribute('aria-hidden', 'true');
  volHud.innerHTML = '<span class="nf-vol-hud-icon"></span><span class="nf-vol-hud-track"><i class="nf-vol-hud-fill"></i><span class="nf-vol-hud-knob"><i></i></span></span>';

  // Hold-to-speed-up badge (YouTube-style): shown while a finger or mouse button is held
  // on the picture and the film runs at 2×.
  const holdBadge = document.createElement('div');
  holdBadge.className = 'nf-hold-badge';
  holdBadge.setAttribute('aria-hidden', 'true');
  holdBadge.innerHTML = '<span>2×</span><span class="nf-skip-chevrons"><i></i><i></i></span>';

  shell.append(v, tapLayer, subLayer, overlay, centerFlash, skipInd, holdBadge, volHud, panel);
  playerFsHost().append(shell);
  // The previous episode left the screen fullscreen for us (see destroy).
  if (playerHandoverCssFs) { playerHandoverCssFs = false; enterCssFullscreen(shell); }
  document.body.classList.add('nf-player-open');
  // Reloading the page reopens this movie (and resumes) instead of landing on the library.
  // A pushed entry (not replaced) gives the device / browser Back button something to pop:
  // Back closes the player (→ lobby / library) instead of navigating away from the site.
  let backTrap = false;       // true while we occupy a pushed history entry
  let popClosing = false;     // a Back-initiated close is in flight
  let suppressPop = false;    // ignore the next popstate (our own history.back())
  const armBack = () => {
    try { history.pushState({ cwPlayer: 1 }, '', `#watch=${item.id}`); backTrap = true; } catch { /* ignore */ }
  };
  if (playerHandover) {
    // Auto-play chain: the previous player left its history entry for us. Popping it
    // there and pushing here would race — the async back() lands on OUR new entry and
    // closes this player (viewer dumped on the home page instead of the next episode).
    playerHandover = false;
    try { history.replaceState({ cwPlayer: 1 }, '', `#watch=${item.id}`); backTrap = true; } catch { /* ignore */ }
  } else {
    try { armBack(); } catch { /* ignore */ }
  }

  let hls = null;
  let shakaPlayer = null;
  let hideTimer = 0;
  const CONTROLS_HIDE_MS = 4000;  // idle time before the controls fade (Netflix/Apple TV feel)
  let flashTimer = 0;
  let seeking = false;
  let hoveringProgress = false;
  let destroyed = false;
  let selectedAudio = 0;
  let selectedSub = -1;
  let trackInfo = { audio: [], subtitles: [], duration: 0 };
  let usingHls = !browserPlayable;
  let usingPackage = false;
  let packageReady = false;
  let streamOffset = 0;
  let knownDuration = 0;
  let audioSwitching = false;
  let seekRestarting = false;
  let lastStreamRecoveryAt = 0;
  let packageReloads = [];     // recent in-place package reloads after network errors
  let currentMasterUrl = '';   // package being played, for the stall watchdog
  let stallTimer = 0;
  let hlsAttachGen = 0;        // ignores a stale session answer after a newer attach
  // Identifies this player instance to the server so a transcode session can be shared
  // by several viewers and torn down only when the last one leaves.
  const viewerId = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  let lastGoodTime = 0;        // highest absolute position actually reached
  let positionGuardAt = 0;
  let skipAnchor = 0;          // lets rapid double-taps accumulate (+10, +20, ...)
  let skipAnchorAt = 0;
  let lastPointerType = 'mouse';
  let tapTimer = 0;
  let lastTapAt = 0;
  let skipChainUntil = 0;      // after a side double-tap, more taps on that side keep skipping
  let skipChainSide = 0;       // -1 left, +1 right
  let skipQuietUntil = 0;      // a skip's own pause/play (stream reattach) must not raise the chrome
  let subtitleRun = 0;         // guards against overlapping ensureSubtitleTracks() runs
  let subtitleOffset = null;   // stream offset the current <track> set was built for
  let canAddSubtitles = false;
  let addingSubtitle = false;
  let autoSyncing = false;
  let autoSyncNote = '';
  let progressTimer = 0;
  let resumeFrom = 0;          // saved watch position, seconds into the movie
  let seekPreviewTimer = 0;
  let seekSprite = null; // { interval, columns, rows, tileWidth, tileHeight, count, sheets: [{ url, image, loaded }] }
  let seekSpritePoll = 0;
  const blobUrls = [];
  let lastVolume = 1;
  try {
    // Nothing saved reads as null, and Number(null) is 0 — which opened every film silent.
    // A film never opens at 0 either: muting is for this film, not the next one.
    const savedVol = Number(localStorage.getItem('cinewave-volume'));
    if (Number.isFinite(savedVol) && savedVol > 0 && savedVol <= 1) lastVolume = savedVol;
  } catch { /* ignore */ }
  v.volume = lastVolume;
  volumeSlider.value = String(lastVolume);

  // —— Playback speed ——
  // Persisted like volume. Re-applied on every `loadedmetadata` because the media
  // element resets playbackRate to defaultPlaybackRate whenever a new source loads,
  // and this player swaps sources on seek-restart / audio switch / package fallback.
  const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  let playbackSpeed = 1;
  try {
    const savedSpeed = Number(localStorage.getItem('cinewave-speed'));
    // A theatre always opens at 1×: the host's choice is the room's choice.
    if (!party && SPEED_OPTIONS.includes(savedSpeed)) playbackSpeed = savedSpeed;
  } catch { /* ignore */ }
  const formatSpeed = (rate) => `${Number(rate).toString()}×`;
  const applyPlaybackSpeed = () => {
    try { v.defaultPlaybackRate = playbackSpeed; } catch { /* ignore */ }
    try { v.playbackRate = playbackSpeed; } catch { /* ignore */ }
    speedBtn.textContent = formatSpeed(playbackSpeed);
    speedBtn.setAttribute('aria-label', `Playback speed ${formatSpeed(playbackSpeed)}`);
    speedBtn.classList.toggle('is-active', playbackSpeed !== 1);
  };
  const renderSpeedMenu = () => {
    speedMenu.replaceChildren();
    const heading = document.createElement('h4');
    heading.textContent = 'Speed';
    speedMenu.append(heading);
    for (const rate of SPEED_OPTIONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'nf-speed-item' + (rate === playbackSpeed ? ' is-active' : '');
      b.setAttribute('role', 'menuitemradio');
      b.setAttribute('aria-checked', rate === playbackSpeed ? 'true' : 'false');
      b.textContent = rate === 1 ? 'Normal' : formatSpeed(rate);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        setPlaybackSpeed(rate);
        closeSpeedMenu();
      });
      speedMenu.append(b);
    }
  };
  const openSpeedMenu = () => {
    renderSpeedMenu();
    speedMenu.hidden = false;
    speedBtn.setAttribute('aria-expanded', 'true');
    shell.classList.remove('nf-controls-hidden');
    clearTimeout(hideTimer);
    const active = speedMenu.querySelector('.nf-speed-item.is-active');
    if (active) active.focus({ preventScroll: true });
  };
  const closeSpeedMenu = () => {
    if (speedMenu.hidden) return;
    speedMenu.hidden = true;
    speedBtn.setAttribute('aria-expanded', 'false');
    showControls();
  };
  // —— Episode panel (series), Netflix-style ——
  // One season at a time: rows are number + title + watched bar; the open row grows a
  // still and synopsis, and a second click (or the still) plays it. The header steps
  // out to the season list when the show has more than one.
  let epSeason = item.series?.season;
  let epOpenId = item.id;         // the expanded row
  let epSeasonList = false;       // showing the season picker instead of episodes
  const EP_CHEVRON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>';
  const playFromPanel = (ep) => {
    closeEpMenu();
    if (ep.id === item.id) return;
    destroy({ handover: true });
    showPlayerToast(`Now playing: ${episodeCode(ep)}`, { ms: 4000 });
    seriesNav.play(ep);
  };
  const renderEpMenu = () => {
    if (!seriesNav) return;
    const group = seriesNav.group;
    const show = seriesInfoCache.get(group.key);
    const seasonName = (n) => {
      const nm = show?.seasons?.[String(n)]?.name;
      return nm && !/^season\s+\d+$/i.test(nm) ? `Season ${n}: ${nm}` : `Season ${n}`;
    };
    epMenu.innerHTML = '';
    const head = document.createElement(group.seasons.length > 1 && !epSeasonList ? 'button' : 'div');
    head.className = 'nf-ep-head';
    if (head.tagName === 'BUTTON') {
      head.type = 'button';
      head.setAttribute('aria-label', 'All seasons');
      head.innerHTML = EP_CHEVRON;
      head.addEventListener('click', (e) => { e.stopPropagation(); epSeasonList = true; renderEpMenu(); });
    }
    const headLabel = document.createElement('span');
    headLabel.textContent = epSeasonList ? group.title : seasonName(epSeason);
    head.append(headLabel);
    const list = document.createElement('div');
    list.className = 'nf-ep-list';
    epMenu.append(head, list);

    if (epSeasonList) {
      for (const n of group.seasons) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'nf-ep-season' + (n === epSeason ? ' is-active' : '');
        const count = group.episodes.filter((e) => e.series.season === n).length;
        b.innerHTML = `<span>${escapeHtml(seasonName(n))}</span><small>${count} episode${count === 1 ? '' : 's'}</small>`;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          epSeason = n;
          epSeasonList = false;
          const eps = group.episodes.filter((x) => x.series.season === n);
          epOpenId = (eps.find((x) => x.id === item.id) || eps[0])?.id;
          renderEpMenu();
        });
        list.append(b);
      }
      list.querySelector('.is-active')?.focus({ preventScroll: true });
      return;
    }

    const meta = show?.seasons?.[String(epSeason)];
    for (const ep of group.episodes.filter((e) => e.series.season === epSeason)) {
      const tm = meta?.episodes?.find((x) => x.number === ep.series.episode);
      const current = ep.id === item.id;
      const open = ep.id === epOpenId;
      const name = tm?.name || `Episode ${ep.series.episode}`;
      const fraction = current ? (totalDuration() > 0 ? mediaTime() / totalDuration() : 0) : watchedFraction(ep.id);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'nf-ep-row' + (open ? ' is-open' : '') + (current ? ' is-current' : '');
      row.dataset.id = ep.id;
      row.setAttribute('aria-expanded', open ? 'true' : 'false');
      row.setAttribute('aria-label', open ? `Play ${episodeCode(ep)} ${name}` : `${episodeCode(ep)} ${name}`);

      const line = document.createElement('span');
      line.className = 'nf-ep-line';
      const num = document.createElement('span');
      num.className = 'nf-ep-num';
      num.textContent = String(ep.series.episode);
      const label = document.createElement('span');
      label.className = 'nf-ep-name';
      label.textContent = name;
      line.append(num, label);
      if (fraction > 0) {
        const bar = document.createElement('i');
        bar.className = 'nf-ep-bar';
        bar.style.setProperty('--f', `${Math.max(3, Math.round(Math.min(1, fraction) * 100))}%`);
        line.append(bar);
      }
      row.append(line);

      if (open) {
        const detail = document.createElement('span');
        detail.className = 'nf-ep-detail';
        const still = document.createElement('span');
        still.className = 'nf-ep-still';
        const simg = document.createElement('img');
        simg.alt = '';
        simg.decoding = 'async';
        simg.src = tm?.still || `/thumb/${ep.id}`;
        simg.addEventListener('error', () => { if (simg.src.includes('image.tmdb.org')) simg.src = `/thumb/${ep.id}`; else simg.remove(); });
        still.append(simg);
        if (!current) still.insertAdjacentHTML('beforeend', '<span class="nf-ep-play"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg></span>');
        const text = document.createElement('span');
        text.className = 'nf-ep-text';
        const bits = [current ? 'Now playing' : '', tm?.runtimeLabel || ''];
        if (!current && fraction >= 0.97) bits.push('Watched');
        const sub = document.createElement('small');
        sub.textContent = bits.filter(Boolean).join(' · ');
        const ov = document.createElement('span');
        ov.textContent = tm?.overview || '';
        if (sub.textContent) text.append(sub);
        text.append(ov);
        detail.append(still, text);
        row.append(detail);
      }

      row.addEventListener('click', (e) => {
        e.stopPropagation();
        if (ep.id === epOpenId) { playFromPanel(ep); return; }
        epOpenId = ep.id;
        const top = list.scrollTop;
        renderEpMenu();
        const fresh = epMenu.querySelector('.nf-ep-list');
        fresh.scrollTop = top;
        const opened = fresh.querySelector('.nf-ep-row.is-open');
        if (opened) {
          opened.focus({ preventScroll: true });
          // Keep the grown row fully in view.
          const over = opened.offsetTop + opened.offsetHeight - (fresh.scrollTop + fresh.clientHeight);
          if (over > 0) fresh.scrollTop += over;
          else if (opened.offsetTop < fresh.scrollTop) fresh.scrollTop = opened.offsetTop;
        }
      });
      list.append(row);
    }
  };
  const openEpMenu = () => {
    epSeason = item.series?.season;
    epOpenId = item.id;
    epSeasonList = false;
    const centreOpenRow = () => {
      const list = epMenu.querySelector('.nf-ep-list');
      const open = list?.querySelector('.nf-ep-row.is-open');
      if (!open) return;
      list.scrollTop = open.offsetTop - list.offsetTop - Math.max(0, (list.clientHeight - open.offsetHeight) / 2);
      open.focus({ preventScroll: true });
    };
    renderEpMenu();
    epMenu.hidden = false;
    // Sit just above the scrubber, whatever height the control bar has on this screen.
    const clear = bottom.offsetHeight + 6;
    epMenu.style.bottom = `${clear}px`;
    epMenu.style.maxHeight = `${Math.max(180, Math.min(600, overlay.clientHeight - clear - 12))}px`;
    epBtn.setAttribute('aria-expanded', 'true');
    shell.classList.remove('nf-controls-hidden');
    clearTimeout(hideTimer);
    centreOpenRow();
    // Names, stills and synopses arrive with the show details; fill them in when they land.
    if (!seriesInfoCache.has(seriesNav.group.key)) {
      fetchSeriesInfo(seriesNav.group).then(() => {
        if (destroyed || epMenu.hidden) return;
        renderEpMenu();
        centreOpenRow();
      }).catch(() => {});
    }
  };
  const closeEpMenu = () => {
    if (epMenu.hidden) return;
    epMenu.hidden = true;
    epBtn.setAttribute('aria-expanded', 'false');
    showControls();
  };

  const setPlaybackSpeed = (rate, { toast = true, persist = true, silent = false } = {}) => {
    const next = SPEED_OPTIONS.includes(rate) ? rate : 1;
    playbackSpeed = next;
    if (persist && !party) { try { localStorage.setItem('cinewave-speed', String(next)); } catch { /* ignore */ } }
    applyPlaybackSpeed();
    if (!speedMenu.hidden) renderSpeedMenu();
    if (toast) showPlayerToast(next === 1 ? 'Normal speed' : `Speed ${formatSpeed(next)}`, { ms: 1600 });
    if (!silent) party?.onIntent?.({ type: 'rate', rate: next, position: mediaTime() });
  };
  const stepPlaybackSpeed = (dir) => {
    if (locked) { lockedHint(); return; }
    const i = SPEED_OPTIONS.indexOf(playbackSpeed);
    const j = Math.max(0, Math.min(SPEED_OPTIONS.length - 1, (i < 0 ? SPEED_OPTIONS.indexOf(1) : i) + dir));
    setPlaybackSpeed(SPEED_OPTIONS[j]);
    showControls();
  };
  v.addEventListener('loadedmetadata', applyPlaybackSpeed);
  applyPlaybackSpeed();

  // —— Video quality (packaged streams) ——
  // 'auto' lets Shaka's ABR pick the rung for the connection; a number pins that
  // height. Persisted like volume/speed. Live-HLS streams have a single quality, so
  // the control is hidden for them.
  // Preference is a rung *label* ('1080p' / '720p'), not a pixel height: a widescreen
  // film's "1080p" rung is 1920x804, so labels are derived from width. Every open
  // starts in Auto; only the two named rungs are ever offered.
  let qualityPref = 'auto';
  const QUALITY_CHOICES = ['1080p', '720p'];
  const qualityLabel = (track) => {
    const w = Number(track?.width) || 0;
    const h = Number(track?.height) || 0;
    if (w >= 3000) return '4K';
    if (w >= 1800) return '1080p';
    if (w >= 1200) return '720p';
    if (w >= 800) return '480p';
    return h ? `${h}p` : '—';
  };
  /** Distinct rungs of the loaded package, best first: [{ label, width, height }]. */
  const packageRungs = () => {
    if (!shakaPlayer || !usingPackage) return [];
    let tracks = [];
    try { tracks = shakaPlayer.getVariantTracks() || []; } catch { return []; }
    const byLabel = new Map();
    for (const t of tracks) {
      const label = qualityLabel(t);
      if (!QUALITY_CHOICES.includes(label)) continue;
      if (!byLabel.has(label)) byLabel.set(label, { label, width: Number(t.width) || 0, height: Number(t.height) || 0 });
    }
    return [...byLabel.values()].sort((a, b) => b.width - a.width);
  };
  const activeRungLabel = () => {
    try {
      const t = (shakaPlayer?.getVariantTracks() || []).find((x) => x.active);
      return t ? qualityLabel(t) : '';
    } catch { return ''; }
  };
  const refreshQualityUi = () => {
    const rungs = packageRungs();
    const show = rungs.length > 0;
    qualityWrap.hidden = !show;
    if (!show) { qualityMenu.hidden = true; return; }
    const manual = qualityPref !== 'auto' && rungs.some((r) => r.label === qualityPref);
    qualityBtn.textContent = manual ? qualityPref : 'Auto';
    qualityBtn.setAttribute('aria-label', `Video quality ${qualityBtn.textContent}`);
    qualityBtn.classList.toggle('is-active', manual);
    if (!qualityMenu.hidden) renderQualityMenu();
  };
  const applyQuality = () => {
    if (!shakaPlayer || !usingPackage) return;
    const rungs = packageRungs();
    try {
      if (qualityPref === 'auto' || !rungs.some((r) => r.label === qualityPref)) {
        shakaPlayer.configure({ abr: { enabled: true } });
      } else {
        // Keep the audio the viewer chose: pick the variant at the wanted rung whose
        // audio matches the currently active variant's.
        const tracks = shakaPlayer.getVariantTracks() || [];
        const active = tracks.find((t) => t.active) || null;
        const sameAudio = (t) => !active
          || (t.language === active.language && (t.audioId == null || active.audioId == null || t.audioId === active.audioId));
        const pick = tracks.find((t) => qualityLabel(t) === qualityPref && sameAudio(t))
          || tracks.find((t) => qualityLabel(t) === qualityPref);
        if (pick) {
          shakaPlayer.configure({ abr: { enabled: false } });
          shakaPlayer.selectVariantTrack(pick, /* clearBuffer= */ true, /* safeMargin= */ 0);
        }
      }
    } catch (err) {
      console.warn('Quality switch failed', err);
    }
    refreshQualityUi();
  };
  const renderQualityMenu = () => {
    qualityMenu.replaceChildren();
    const heading = document.createElement('h4');
    heading.textContent = 'Quality';
    qualityMenu.append(heading);
    const rungs = packageRungs();
    const options = ['auto', ...rungs.map((r) => r.label)];
    for (const opt of options) {
      const isActive = opt === qualityPref || (opt === 'auto' && !rungs.some((r) => r.label === qualityPref));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'nf-speed-item' + (isActive ? ' is-active' : '');
      b.setAttribute('role', 'menuitemradio');
      b.setAttribute('aria-checked', isActive ? 'true' : 'false');
      b.textContent = opt === 'auto' ? 'Auto' : opt;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        setQuality(opt);
        closeQualityMenu();
      });
      qualityMenu.append(b);
    }
  };
  const openQualityMenu = () => {
    renderQualityMenu();
    qualityMenu.hidden = false;
    qualityBtn.setAttribute('aria-expanded', 'true');
    shell.classList.remove('nf-controls-hidden');
    clearTimeout(hideTimer);
  };
  const closeQualityMenu = () => {
    if (qualityMenu.hidden) return;
    qualityMenu.hidden = true;
    qualityBtn.setAttribute('aria-expanded', 'false');
    showControls();
  };
  const setQuality = (opt) => {
    qualityPref = opt === 'auto' ? 'auto' : String(opt);
    applyQuality();
    showPlayerToast(qualityPref === 'auto' ? 'Quality: Auto' : `Quality: ${qualityPref}`, { ms: 1600 });
  };

  // Ask the server for a transcode session. It may hand back one that is already
  // running for another viewer (or this viewer's earlier position) whose `start` is
  // earlier than requested — the player then seeks inside it instead of spawning a
  // second encoder for the same movie.
  const requestHlsSession = async (audioIndex = 0, startSec = 0) => {
    const a = Math.max(0, Number(audioIndex) || 0);
    const s = Math.max(0, Math.floor(Number(startSec) || 0));
    const r = await fetch(`/hls/${item.id}/session?audio=${a}&start=${s}&v=${viewerId}`);
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data?.playlist) {
      const err = new Error(data?.error || `Stream unavailable (${r.status})`);
      err.busy = Boolean(data?.busy);
      err.encoding = Boolean(data?.encoding);
      err.status = r.status;
      throw err;
    }
    return data;
  };

  const subtitleUrl = (subIndex) => {
    // Viewer-added subtitles live outside the movie container and carry their own URL.
    const track = trackInfo.subtitles.find((t) => t.index === subIndex);
    if (track?.url) return track.url;
    return legacySubtitleUrl(subIndex);
  };

  const legacySubtitleUrl = (subIndex) => (
    usingPackage
      ? `/packages/${item.id}/sub${subIndex}.vtt`
      : `/hls/${item.id}/sub${subIndex}.vtt`
  );

  const mediaTime = () => streamOffset + (v.currentTime || 0);

  // Every automatic play() after a (re)attach goes through here so a theatre guest
  // whose room is paused stays parked, and a refused autoplay is surfaced instead of
  // silently leaving a black frame.
  const autoPlay = () => {
    if (party?.holdPlayback && party.holdPlayback()) {
      try { v.pause(); } catch { /* ignore */ }
      return;
    }
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (destroyed) return;
        if (party?.onAutoplayBlocked && err && (err.name === 'NotAllowedError' || /gesture|interact/i.test(String(err.message || '')))) {
          party.onAutoplayBlocked();
        }
      });
    }
  };

  const totalDuration = () => {
    if (knownDuration > 0) return knownDuration;
    if (Number.isFinite(v.duration) && v.duration > 0) return streamOffset + v.duration;
    return 0;
  };

  const stopShaka = () => {
    if (shakaPlayer) {
      try { shakaPlayer.destroy(); } catch { /* ignore */ }
      shakaPlayer = null;
    }
  };

  const stopHls = (notifyServer = true) => {
    stopShaka();
    if (hls) {
      try { hls.destroy(); } catch { /* ignore */ }
      hls = null;
    }
    if (notifyServer && usingHls && !usingPackage) {
      fetch(`/hls/${item.id}/stop?v=${viewerId}`, { method: 'POST', keepalive: true }).catch(() => {});
    }
  };

  const clearTextTracks = () => {
    subtitleOffset = null;
    Array.from(v.querySelectorAll('track')).forEach((el) => el.remove());
    while (blobUrls.length) {
      try { URL.revokeObjectURL(blobUrls.pop()); } catch { /* ignore */ }
    }
    try {
      Array.from(v.textTracks || []).forEach((t) => { t.mode = 'disabled'; });
    } catch { /* ignore */ }
    detachCueTrack();
  };

  // —— Subtitle rendering ——
  // Every track is kept at mode 'hidden': cues still populate activeCues and fire
  // cuechange, but the browser paints nothing, leaving the look entirely ours.
  const SUB_SCALE_KEY = 'cinewave.subScale';
  const SUB_SCALE_MIN = 0.7;
  const SUB_SCALE_MAX = 2.2;
  const SUB_SCALE_STEP = 0.15;

  const readSubScale = () => {
    const n = Number(localStorage.getItem(SUB_SCALE_KEY));
    if (!Number.isFinite(n) || n <= 0) return 1;
    return Math.min(SUB_SCALE_MAX, Math.max(SUB_SCALE_MIN, n));
  };
  let subScale = readSubScale();
  const applySubScale = () => {
    shell.style.setProperty('--nf-sub-scale', String(subScale));
  };
  applySubScale();

  // Vertical position, as vh lifted above the resting spot. Kept per-device like text
  // size: where a line is readable depends on the viewer's screen, not the movie.
  const SUB_LIFT_KEY = 'cinewave.subLift';
  const SUB_LIFT_MAX = 75; // roughly the top of the picture
  const SUB_LIFT_STEP = 5;

  const readSubLift = () => {
    const n = Number(localStorage.getItem(SUB_LIFT_KEY));
    if (!Number.isFinite(n)) return 0;
    return Math.min(SUB_LIFT_MAX, Math.max(0, n));
  };
  let subLift = readSubLift();
  const applySubLift = () => {
    shell.style.setProperty('--nf-sub-lift', `${subLift}vh`);
  };
  applySubLift();
  const setSubLift = (next, { save = true } = {}) => {
    subLift = Math.min(SUB_LIFT_MAX, Math.max(0, Math.round(next * 10) / 10));
    applySubLift();
    if (save) {
      try { localStorage.setItem(SUB_LIFT_KEY, String(subLift)); } catch { /* private mode */ }
    }
  };

  // The subtitle itself is the handle: grab it and slide it up or down. vh is measured
  // against the window because that's the unit the CSS position uses.
  let subDrag = null;
  subBox.addEventListener('pointerdown', (e) => {
    if (!subLayer.classList.contains('is-on')) return;
    subDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, lift: subLift };
    subLayer.classList.add('is-dragging');
    try { subBox.setPointerCapture(e.pointerId); } catch { /* stale pointer */ }
    e.preventDefault();
    e.stopPropagation();
  });
  subBox.addEventListener('pointermove', (e) => {
    if (!subDrag || e.pointerId !== subDrag.id) return;
    const vh = (window.innerHeight || 1) / 100;
    const moved = shell.classList.contains('nf-player--rotated') ? e.clientX - subDrag.x : subDrag.y - e.clientY;
    setSubLift(subDrag.lift + moved / vh, { save: false });
  });
  const endSubDrag = (e) => {
    if (!subDrag || e.pointerId !== subDrag.id) return;
    subDrag = null;
    subLayer.classList.remove('is-dragging');
    setSubLift(subLift); // persist where it landed
  };
  subBox.addEventListener('pointerup', endSubDrag);
  subBox.addEventListener('pointercancel', endSubDrag);

  let cueTrack = null;
  const paintCues = () => {
    subBox.textContent = '';
    const cues = cueTrack && cueTrack.mode !== 'disabled' ? cueTrack.activeCues : null;
    if (!cues || !cues.length) {
      subLayer.classList.remove('is-on');
      return;
    }
    for (let i = 0; i < cues.length; i++) {
      const line = document.createElement('div');
      line.className = 'nf-subs-line';
      // getCueAsHTML renders VTT markup (<i>, <b>, <c.classname>) without ever
      // interpreting the cue as raw HTML, so a hostile subtitle file can't inject.
      try {
        line.append(cues[i].getCueAsHTML());
      } catch {
        line.textContent = cues[i].text || '';
      }
      subBox.append(line);
    }
    subLayer.classList.add('is-on');
  };

  const detachCueTrack = () => {
    if (cueTrack) cueTrack.removeEventListener('cuechange', paintCues);
    cueTrack = null;
    paintCues();
  };

  const applySubtitleSelection = () => {
    detachCueTrack();
    Array.from(v.querySelectorAll('track')).forEach((el) => {
      const idx = Number(el.dataset.subIndex);
      const textTrack = el.track;
      if (!textTrack) return;
      textTrack.mode = 'hidden';
      if (selectedSub >= 0 && idx === selectedSub) {
        cueTrack = textTrack;
        textTrack.addEventListener('cuechange', paintCues);
      }
    });
    paintCues();
  };

  const setSubScale = (delta) => {
    const next = Math.round((subScale + delta) * 100) / 100;
    subScale = Math.min(SUB_SCALE_MAX, Math.max(SUB_SCALE_MIN, next));
    applySubScale();
    try { localStorage.setItem(SUB_SCALE_KEY, String(subScale)); } catch { /* private mode */ }
  };

  const shiftVttTimestamp = (stamp, offsetSec) => {
    const m = String(stamp).trim().match(/(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})/);
    if (!m) return stamp;
    const total =
      (Number(m[1] || 0) * 3600) +
      (Number(m[2]) * 60) +
      Number(m[3]) +
      (Number(m[4]) / 1000) -
      offsetSec;
    const t = Math.max(0, total);
    const h = Math.floor(t / 3600);
    const min = Math.floor((t % 3600) / 60);
    const sec = Math.floor(t % 60);
    const ms = Math.round((t - Math.floor(t)) * 1000);
    const pad = (n, w = 2) => String(n).padStart(w, '0');
    return `${pad(h)}:${pad(min)}:${pad(sec)}.${pad(ms, 3)}`;
  };

  const VTT_TIMING = /(\d{2}:\d{2}:\d{2}\.\d{3}|\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}\.\d{3}|\d{2}:\d{2}\.\d{3})(.*)/;

  const parseVttStamp = (stamp) => {
    const m = String(stamp).trim().match(/(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})/);
    if (!m) return null;
    return (Number(m[1] || 0) * 3600) + (Number(m[2]) * 60) + Number(m[3]) + (Number(m[4]) / 1000);
  };

  /**
   * Rebase cue times onto a seek session's timeline. Cues that end before the seek
   * point are dropped outright — clamping them to 0 (the old behaviour) piled every
   * earlier line of the film onto a heap of zero-length cues at 00:00.
   */
  const shiftVttText = (text, offsetSec) => {
    if (!offsetSec) return text;
    const blocks = String(text).replace(/\r\n/g, '\n').split(/\n{2,}/);
    const out = [];
    blocks.forEach((block) => {
      if (!block.trim()) return;
      const lines = block.split('\n');
      const idx = lines.findIndex((line) => VTT_TIMING.test(line));
      if (idx < 0) {
        out.push(block); // header, NOTE, STYLE, REGION - pass through untouched
        return;
      }
      const m = lines[idx].match(VTT_TIMING);
      const start = parseVttStamp(m[1]);
      const end = parseVttStamp(m[2]);
      if (start === null || end === null) return;
      if (end - offsetSec <= 0) return;
      lines[idx] = `${shiftVttTimestamp(m[1], offsetSec)} --> ${shiftVttTimestamp(m[2], offsetSec)}${m[3] || ''}`;
      out.push(lines.join('\n'));
    });
    return `${out.join('\n\n')}\n`;
  };

  const ensureSubtitleTracks = async () => {
    if (!trackInfo.subtitles.length) return;
    const offset = usingPackage ? 0 : streamOffset;
    // Already built for this timeline — just re-apply the choice. Refetching every
    // .vtt each time the viewer picks a language was both slow and racy.
    const cacheKey = `${offset}|${trackInfo.subtitles.map((t) => `${t.index}:${t.offsetSec || 0}:${t.url || ''}`).join(',')}`;
    if (subtitleOffset === cacheKey
      && v.querySelectorAll('track').length === trackInfo.subtitles.length) {
      applySubtitleSelection();
      return;
    }

    const run = ++subtitleRun;
    const pending = [];
    const built = await Promise.all(trackInfo.subtitles.map(async (sub) => {
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.label = sub.label || `Subtitle ${sub.index + 1}`;
      track.srclang = (sub.language || 'und').slice(0, 8);
      track.dataset.subIndex = String(sub.index);
      track.default = false;
      try {
        const res = await fetch(subtitleUrl(sub.index));
        if (!res.ok) throw new Error('vtt missing');
        const raw = await res.text();
        // A positive offsetSec means "show this subtitle later", so it subtracts from
        // the shift we apply to the cue times.
        const tuned = offset - (Number(sub.offsetSec) || 0);
        const blobUrl = URL.createObjectURL(
          new Blob([shiftVttText(raw, tuned)], { type: 'text/vtt' }),
        );
        pending.push(blobUrl);
        track.src = blobUrl;
      } catch {
        track.src = subtitleUrl(sub.index);
      }
      return track;
    }));

    // A newer run (seek, audio switch) started while we were fetching — discard ours
    // rather than appending a duplicate set of tracks.
    if (run !== subtitleRun || destroyed) {
      pending.forEach((u) => { try { URL.revokeObjectURL(u); } catch { /* ignore */ } });
      return;
    }

    clearTextTracks();
    pending.forEach((u) => blobUrls.push(u));
    built.forEach((track) => v.append(track));
    subtitleOffset = cacheKey;
    applySubtitleSelection();
  };

  const syncPlayIcon = () => {
    const paused = v.paused;
    playBtn.innerHTML = paused ? NF_ICONS.play : NF_ICONS.pause;
    playBtn.setAttribute('aria-label', paused ? 'Play' : 'Pause');
    centerPlayBtn.innerHTML = playBtn.innerHTML;
    centerPlayBtn.setAttribute('aria-label', paused ? 'Play' : 'Pause');
  };

  const syncMuteIcon = () => {
    const muted = v.muted || v.volume === 0;
    const vol = muted ? 0 : v.volume;
    muteBtn.innerHTML = muted || vol === 0
      ? NF_ICONS.volumeMute
      : vol < 0.45
        ? NF_ICONS.volumeLow
        : NF_ICONS.volumeHigh;
    muteBtn.setAttribute('aria-label', muted || vol === 0 ? 'Unmute' : 'Mute');
    volumeSlider.value = String(muted ? 0 : v.volume);
  };

  const persistVolume = () => {
    try {
      localStorage.setItem('cinewave-volume', String(lastVolume > 0 ? lastVolume : v.volume || 1));
    } catch { /* ignore */ }
  };

  const setVolume = (next) => {
    const vol = Math.max(0, Math.min(1, Number(next) || 0));
    v.volume = vol;
    v.muted = vol === 0;
    if (vol > 0) lastVolume = vol;
    syncMuteIcon();
    persistVolume();
  };

  let volHudTimer = 0;
  let volHudIcon = '';
  const flashVolume = () => {
    const vol = v.muted ? 0 : v.volume;
    const icon = vol === 0 ? 'volumeMute' : vol < 0.45 ? 'volumeLow' : 'volumeHigh';
    if (icon !== volHudIcon) {
      volHudIcon = icon;
      volHud.firstElementChild.innerHTML = NF_ICONS[icon];
    }
    volHud.style.setProperty('--v', vol.toFixed(3));
    volHud.classList.add('is-on');
    clearTimeout(volHudTimer);
    volHudTimer = setTimeout(() => volHud.classList.remove('is-on'), 1400);
  };

  const toggleMute = () => {
    if (v.muted || v.volume === 0) {
      setVolume(lastVolume > 0 ? lastVolume : 1);
    } else {
      lastVolume = v.volume > 0 ? v.volume : lastVolume;
      setVolume(0);
    }
  };

  const flashCenterIcon = (pausedAfter) => {
    // The centre button already shows the new state while the chrome is up.
    if (!centerPlayBtn.hidden) return;
    centerFlash.innerHTML = pausedAfter ? NF_ICONS.pause : NF_ICONS.play;
    centerFlash.classList.remove('is-on');
    // force reflow so animation restarts
    void centerFlash.offsetWidth;
    centerFlash.classList.add('is-on');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => centerFlash.classList.remove('is-on'), 520);
  };

  let lockedHintAt = 0;
  const lockedHint = () => {
    if (Date.now() - lockedHintAt < 2500) return;
    lockedHintAt = Date.now();
    showPlayerToast('The host controls playback', { ms: 1800 });
  };

  const togglePlayPause = (withFlash = false) => {
    if (locked) { lockedHint(); showControls(); return; }
    if (v.paused) {
      v.play().catch(() => {});
      if (withFlash) flashCenterIcon(false);
      party?.onIntent?.({ type: 'play', position: mediaTime() });
    } else {
      v.pause();
      if (withFlash) flashCenterIcon(true);
      party?.onIntent?.({ type: 'pause', position: mediaTime() });
    }
    showControls();
  };

  // —— Earphone / Bluetooth / lock-screen media buttons ——
  // Browsers route them through the Media Session API; the Android app has no system media
  // session of its own, so it forwards them from a native one via window.__cinewaveMediaKey
  // and learns our state through CinewaveApp.mediaState.
  const mediaKey = (action) => {
    if (destroyed) return;
    if (action === 'toggle') action = v.paused ? 'play' : 'pause';
    if (action === 'play' || action === 'pause') {
      if ((action === 'play') === !v.paused) return; // already there
      togglePlayPause(true);
    } else if (action === 'forward') skipBy(10);
    else if (action === 'rewind') skipBy(-10);
  };
  const nativeMedia = (window.CinewaveApp && typeof window.CinewaveApp.mediaState === 'function') ? window.CinewaveApp : null;
  const syncMediaKeys = () => {
    if (destroyed) return;
    if (nativeMedia) {
      try { nativeMedia.mediaState(v.paused ? 'paused' : 'playing', title); } catch { /* ignore */ }
    }
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = v.paused ? 'paused' : 'playing'; } catch { /* ignore */ }
    }
  };
  const MEDIA_ACTIONS = [
    ['play', () => mediaKey('play')],
    ['pause', () => mediaKey('pause')],
    ['stop', () => mediaKey('pause')],
    ['seekbackward', () => mediaKey('rewind')],
    ['seekforward', () => mediaKey('forward')],
  ];
  const setupMediaKeys = () => {
    window.__cinewaveMediaKey = mediaKey;
    if (!('mediaSession' in navigator)) return;
    mediaSessionOwner = mediaKey;
    try {
      if (typeof window.MediaMetadata === 'function') {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title,
          artist: 'Cinewave',
          artwork: [{ src: new URL(`/thumb/${item.id}`, location.href).href }],
        });
      }
    } catch { /* ignore */ }
    for (const [action, fn] of MEDIA_ACTIONS) {
      try { navigator.mediaSession.setActionHandler(action, fn); } catch { /* action unsupported here */ }
    }
  };
  const teardownMediaKeys = () => {
    if (window.__cinewaveMediaKey === mediaKey) {
      delete window.__cinewaveMediaKey;
      if (nativeMedia) {
        try { nativeMedia.mediaState('none', ''); } catch { /* ignore */ }
      }
    }
    // A chained episode may already own the session; leave its handlers alone.
    if (!('mediaSession' in navigator) || mediaSessionOwner !== mediaKey) return;
    mediaSessionOwner = null;
    for (const [action] of MEDIA_ACTIONS) {
      try { navigator.mediaSession.setActionHandler(action, null); } catch { /* ignore */ }
    }
    try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; } catch { /* ignore */ }
  };

  const syncFsIcon = () => {
    const fs = isFsActive(shell, v);
    fsBtn.innerHTML = fs ? NF_ICONS.exitFs : NF_ICONS.fullscreen;
    fsBtn.setAttribute('aria-label', fs ? 'Exit full screen' : 'Full screen');
  };
  syncFsIcon(); // a chained episode can open already fullscreen

  // —— Default orientation (phones / tablets) ——
  // A video opens the way it was shot. A landscape picture on an upright phone is turned
  // a quarter so it fills the screen (browsers only allow a real orientation lock inside
  // fullscreen, and iOS never does); turning the phone itself, or fullscreen's lock,
  // makes the viewport landscape and the turn is dropped. A vertical clip is left alone.
  const touchDevice = isAppleTouchDevice() || Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  // Films and episodes are landscape; say so before the metadata lands so the player
  // opens turned instead of flipping a second later. Uploads wait for their real size.
  let videoShape = (item.source === 'folder' || item.series) ? 'landscape' : null;
  const viewportPortrait = () => {
    const vv = window.visualViewport;
    return (vv ? vv.height : window.innerHeight) > (vv ? vv.width : window.innerWidth);
  };
  const isRotated = () => shell.classList.contains('nf-player--rotated');
  // iPhone: the CSS turn cannot take iOS's status bar / Control Center with it, which
  // leaves them sideways to the film. So an upright iPhone keeps the film upright (across
  // the width) and asks for the phone to be turned — the sensor then makes it truly
  // landscape. The rotate button still turns it for people with Portrait Lock on.
  const apple = isAppleTouchDevice();
  let manualTurn = false;
  const syncOrientation = () => {
    if (destroyed || !touchDevice) return;
    const landscapeFilm = videoShape === 'landscape' && viewportPortrait() && !v.webkitDisplayingFullscreen;
    const want = landscapeFilm && (!apple || manualTurn);
    if (want !== isRotated()) shell.classList.toggle('nf-player--rotated', want);
    rotateBtn.hidden = !apple || !landscapeFilm;
    rotateBtn.setAttribute('aria-pressed', String(want));
    turnHint.hidden = !apple || !landscapeFilm || want || turnHintDone;
    syncMobileViewport(shell);
  };
  rotateBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    manualTurn = !manualTurn;
    turnHintDone = true;
    syncOrientation();
    showControls();
  });
  v.addEventListener('loadedmetadata', () => {
    if (!v.videoWidth || !v.videoHeight) return;
    videoShape = v.videoHeight > v.videoWidth ? 'portrait' : 'landscape';
    syncOrientation();
  });
  /** How far along `el`'s own x axis a pointer is (0–1). Turned, that axis runs down the screen. */
  const ratioAlong = (el, p) => {
    const rect = el.getBoundingClientRect();
    if (p.clientX == null || rect.width <= 0 || rect.height <= 0) return 0.5;
    const r = isRotated() ? (p.clientY - rect.top) / rect.height : (p.clientX - rect.left) / rect.width;
    return Math.min(1, Math.max(0, r));
  };

  // —— Phones: a film opens in real fullscreen ——
  // The quarter-turn above only turns the picture: the phone's own status bar, notification
  // shade and navigation stay upright, which feels broken. Real fullscreen (Android: the
  // Fullscreen API + landscape lock, which the APK turns into a landscape activity; iPhone:
  // the native video player) turns the whole screen. It needs a user gesture, so it is asked
  // for straight from the tap that opened the player, and again on the next tap on the
  // picture if that was refused. Leaving it (Back / swipe / Done) closes the player, as it
  // would in a streaming app; our own fullscreen button still toggles without closing.
  const phone = touchDevice && Math.min(screen.width || 0, screen.height || 0) > 0
    && Math.min(screen.width, screen.height) <= 600;
  const realFs = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement || v.webkitDisplayingFullscreen);
  let autoFs = false;          // this player went fullscreen on its own
  let wasRealFs = false;
  let fsByButton = false;      // the user toggled fullscreen with our button
  // Not on iPhone: its fullscreen is WebKit's own player, which replaces ours (no audio /
  // subtitle menu). There the film stays in our player, turned a quarter above.
  const wantAutoFs = () => phone && !isAppleTouchDevice() && !destroyed
    && videoShape !== 'portrait' && videoShape !== null;
  const tryAutoFullscreen = () => {
    if (!wantAutoFs() || realFs()) return;
    enterFullscreen(shell, v).then((mode) => {
      if (mode === 'native' || mode === 'ios-video') autoFs = true;
      syncFsIcon();
    }).catch(() => {});
  };

  const onFsChange = () => {
    syncFsIcon();
    const nowFs = realFs();
    if (isFsActive(shell, v)) {
      if (videoShape !== 'portrait') lockLandscapeOrientation();
      ensurePlaying(v);
    } else {
      unlockOrientation();
    }
    if (wasRealFs && !nowFs && autoFs && !fsByButton && !destroyed && document.visibilityState === 'visible') {
      // Back / swipe / Done left fullscreen: close the film instead of dropping to the
      // half-turned page underneath. (A switch to another app is not a close.)
      autoFs = false;
      wasRealFs = false;
      requestClose();
      return;
    }
    if (nowFs) fsByButton = false;
    wasRealFs = nowFs;
    syncOrientation();
  };

  const onVvChange = () => syncOrientation();

  const toggleFullscreen = () => {
    if (isFsActive(shell, v)) {
      fsByButton = true;
      exitFullscreen(shell, v).then(syncFsIcon);
    } else {
      enterFullscreen(shell, v).then(syncFsIcon);
    }
  };

  const updateProgress = () => {
    if (seeking) return;
    const dur = totalDuration();
    const cur = Math.min(mediaTime(), dur || mediaTime());
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    playedBar.style.width = `${pct}%`;
    knob.style.left = `${pct}%`;
    progress.setAttribute('aria-valuenow', String(Math.round(pct)));
    currentEl.textContent = formatPlayerTime(cur);
    durationEl.textContent = formatPlayerTime(dur);

    if (v.buffered?.length && dur > 0) {
      try {
        const end = streamOffset + v.buffered.end(v.buffered.length - 1);
        bufferedBar.style.width = `${Math.min(100, (end / dur) * 100)}%`;
      } catch { /* ignore */ }
    }
  };

  let controlsShownAt = 0;     // when the chrome last came back; a tap right after never hides it
  const showControls = () => {
    if (shell.classList.contains('nf-controls-hidden')) controlsShownAt = Date.now();
    shell.classList.remove('nf-controls-hidden');
    clearTimeout(hideTimer);
    if (!v.paused && panel.hidden && speedMenu.hidden && qualityMenu.hidden && epMenu.hidden && !hoveringProgress && !seeking) {
      hideTimer = setTimeout(() => {
        if (!panel.hidden || !speedMenu.hidden || !qualityMenu.hidden || !epMenu.hidden || hoveringProgress || seeking || v.paused) return;
        shell.classList.add('nf-controls-hidden');
      }, CONTROLS_HIDE_MS);
    }
  };

  const closePanel = () => {
    panel.hidden = true;
    audioSubBtn.setAttribute('aria-expanded', 'false');
    showControls();
  };

  const MAX_BACKWARD_DRIFT = 10;

  /**
   * Playback must never silently rewind. When an HLS session is dropped or hls.js
   * recovers, v.currentTime resets to 0 — and since mediaTime() is
   * `streamOffset + v.currentTime`, that collapses the position to wherever the
   * current session began, throwing the viewer back by however long they had been
   * watching since their last seek (the reported 10-20 minutes).
   */
  const restorePosition = (target) => {
    const rel = target - streamOffset;
    if (rel >= 0 && Number.isFinite(v.duration) && rel <= v.duration + 1) {
      try {
        v.currentTime = rel;
        return;
      } catch { /* fall through to a full restart */ }
    }
    seekToMediaTime(target, { silent: true });
  };

  const SKIP_CHAIN_MS = 900;
  let skipIndTimer = 0;
  let skipAccum = 0;           // seconds shown in the indicator for the current chain
  let skipAccumDir = 0;
  let skipAccumAt = 0;
  const showSkipIndicator = (delta) => {
    const now = Date.now();
    const dir = delta > 0 ? 1 : -1;
    skipAccum = (now - skipAccumAt < SKIP_CHAIN_MS && skipAccumDir === dir) ? skipAccum + Math.abs(delta) : Math.abs(delta);
    skipAccumDir = dir;
    skipAccumAt = now;
    skipLabel.textContent = `${skipAccum} second${skipAccum === 1 ? '' : 's'}`;
    skipInd.classList.remove('is-on', 'is-left', 'is-right');
    void skipInd.offsetWidth; // restart the animation on every tap
    skipInd.classList.add(dir > 0 ? 'is-right' : 'is-left', 'is-on');
    clearTimeout(skipIndTimer);
    skipIndTimer = setTimeout(() => skipInd.classList.remove('is-on'), 720);
  };

  const skipBy = (delta) => {
    if (locked) { lockedHint(); return; }
    const now = Date.now();
    // Chain taps that land close together instead of re-reading a currentTime that
    // has not caught up yet, so a quick triple-tap moves 30s rather than 10s.
    const base = (now - skipAnchorAt < SKIP_CHAIN_MS) ? skipAnchor : mediaTime();
    const target = Math.max(0, base + delta);
    skipAnchor = target;
    skipAnchorAt = now;
    lastGoodTime = target;
    skipQuietUntil = now + 1500;
    seekToMediaTime(target);
    showSkipIndicator(delta);
  };

  const progressUrl = `/api/media/${item.id}/progress`;

  const saveProgress = ({ beacon = false } = {}) => {
    const dur = Math.floor(totalDuration());
    if (!dur) return;
    const pos = Math.floor(Math.max(0, Math.max(lastGoodTime, mediaTime())));
    const payload = JSON.stringify({ position: pos, duration: dur, audio: selectedAudio, subtitle: selectedSub });
    // On unload a normal fetch is cancelled mid-flight; a beacon survives teardown.
    if (beacon && navigator.sendBeacon) {
      try {
        navigator.sendBeacon(progressUrl, new Blob([payload], { type: 'application/json' }));
        return;
      } catch { /* fall through to fetch */ }
    }
    fetch(progressUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => { /* best effort */ });
  };

  const loadResumePoint = async () => {
    const none = { position: 0, audio: null, subtitle: null };
    try {
      const res = await fetch(progressUrl);
      if (!res.ok) return none;
      const data = await res.json();
      return {
        position: Math.max(0, Number(data?.position) || 0),
        audio: Number.isFinite(Number(data?.audio)) && data?.audio !== null ? Number(data.audio) : null,
        subtitle: Number.isFinite(Number(data?.subtitle)) && data?.subtitle !== null ? Number(data.subtitle) : null,
      };
    } catch {
      return none;
    }
  };

  // Remember this viewer's audio / subtitle choice for this movie (server-side, so it
  // survives reloads and re-logins on any device). A pick the viewer made themselves
  // (not one followed from a watch-party host) also becomes their language for every
  // other title and episode until they change it.
  const savePrefs = ({ audioLang = false, subLang = false } = {}) => {
    const body = { audio: selectedAudio, subtitle: selectedSub };
    if (audioLang) {
      const lang = trackInfo.audio.find((t) => t.index === selectedAudio)?.language;
      if (lang) body.audioLang = lang;
    }
    if (subLang) {
      const lang = selectedSub < 0 ? 'off' : trackInfo.subtitles.find((t) => t.index === selectedSub)?.language;
      if (lang) body.subLang = lang;
    }
    fetch(progressUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => { /* best effort */ });
  };
  const controlsVisible = () => !shell.classList.contains('nf-controls-hidden');
  const hideControlsNow = () => {
    clearTimeout(hideTimer);
    shell.classList.add('nf-controls-hidden');
  };

  const openPanel = () => {
    panel.hidden = false;
    audioSubBtn.setAttribute('aria-expanded', 'true');
    shell.classList.remove('nf-controls-hidden');
    clearTimeout(hideTimer);
  };

  const makeTrackItem = (label, active, onPick) => {
    const li = document.createElement('li');
    li.className = 'nf-track-item' + (active ? ' is-active' : '');
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', active ? 'true' : 'false');
    li.tabIndex = 0;
    const check = document.createElement('span');
    check.className = 'nf-track-check';
    check.setAttribute('aria-hidden', 'true');
    check.textContent = '✓';
    const text = document.createElement('span');
    text.textContent = label;
    li.append(check, text);
    const activate = (e) => {
      e.preventDefault();
      e.stopPropagation();
      onPick();
    };
    li.addEventListener('click', activate);
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') activate(e);
    });
    return li;
  };

  const rebuildTrackLists = () => {
    audioList.innerHTML = '';
    subList.innerHTML = '';

    const audioOptions = trackInfo.audio.length
      ? trackInfo.audio.map((t) => ({ id: t.index, name: t.label }))
      : [{ id: 0, name: 'Default' }];

    const subOptions = [{ id: -1, name: 'Off' }].concat(
      trackInfo.subtitles.map((t) => ({ id: t.index, name: t.label })),
    );

    audioSubBtn.hidden = false;

    audioOptions.forEach((opt) => {
      const active = opt.id === selectedAudio;
      audioList.append(makeTrackItem(opt.name, active, () => {
        if (locked) { lockedHint(); return; }
        if (opt.id === selectedAudio) return;
        switchAudioTrack(opt.id);
      }));
    });

    subOptions.forEach((opt) => {
      const active = opt.id === selectedSub;
      subList.append(makeTrackItem(opt.name, active, () => {
        if (locked) { lockedHint(); return; }
        if (opt.id === selectedSub) return;
        applySubtitle(opt.id);
      }));
    });

    // Text size applies to whatever subtitle is on, so it belongs above the per-track
    // controls. Kept per-device in localStorage rather than shared like the sync offset.
    if (selectedSub >= 0) {
      const sizeRow = document.createElement('li');
      sizeRow.className = 'nf-track-item nf-sub-sync';
      const sizeLabel = document.createElement('span');
      sizeLabel.className = 'nf-sub-sync-label';
      sizeLabel.textContent = `Size ${Math.round(subScale * 100)}%`;
      const mkSize = (text, delta, title) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'nf-sub-sync-btn';
        b.textContent = text;
        b.title = title;
        b.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          setSubScale(delta);
          sizeLabel.textContent = `Size ${Math.round(subScale * 100)}%`;
        });
        return b;
      };
      sizeRow.append(
        mkSize('A−', -SUB_SCALE_STEP, 'Smaller subtitles'),
        sizeLabel,
        mkSize('A+', SUB_SCALE_STEP, 'Larger subtitles'),
      );
      subList.append(sizeRow);

      // Vertical position — the subtitle can also be dragged directly on screen.
      const liftRow = document.createElement('li');
      liftRow.className = 'nf-track-item nf-sub-sync';
      const liftLabel = document.createElement('span');
      liftLabel.className = 'nf-sub-sync-label';
      const liftText = () => (subLift <= 0 ? 'Position: bottom' : `Position +${Math.round(subLift)}%`);
      liftLabel.textContent = liftText();
      liftLabel.title = 'You can also drag the subtitles on screen';
      const mkLift = (text, delta, title) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'nf-sub-sync-btn';
        b.textContent = text;
        b.title = title;
        b.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          setSubLift(subLift + delta);
          liftLabel.textContent = liftText();
        });
        return b;
      };
      liftRow.append(
        mkLift('▼', -SUB_LIFT_STEP, 'Move subtitles down'),
        liftLabel,
        mkLift('▲', SUB_LIFT_STEP, 'Move subtitles up'),
      );
      subList.append(liftRow);
    }

    // Sync nudge for the subtitle in use. Any downloaded subtitle can be timed for a
    // different cut, so this is the difference between "unusable" and "fixed in 5s".
    const current = trackInfo.subtitles.find((t) => t.index === selectedSub);
    if (current?.external) {
      const off = Number(current.offsetSec) || 0;
      const row = document.createElement('li');
      row.className = 'nf-track-item nf-sub-sync';
      const label = document.createElement('span');
      label.className = 'nf-sub-sync-label';
      label.textContent = `Sync ${off > 0 ? '+' : ''}${off.toFixed(1)}s`;
      const mk = (text, delta, title) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'nf-sub-sync-btn';
        b.textContent = text;
        b.title = title;
        b.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          nudgeSubtitle(current, delta);
        });
        return b;
      };
      row.append(
        mk('−0.5s', -0.5, 'Show subtitles earlier'),
        label,
        mk('+0.5s', 0.5, 'Show subtitles later'),
      );
      subList.append(row);
    }

    // Measures the subtitle against the film's own audio and corrects it, so nobody has
    // to find the offset by hand half a minute at a time. A film's own (built-in) track
    // can be off too, so it gets the button as well.
    if (current && selectedSub >= 0) {
      const auto = document.createElement('li');
      auto.className = 'nf-track-item nf-sub-auto';
      const autoBtn = document.createElement('button');
      autoBtn.type = 'button';
      autoBtn.className = 'nf-sub-auto-btn';
      autoBtn.textContent = autoSyncing ? 'Listening to the film…' : 'Auto-sync';
      autoBtn.disabled = autoSyncing;
      autoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!autoSyncing) autoSyncSubtitle(current);
      });
      auto.append(autoBtn);
      subList.append(auto);

      if (autoSyncNote) {
        const note = document.createElement('li');
        note.className = 'nf-sub-note';
        note.textContent = autoSyncNote;
        subList.append(note);
      }
    }

    if (canAddSubtitles) {
      const anyAdded = trackInfo.subtitles.some((t) => t.external);
      const row = makeTrackItem(
        addingSubtitle
          ? 'Getting and syncing English subtitle…'
          : (anyAdded ? '+ Try a different subtitle' : '+ Add English subtitle'),
        false,
        () => { if (!addingSubtitle) addEnglishSubtitle({ retry: anyAdded }); },
      );
      row.classList.add('nf-track-add');
      if (addingSubtitle) row.classList.add('is-busy');
      subList.append(row);
    }
  };

  /**
   * Line a downloaded subtitle up with the film automatically. The server re-times
   * every line against the film's dialogue (drift and cuts included) and serves the
   * re-timed copy; it refuses rather than guesses when the subtitle does not match.
   */
  const autoSyncSubtitle = async (track) => {
    autoSyncing = true;
    autoSyncNote = '';
    rebuildTrackLists();
    try {
      const res = await fetch(`/api/media/${item.id}/subtitles/${track.index}/autosync`, { method: 'POST' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Auto-sync failed.');

      if (!body.ok) {
        autoSyncNote = body.reason || 'Could not work out the timing for this subtitle.';
        showPlayerToast('Could not auto-sync this subtitle', { ms: 2200 });
        return;
      }

      if (body.track) {
        track.url = body.track.url;
        track.offsetSec = Number(body.track.offsetSec) || 0;
        track.synced = true;
      } else if (Number.isFinite(body.offsetSec)) {
        track.offsetSec = body.offsetSec; // older server: a single shift
      }
      subtitleOffset = null;            // force the cues to rebuild with the new timing
      await ensureSubtitleTracks();
      applySubtitleSelection();
      autoSyncNote = 'Every line re-timed to the film’s dialogue. Nudge if anything is still off.';
      showPlayerToast('Subtitles synced to the film', { ms: 1800 });
    } catch (err) {
      autoSyncNote = err.message || 'Auto-sync failed.';
    } finally {
      autoSyncing = false;
      rebuildTrackLists();
    }
  };

  /** Shift a downloaded subtitle and remember it for everyone else. */
  const nudgeSubtitle = async (track, delta) => {
    const next = Math.round(((Number(track.offsetSec) || 0) + delta) * 10) / 10;
    track.offsetSec = next;
    rebuildTrackLists();
    subtitleOffset = null;           // force the cues to be rebuilt with the new timing
    await ensureSubtitleTracks();
    applySubtitleSelection();
    showPlayerToast(`Subtitle sync ${next > 0 ? '+' : ''}${next.toFixed(1)}s`, { ms: 1200 });
    fetch(`/api/media/${item.id}/subtitles/${track.index}/offset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ offsetSec: next }),
    }).catch(() => { /* the local nudge already applied */ });
  };

  /**
   * Fetch an English subtitle for this movie. The result is stored server-side against
   * the movie, so whoever hits a missing subtitle first fixes it for everyone after.
   */
  const addEnglishSubtitle = async ({ retry = false } = {}) => {
    addingSubtitle = true;
    rebuildTrackLists();
    try {
      const res = await fetch(
        `/api/media/${item.id}/subtitles/fetch${retry ? '?retry=1' : ''}`,
        { method: 'POST' },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not add a subtitle.');

      const track = body.track;
      // One good subtitle per film: the server dropped the older added ones.
      if (track && body.replacedOthers) {
        trackInfo.subtitles = trackInfo.subtitles.filter((t) => !t.external || t.index === track.index);
      }
      if (track && !trackInfo.subtitles.some((t) => t.index === track.index)) {
        trackInfo.subtitles = [...trackInfo.subtitles, track];
      }
      addingSubtitle = false;
      if (track) applySubtitle(track.index, { silent: false });
      else savePrefs();
      // Rebuild the <track> elements so the new file is actually loaded, then show it.
      subtitleOffset = null;
      await ensureSubtitleTracks();
      applySubtitleSelection();
      rebuildTrackLists();
      showPlayerToast(body.aligned || body.replacedOthers ? 'Subtitle added and synced to the film' : 'Subtitle added', { ms: 3000 });
    } catch (err) {
      addingSubtitle = false;
      rebuildTrackLists();
      showPlayerToast(err.message || 'Could not add a subtitle.', { ms: 5000 });
    }
  };

  const selectPackageAudio = (audioIndex) => {
    if (!shakaPlayer || !usingPackage) return false;
    const tracks = shakaPlayer.getVariantTracks?.() || [];
    // Prefer matching by language from our trackInfo labels/language.
    const wanted = trackInfo.audio.find((a) => a.index === audioIndex);
    const lang = String(wanted?.language || '').toLowerCase();
    let match = null;
    if (lang && lang !== 'und') {
      const short = lang.length === 3 ? lang.slice(0, 2) : lang;
      match = tracks.find((t) => String(t.language || '').toLowerCase().startsWith(short));
    }
    if (!match && Number.isFinite(audioIndex)) {
      // Fall back to audio track order among unique languages / roles.
      const audioOnly = [];
      const seen = new Set();
      for (const t of tracks) {
        const key = `${t.language}|${t.audioId || t.originalAudioId || t.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        audioOnly.push(t);
      }
      // If variants share video, selectAudioLanguage is cleaner when available.
      match = audioOnly[audioIndex] || audioOnly[0] || null;
    }
    try {
      if (wanted?.language && shakaPlayer.selectAudioLanguage) {
        const code = String(wanted.language);
        shakaPlayer.selectAudioLanguage(code.length === 3 ? code.slice(0, 2) : code);
      } else if (match) {
        shakaPlayer.selectVariantTrack(match, /* clearBuffer= */ true);
      }
      return true;
    } catch {
      return false;
    }
  };

  const attachPackage = async (masterUrl, audioIndex = 0, startAt = 0) => {
    currentMasterUrl = masterUrl;
    stopHls(false);
    clearTextTracks();
    usingPackage = true;
    usingHls = true;
    streamOffset = 0;
    selectedAudio = audioIndex;

    if (!(window.shaka && window.shaka.Player)) {
      usingPackage = false;
      attachHls(audioIndex, 0);
      return;
    }

    try {
      window.shaka.polyfill.installAll();
      if (!window.shaka.Player.isBrowserSupported()) {
        usingPackage = false;
        attachHls(audioIndex, 0);
        return;
      }
      shakaPlayer = new window.shaka.Player();
      await shakaPlayer.attach(v);
      // Over an hour-plus movie through the tunnel a segment request will fail now and
      // then. Shaka's default (2 attempts, then a fatal error) turned one blip into a
      // dead player, so retry patiently with backoff before giving up on a request.
      const netRetry = { maxAttempts: 8, baseDelay: 1000, backoffFactor: 2, fuzzFactor: 0.5, timeout: 30000, stallTimeout: 15000, connectionTimeout: 15000 };
      shakaPlayer.configure({
        streaming: {
          bufferingGoal: 60,
          rebufferingGoal: 2,
          bufferBehind: 30,
          retryParameters: netRetry,
          // Hop over tiny timeline gaps between segments instead of sitting at them.
          gapDetectionThreshold: 0.5,
          stallEnabled: true,
          stallThreshold: 1,
          stallSkip: 0.1,
        },
        manifest: { retryParameters: netRetry },
        abr: { enabled: true },
      });
      shakaPlayer.addEventListener('adaptation', refreshQualityUi);
      shakaPlayer.addEventListener('variantchanged', refreshQualityUi);
      shakaPlayer.addEventListener('trackschanged', refreshQualityUi);
      shakaPlayer.addEventListener('error', (event) => {
        const detail = event?.detail;
        console.warn('Shaka error', detail);
        if (detail?.severity) {
          // A network failure (category 1) after the retries above is almost always a
          // passing connection drop: reload the same package where we were. Only a
          // repeated or non-network failure drops to the live transcode.
          const now = Date.now();
          packageReloads = packageReloads.filter((t) => now - t < 3 * 60 * 1000);
          if (detail.category === 1 && packageReloads.length < 3 && !destroyed) {
            packageReloads.push(now);
            const at = Math.max(lastGoodTime, mediaTime());
            lastGoodTime = at;
            seekRestarting = true;
            showPlayerToast('Connection hiccup — reconnecting…');
            setTimeout(() => { if (!destroyed && usingPackage) attachPackage(masterUrl, selectedAudio, at); }, 0);
            return;
          }
          showPlayerToast('Packaged stream error — falling back…');
          stopShaka();
          usingPackage = false;
          attachHls(selectedAudio, Math.max(lastGoodTime, mediaTime()));
        }
      });
      await shakaPlayer.load(masterUrl, startAt > 0 ? startAt : null);
      selectPackageAudio(audioIndex);
      applyQuality();
      ensureSubtitleTracks();
      audioSwitching = false;
      seekRestarting = false;
      rebuildTrackLists();
      autoPlay();
      updateProgress();
    } catch (err) {
      console.warn('Package playback failed', err);
      stopShaka();
      usingPackage = false;
      attachHls(audioIndex, 0);
    }
  };

  const attachHls = (audioIndex, startAt = 0) => {
    stopHls(false);
    clearTextTracks();
    usingHls = true;
    usingPackage = false;
    selectedAudio = audioIndex;
    refreshQualityUi();
    const wanted = Math.max(0, Math.floor(Number(startAt) || 0));
    streamOffset = wanted;
    const gen = ++hlsAttachGen;
    requestHlsSession(audioIndex, wanted)
      .then((sess) => {
        if (destroyed || gen !== hlsAttachGen) return;
        streamOffset = Math.max(0, Math.floor(Number(sess.start) || 0));
        startHlsPlayback(sess.playlist, Math.max(0, wanted - streamOffset));
      })
      .catch((err) => {
        if (destroyed || gen !== hlsAttachGen) return;
        audioSwitching = false;
        seekRestarting = false;
        if (err?.encoding) {
          // Our copy of the library said "ready", but the server is (re)building this
          // title's package and no longer allows the live fallback: wait like anyone else.
          item.pkg = 'processing';
          destroy();
          openPipelineDialog({ itemId: item.id, title: displayTitle(item) || item.name });
          return;
        }
        if (err?.busy) {
          // Every transcode slot has a live viewer. Keep the position and retry soon.
          showPlayerToast(`${err.message} Retrying…`, { ms: 9500 });
          setTimeout(() => { if (!destroyed && gen === hlsAttachGen) attachHls(audioIndex, wanted); }, 10000);
          return;
        }
        showPlayerToast(err?.message || 'Streaming error — try reloading the page.');
      });
  };

  const startHlsPlayback = (playlistUrl, relStart = 0) => {
    if (!(window.Hls && window.Hls.isSupported())) {
      if (v.canPlayType('application/vnd.apple.mpegurl')) {
        v.src = playlistUrl;
        const onMeta = () => {
          if (relStart > 0) { try { v.currentTime = relStart; } catch { /* ignore */ } }
          ensureSubtitleTracks();
          autoPlay();
          audioSwitching = false;
          seekRestarting = false;
          updateProgress();
        };
        v.addEventListener('loadedmetadata', onMeta, { once: true });
        rebuildTrackLists();
        return;
      }
      v.src = url;
      streamOffset = 0;
      rebuildTrackLists();
      return;
    }

    hls = new window.Hls({
      enableWorker: true,
      lowLatencyMode: false,
      backBufferLength: 60,
      // The session playlist is an EVENT list without ENDLIST while ffmpeg runs, which
      // hls.js treats as *live* and would start near the transcoder's edge. We always
      // know exactly where to start inside the session (a shared session may have
      // begun earlier than this viewer asked for), so fragment loading is started by
      // hand with that position once the manifest is parsed.
      autoStartLoad: false,
      // Buffer well ahead: segments already on disk cost nothing to fetch, and a deep
      // forward buffer is what keeps 1.5×/2× playback from starving.
      maxBufferLength: 90,
      maxMaxBufferLength: 180,
      maxBufferSize: 120 * 1000 * 1000,
      startFragPrefetch: true,
      // The server holds a segment request up to ~4 s while the transcoder catches up.
      fragLoadingTimeOut: 30000,
    });
    hls.loadSource(playlistUrl);
    hls.attachMedia(v);

    hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
      hls.startLoad(relStart);
      const ready = () => {
        ensureSubtitleTracks();
        autoPlay();
        audioSwitching = false;
        seekRestarting = false;
        updateProgress();
      };
      if (v.readyState >= 1) ready();
      else v.addEventListener('loadedmetadata', ready, { once: true });
      rebuildTrackLists();
    });

    hls.on(window.Hls.Events.ERROR, (_event, data) => {
      if (data?.fatal) {
        if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
          // A 404/410 means the server dropped the transcode session, so retrying the
          // same segment forever gets us nowhere — rebuild the session from here.
          const status = data?.response?.code || 0;
          const sessionGone = status === 404 || status === 410;
          const now = Date.now();
          if (sessionGone && !seekRestarting && !audioSwitching && now - lastStreamRecoveryAt > 5000) {
            lastStreamRecoveryAt = now;
            const resumeAt = Math.max(0, Math.floor(Math.max(lastGoodTime, mediaTime())));
            // Defer: attachHls destroys this very Hls instance mid-event.
            setTimeout(() => { if (!destroyed) attachHls(selectedAudio, resumeAt); }, 0);
            return;
          }
          hls.startLoad();
        } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
        } else {
          showPlayerToast('Streaming error — try reloading the page.');
          try { hls.destroy(); } catch { /* ignore */ }
          hls = null;
          audioSwitching = false;
          seekRestarting = false;
        }
      }
    });
  };

  const switchAudioTrack = (audioIndex, { silent = false } = {}) => {
    if (audioSwitching || seekRestarting) return;
    if (!silent) party?.onIntent?.({ type: 'audio', audio: audioIndex });
    if (usingPackage && shakaPlayer) {
      selectedAudio = audioIndex;
      savePrefs({ audioLang: !silent });
      rebuildTrackLists();
      closePanel();
      if (selectPackageAudio(audioIndex)) {
        applyQuality();
        showPlayerToast('Audio track changed');
        return;
      }
    }
    audioSwitching = true;
    selectedAudio = audioIndex;
    savePrefs({ audioLang: !silent });
    const abs = mediaTime();
    rebuildTrackLists();
    closePanel();
    showPlayerToast('Switching audio…');
    // No /stop round-trip: starting the new session kills the old one server-side.
    attachHls(audioIndex, abs);
  };

  // Subtitle selection routed through one place so the host can broadcast it and a
  // guest can apply the host's choice without echoing it back.
  const applySubtitle = (subIndex, { silent = false } = {}) => {
    selectedSub = subIndex;
    if (!silent) party?.onIntent?.({ type: 'sub', sub: subIndex });
    savePrefs({ subLang: !silent });
    applySubtitleSelection();
    rebuildTrackLists();
    ensureSubtitleTracks();
  };

  const seekToMediaTime = (targetSec, { silent = false } = {}) => {
    const dur = totalDuration();
    const target = Math.max(0, Math.min(dur > 0 ? dur - 0.25 : targetSec, targetSec));
    if (!silent) party?.onIntent?.({ type: 'seek', position: target });
    // A deliberate seek redefines the floor, including when it moves backwards.
    lastGoodTime = target;
    positionGuardAt = Date.now();
    playedBar.style.width = `${dur > 0 ? (target / dur) * 100 : 0}%`;
    knob.style.left = `${dur > 0 ? (target / dur) * 100 : 0}%`;
    currentEl.textContent = formatPlayerTime(target);

    if (!usingHls || usingPackage) {
      v.currentTime = target;
      return;
    }

    // Local seek if target is already inside the buffered window.
    let bufferedStart = 0;
    let bufferedEnd = 0;
    try {
      if (v.buffered?.length) {
        bufferedStart = streamOffset + v.buffered.start(0);
        bufferedEnd = streamOffset + v.buffered.end(v.buffered.length - 1);
      }
    } catch { /* ignore */ }

    if (target >= bufferedStart - 0.5 && target <= bufferedEnd - 0.75) {
      v.currentTime = Math.max(0, target - streamOffset);
      return;
    }

    // The transcoder runs far ahead of the playhead (stream-copy finishes a whole film
    // in minutes; GPU encode runs several× real time) and hls.js keeps re-reading the
    // playlist, so anything already on disk is seekable without restarting ffmpeg —
    // hls.js just fetches those segments. Only a target beyond the transcoded edge
    // needs a fresh session at that position.
    const rel = target - streamOffset;
    if (rel >= 0 && target <= hlsTranscodedEnd() - 0.25) {
      v.currentTime = rel;
      return;
    }

    if (seekRestarting || audioSwitching) return;
    seekRestarting = true;
    showPlayerToast('Seeking…');
    // No /stop round-trip: starting the new session kills the old one server-side.
    attachHls(selectedAudio, target);
  };

  /** Absolute media time up to which the current live-HLS session has segments ready. */
  const hlsTranscodedEnd = () => {
    try {
      if (!hls) return 0;
      const idx = hls.currentLevel >= 0 ? hls.currentLevel : 0;
      const frags = (hls.levels?.[idx] || hls.levels?.[0])?.details?.fragments;
      if (!frags?.length) return 0;
      const last = frags[frags.length - 1];
      return streamOffset + last.start + last.duration;
    } catch {
      return 0;
    }
  };

  const onKey = (e) => {
    if (destroyed) return;
    // Typing in a field layered over the player (theatre chat) must not drive playback.
    const t = e.target;
    if (t && ((/^(INPUT|TEXTAREA|SELECT)$/).test(t.tagName) || t.isContentEditable)) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!speedMenu.hidden) closeSpeedMenu();
      else if (!qualityMenu.hidden) closeQualityMenu();
      else if (!epMenu.hidden) closeEpMenu();
      else if (!panel.hidden) closePanel();
      else requestClose();
      return;
    }
    if (e.key === '>' || (e.shiftKey && e.key === '.')) {
      e.preventDefault();
      stepPlaybackSpeed(1);
      return;
    }
    if (e.key === '<' || (e.shiftKey && e.key === ',')) {
      e.preventDefault();
      stepPlaybackSpeed(-1);
      return;
    }
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      togglePlayPause(true);
    } else if (locked && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      lockedHint();
      showControls();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      skipBy(-10);
      showControls();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      skipBy(10);
      showControls();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setVolume(Math.min(1, (v.muted ? 0 : v.volume) + 0.05));
      flashVolume();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setVolume(Math.max(0, (v.muted ? 0 : v.volume) - 0.05));
      flashVolume();
    } else if (e.key === 'm') {
      e.preventDefault();
      toggleMute();
      flashVolume();
    } else if (e.key === 'f') {
      e.preventDefault();
      toggleFullscreen();
    }
  };

  const onBeforeUnload = () => {
    saveProgress({ beacon: true });
    stopHls(true);
  };

  const destroy = ({ handover = false } = {}) => {
    if (destroyed) return;
    saveProgress({ beacon: true });
    try {
      if (handover && backTrap && !popClosing) {
        // Another player opens right now and inherits our history entry.
        backTrap = false;
        playerHandover = true;
      } else if (backTrap && !popClosing) {
        // Closed from the UI / an event: pop the entry we pushed on open.
        backTrap = false;
        suppressPop = true;
        history.back();
        // The entry we pop back to can itself carry #watch= (page loaded or
        // reloaded directly on the watch URL) — a reload would then reopen the
        // movie from the library. Scrub it once the pop lands, unless another
        // player already took over (episode chaining, up-next).
        setTimeout(() => {
          try {
            if (!document.querySelector('.nf-player') && String(location.hash || '').startsWith('#watch=')) {
              history.replaceState(history.state, '', `${location.pathname}${location.search}`);
            }
          } catch { /* ignore */ }
        }, 200);
      } else if (String(location.hash || '').startsWith('#watch=')) {
        history.replaceState(history.state, '', `${location.pathname}${location.search}`);
      }
    } catch { /* ignore */ }
    // Update the library tile immediately rather than waiting for a reload. Thresholds
    // mirror the server's RESUME_MIN_SECONDS / RESUME_END_MARGIN so the bar never
    // disagrees with what will actually be resumed.
    const watchedDur = Math.floor(totalDuration());
    const watchedPos = Math.floor(Math.max(0, Math.max(lastGoodTime, mediaTime())));
    if (watchedDur > 0) {
      if (watchedPos >= 60 && watchedPos < watchedDur - 120) {
        watchProgress[item.id] = { position: watchedPos, duration: watchedDur };
      } else {
        delete watchProgress[item.id];
      }
      document.querySelectorAll(`.tile[data-item-id="${item.id}"]`).forEach((tile) => applyWatchBar(tile, item.id));
      refreshBrowseHome();
    }
    destroyed = true;
    clearInterval(progressTimer);
    clearInterval(stallTimer);
    clearTimeout(hideTimer);
    clearTimeout(flashTimer);
    clearTimeout(skipIndTimer);
    clearTimeout(holdTimer);
    window.removeEventListener('blur', endHold);
    window.__cwPlayerReport = null;
    clearTimeout(seekPreviewTimer);
    clearTimeout(seekSpritePoll);
    const fsHost = shell.parentElement;
    const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (handover && nativeFs && nativeFs === fsHost) {
      // Next episode / up-next: stay fullscreen, the next shell mounts into the same host.
      // If nothing takes over after all, don't leave a black fullscreen behind.
      setTimeout(() => {
        if (!fsHost.querySelector('.nf-player')) exitFullscreen(shell, v);
      }, 1500);
    } else {
      if (handover && shell.classList.contains('nf-player--fs')) playerHandoverCssFs = true;
      exitFullscreen(shell, v);
    }
    disableMobilePlayerLayout(shell);
    document.body.classList.remove('nf-player-open');
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', onFsChange);
    document.removeEventListener('webkitfullscreenchange', onFsChange);
    v.removeEventListener('webkitbeginfullscreen', onFsChange);
    v.removeEventListener('webkitendfullscreen', onFsChange);
    window.visualViewport?.removeEventListener('resize', onVvChange);
    window.visualViewport?.removeEventListener('scroll', onVvChange);
    window.removeEventListener('orientationchange', onVvChange);
    window.removeEventListener('resize', onVvChange);
    window.removeEventListener('beforeunload', onBeforeUnload);
    window.removeEventListener('popstate', onPopState);
    stopHls(true);
    clearTextTracks();
    v.pause();
    v.removeAttribute('src');
    v.load();
    teardownMediaKeys();
    shell.remove();
    if (typeof onClose === 'function') onClose();
  };

  // Events
  const onPopState = () => {
    if (suppressPop) { suppressPop = false; return; }
    if (destroyed) return;
    backTrap = false;                       // the browser just consumed our entry
    // A Back press should first close whatever is layered on top of the picture.
    if (!speedMenu.hidden) { closeSpeedMenu(); armBack(); return; }
    if (!qualityMenu.hidden) { closeQualityMenu(); armBack(); return; }
    if (!epMenu.hidden) { closeEpMenu(); armBack(); return; }
    if (!panel.hidden) { closePanel(); armBack(); return; }
    // Otherwise: exactly what the on-screen Back button does (close player → lobby /
    // library; in a theatre this is the host/guest confirm). Re-arm if we stay open.
    popClosing = true;
    Promise.resolve(requestClose()).finally(() => {
      popClosing = false;
      if (!destroyed) armBack();
    });
  };

  const requestClose = async () => {
    if (party?.beforeClose) {
      let ok = true;
      try { ok = await party.beforeClose(); } catch { ok = true; }
      if (ok === false || destroyed) return;
    }
    destroy();
  };

  backBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    requestClose();
  });

  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlayPause(false);
  });

  centerPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlayPause(false);
  });

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMute();
    showControls();
  });

  volumeSlider.addEventListener('input', (e) => {
    e.stopPropagation();
    setVolume(volumeSlider.value);
    showControls();
  });

  volumeSlider.addEventListener('click', (e) => e.stopPropagation());
  volumeWrap.addEventListener('click', (e) => e.stopPropagation());

  rewindBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    skipBy(-10);
    showControls();
  });

  forwardBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    skipBy(10);
    showControls();
  });

  audioSubBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (panel.hidden) openPanel();
    else closePanel();
  });

  fsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFullscreen();
  });

  fitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const fill = shell.classList.toggle('nf-player--fill');
    try { localStorage.setItem('cw-player-fit', fill ? 'fill' : 'fit'); } catch { /* ignore */ }
    syncFitBtn();
    showControls();
  });

  nextEpBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (destroyed || typeof opts.onEnded !== 'function') return;
    destroy({ handover: true });
    opts.onEnded();
  });
  epBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeSpeedMenu();
    closeQualityMenu();
    if (epMenu.hidden) openEpMenu();
    else closeEpMenu();
  });
  epMenu.addEventListener('click', (e) => e.stopPropagation());
  speedBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeQualityMenu();
    closeEpMenu();
    if (speedMenu.hidden) openSpeedMenu();
    else closeSpeedMenu();
  });
  speedMenu.addEventListener('click', (e) => e.stopPropagation());
  qualityBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeSpeedMenu();
    closeEpMenu();
    if (qualityMenu.hidden) openQualityMenu();
    else closeQualityMenu();
  });
  qualityMenu.addEventListener('click', (e) => e.stopPropagation());
  // Any click outside a menu's own control dismisses it (capture phase so the
  // controls' own stopPropagation() handlers cannot keep it open).
  shell.addEventListener('click', (e) => {
    if (!speedMenu.hidden && !e.target.closest('.nf-speed-wrap:not(.nf-quality-wrap)')) closeSpeedMenu();
    if (!qualityMenu.hidden && !e.target.closest('.nf-quality-wrap')) closeQualityMenu();
    if (!epMenu.hidden && !e.target.closest('.nf-ep-wrap, .nf-ep-menu')) closeEpMenu();
  }, true);

  panel.addEventListener('click', (e) => {
    if (e.target === panel) closePanel();
  });

  const DOUBLE_TAP_MS = 300;

  /**
   * Touch and mouse want different things from a tap on the video:
   *  - touch: a single tap only reveals/dismisses the chrome, it must never pause
   *    (fat-fingering the screen to see the scrubber used to stop the movie);
   *    a double tap on the left/right third skips +/-10s.
   *  - mouse: a click still toggles play/pause, which is what desktop users expect.
   */
  const handleSurfaceTap = (e) => {
    if (!panel.hidden) {
      closePanel();
      return;
    }
    // iOS Safari sometimes delivers a video tap only as a synthesized click (no
    // pointerdown to classify), which used to fall through to the mouse path and
    // toggle/hide the chrome the instant it appeared. On any coarse-pointer device we
    // always take the touch path: a tap reveals the controls and holds them.
    const coarse = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || isAppleTouchDevice();
    const touch = coarse || lastPointerType === 'touch' || lastPointerType === 'pen';
    const now = Date.now();
    const x = ratioAlong(shell, e);
    const third = 1 / 3;

    const side = x >= third * 2 ? 1 : x <= third ? -1 : 0;

    // Mid-skip: each further tap on the same side skips again straight away, so
    // tap-tap-tap is +20s and never turns into a "show the controls" single tap.
    if (touch && side && side === skipChainSide && now < skipChainUntil) {
      clearTimeout(tapTimer);
      lastTapAt = 0;
      skipChainUntil = now + 700;
      skipBy(10 * side);
      return;
    }

    if (now - lastTapAt < DOUBLE_TAP_MS) {
      clearTimeout(tapTimer);
      lastTapAt = 0;
      if (locked) { lockedHint(); return; }
      // Side double-taps skip silently (indicator only); a centre double-tap toggles
      // play/pause, which brings the controls up itself when pausing.
      if (side) {
        skipChainSide = side;
        skipChainUntil = now + 700;
        skipBy(10 * side);
      } else togglePlayPause(true);
      return;
    }

    lastTapAt = now;
    clearTimeout(tapTimer);
    // Hold the single-tap action until the double-tap window closes, otherwise the
    // first tap of a skip gesture would still fire.
    // A phone that could not go fullscreen on open (refused, or back from another app) gets
    // there on the first tap — the tap is the gesture the browser wants.
    if (touch && !fsByButton && wantAutoFs() && !realFs()) {
      lastTapAt = 0;
      tryAutoFullscreen();
      showControls();
      return;
    }
    tapTimer = setTimeout(() => {
      lastTapAt = 0;
      if (touch) {
        if (controlsVisible()) { if (Date.now() - controlsShownAt > 700) hideControlsNow(); else showControls(); }
        else showControls();
      } else if (locked) {
        // A guest's mouse click cannot pause; it just brings the chrome up.
        showControls();
      } else {
        togglePlayPause(true);
      }
    }, DOUBLE_TAP_MS);
  };

  const notePointerType = (e) => {
    if (e.pointerType) lastPointerType = e.pointerType;
  };
  shell.addEventListener('pointerdown', notePointerType, { passive: true });

  // Theatre overlays (members panel, faces strip, chat, dock, tap-to-join) are controls too:
  // tapping inside them must never count as a tap on the picture.
  const isControlTarget = (el) => Boolean(el && el.closest && el.closest(
    '.nf-btn, .nf-progress, .nf-volume, .nf-top, .nf-bottom, .nf-track-panel, .nf-speed-menu, .nf-quality-menu, .nf-subs-box, '
    + '.th-panel, .th-strip, .th-chat, .th-dock, .th-hud, .th-tap, .th-confirm',
  ));

  // Touch taps are detected from pointer events rather than the browser's synthesized
  // `click`: mobile browsers differ in whether/when a second fast tap produces a click
  // (some swallow or delay it), which made double-tap flaky depending on what the first
  // tap had just changed on screen. A tap = down → up within 400 ms without moving more
  // than a finger-width. The synthesized click that follows is ignored for a moment so
  // nothing runs twice. Mouse/pen keep using click.
  let touchTap = null;
  let suppressClickUntil = 0;

  // —— Hold for 2× ——
  // Pressing and holding on the picture (finger or left mouse button) plays at 2× until
  // released, like YouTube. Off in a theatre: the room plays at the host's pace. The
  // rate is never saved — release puts back the viewer's chosen speed.
  const HOLD_MS = 500;
  const HOLD_RATE = 2;
  let holdTimer = 0;
  let holdPointer = null;  // { id, x, y } while a press might become a hold
  let holding = false;
  const startHold = () => {
    holdTimer = 0;
    if (destroyed || v.paused || v.ended || !panel.hidden) { holdPointer = null; return; }
    holding = true;
    // The press is no longer a tap / click / double-tap.
    touchTap = null;
    lastTapAt = 0;
    clearTimeout(tapTimer);
    try { v.playbackRate = Math.max(HOLD_RATE, playbackSpeed); } catch { /* ignore */ }
    holdBadge.classList.add('is-on');
    hideControlsNow();
  };
  const endHold = () => {
    clearTimeout(holdTimer);
    holdTimer = 0;
    holdPointer = null;
    if (!holding) return;
    holding = false;
    suppressClickUntil = Date.now() + 600;
    try { v.playbackRate = playbackSpeed; } catch { /* ignore */ }
    holdBadge.classList.remove('is-on');
  };
  const onHoldPointerDown = (e) => {
    if (party || holding || isControlTarget(e.target)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    endHold();
    holdPointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    holdTimer = setTimeout(startHold, HOLD_MS);
  };
  const onHoldPointerMove = (e) => {
    // A press that wanders off is a swipe/drag, not a hold.
    if (!holdPointer || holding || e.pointerId !== holdPointer.id) return;
    if (Math.hypot(e.clientX - holdPointer.x, e.clientY - holdPointer.y) > 24) endHold();
  };
  const onHoldPointerEnd = (e) => {
    if (holdPointer && e.pointerId === holdPointer.id) endHold();
  };
  if (!party) {
    shell.addEventListener('pointerdown', onHoldPointerDown, { passive: true, capture: true });
    shell.addEventListener('pointermove', onHoldPointerMove, { passive: true, capture: true });
    shell.addEventListener('pointerup', onHoldPointerEnd, { passive: true, capture: true });
    shell.addEventListener('pointercancel', onHoldPointerEnd, { passive: true, capture: true });
    // A long press must not open the browser's "Save video / Copy" menu.
    shell.addEventListener('contextmenu', (e) => {
      if ((holdPointer || holding) && !isControlTarget(e.target)) e.preventDefault();
    });
    // Losing the window mid-hold (app switch, alt-tab) never leaves it stuck at 2×.
    window.addEventListener('blur', endHold);
    v.addEventListener('pause', endHold);
  }

  // What the Activity dashboard shows for this player: sent with each presence ping.
  window.__cwPlayerReport = () => {
    if (destroyed) return null;
    let bitrate = 0;
    try {
      if (usingPackage && shakaPlayer) bitrate = Number(shakaPlayer.getStats()?.streamBandwidth) || 0;
      else if (hls && hls.levels?.[hls.currentLevel]) bitrate = Number(hls.levels[hls.currentLevel].bitrate) || 0;
    } catch { /* stats are optional */ }
    let buffer = 0;
    try {
      for (let i = 0; i < v.buffered.length; i += 1) {
        if (v.buffered.start(i) <= v.currentTime + 0.5 && v.buffered.end(i) >= v.currentTime) buffer = v.buffered.end(i) - v.currentTime;
      }
    } catch { /* ignore */ }
    let dropped = 0;
    try { dropped = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality().droppedVideoFrames : 0; } catch { /* ignore */ }
    const audio = trackInfo.audio.find((t) => t.index === selectedAudio);
    const sub = (trackInfo.subtitles || []).find((t) => t.index === selectedSub);
    return {
      itemId: item.id,
      paused: v.paused,
      speed: v.playbackRate || 1,
      position: mediaTime(),
      duration: totalDuration(),
      width: v.videoWidth || 0,
      height: v.videoHeight || 0,
      bitrate,
      buffer: Math.round(buffer),
      dropped,
      audio: audio?.label || '',
      subtitle: selectedSub >= 0 ? (sub?.label || 'On') : '',
      mode: usingPackage ? 'package' : (usingHls ? 'transcode' : 'direct'),
      fullscreen: realFs() || shell.classList.contains('nf-player--fs'),
      screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    };
  };

  const onTouchPointerDown = (e) => {
    if (e.pointerType !== 'touch' || isControlTarget(e.target)) { touchTap = null; return; }
    touchTap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onTouchPointerUp = (e) => {
    if (e.pointerType !== 'touch' || !touchTap || e.pointerId !== touchTap.id) return;
    const tap = touchTap;
    touchTap = null;
    if (performance.now() - tap.t > 400) return;
    if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 24) return;
    if (isControlTarget(e.target)) return;
    suppressClickUntil = Date.now() + 600;
    handleSurfaceTap(e);
  };
  shell.addEventListener('pointerdown', onTouchPointerDown, { passive: true, capture: true });
  shell.addEventListener('pointerup', onTouchPointerUp, { passive: true, capture: true });
  shell.addEventListener('pointercancel', () => { touchTap = null; }, { passive: true, capture: true });

  const onSurfaceClick = (e) => {
    // Touch taps were already handled from pointer events; drop the synthesized click.
    if (Date.now() < suppressClickUntil) return;
    handleSurfaceTap(e);
  };

  tapLayer.addEventListener('click', onSurfaceClick);

  overlay.addEventListener('click', (e) => {
    // Ignore clicks on real controls; empty gradient areas fall through via pointer-events.
    if (isControlTarget(e.target)) return;
    onSurfaceClick(e);
  });

  // Phones fire a synthesized mousemove with every tap, which brought the controls up on
  // the first tap of a double-tap skip. Only a real mouse moving wakes them.
  shell.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') showControls(); });
  syncMuteIcon();
  v.addEventListener('volumechange', syncMuteIcon);

  const hideSeekPreview = () => {
    seekPreview.hidden = true;
    seekCursor.hidden = true;
  };

  const SEEK_FRAME_BUCKET = 2;
  let lastLivePreviewUrl = '';
  let livePreviewToken = 0;
  let lastSeekTarget = -1;

  // The box takes the shape of the film (letterbox already cropped server-side).
  const setSeekThumbAspect = (w, h) => {
    if (w > 0 && h > 0) seekThumb.style.aspectRatio = `${w} / ${h}`;
  };

  const loadSeekSheet = (n) => {
    const sheet = seekSprite?.sheets[n];
    if (!sheet || sheet.image) return;
    const img = new Image();
    sheet.image = img;
    img.onload = () => {
      sheet.loaded = true;
      if (destroyed || seekPreview.hidden || lastSeekTarget < 0) return;
      applySpriteFrame(lastSeekTarget);
    };
    img.onerror = () => { sheet.image = null; };
    img.src = sheet.url;
  };

  const applySpriteFrame = (targetSec) => {
    if (!seekSprite) return false;
    const {
      interval, columns, rows, tileWidth, tileHeight, count, sheets,
    } = seekSprite;
    const idx = Math.min(count - 1, Math.max(0, Math.floor(Math.max(0, targetSec) / interval)));
    const perSheet = columns * rows;
    const sheet = sheets[Math.floor(idx / perSheet)];
    if (!sheet) return false;
    if (!sheet.loaded) {
      loadSeekSheet(Math.floor(idx / perSheet));
      return false;
    }
    const local = idx % perSheet;
    const col = local % columns;
    const row = Math.floor(local / columns);
    setSeekThumbAspect(tileWidth, tileHeight);
    const scale = (seekThumb.clientWidth || tileWidth) / tileWidth;
    seekThumb.style.backgroundImage = `url("${sheet.url}")`;
    seekThumb.style.backgroundSize = `${sheet.image.naturalWidth * scale}px ${sheet.image.naturalHeight * scale}px`;
    seekThumb.style.backgroundPosition = `-${col * tileWidth * scale}px -${row * tileHeight * scale}px`;
    seekPreview.classList.add('is-ready');
    return true;
  };

  // Exact frame for the spot, only while that stretch of the storyboard isn't built yet.
  const loadLiveFrame = (targetSec) => {
    const bucket = Math.floor(Math.max(0, targetSec) / SEEK_FRAME_BUCKET) * SEEK_FRAME_BUCKET;
    const url = `/seek-preview/${item.id}/frame.jpg?t=${bucket}`;
    if (url === lastLivePreviewUrl) return;
    lastLivePreviewUrl = url;
    const token = ++livePreviewToken;
    const img = new Image();
    img.onload = () => {
      if (destroyed || token !== livePreviewToken) return;
      if (applySpriteFrame(lastSeekTarget)) return;
      setSeekThumbAspect(img.naturalWidth, img.naturalHeight);
      seekThumb.style.backgroundImage = `url("${url}")`;
      seekThumb.style.backgroundSize = 'cover';
      seekThumb.style.backgroundPosition = 'center';
      seekPreview.classList.add('is-ready');
    };
    img.src = url;
  };

  const updateSeekPreview = (pointer) => {
    const width = progress.offsetWidth;
    if (width <= 0) return 0;
    const ratio = ratioAlong(progress, pointer);
    const dur = totalDuration();
    const target = dur > 0 ? ratio * dur : 0;
    const x = ratio * width;
    lastSeekTarget = target;

    seekTimeEl.textContent = formatPlayerTime(target);
    seekCursor.style.left = `${x}px`;
    seekCursor.hidden = false;

    if (seekSprite && !seekSprite.warmed) {
      // First scrub: fetch the rest of the storyboard so the whole bar is instant.
      seekSprite.warmed = true;
      seekSprite.sheets.forEach((_, n) => loadSeekSheet(n));
    }

    seekPreview.hidden = false;
    const previewWidth = seekPreview.offsetWidth || 240;
    const pad = previewWidth / 2 + 4;
    const previewX = Math.min(width - pad, Math.max(pad, x));
    seekPreview.style.left = `${previewX}px`;

    if (dur > 0) {
      if (!applySpriteFrame(target)) {
        clearTimeout(seekPreviewTimer);
        seekPreviewTimer = setTimeout(() => loadLiveFrame(target), 50);
      }
    }
    return target;
  };

  const attachSeekSprite = (meta) => {
    if (!meta?.ready || !Array.isArray(meta.sheets) || !meta.sheets.length) return;
    const prev = seekSprite;
    seekSprite = {
      interval: Number(meta.interval) || 10,
      columns: Number(meta.columns) || 10,
      rows: Number(meta.rows) || 10,
      tileWidth: Number(meta.tileWidth) || 320,
      tileHeight: Number(meta.tileHeight) || 180,
      count: Number(meta.count) || 1,
      // Keep sheets already fetched when a poll adds newly built ones.
      sheets: meta.sheets.map((url) => prev?.sheets.find((s) => s.url === url) || { url, image: null, loaded: false }),
      warmed: false,
    };
    setSeekThumbAspect(seekSprite.tileWidth, seekSprite.tileHeight);
    // The sheet around the resume point, so the first hover is already there.
    const idx = Math.floor((v.currentTime || 0) / seekSprite.interval);
    loadSeekSheet(Math.min(seekSprite.sheets.length - 1, Math.floor(idx / (seekSprite.columns * seekSprite.rows))));
    if (prev?.warmed) {
      seekSprite.warmed = true;
      seekSprite.sheets.forEach((_, n) => loadSeekSheet(n));
    }
  };

  const warmSeekSprite = () => {
    const poll = () => {
      if (destroyed) return;
      fetch(`/seek-preview/${item.id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((meta) => {
          if (destroyed || !meta) return;
          if (meta.ready) attachSeekSprite(meta);
          // Sheets land one at a time while it builds; pick each up as it appears.
          if (meta.generating) seekSpritePoll = setTimeout(poll, meta.ready ? 5000 : 2500);
        })
        .catch(() => {
          if (!destroyed) seekSpritePoll = setTimeout(poll, 4000);
        });
    };
    poll();
  };

  const previewSeekRatio = (pointer) => {
    const ratio = ratioAlong(progress, pointer);
    const dur = totalDuration();
    const target = dur > 0 ? ratio * dur : 0;
    playedBar.style.width = `${ratio * 100}%`;
    knob.style.left = `${ratio * 100}%`;
    currentEl.textContent = formatPlayerTime(target);
    updateSeekPreview(pointer);
    return target;
  };

  let pendingSeek = null;
  progress.addEventListener('pointerenter', (e) => {
    if (locked) { showControls(); return; }
    hoveringProgress = true;
    showControls();
    if (!seeking) updateSeekPreview(e);
  });
  progress.addEventListener('pointerleave', () => {
    if (seeking) return;
    hoveringProgress = false;
    hideSeekPreview();
    showControls();
  });
  progress.addEventListener('pointermove', (e) => {
    if (locked) return;
    if (seeking) {
      pendingSeek = previewSeekRatio(e);
      return;
    }
    hoveringProgress = true;
    updateSeekPreview(e);
    showControls();
  });
  progress.addEventListener('pointerdown', (e) => {
    if (locked) { lockedHint(); showControls(); return; }
    seeking = true;
    hoveringProgress = true;
    progress.setPointerCapture(e.pointerId);
    pendingSeek = previewSeekRatio(e);
    showControls();
  });
  progress.addEventListener('pointerup', (e) => {
    if (!seeking) return;
    seeking = false;
    pendingSeek = previewSeekRatio(e);
    seekToMediaTime(pendingSeek);
    pendingSeek = null;
    const rect = progress.getBoundingClientRect();
    const over = e.pointerType !== 'touch'
      && e.clientX >= rect.left && e.clientX <= rect.right
      && e.clientY >= rect.top - 12 && e.clientY <= rect.bottom + 12;
    hoveringProgress = over;
    if (!hoveringProgress) hideSeekPreview();
    showControls();
  });
  progress.addEventListener('pointercancel', () => {
    seeking = false;
    pendingSeek = null;
    hoveringProgress = false;
    hideSeekPreview();
    updateProgress();
  });

  const onTimeUpdate = () => {
    const now = mediaTime();
    const settled = !seeking && !seekRestarting && !audioSwitching && !destroyed;
    if (settled && lastGoodTime - now > MAX_BACKWARD_DRIFT) {
      // The stream restarted behind us — pull playback back to where the viewer was
      // instead of letting them lose everything since the last seek. Rate-limited so
      // a correction that cannot land does not spin.
      if (Date.now() - positionGuardAt > 1000) {
        positionGuardAt = Date.now();
        restorePosition(lastGoodTime);
      }
      return;
    }
    if (now > lastGoodTime || !settled) lastGoodTime = Math.max(0, now);
    updateProgress();
  };
  v.addEventListener('timeupdate', onTimeUpdate);
  // Heartbeat the resume point. 15s keeps the worst-case loss to a few seconds of
  // rewatching without hammering the server for every viewer.
  progressTimer = setInterval(() => {
    if (!destroyed && !v.paused && !seekRestarting) saveProgress();
  }, 15000);
  v.addEventListener('pause', () => { if (!destroyed) saveProgress(); });
  // Stall watchdog. A player that is meant to be playing but whose clock has not moved
  // for 20 s (a request that hung without erroring, a decoder that wedged after a long
  // session) never recovers by itself - reload the stream at the same spot instead of
  // leaving the viewer staring at a frozen frame. Hidden tabs are skipped: browsers
  // legitimately stop playback there.
  let stallLastPos = -1;
  let stallSince = 0;
  let stallRecoveredAt = 0;
  let stallRecoverAt = -1;      // position a watchdog reload is trying to get back to
  stallTimer = setInterval(() => {
    const now = Date.now();
    // A reload that itself never gets going (request hung, player never reached play)
    // leaves the video paused/restarting, which the checks below would treat as the
    // viewer's choice. Keep retrying until playback moves past the stall point.
    if (stallRecoverAt >= 0 && !destroyed && document.visibilityState === 'visible') {
      if (mediaTime() > stallRecoverAt + 1 && !v.paused) {
        stallRecoverAt = -1;
      } else if (now - stallRecoveredAt > 30000) {
        stallRecoveredAt = now;
        console.warn('Stall recovery did not take; retrying at', Math.round(stallRecoverAt), 's');
        lastGoodTime = stallRecoverAt;
        if (usingPackage && currentMasterUrl) { seekRestarting = true; attachPackage(currentMasterUrl, selectedAudio, stallRecoverAt); }
        else if (usingHls) { seekRestarting = true; attachHls(selectedAudio, stallRecoverAt); }
        return;
      }
    }
    if (destroyed || v.paused || v.ended || seeking || seekRestarting || audioSwitching
      || document.visibilityState !== 'visible') {
      stallSince = 0;
      return;
    }
    const pos = mediaTime();
    if (Math.abs(pos - stallLastPos) > 0.25) {
      stallLastPos = pos;
      stallSince = now;
      return;
    }
    if (!stallSince) { stallSince = now; return; }
    if (now - stallSince < 20000 || now - stallRecoveredAt < 30000) return;
    stallRecoveredAt = now;
    stallSince = now;
    const at = Math.max(lastGoodTime, pos);
    console.warn('Playback stalled at', Math.round(at), 's - reloading stream');
    showPlayerToast('Playback stalled — reconnecting…');
    // Pin the resume point and mark the reload as a restart so the backward-drift guard
    // does not yank playback to an older position while the new stream starts at 0.
    lastGoodTime = at;
    stallRecoverAt = at;
    if (usingPackage && currentMasterUrl) { seekRestarting = true; attachPackage(currentMasterUrl, selectedAudio, at); }
    else if (usingHls) { seekRestarting = true; attachHls(selectedAudio, at); }
    else {
      v.addEventListener('loadedmetadata', () => {
        try { v.currentTime = at; } catch { /* ignore */ }
        v.play().catch(() => {});
      }, { once: true });
      try { v.load(); } catch { /* ignore */ }
    }
  }, 5000);
  v.addEventListener('ended', () => { if (!destroyed) saveProgress(); });
  // Series: hand over to the next episode once this one finishes (solo play only —
  // a theatre host drives its own room).
  v.addEventListener('ended', () => {
    if (destroyed || party || typeof opts.onEnded !== 'function' || autoNextCancelled) return;
    destroy({ handover: true });
    opts.onEnded();
  });

  // —— YouTube-style view: count after ~30s of real playback, not on open ——
  let viewSent = false;
  let watchedSecs = 0;
  let lastTickMs = 0;
  const applyStats = (stats) => {
    if (!stats || typeof stats.views !== 'number') return;
    const patch = { views: stats.views, likes: stats.likes, dislikes: stats.dislikes, myVote: stats.myVote };
    Object.assign(item, patch);
    const idx = mediaItems.findIndex((x) => x.id === item.id);
    if (idx >= 0) Object.assign(mediaItems[idx], patch);
    const bar = document.querySelector(`.tile[data-item-id="${item.id}"] .engagement`);
    if (bar) updateEngagementUI(bar, item);
  };
  const sendView = () => {
    if (viewSent) return;
    viewSent = true;
    fetch(`/api/media/${item.id}/view`, { method: 'POST', keepalive: true })
      .then((r) => (r.ok ? r.json() : null))
      .then(applyStats)
      .catch(() => {});
  };
  v.addEventListener('timeupdate', () => {
    if (destroyed) return;
    const now = Date.now();
    // Sum only continuous playback gaps, so pauses and seeks don't count as watching.
    if (!v.paused && lastTickMs && now - lastTickMs < 2000) watchedSecs += (now - lastTickMs) / 1000;
    lastTickMs = now;
    if (viewSent) return;
    const dur = totalDuration();
    if (watchedSecs >= 30 || (dur > 0 && dur < 35 && watchedSecs >= dur * 0.8)) sendView();
  });
  v.addEventListener('ended', () => { if (!destroyed && watchedSecs >= 5) sendView(); });

  // —— End credits: ask for a rating, suggest what to watch next, and auto-play it ——
  // A film (or a series finale) rolls into the best genre match; an episode with a
  // successor rolls into that episode. Solo play only — a theatre host drives its room.
  const isMovie = item.source === 'folder' && String(item.mime || '').startsWith('video/');
  const nextEpisode = typeof opts.onEnded === 'function' ? opts.upNext || null : null;
  const AUTO_NEXT_SECS = 10;
  let creditsShown = false;
  let suggestionsPromise = null;
  let autoNext = null; // set while the countdown runs; calling it plays the pick now
  let autoNextCancelled = false; // viewer hit Watch credits / ✕ — stay on this title
  let expandCreditsPanel = null; // re-opens the panel after it was minimised
  const fetchSuggestions = () => {
    if (!suggestionsPromise) {
      suggestionsPromise = fetch(`/api/media/${item.id}/suggestions`)
        .then((r) => (r.ok ? r.json() : { suggestions: [] }))
        .catch(() => ({ suggestions: [] }));
    }
    return suggestionsPromise;
  };
  const playSuggestion = (s) => {
    if (s.episode) { destroy({ handover: true }); opts.onEnded(); return; }
    const group = s.seriesKey ? seriesGroupFor(s.seriesKey) : null;
    const next = group ? nextUpEpisode(group) : mediaItems.find((x) => x.id === s.id);
    if (!next) return;
    destroy({ handover: true });
    showPlayerToast(`Now playing: ${s.movieTitle}`, { ms: 4000 });
    if (group) playEpisode(group, next);
    else inlinePlayer(next);
  };
  const showCreditsPanel = async () => {
    if (creditsShown || destroyed || party || !isMovie) return;
    creditsShown = true;
    const picks = nextEpisode
      ? [{ episode: true, id: nextEpisode.item.id, movieTitle: nextEpisode.label }]
      : ((await fetchSuggestions()).suggestions || []).filter((s) => mediaItems.some((x) => x.id === s.id)).slice(0, 4);
    // Next episode: its own name / synopsis / still from the (disk-cached) show details.
    // Never hold the panel up for it — credits are short.
    let epInfo = null;
    if (nextEpisode) {
      const ser = nextEpisode.item.series || {};
      const show = await Promise.race([
        fetchSeriesInfo({ key: ser.key }).catch(() => null),
        new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
      ]);
      epInfo = (show?.seasons?.[ser.season]?.episodes || []).find((e) => e.number === ser.episode) || null;
    }
    if (destroyed || shell.querySelector('.nf-upnext')) return;
    const panel = document.createElement('div');
    panel.className = 'nf-upnext';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Up next');
    // Rating is asked once per title: for a show, only after its last episode.
    const rated = !!nextEpisode || item.myVote === 'like' || item.myVote === 'dislike';
    // Everything the hero shows is already in the library payload — no extra fetch.
    const facts = (s) => {
      const m = (s.episode ? nextEpisode.item : mediaItems.find((x) => x.id === s.id)) || {};
      const backdrop = m.hasBackdrop ? `/backdrop/${m.id}${m.thumbVersion ? `?v=${encodeURIComponent(m.thumbVersion)}` : ''}`
        : (m.seriesBackdrop && m.series?.key ? `/backdrop/series/${encodeURIComponent(m.series.key)}` : '');
      const meta = [];
      if (s.episode) {
        meta.push(nextEpisode.code || '');
        if (epInfo?.name) meta.push(nextEpisode.title || '');
        meta.push(epInfo?.runtimeLabel || '');
      } else {
        if (s.year || m.year) meta.push(String(s.year || m.year));
        meta.push(s.seriesKey ? 'Series' : (m.runtimeLabel || ''));
        if (!s.seriesKey && m.id) meta.push(languageLabel(m));
        if (certLabel(m.certification)) meta.push(certLabel(m.certification));
        meta.push(...(s.match?.length ? s.match : (m.genres || [])).slice(0, 2));
      }
      return {
        backdrop: (s.episode && epInfo?.still) || backdrop,
        poster: `/thumb/${s.id}`,
        title: s.episode ? (epInfo?.name || nextEpisode.title || s.movieTitle) : s.movieTitle,
        meta: meta.filter(Boolean),
        rating: !s.episode && Number(m.rating) > 0 ? Number(m.rating).toFixed(1) : '',
        overview: s.episode ? (epInfo?.overview || '') : (m.overview || ''),
      };
    };
    const lead = picks.length ? facts(picks[0]) : null;
    const eyebrow = nextEpisode ? 'Next episode' : 'Up next';
    const thumbIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>';
    const playIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg>';
    const playLabel = `${playIcon}<span class="nf-upnext-play-text">Play now</span>`;
    const more = picks.slice(1).map((s, i) => {
      const f = facts(s);
      return `
        <button type="button" class="nf-upnext-more-card" data-idx="${i + 1}" style="--i:${i}" aria-label="Play ${escapeHtml(f.title)}">
          <span class="nf-upnext-more-art"><img src="${f.backdrop || f.poster}" alt="">${playIcon}</span>
          <span class="nf-upnext-more-name">${escapeHtml(f.title)}</span>
          <span class="nf-upnext-more-meta">${escapeHtml(f.meta.slice(0, 2).join(' · '))}</span>
        </button>`;
    }).join('');
    panel.innerHTML = `
      ${lead ? `<div class="nf-upnext-glow" style="background-image:url('${lead.backdrop || lead.poster}')"></div>` : ''}
      <div class="nf-upnext-body">
        <button type="button" class="nf-upnext-close" aria-label="Dismiss">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
        ${lead ? `
        <button type="button" class="nf-upnext-mini" aria-label="Show what's next">
          <img src="${lead.poster}" alt="">
          <span class="nf-upnext-mini-text"><small>${eyebrow}</small><b>${escapeHtml(lead.title)}</b></span>
          <span class="nf-upnext-mini-play">${playIcon}</span>
        </button>
        <div class="nf-upnext-hero${lead.backdrop ? ' has-backdrop' : ''}">
          <img class="nf-upnext-art" src="${lead.backdrop || lead.poster}" alt="">
          ${lead.backdrop ? '' : `<img class="nf-upnext-poster" src="${lead.poster}" alt="">`}
          <div class="nf-upnext-info">
            <span class="nf-upnext-eyebrow"><i></i><span class="nf-upnext-count">${eyebrow}</span></span>
            <h3 class="nf-upnext-title">${escapeHtml(lead.title)}</h3>
            <p class="nf-upnext-meta">${lead.rating ? `<span class="nf-upnext-score">★ ${lead.rating}</span>` : ''}${lead.meta.map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</p>
            ${lead.overview ? `<p class="nf-upnext-overview">${escapeHtml(lead.overview)}</p>` : ''}
            <div class="nf-upnext-actions">
              <button type="button" class="nf-upnext-play" data-idx="0">
                <span class="nf-upnext-play-label">${playLabel}</span>
                <span class="nf-upnext-play-label is-fill" aria-hidden="true">${playLabel}</span>
              </button>
              <button type="button" class="nf-upnext-cancel">Watch credits</button>
            </div>
          </div>
        </div>` : ''}
        ${more ? `<div class="nf-upnext-more"><span class="nf-upnext-more-head">More like this</span><div class="nf-upnext-more-row">${more}</div></div>` : ''}
        <div class="nf-upnext-rate" ${rated ? 'hidden' : ''}>
          <span class="nf-upnext-question">Enjoyed ${escapeHtml(item.series?.title || item.movieTitle || item.name)}?</span>
          <button type="button" class="nf-upnext-vote" data-vote="like" aria-label="Like">${thumbIcon}</button>
          <button type="button" class="nf-upnext-vote is-down" data-vote="dislike" aria-label="Dislike">${thumbIcon}</button>
        </div>
      </div>`;
    panel.addEventListener('click', (e) => e.stopPropagation());
    // Netflix-style countdown into the first pick, drawn as the Play button filling up.
    // It holds while the viewer has the film paused; "Watch credits" / ✕ cancels it.
    let countdown = null;
    const playBtn = panel.querySelector('.nf-upnext-play');
    const count = panel.querySelector('.nf-upnext-count');
    const setFill = (p) => playBtn?.style.setProperty('--p', `${(Math.min(1, Math.max(0, p)) * 100).toFixed(3)}%`);
    let fillRaf = 0;
    const stopCountdown = () => {
      clearInterval(countdown);
      cancelAnimationFrame(fillRaf);
      fillRaf = 0;
      countdown = null;
      autoNext = null;
      panel.classList.remove('is-counting');
      if (count) count.textContent = eyebrow;
      setFill(0);
    };
    const minimise = () => { stopCountdown(); panel.classList.add('is-min'); };
    expandCreditsPanel = () => panel.classList.remove('is-min');
    if (lead) {
      let elapsed = 0;
      let lastTick = Date.now();
      panel.classList.add('is-counting');
      autoNext = () => { stopCountdown(); playSuggestion(picks[0]); };
      const paint = () => {
        const left = Math.max(1, Math.ceil(AUTO_NEXT_SECS - elapsed));
        count.textContent = `${eyebrow} in ${left}`;
      };
      // The fill is painted every display frame, interpolating past the last 100ms tick;
      // the interval below stays the source of truth (rAF stalls in background tabs).
      const paintFill = () => {
        const running = !v.paused || v.ended;
        const live = elapsed + (running ? (Date.now() - lastTick) / 1000 : 0);
        setFill(live / AUTO_NEXT_SECS);
        fillRaf = requestAnimationFrame(paintFill);
      };
      paint();
      paintFill();
      countdown = setInterval(() => {
        if (destroyed || !panel.isConnected) { clearInterval(countdown); cancelAnimationFrame(fillRaf); autoNext = null; return; }
        const now = Date.now();
        if (!v.paused || v.ended) elapsed += (now - lastTick) / 1000;
        lastTick = now;
        if (elapsed >= AUTO_NEXT_SECS) autoNext();
        else paint();
      }, 100);
      panel.querySelector('.nf-upnext-cancel').addEventListener('click', () => { autoNextCancelled = true; minimise(); });
      panel.querySelector('.nf-upnext-mini').addEventListener('click', () => expandCreditsPanel());
    }
    panel.querySelector('.nf-upnext-close').addEventListener('click', () => {
      autoNextCancelled = true;
      stopCountdown();
      expandCreditsPanel = null;
      panel.classList.add('is-leaving');
      setTimeout(() => panel.remove(), 260);
    });
    panel.querySelectorAll('.nf-upnext-vote').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rateRow = panel.querySelector('.nf-upnext-rate');
        btn.classList.add('is-picked');
        rateRow?.classList.add('is-done');
        const q = rateRow?.querySelector('.nf-upnext-question');
        if (q) q.textContent = 'Thanks for rating!';
        try {
          const r = await fetch(`/api/media/${item.id}/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ vote: btn.dataset.vote }),
          });
          if (r.ok) applyStats(await r.json());
        } catch { /* best effort */ }
      });
    });
    panel.querySelectorAll('.nf-upnext-play, .nf-upnext-more-card').forEach((cardBtn) => {
      cardBtn.addEventListener('click', () => {
        stopCountdown();
        playSuggestion(picks[Number(cardBtn.dataset.idx)]);
      });
    });
    shell.append(panel);
  };
  // Inside the credits window only: near the true runtime's end. A live-transcode
  // stream fires 'ended' whenever playback catches up to the not-yet-encoded part
  // (even minutes into the film), so 'ended' alone must never open the panel.
  const inCreditsWindow = () => {
    const dur = totalDuration();
    if (!dur || dur < 600) return false;
    const remaining = dur - mediaTime();
    return remaining > -30 && remaining <= Math.min(180, Math.max(40, dur * 0.05));
  };
  v.addEventListener('timeupdate', () => {
    if (creditsShown || destroyed || party || !isMovie) return;
    if (inCreditsWindow()) showCreditsPanel();
  });
  v.addEventListener('ended', () => {
    if (destroyed || !isMovie || party || !inCreditsWindow()) return;
    // Credits ran out mid-countdown: don't sit on a black frame, roll on now.
    // Credits were being watched: bring the picks back instead of a dead black frame.
    if (autoNext) autoNext();
    else if (expandCreditsPanel) expandCreditsPanel();
    else showCreditsPanel();
  });

  v.addEventListener('loadedmetadata', updateProgress);
  v.addEventListener('durationchange', updateProgress);
  v.addEventListener('progress', updateProgress);
  // A skip can briefly pause/restart the stream (reattaching past the transcoded part);
  // that is not the viewer pausing, so it doesn't raise the chrome.
  const showUnlessSkipping = () => { if (Date.now() >= skipQuietUntil) showControls(); };
  v.addEventListener('play', () => { syncPlayIcon(); showUnlessSkipping(); syncMediaKeys(); });
  v.addEventListener('pause', () => { syncPlayIcon(); showUnlessSkipping(); syncMediaKeys(); });
  setupMediaKeys();
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  v.addEventListener('webkitbeginfullscreen', onFsChange);
  v.addEventListener('webkitendfullscreen', onFsChange);
  document.addEventListener('keydown', onKey);
  window.addEventListener('beforeunload', onBeforeUnload);
  window.addEventListener('popstate', onPopState);
  window.visualViewport?.addEventListener('resize', onVvChange);
  window.visualViewport?.addEventListener('scroll', onVvChange);

  // Phones/tablets: size the player to the visual viewport (keeps our custom controls).
  if (isAppleTouchDevice() || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) {
    enableMobilePlayerLayout(shell);
  }
  syncOrientation();
  window.addEventListener('orientationchange', onVvChange);
  window.addEventListener('resize', onVvChange);
  if (realFs()) {
    // Chained episode: the previous one left the screen fullscreen for us.
    wasRealFs = true;
    autoFs = phone;
  } else {
    // Still inside the tap that opened the player.
    tryAutoFullscreen();
  }

  const loadTrackInfo = () =>
    fetch(`/hls/${item.id}/info`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return null;
        trackInfo = {
          audio: Array.isArray(data.audio) ? data.audio : [],
          subtitles: Array.isArray(data.subtitles) ? data.subtitles : [],
          duration: Number(data.duration) || 0,
        };
        packageReady = Boolean(data.packageReady);
        canAddSubtitles = data.canAddSubtitles !== false;
        if (trackInfo.duration > 0) knownDuration = trackInfo.duration;
        if (selectedAudio < 0 && trackInfo.audio.length) selectedAudio = trackInfo.audio[0].index;
        // Admin-set default language for this film (e.g. Telugu on a Telugu-Hindi release).
        if (Number.isFinite(Number(data.defaultAudio)) && trackInfo.audio.some((a) => a.index === Number(data.defaultAudio))) {
          trackInfo.defaultAudio = Number(data.defaultAudio);
          trackInfo.defaultAudioAdmin = Boolean(data.defaultAudioAdmin);
          selectedAudio = trackInfo.defaultAudio;
        }
        // The viewer's own saved languages (from any earlier title or episode).
        if (trackInfo.audio.some((a) => a.index === data.preferredAudio)) trackInfo.preferredAudio = data.preferredAudio;
        const ds = data.defaultSubtitle;
        if (ds === -1 || trackInfo.subtitles.some((s) => s.index === ds)) trackInfo.preferredSub = ds;
        updateProgress();
        rebuildTrackLists();
        if (!packageReady && (data.packageStatus === 'pending' || data.packageStatus === 'processing')) {
          const pct = Number(data.packageProgress) || 0;
          showPlayerToast(
            pct > 0 ? `Optimizing playback… ${pct}%` : 'Optimizing playback in background…',
            { ms: 4000 },
          );
        }
        return data;
      })
      .catch(() => null);

  const setupPlayer = async () => {
    const [info, saved] = await Promise.all([loadTrackInfo(), loadResumePoint()]);
    if (destroyed) return;
    resumeFrom = saved.position;
    if (party && typeof party.startAt === 'function') {
      // The room's clock wins over this viewer's own resume point.
      const at = Number(party.startAt());
      resumeFrom = Number.isFinite(at) && at > 0 ? at : 0;
      // ...and the host's audio / subtitle choice wins over this viewer's saved one.
      const pa = party.startAudio ? party.startAudio() : null;
      const ps = party.startSub ? party.startSub() : null;
      if (pa != null && trackInfo.audio.some((a) => a.index === pa)) selectedAudio = pa;
      if (ps != null && (ps === -1 || trackInfo.subtitles.some((su) => su.index === ps))) selectedSub = ps;
    }
    // Restore the viewer's last audio / subtitle choice for this movie, if still valid.
    // An admin default beats a saved choice that merely equals the file's own first
    // track (viewers who never touched the audio menu were saved on it automatically).
    const nativeFirst = trackInfo.audio[0]?.index ?? 0;
    const passiveSave = trackInfo.defaultAudioAdmin && saved.audio === nativeFirst;
    if (saved.audio !== null && !passiveSave && trackInfo.audio.some((a) => a.index === saved.audio)) {
      selectedAudio = saved.audio;
    }
    if (saved.subtitle !== null
      && (saved.subtitle === -1 || trackInfo.subtitles.some((s) => s.index === saved.subtitle))) {
      selectedSub = saved.subtitle;
    }
    // A language the viewer chose stays theirs on every title until they pick another.
    // (In a watch party the host's choice still wins.)
    if (!party && trackInfo.preferredAudio !== undefined) selectedAudio = trackInfo.preferredAudio;
    if (!party && trackInfo.preferredSub !== undefined) selectedSub = trackInfo.preferredSub;
    if (resumeFrom > 0) {
      lastGoodTime = resumeFrom;
      if (!party) showPlayerToast(`Resuming from ${formatPlayerTime(resumeFrom)}`, { ms: 3500 });
    }

    if (info?.packageReady && info.masterUrl) {
      await attachPackage(info.masterUrl, selectedAudio || 0, resumeFrom);
      return;
    }

    const needsTrackSwitching = trackInfo.audio.length > 1 || trackInfo.subtitles.length > 0;
    if (browserPlayable && !needsTrackSwitching) {
      usingHls = false;
      usingPackage = false;
      streamOffset = 0;
      v.src = url;
      v.addEventListener('loadedmetadata', () => {
        if (!knownDuration && Number.isFinite(v.duration)) knownDuration = v.duration;
        if (resumeFrom > 0 && resumeFrom < (v.duration || Infinity)) {
          try { v.currentTime = resumeFrom; } catch { /* ignore */ }
        }
        updateProgress();
      }, { once: true });
      autoPlay();
      rebuildTrackLists();
      return;
    }

    // Multi-track or non-browser formats: live HLS until the CMAF package is ready.
    attachHls(selectedAudio || 0, resumeFrom);
  };

  if (party?.onReady) {
    party.onReady({
      video: v,
      item,
      mediaTime,
      totalDuration,
      isTransient: () => seekRestarting || audioSwitching || seeking,
      isReady: () => v.readyState >= 2 && totalDuration() > 0,
      seekTo: (abs) => seekToMediaTime(abs, { silent: true }),
      play: () => v.play(),
      pause: () => { try { v.pause(); } catch { /* ignore */ } },
      setRate: (rate) => setPlaybackSpeed(rate, { toast: false, persist: false, silent: true }),
      getRate: () => playbackSpeed,
      getAudio: () => selectedAudio,
      getSub: () => selectedSub,
      setAudio: (idx) => { if (idx != null && idx !== selectedAudio) switchAudioTrack(idx, { silent: true }); },
      setSub: (idx) => { if (idx != null && idx !== selectedSub) applySubtitle(idx, { silent: true }); },
      availableAudio: () => trackInfo.audio.map((t) => t.index),
      availableSubs: () => trackInfo.subtitles.map((t) => t.index),
      nudgeRate: (factor) => { try { v.playbackRate = playbackSpeed * factor; } catch { /* ignore */ } },
      showControls,
      destroy: () => destroy(),
      isDestroyed: () => destroyed,
    });
  }
  v.addEventListener('ended', () => { if (!destroyed) party?.onIntent?.({ type: 'ended', position: mediaTime() }); });

  setupPlayer();
  warmSeekSprite();
  showControls();
  backBtn.focus();

  return shell;
}

/* ——————————————————————————————————————————————————————————————
   Film info sheet
   Answers "what is this?" before anyone commits 90 minutes to a title they
   don't recognise. Synopsis and cast come from TMDB, IMDb/Rotten Tomatoes
   scores from OMDb; the server caches both, so this is a local read after the
   first viewer opens a title.
   —————————————————————————————————————————————————————————————— */

const infoCache = new Map();
let infoSheet = null;
let infoRequestToken = 0;

/** Only real films get an info sheet — a phone clip has nothing to look up. */
function hasMovieInfo(item) {
  return String(item.mime || '').startsWith('video/')
    && (Boolean(item.movieTitle) || item.thumbStyle === 'poster');
}

async function fetchMovieInfo(item, { refresh = false } = {}) {
  if (!refresh && infoCache.has(item.id)) return infoCache.get(item.id);
  // item.infoUrl: a film that isn't in the library yet (OTT releases).
  const res = await fetch(item.infoUrl || `/api/media/${item.id}/info`, refresh && !item.infoUrl ? { method: 'POST' } : undefined);
  if (!res.ok) throw new Error('Could not load details.');
  const data = await res.json();
  infoCache.set(item.id, data);
  return data;
}

function infoChip(label, value, className = '') {
  const chip = document.createElement('div');
  chip.className = `info-chip ${className}`.trim();
  const l = document.createElement('span');
  l.className = 'info-chip-label';
  l.textContent = label;
  const v = document.createElement('span');
  v.className = 'info-chip-value';
  v.textContent = value;
  chip.append(l, v);
  return chip;
}

const RATING_CLASS = {
  IMDb: 'is-imdb',
  'Rotten Tomatoes': 'is-tomato',
  Metacritic: 'is-metacritic',
  TMDB: 'is-tmdb',
};

/**
 * Release the page scroll lock. Kept separate from the dialog's own close event:
 * that event is queued as a task and does not always run promptly (a backgrounded
 * tab defers it), and a scroll lock that outlives its sheet leaves the whole
 * library unscrollable. Cheap and idempotent, so every close path calls it.
 */
function releaseInfoSheetLock(dlg) {
  document.body.classList.remove('info-sheet-open');
  if (dlg) dlg.classList.remove('is-dragging');
}

function closeInfoSheet(dlg) {
  releaseInfoSheetLock(dlg);
  dlg.close();
}

function buildInfoSheet() {
  const dlg = document.createElement('dialog');
  dlg.className = 'info-sheet';
  dlg.setAttribute('aria-label', 'Film details');
  dlg.innerHTML = `
    <div class="info-grabber" aria-hidden="true"></div>
    <div class="info-scroll" tabindex="-1">
      <div class="info-topbar">
        <span class="info-topbar-title"></span>
        <button type="button" class="info-close" aria-label="Close">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L8.94 10l-4.72 4.72a.75.75 0 1 0 1.06 1.06L10 11.06l4.72 4.72a.75.75 0 1 0 1.06-1.06L11.06 10l4.72-4.72a.75.75 0 0 0-1.06-1.06L10 8.94 5.28 4.22Z"/></svg>
        </button>
      </div>
      <div class="info-sentinel" aria-hidden="true"></div>
      <div class="info-hero">
        <div class="info-backdrop"></div>
        <div class="info-hero-fade" aria-hidden="true"></div>
        <div class="info-hero-body">
          <h2 class="info-title"></h2>
          <p class="info-tagline"></p>
          <p class="info-line"></p>
        </div>
      </div>
      <div class="info-body">
        <div class="info-ratings" role="list"></div>
        <div class="info-actions"></div>
        <div class="info-overview"></div>
        <div class="info-genres"></div>
        <section class="info-section info-episodes-section" hidden>
          <div class="info-episodes-head">
            <h3>Episodes</h3>
            <select class="info-season-select" aria-label="Season" hidden></select>
          </div>
          <div class="info-episodes" role="list"></div>
        </section>
        <section class="info-section info-cast-section" hidden>
          <h3>Cast</h3>
          <div class="info-cast" role="list"></div>
        </section>
        <section class="info-section info-facts-section">
          <h3>Information</h3>
          <dl class="info-facts"></dl>
        </section>
        <div class="info-admin"></div>
      </div>
    </div>`;

  dlg.querySelector('.info-close').addEventListener('click', () => closeInfoSheet(dlg));
  // Tapping the dimmed area outside the card closes, matching every other sheet here.
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) closeInfoSheet(dlg);
  });
  // Esc closes without going through the helper, so release the lock here too.
  dlg.addEventListener('cancel', () => releaseInfoSheetLock(dlg));
  // Backstop for any close path that bypasses the helper.
  dlg.addEventListener('close', () => {
    releaseInfoSheetLock(dlg);
    // The inline transform is deliberately left in place: after a drag-dismiss it
    // holds the sheet off-screen while the exit transition fades it out. Clearing
    // it here would snap the sheet back into view mid-fade. openInfoSheet resets it.
  });

  // The bar is transparent over the artwork and frosts over once the hero has
  // scrolled past, so the close button is always reachable without ever sitting
  // on top of unreadable content.
  const sentinel = dlg.querySelector('.info-sentinel');
  new IntersectionObserver(([entry]) => {
    dlg.classList.toggle('is-stuck', !entry.isIntersecting);
  }, { root: dlg.querySelector('.info-scroll'), threshold: 0 }).observe(sentinel);

  attachSheetDrag(dlg);
  document.body.append(dlg);
  return dlg;
}

/**
 * Drag-down-to-dismiss for the phone layout. Only engages when the content is
 * already scrolled to the top, otherwise it would fight the scroller.
 *   phoneQuery: when the sheet is a bottom sheet (the gesture is off otherwise)
 *   scroll:     the sheet's scroller; null = whatever scrolls under the finger
 *   close:      runs once the sheet has slid off (the sheet's own close path)
 */
function attachSheetDrag(dlg, {
  phoneQuery = '(max-width: 640px)',
  scroll = dlg.querySelector('.info-scroll'),
  close = () => closeInfoSheet(dlg),
} = {}) {
  const isPhone = () => window.matchMedia(phoneQuery).matches;
  // Fields, sliders and video own their own drags.
  const HANDS_OFF = 'input, textarea, select, video, [contenteditable="true"]';

  // Touch events rather than pointer events, because the drag has to be able to
  // call preventDefault(): without it the scroller claims the gesture as soon as
  // the finger moves and fires pointercancel, killing the drag halfway down.
  let startY = 0;
  let startX = 0;
  let lastY = 0;
  let lastTime = 0;
  let velocity = 0;      // px per ms, positive downward
  let dy = 0;
  let watching = false;  // finger down at the top, intent not yet known
  let dragging = false;  // committed: we own the gesture
  let moved = false;
  let scrollers = [];    // what scrolls under the finger, measured when it lands

  // Measured once when the finger lands: reading layout on every touchmove forces
  // a reflow per frame, which is exactly what makes a drag feel sticky.
  let sheetHeight = 1;

  const offset = (px) => {
    dlg.style.transform = px ? `translate3d(0, ${px}px, 0)` : '';
    // Fades the scrim in step with the drag where ::backdrop inherits custom
    // properties; where it doesn't, the fallback keeps it at full strength.
    dlg.style.setProperty('--drag-progress', String(Math.min(1, px / sheetHeight)));
  };

  const reset = () => {
    watching = false;
    dragging = false;
    dlg.classList.remove('is-dragging');
  };

  // Every scrollable box between the finger and the sheet: at the top only if all of them are.
  const scrollersUnder = (target) => {
    if (scroll) return [scroll];
    const list = [];
    for (let n = target instanceof Element ? target : null; n && n !== dlg; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) list.push(n);
    }
    if (dlg.scrollHeight > dlg.clientHeight + 1) list.push(dlg);
    return list;
  };
  const atTop = () => scrollers.every((n) => n.scrollTop <= 0);

  dlg.addEventListener('touchstart', (e) => {
    if (!isPhone() || e.touches.length !== 1 || e.target.closest?.(HANDS_OFF)) { reset(); return; }
    const t = e.touches[0];
    startY = lastY = t.clientY;
    startX = t.clientX;
    lastTime = e.timeStamp;
    velocity = 0;
    dy = 0;
    moved = false;
    scrollers = scrollersUnder(e.target);
    // Only a finger starting at the very top can mean "dismiss"; anywhere else
    // down the page the gesture belongs to the scroller.
    watching = atTop();
    dragging = false;
    sheetHeight = dlg.getBoundingClientRect().height || 1;
    dlg.classList.remove('is-settling');
  }, { passive: true });

  dlg.addEventListener('touchmove', (e) => {
    if (!watching || e.touches.length !== 1) return;
    const t = e.touches[0];
    const rawY = t.clientY - startY;
    const rawX = t.clientX - startX;

    if (!dragging) {
      // Wait for a few pixels before reading intent, so a tap never nudges the sheet.
      if (Math.abs(rawY) < 6 && Math.abs(rawX) < 6) return;
      // Mostly sideways is the cast rail; upward, or content already scrolled,
      // is an ordinary scroll. Either way, hands off.
      if (Math.abs(rawX) > Math.abs(rawY) || rawY < 0 || !atTop()) {
        watching = false;
        return;
      }
      dragging = true;
      dlg.classList.add('is-dragging', 'was-dragged');
    }

    if (e.cancelable) e.preventDefault();
    moved = true;
    dy = Math.max(0, rawY);

    const dt = e.timeStamp - lastTime;
    if (dt > 0) {
      // Smooth the estimate so one jittery frame at release can't decide the outcome.
      velocity = (velocity * 0.4) + (((t.clientY - lastY) / dt) * 0.6);
      lastY = t.clientY;
      lastTime = e.timeStamp;
    }
    offset(dy);
  }, { passive: false });

  const settle = () => {
    if (!dragging) { reset(); return; }
    reset();
    dlg.classList.add('is-settling');

    // A flick dismisses even if it barely moved — waiting for a long, deliberate
    // 110px drag every time is what made this feel like work.
    const flicked = velocity > 0.35;
    // (never under 60px: on a short sheet 18% is a twitch)
    const farEnough = dy > Math.max(60, Math.min(110, sheetHeight * 0.18));

    if (flicked || farEnough) {
      offset(sheetHeight);
      // Let it finish sliding off before the dialog closes, so it never blinks out.
      setTimeout(close, 200);
    } else {
      offset(0);
      setTimeout(() => dlg.classList.remove('is-settling'), 280);
    }
  };

  dlg.addEventListener('touchend', settle);
  dlg.addEventListener('touchcancel', settle);

  // A drag that ends over a button must not also press it.
  dlg.addEventListener('click', (e) => {
    if (!moved || !e.isTrusted) return; // a close() pressing the sheet's own ✕ goes through
    moved = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);
}

/**
 * The same pull-down-to-close for every bottom sheet (settings, upload, share…). Closing goes
 * through the sheet's own ✕ so each sheet's tidy-up runs exactly as if it had been tapped.
 */
function attachBottomSheetDrags() {
  document.querySelectorAll('dialog.sheet').forEach((dlg) => {
    const closeBtn = dlg.querySelector('.sheet-header [aria-label="Close"]');
    attachSheetDrag(dlg, {
      phoneQuery: '(max-width: 560px)',
      scroll: null,
      close: () => {
        if (closeBtn) closeBtn.click();
        else if (dlg.open) dlg.close();
        // Some sheets cancel their close (unsaved work): put it back where it was.
        requestAnimationFrame(() => { if (dlg.open) { dlg.classList.add('is-settling'); dlg.style.transform = ''; dlg.style.removeProperty('--drag-progress'); setTimeout(() => dlg.classList.remove('is-settling'), 280); } });
      },
    });
    // Next time it opens it rises fresh, from where it belongs.
    dlg.addEventListener('close', () => {
      dlg.classList.remove('is-dragging', 'is-settling', 'was-dragged');
      dlg.style.removeProperty('transform');
      dlg.style.removeProperty('--drag-progress');
    });
  });
}
attachBottomSheetDrags();

function renderInfoSkeleton(dlg, item) {
  dlg.classList.remove('is-series');
  dlg.querySelector('.info-episodes-section').hidden = true;
  dlg.querySelector('.info-title').textContent = displayTitle(item);
  dlg.querySelector('.info-tagline').textContent = '';
  dlg.querySelector('.info-line').textContent = 'Loading details…';
  dlg.querySelector('.info-backdrop').style.backgroundImage = '';
  dlg.classList.add('is-loading');
  dlg.classList.remove('has-backdrop');
  ['.info-ratings', '.info-actions', '.info-overview', '.info-genres', '.info-facts', '.info-admin']
    .forEach((sel) => { dlg.querySelector(sel).innerHTML = ''; });
  dlg.querySelector('.info-cast-section').hidden = true;
}

function renderInfo(dlg, item, data) {
  dlg.classList.remove('is-loading');

  const title = data.title || displayTitle(item);
  dlg.querySelector('.info-title').textContent = title;
  dlg.querySelector('.info-topbar-title').textContent = title;
  dlg.querySelector('.info-tagline').textContent = data.tagline || '';

  const backdrop = dlg.querySelector('.info-backdrop');
  if (item.ott) {
    // Not in the library: TMDB's own images, nothing served from /backdrop or /thumb.
    const url = data.backdropUrl || item.ott.poster;
    backdrop.style.backgroundImage = url ? `url("${encodeURI(url)}")` : '';
    dlg.classList.toggle('has-backdrop', Boolean(url));
    dlg.classList.toggle('is-poster-hero', !data.backdropUrl && Boolean(url));
  } else if (data.hasBackdrop) {
    backdrop.style.backgroundImage = `url("/backdrop/${item.id}${item.thumbVersion ? `?v=${encodeURIComponent(item.thumbVersion)}` : ''}")`;
    dlg.classList.add('has-backdrop');
  } else {
    // Fall back to the poster so the hero is never an empty grey slab.
    backdrop.style.backgroundImage = `url("/thumb/${item.id}")`;
    dlg.classList.add('has-backdrop', 'is-poster-hero');
  }

  const bits = [
    data.year || '',
    data.runtimeLabel || '',
    certLabel(data.certification),
    audioLanguagesOf(item).join(', '),
  ].filter(Boolean);
  dlg.querySelector('.info-line').textContent = bits.join('  ·  ');

  // —— Ratings ——
  const ratings = dlg.querySelector('.info-ratings');
  ratings.innerHTML = '';
  // Only the scores people actually recognise. TMDB stays as a quiet fallback
  // for titles OMDb has nothing on, so no film shows an empty ratings row.
  const wanted = (data.ratings || []).filter((r) => r.source === 'IMDb' || r.source === 'Rotten Tomatoes');
  const shown = wanted.length ? wanted : (data.ratings || []).filter((r) => r.source === 'TMDB');
  shown.forEach((r) => {
    const chip = infoChip(r.source, `${r.value}${r.scale || ''}`, RATING_CLASS[r.source] || '');
    chip.setAttribute('role', 'listitem');
    if (r.votes) chip.title = `${fmtCount(r.votes)} votes`;
    ratings.append(chip);
  });
  if (!ratings.children.length && data.status === 'ok') {
    const note = document.createElement('p');
    note.className = 'info-note';
    note.textContent = 'No ratings published for this title yet.';
    ratings.append(note);
  }
  if (data.omdbMissingKey) {
    const note = document.createElement('p');
    note.className = 'info-note';
    // Only an admin can act on this, so only an admin is told about it.
    if (data.canRefresh) {
      note.textContent = 'Add an OMDb key in Settings to show IMDb and Rotten Tomatoes scores.';
      ratings.append(note);
    }
  }

  // —— Play / Resume ——
  const actions = dlg.querySelector('.info-actions');
  actions.innerHTML = '';
  const entry = watchProgress[item.id];
  const resumeAt = Number(entry?.position) || 0;
  const fraction = watchedFraction(item.id);
  const canResume = resumeAt > 60 && fraction < 0.97;

  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'info-play';
  play.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg><span>${
    canResume ? `Resume from ${formatPlayerTime(resumeAt)}` : 'Play'}</span>`;
  play.addEventListener('click', () => {
    closeInfoSheet(dlg);
    if (!document.querySelector('.nf-player')) inlinePlayer(item);
  });
  // OTT releases: Add (queue the download) stands where Play would be.
  if (item.ott) actions.append(item.ott.button());
  else actions.append(play);
  if (isLibraryVideo(item)) actions.append(myListButton(myListRefFor(item)));
  playSheetTrailer(dlg, data.trailer);

  if (canResume) {
    const restart = document.createElement('button');
    restart.type = 'button';
    restart.className = 'info-secondary';
    restart.textContent = 'Start over';
    restart.addEventListener('click', async () => {
      // Clear the stored point first so the player opens at zero.
      try {
        await fetch(`/api/media/${item.id}/progress`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ position: 0, duration: Number(entry?.duration) || 0 }),
        });
        watchProgress[item.id] = { position: 0, duration: Number(entry?.duration) || 0 };
      } catch { /* the player still starts from the top */ }
      closeInfoSheet(dlg);
      if (!document.querySelector('.nf-player')) inlinePlayer(item);
    });
    actions.append(restart);
  }

  if (canResume) {
    const bar = document.createElement('div');
    bar.className = 'info-progress';
    bar.innerHTML = `<span style="width:${Math.round(fraction * 100)}%"></span>`;
    bar.title = `${Math.round(fraction * 100)}% watched`;
    actions.append(bar);
  }

  // —— Synopsis ——
  const overview = dlg.querySelector('.info-overview');
  overview.innerHTML = '';
  if (data.overview) {
    const p = document.createElement('p');
    p.className = 'info-synopsis';
    p.textContent = data.overview;
    overview.append(p);
    // Long synopses clamp to four lines with a "more" toggle, so the actions and
    // ratings stay above the fold on a phone. Whether to offer the toggle is
    // measured, not guessed from length: at this width a 380-character synopsis
    // often fits in four lines, and a "More" that reveals nothing is worse than
    // no button at all.
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight) || 25;
    if (p.scrollHeight > lineHeight * 4 + 1) {
      p.classList.add('is-clamped');
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'info-more';
      more.textContent = 'More';
      more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', () => {
        const clamped = p.classList.toggle('is-clamped');
        more.textContent = clamped ? 'More' : 'Less';
        more.setAttribute('aria-expanded', String(!clamped));
      });
      overview.append(more);
    }
  } else if (data.status !== 'ok') {
    const p = document.createElement('p');
    p.className = 'info-note';
    p.textContent = data.status === 'no-key'
      ? 'No TMDB key configured, so descriptions are unavailable.'
      : 'No match found for this title.';
    overview.append(p);
  }

  // —— Genres ——
  const genres = dlg.querySelector('.info-genres');
  genres.innerHTML = '';
  (data.genres || []).forEach((g) => {
    const pill = document.createElement('span');
    pill.className = 'info-pill';
    pill.textContent = g;
    genres.append(pill);
  });

  // —— Cast ——
  const castSection = dlg.querySelector('.info-cast-section');
  const cast = dlg.querySelector('.info-cast');
  cast.innerHTML = '';
  const people = data.cast || [];
  castSection.hidden = !people.length;
  people.forEach((person) => {
    const card = document.createElement('div');
    card.className = 'info-person';
    card.setAttribute('role', 'listitem');
    const initials = person.name.split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('');
    const avatar = document.createElement('div');
    avatar.className = 'info-avatar';
    avatar.textContent = initials.toUpperCase();
    if (person.profile) {
      const img = document.createElement('img');
      img.src = person.profile;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      // Keep the initials underneath: if the portrait 404s the tile still reads.
      img.addEventListener('error', () => img.remove());
      avatar.append(img);
    }
    const name = document.createElement('span');
    name.className = 'info-person-name';
    name.textContent = person.name;
    const role = document.createElement('span');
    role.className = 'info-person-role';
    role.textContent = person.character || '';
    card.append(avatar, name, role);
    cast.append(card);
  });

  // —— Information ——
  const facts = dlg.querySelector('.info-facts');
  facts.innerHTML = '';
  const addFact = (label, value) => {
    if (!value) return;
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    facts.append(dt, dd);
  };
  addFact('Directed by', (data.directors || []).join(', '));
  addFact('Written by', (data.writers || []).join(', '));
  addFact('Released', data.releaseDate || '');
  addFact('Country', (data.countries || []).join(', '));
  addFact('Awards', data.awards || '');
  addFact('Box office', data.boxOffice || '');
  if (!item.ott) {
    addFact('File', item.name);
    addFact('Size', fmt(item.size));
  }

  // —— Admin: fix a wrong match ——
  const admin = dlg.querySelector('.info-admin');
  admin.innerHTML = '';
  if (permissions.rename && !item.ott) {
    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.className = 'info-secondary';
    renameBtn.textContent = 'Rename title';
    renameBtn.addEventListener('click', () => {
      renameMediaItem(item, (title) => {
        const shown = title || displayTitle(item);
        dlg.querySelector('.info-title').textContent = shown;
        dlg.querySelector('.info-topbar-title').textContent = shown;
      });
    });
    admin.append(renameBtn);
  }
  if (data.canRefresh) {
    const wrap = document.createElement('details');
    wrap.className = 'info-rematch';
    wrap.innerHTML = `
      <summary>Wrong film?</summary>
      <p class="info-note">Search TMDB again with a title you type. This replaces the details for everyone.</p>`;
    const row = document.createElement('div');
    row.className = 'info-rematch-row';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = data.query?.title || 'Film title';
    input.setAttribute('aria-label', 'Film title to search');
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'info-secondary';
    go.textContent = 'Re-match';
    go.addEventListener('click', async () => {
      go.disabled = true;
      go.textContent = 'Searching…';
      try {
        const res = await fetch(`/api/media/${item.id}/info`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: input.value.trim() }),
        });
        const next = await res.json();
        if (!res.ok) throw new Error(next.error || 'Re-match failed.');
        infoCache.set(item.id, next);
        renderInfo(dlg, item, next);
      } catch (err) {
        go.disabled = false;
        go.textContent = 'Re-match';
        console.warn(err);
      }
    });
    row.append(input, go);
    wrap.append(row);
    admin.append(wrap);
  }
}

function openInfoSheet(item) {
  if (!infoSheet) infoSheet = buildInfoSheet();
  const dlg = infoSheet;
  const token = ++infoRequestToken;

  renderInfoSkeleton(dlg, item);
  document.body.classList.add('info-sheet-open');
  const scroller = dlg.querySelector('.info-scroll');
  scroller.scrollTop = 0;
  dlg.classList.remove('is-stuck', 'is-dragging', 'is-settling');
  // Clear any leftover drag offset here rather than on close, so the exit
  // transition can keep using it.
  dlg.style.removeProperty('transform');
  dlg.style.removeProperty('--drag-progress');
  if (!dlg.open) dlg.showModal();
  // showModal() focuses the first control, which paints a focus ring on the close
  // button for mouse users. Park focus on the scroller instead: Esc and the arrow
  // keys still work, and the ring only appears once someone actually tabs.
  scroller.focus({ preventScroll: true });

  const cached = infoCache.get(item.id);
  if (cached) renderInfo(dlg, item, cached);

  fetchMovieInfo(item)
    .then((data) => {
      // A newer open (someone clicked another poster) owns the sheet now.
      if (token !== infoRequestToken) return;
      renderInfo(dlg, item, data);
    })
    .catch(() => {
      if (token !== infoRequestToken) return;
      dlg.classList.remove('is-loading');
      dlg.querySelector('.info-line').textContent = 'Details unavailable';
    });
}

/* ——————————————————————————————————————————————————————————————
   Series — episodes fold into one show tile; the sheet lists seasons and
   episodes Netflix-style, with resume, next-up and auto-play of the next episode.
   —————————————————————————————————————————————————————————————— */
const seriesInfoCache = new Map();

function isEpisode(item) {
  return Boolean(item?.series?.key);
}

function episodeOrder(a, b) {
  return (a.series.season - b.series.season) || (a.series.episode - b.series.episode) || String(a.name).localeCompare(String(b.name));
}

function episodeCode(item) {
  return item.episodeLabel || `S${item.series.season}:E${item.series.episode}`;
}

/** Fold a (sorted) media list into display entries: plain items + one group per show. */
function groupSeries(list) {
  const entries = [];
  const groups = new Map();
  for (const item of list) {
    if (!isEpisode(item)) {
      entries.push({ type: 'item', item });
      continue;
    }
    let group = groups.get(item.series.key);
    if (!group) {
      group = { key: item.series.key, title: item.series.title, episodes: [], seasons: [] };
      groups.set(item.series.key, group);
      entries.push({ type: 'series', group });
    }
    group.episodes.push(item);
  }
  for (const group of groups.values()) {
    group.episodes.sort(episodeOrder);
    group.seasons = [...new Set(group.episodes.map((e) => e.series.season))].sort((a, b) => a - b);
  }
  return entries;
}

function seriesGroupFor(key) {
  return groupSeries(mediaItems.filter((item) => item.series?.key === key)).find((e) => e.type === 'series')?.group || null;
}

/** The episode Play should open: the one in progress, else the first unwatched after the last finished. */
function nextUpEpisode(group) {
  const eps = group.episodes;
  if (!eps.length) return null;
  const inProgress = eps.filter((e) => {
    const f = watchedFraction(e.id);
    return f > 0 && f < 0.97;
  });
  if (inProgress.length) return inProgress[inProgress.length - 1];
  let lastDone = -1;
  eps.forEach((e, i) => { if (watchedFraction(e.id) >= 0.97) lastDone = i; });
  return eps[lastDone + 1] || eps[0];
}

function playEpisode(group, item) {
  if (document.querySelector('.nf-player')) return;
  const idx = group.episodes.findIndex((e) => e.id === item.id);
  const next = idx >= 0 ? group.episodes[idx + 1] : null;
  inlinePlayer(item, () => {
    // Keep the shelf honest after a binge: the group tile shows the newest position.
    renderLibrary();
  }, {
    onEnded: next ? () => {
      showPlayerToast(`Next: ${episodeCode(next)}`, { ms: 4000 });
      playEpisode(group, next);
    } : null,
    // Last episode: no successor, so the player falls back to genre suggestions.
    upNext: next ? { item: next, label: `${group.title} · ${episodeCode(next)}`, title: group.title, code: episodeCode(next) } : null,
    // In-player episode list: jump straight to any episode of the show.
    series: { group, play: (ep) => playEpisode(group, ep) },
  });
}

async function fetchSeriesInfo(group, { refresh = false } = {}) {
  if (!refresh && seriesInfoCache.has(group.key)) return seriesInfoCache.get(group.key);
  const res = await fetch(`/api/series/${encodeURIComponent(group.key)}/info`, refresh ? { method: 'POST' } : undefined);
  if (!res.ok) throw new Error('Could not load details.');
  const data = await res.json();
  seriesInfoCache.set(group.key, data);
  return data;
}

function mountSeriesTile(group, index) {
  const card = document.querySelector('#card').content.cloneNode(true);
  const tile = card.querySelector('.tile');
  tile.classList.add('tile--poster', 'tile--series');
  tile.dataset.seriesKey = group.key;
  tile.style.animationDelay = `${Math.min(index, 12) * 40}ms`;

  const first = group.episodes[0];
  const nextUp = nextUpEpisode(group);
  const wrap = document.createElement('div');
  wrap.className = 'video-thumb is-loading is-playable';
  const img = document.createElement('img');
  img.src = `/thumb/${first.id}?v=poster&w=300`;
  img.alt = group.title;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('load', () => { wrap.classList.remove('is-loading'); img.classList.add('is-ready'); });
  img.addEventListener('error', () => { wrap.classList.remove('is-loading'); wrap.classList.add('no-thumb'); img.remove(); });
  wrap.append(img);

  const tag = document.createElement('span');
  tag.className = 'series-tag';
  tag.textContent = group.seasons.length > 1 ? `${group.seasons.length} seasons` : 'Series';
  wrap.append(tag);

  // No play button on the artwork (2026-10): the poster opens the episode list.

  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'button');
  wrap.setAttribute('aria-label', `Episodes of ${group.title}`);
  wrap.addEventListener('click', () => openSeriesSheet(group));
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSeriesSheet(group); }
  });

  tile.querySelector('.preview').append(wrap);
  if (nextUp && watchedFraction(nextUp.id) > 0) applyWatchBar(tile, nextUp.id);

  tile.querySelector('.name').textContent = group.title;
  tile.querySelector('.name').title = group.title;
  tile.querySelector('.type-badge').hidden = true;
  const n = group.episodes.length;
  const detail = nextUp && (watchedFraction(nextUp.id) > 0 || nextUp !== first)
    ? `Continue ${episodeCode(nextUp)} · ${n} episode${n === 1 ? '' : 's'}`
    : `${n} episode${n === 1 ? '' : 's'} · ${group.seasons.length} season${group.seasons.length === 1 ? '' : 's'}`;
  tile.querySelector('.detail').textContent = detail;
  return card;
}

function renderSeriesSkeleton(dlg, group) {
  dlg.classList.add('is-series', 'is-loading');
  dlg.classList.remove('has-backdrop', 'is-poster-hero');
  dlg.querySelector('.info-title').textContent = group.title;
  dlg.querySelector('.info-topbar-title').textContent = group.title;
  dlg.querySelector('.info-tagline').textContent = '';
  dlg.querySelector('.info-line').textContent = 'Loading details…';
  dlg.querySelector('.info-backdrop').style.backgroundImage = '';
  ['.info-ratings', '.info-actions', '.info-overview', '.info-genres', '.info-facts', '.info-admin', '.info-episodes']
    .forEach((sel) => { dlg.querySelector(sel).innerHTML = ''; });
  dlg.querySelector('.info-cast-section').hidden = true;
  dlg.querySelector('.info-episodes-section').hidden = false;
  dlg.querySelector('.info-season-select').hidden = true;
}

function renderSeries(dlg, group, data) {
  dlg.classList.remove('is-loading');
  const info = data || { status: 'none', seasons: {} };
  const title = info.title || group.title;
  dlg.querySelector('.info-title').textContent = title;
  dlg.querySelector('.info-topbar-title').textContent = title;
  dlg.querySelector('.info-tagline').textContent = info.tagline || '';

  const backdrop = dlg.querySelector('.info-backdrop');
  dlg.classList.remove('is-poster-hero');
  if (info.hasBackdrop) {
    backdrop.style.backgroundImage = `url("/backdrop/series/${group.key}")`;
  } else {
    backdrop.style.backgroundImage = `url("/thumb/${group.episodes[0].id}")`;
    dlg.classList.add('is-poster-hero');
  }
  dlg.classList.add('has-backdrop');

  const years = info.year ? (info.endYear && info.endYear !== info.year ? `${info.year}–${info.endYear}` : String(info.year)) : '';
  const seasonsLabel = `${group.seasons.length} season${group.seasons.length === 1 ? '' : 's'}`;
  dlg.querySelector('.info-line').textContent = [years, seasonsLabel, certLabel(info.certification)].filter(Boolean).join('  ·  ');

  // —— Ratings ——
  const ratings = dlg.querySelector('.info-ratings');
  ratings.innerHTML = '';
  (info.ratings || []).forEach((r) => {
    const chip = infoChip(r.source, `${r.value}${r.scale || ''}`, RATING_CLASS[r.source] || '');
    chip.setAttribute('role', 'listitem');
    if (r.votes) chip.title = `${fmtCount(r.votes)} votes`;
    ratings.append(chip);
  });

  // —— Play / Resume ——
  const actions = dlg.querySelector('.info-actions');
  actions.innerHTML = '';
  playSheetTrailer(dlg, info.trailer);
  const nextUp = nextUpEpisode(group);
  if (nextUp) {
    const entry = watchProgress[nextUp.id];
    const resumeAt = Number(entry?.position) || 0;
    const fraction = watchedFraction(nextUp.id);
    const canResume = resumeAt > 60 && fraction < 0.97;
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'info-play';
    play.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg><span>${
      canResume ? `Resume ${episodeCode(nextUp)}` : `Play ${episodeCode(nextUp)}`}</span>`;
    play.addEventListener('click', () => {
      closeInfoSheet(dlg);
      playEpisode(group, nextUp);
    });
    actions.append(play);
    if (canResume) {
      const bar = document.createElement('div');
      bar.className = 'info-progress';
      bar.innerHTML = `<span style="width:${Math.round(fraction * 100)}%"></span>`;
      bar.title = `${Math.round(fraction * 100)}% of ${episodeCode(nextUp)} watched`;
      actions.append(bar);
    }
  }
  actions.append(myListButton(`s:${group.key}`));

  // —— Synopsis ——
  const overview = dlg.querySelector('.info-overview');
  overview.innerHTML = '';
  if (info.overview) {
    const p = document.createElement('p');
    p.className = 'info-synopsis';
    p.textContent = info.overview;
    overview.append(p);
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight) || 25;
    if (p.scrollHeight > lineHeight * 4 + 1) {
      p.classList.add('is-clamped');
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'info-more';
      more.textContent = 'More';
      more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', () => {
        const clamped = p.classList.toggle('is-clamped');
        more.textContent = clamped ? 'More' : 'Less';
        more.setAttribute('aria-expanded', String(!clamped));
      });
      overview.append(more);
    }
  } else if (info.status && info.status !== 'ok') {
    const p = document.createElement('p');
    p.className = 'info-note';
    p.textContent = info.status === 'no-key'
      ? 'No TMDB key configured, so descriptions are unavailable.'
      : 'No match found for this show.';
    overview.append(p);
  }

  // —— Genres ——
  const genres = dlg.querySelector('.info-genres');
  genres.innerHTML = '';
  (info.genres || []).forEach((g) => {
    const pill = document.createElement('span');
    pill.className = 'info-pill';
    pill.textContent = g;
    genres.append(pill);
  });

  // —— Episodes ——
  const section = dlg.querySelector('.info-episodes-section');
  section.hidden = false;
  const select = dlg.querySelector('.info-season-select');
  const list = dlg.querySelector('.info-episodes');
  const seasonName = (n) => info.seasons?.[String(n)]?.name || `Season ${n}`;
  select.innerHTML = '';
  group.seasons.forEach((n) => {
    const opt = document.createElement('option');
    opt.value = String(n);
    opt.textContent = seasonName(n);
    select.append(opt);
  });
  select.hidden = group.seasons.length < 2;
  const preferred = nextUp ? nextUp.series.season : group.seasons[0];
  select.value = String(preferred);
  const renderSeason = (n) => {
    list.innerHTML = '';
    const meta = info.seasons?.[String(n)];
    group.episodes.filter((e) => e.series.season === n).forEach((ep) => {
      const tm = meta?.episodes?.find((x) => x.number === ep.series.episode);
      const row = document.createElement('div');
      row.className = 'ep-row';
      row.setAttribute('role', 'listitem');
      if (nextUp && nextUp.id === ep.id) row.classList.add('is-next');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ep-main';
      const fraction = watchedFraction(ep.id);
      const name = tm?.name || `Episode ${ep.series.episode}`;
      btn.setAttribute('aria-label', `Play ${episodeCode(ep)} ${name}`);

      const num = document.createElement('span');
      num.className = 'ep-num';
      num.textContent = String(ep.series.episode);

      const still = document.createElement('span');
      still.className = 'ep-still';
      const simg = document.createElement('img');
      simg.alt = '';
      simg.loading = 'lazy';
      simg.decoding = 'async';
      simg.src = tm?.still || `/thumb/${ep.id}`;
      simg.addEventListener('error', () => { if (simg.src.includes('image.tmdb.org')) simg.src = `/thumb/${ep.id}`; else simg.remove(); });
      still.append(simg);
      still.insertAdjacentHTML('beforeend', '<span class="ep-play"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg></span>');
      if (fraction > 0) {
        const bar = document.createElement('span');
        bar.className = 'ep-progress';
        bar.innerHTML = `<span style="width:${Math.max(2, Math.round(fraction * 100))}%"></span>`;
        still.append(bar);
      }

      const body = document.createElement('span');
      body.className = 'ep-body';
      const t = document.createElement('span');
      t.className = 'ep-title';
      t.textContent = name;
      const m = document.createElement('span');
      m.className = 'ep-meta';
      const bits = [tm?.runtimeLabel || '', fmt(ep.size)];
      if (fraction >= 0.97) bits.push('Watched');
      else if (fraction > 0) bits.push(`${Math.round(fraction * 100)}% watched`);
      m.textContent = bits.filter(Boolean).join(' · ');
      body.append(t, m);
      if (tm?.overview) {
        const o = document.createElement('span');
        o.className = 'ep-overview';
        o.textContent = tm.overview;
        body.append(o);
      }

      btn.append(num, still, body);
      btn.addEventListener('click', () => {
        closeInfoSheet(dlg);
        playEpisode(group, ep);
      });
      row.append(btn);

      if (permissions.rename) {
        const ren = document.createElement('button');
        ren.type = 'button';
        ren.className = 'ep-rename';
        ren.title = `Rename ${episodeCode(ep)}`;
        ren.setAttribute('aria-label', `Rename ${episodeCode(ep)}`);
        ren.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M4 13.5 12.6 4.9l2.5 2.5L6.5 16H4v-2.5Zm10.8-9.3 1 1a1.2 1.2 0 0 1 0 1.7l-1 1-2.5-2.5 1-1a1.2 1.2 0 0 1 1.5-.2Z"/></svg>';
        ren.addEventListener('click', (e) => {
          e.stopPropagation();
          renameMediaItem(ep, () => { t.textContent = displayTitle(ep); });
        });
        row.append(ren);
      }

      if (permissions.delete && (ep.source !== 'folder' || isAdmin)) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'ep-delete';
        del.title = `Delete ${episodeCode(ep)}`;
        del.setAttribute('aria-label', `Delete ${episodeCode(ep)}`);
        del.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7.5 3h5l.5 1.5H16v1.5H4V4.5h3l.5-1.5ZM5.5 7h9l-.7 9.2A1.5 1.5 0 0 1 12.3 17.5H7.7a1.5 1.5 0 0 1-1.5-1.3L5.5 7Z"/></svg>';
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          closeInfoSheet(dlg);
          deleteMediaItem(ep);
        });
        row.append(del);
      }
      list.append(row);
    });
  };
  select.onchange = () => renderSeason(Number(select.value));
  renderSeason(preferred);

  // —— Cast ——
  const castSection = dlg.querySelector('.info-cast-section');
  const cast = dlg.querySelector('.info-cast');
  cast.innerHTML = '';
  const people = info.cast || [];
  castSection.hidden = !people.length;
  people.forEach((person) => {
    const card = document.createElement('div');
    card.className = 'info-person';
    card.setAttribute('role', 'listitem');
    const initials = person.name.split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('');
    const avatar = document.createElement('div');
    avatar.className = 'info-avatar';
    avatar.textContent = initials.toUpperCase();
    if (person.profile) {
      const img = document.createElement('img');
      img.src = person.profile;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => img.remove());
      avatar.append(img);
    }
    const pname = document.createElement('span');
    pname.className = 'info-person-name';
    pname.textContent = person.name;
    const role = document.createElement('span');
    role.className = 'info-person-role';
    role.textContent = person.character || '';
    card.append(avatar, pname, role);
    cast.append(card);
  });

  // —— Information ——
  const facts = dlg.querySelector('.info-facts');
  facts.innerHTML = '';
  const addFact = (label, value) => {
    if (!value) return;
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    facts.append(dt, dd);
  };
  addFact('Created by', (info.creators || []).join(', '));
  addFact('Network', (info.networks || []).join(', '));
  addFact('Status', info.showStatus || '');
  const inLibrary = group.episodes.length;
  addFact('In library', info.episodeCount
    ? `${inLibrary} of ${info.episodeCount} episode${info.episodeCount === 1 ? '' : 's'}`
    : `${inLibrary} episode${inLibrary === 1 ? '' : 's'}`);
  addFact('Folder', group.episodes[0].name.split(/[\\/]/).slice(0, -1).join('/') || '—');
  addFact('Total size', fmt(group.episodes.reduce((sum, e) => sum + (Number(e.size) || 0), 0)));

  // —— Admin: refresh ——
  const admin = dlg.querySelector('.info-admin');
  admin.innerHTML = '';
  if (info.canRefresh) {
    const wrap = document.createElement('details');
    wrap.className = 'info-rematch';
    wrap.innerHTML = `
      <summary>Details look wrong?</summary>
      <p class="info-note">Fetch the show and episode details from TMDB again. This replaces them for everyone.</p>`;
    const row = document.createElement('div');
    row.className = 'info-rematch-row';
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'info-secondary';
    go.textContent = 'Refresh details';
    go.addEventListener('click', async () => {
      go.disabled = true;
      go.textContent = 'Fetching…';
      try {
        const next = await fetchSeriesInfo(group, { refresh: true });
        renderSeries(dlg, group, next);
      } catch (err) {
        go.disabled = false;
        go.textContent = 'Refresh details';
        console.warn(err);
      }
    });
    row.append(go);
    wrap.append(row);
    admin.append(wrap);
  }
}

function openSeriesSheet(group) {
  if (!infoSheet) infoSheet = buildInfoSheet();
  const dlg = infoSheet;
  const token = ++infoRequestToken;

  renderSeriesSkeleton(dlg, group);
  document.body.classList.add('info-sheet-open');
  const scroller = dlg.querySelector('.info-scroll');
  scroller.scrollTop = 0;
  dlg.classList.remove('is-stuck', 'is-dragging', 'is-settling');
  dlg.style.removeProperty('transform');
  dlg.style.removeProperty('--drag-progress');
  if (!dlg.open) dlg.showModal();
  scroller.focus({ preventScroll: true });

  const cached = seriesInfoCache.get(group.key);
  if (cached) renderSeries(dlg, group, cached);

  fetchSeriesInfo(group)
    .then((data) => {
      if (token !== infoRequestToken) return;
      renderSeries(dlg, group, data);
    })
    .catch(() => {
      if (token !== infoRequestToken) return;
      // Episodes still list from the files alone; only the TMDB extras are missing.
      renderSeries(dlg, group, null);
      dlg.querySelector('.info-line').textContent = 'Details unavailable';
    });
}

function videoThumb(item) {
  const url = `/media/${item.id}`;
  const wrap = document.createElement('div');
  // All videos play inline (direct for browser formats, HLS transcode for others).
  wrap.className = 'video-thumb is-loading is-playable';

  // Expose external player actions (Open with… / Download) via mountItem.
  wrap.dataset.external = '1';
  wrap.dataset.url = url;
  wrap.dataset.name = item.name || 'video';
  wrap.dataset.mime = item.mime;

  const img = document.createElement('img');
  img.src = `/thumb/${item.id}?v=${encodeURIComponent((item.thumbStyle || 'frame') + (item.thumbVersion ? `-${item.thumbVersion}` : ''))}&w=300`;
  img.alt = item.movieTitle || item.name || 'Video';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('load', () => {
    wrap.classList.remove('is-loading');
    img.classList.add('is-ready');
  });
  img.addEventListener('error', () => {
    if (!img.dataset.retried) {
      img.dataset.retried = '1';
      img.src = `/thumb/${item.id}?retry=${Date.now()}&w=300`;
      return;
    }
    wrap.classList.remove('is-loading');
    wrap.classList.add('no-thumb');
    img.remove();
  });

  wrap.append(img);

  const play = () => {
    if (document.querySelector('.nf-player')) return;
    inlinePlayer(item);
  };

  const title = item.movieTitle || item.name;

  // Films open their details first — that is the whole point of the sheet, since a
  // viewer scanning the shelf usually can't tell from the artwork alone. The poster
  // carries no play button (2026-10); Play lives in the sheet. Anything without
  // metadata (phone clips, uploads) keeps plain tap-to-play and its small play icon.
  if (hasMovieInfo(item)) {
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'button');
    wrap.setAttribute('aria-label', `Details for ${title}`);
    wrap.addEventListener('click', () => openInfoSheet(item));
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openInfoSheet(item);
      }
    });
    return wrap;
  }

  wrap.append(playBadge());
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'button');
  wrap.setAttribute('aria-label', `Play ${item.name}`);
  wrap.addEventListener('click', play);
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      play();
    }
  });

  return wrap;
}

function isHeic(mime) {
  return mime === 'image/heic' || mime === 'image/heif' || mime === 'image/heic-sequence';
}

function openLightbox(item) {
  const mediaUrl = `/media/${item.id}`;
  // Browsers generally can't render HEIC — show the JPEG thumb in the viewer.
  const viewUrl = isHeic(item.mime)
    ? `/thumb/${item.id}?v=${encodeURIComponent(item.thumbStyle || 'frame')}`
    : mediaUrl;

  lightboxImg.src = viewUrl;
  lightboxImg.alt = item.name || 'Photo';
  lightboxCaption.textContent = item.name || '';
  lightboxDownload.href = `${mediaUrl}?download=1`;
  lightboxDownload.setAttribute('download', item.name || 'photo');
  lightboxDownload.hidden = false;

  if (typeof lightbox.showModal === 'function') lightbox.showModal();
  else lightbox.setAttribute('open', '');
}

function closeLightbox() {
  if (typeof lightbox.close === 'function') lightbox.close();
  else lightbox.removeAttribute('open');
  lightboxImg.removeAttribute('src');
}

function imagePreview(item) {
  const url = `/media/${item.id}`;
  const wrap = document.createElement('button');
  wrap.type = 'button';
  wrap.className = 'image-thumb';
  wrap.setAttribute('aria-label', `Open ${item.name || 'photo'}`);

  const img = document.createElement('img');
  img.src = isHeic(item.mime)
    ? `/thumb/${item.id}?v=${encodeURIComponent(item.thumbStyle || 'frame')}`
    : url;
  img.alt = item.name || '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.draggable = false;

  wrap.append(img);
  wrap.addEventListener('click', () => openLightbox(item));
  return wrap;
}

function preview(item) {
  const url = `/media/${item.id}`;

  if (item.mime.startsWith('image/')) {
    return imagePreview(item);
  }

  if (item.mime.startsWith('video/')) {
    return videoThumb(item);
  }

  if (item.mime.startsWith('audio/')) {
    const a = document.createElement('audio');
    a.src = url;
    a.controls = true;
    a.preload = 'metadata';
    return a;
  }

  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  a.className = 'doc-link';
  a.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M4 1.5A1.5 1.5 0 0 0 2.5 3v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V5.207L9.793 1.5H4Zm5.5.707L12.793 5H10a.5.5 0 0 1-.5-.5V2.207Z"/></svg> Open PDF';
  return a;
}

function isDownloadable(_item) {
  return true;
}

function isBulkDownloadable(item) {
  return item.source !== 'folder';
}

function canBulkSelect() {
  return activeAlbum !== 'all' && activeAlbum !== 'movies';
}

function selectableItems(list = filteredItems()) {
  return list.filter(isBulkDownloadable);
}

function currentFolderLabel() {
  if (activeAlbum === 'general') return 'uploads';
  const album = albumItems.find((a) => a.id === activeAlbum);
  return album?.name || 'cinewave';
}

function clearSelection() {
  selectedIds.clear();
  updateSelectionBar();
  document.querySelectorAll('.tile.is-selected').forEach((tile) => {
    tile.classList.remove('is-selected');
    const cb = tile.querySelector('.tile-select');
    if (cb) cb.checked = false;
  });
}

function updateSelectionBar() {
  if (!selectionBar) return;
  const show = canBulkSelect();
  selectionBar.hidden = !show;
  if (!show) {
    selectedIds.clear();
    return;
  }

  const visible = selectableItems();
  const count = selectedIds.size;
  if (selectionCount) selectionCount.textContent = `${count} selected`;
  if (downloadSelectedBtn) downloadSelectedBtn.disabled = count === 0;

  if (selectAllCheckbox) {
    const allSelected = visible.length > 0 && visible.every((item) => selectedIds.has(item.id));
    const someSelected = visible.some((item) => selectedIds.has(item.id));
    selectAllCheckbox.checked = allSelected;
    selectAllCheckbox.indeterminate = !allSelected && someSelected;
  }
}

function triggerFileDownload(item) {
  const a = document.createElement('a');
  a.href = `/media/${item.id}?download=1`;
  a.download = item.name || 'download';
  a.rel = 'noopener';
  document.body.append(a);
  a.click();
  a.remove();
}

async function downloadIndividually(items) {
  for (let i = 0; i < items.length; i += 1) {
    triggerFileDownload(items[i]);
    if (i < items.length - 1) {
      await new Promise((resolve) => { setTimeout(resolve, 350); });
    }
  }
}

async function downloadAsZip(items, zipName) {
  const r = await fetch('/api/download/zip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ids: items.map((item) => item.id),
      name: zipName,
    }),
  });
  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    throw new Error(body.error || 'ZIP download failed.');
  }
  const blob = await r.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${zipName.replace(/\s+/g, '-')}.zip`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function closeDownloadDialog() {
  if (typeof downloadSheet.close === 'function') downloadSheet.close();
  else downloadSheet.removeAttribute('open');
  pendingDownloadItems = [];
}

function openDownloadDialog(items) {
  if (!items.length) return;
  pendingDownloadItems = items;
  downloadSheetCount.textContent = items.length === 1
    ? items[0].name
    : `${items.length} files from ${currentFolderLabel()}`;
  if (typeof downloadSheet.showModal === 'function') downloadSheet.showModal();
  else downloadSheet.setAttribute('open', '');
}

function addTileDownload(tile, item) {
  addTileOverflowMenu(tile, item);
}

function addTileSelect(tile, item) {
  if (!canBulkSelect() || !isBulkDownloadable(item)) return;

  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.className = 'tile-select';
  cb.checked = selectedIds.has(item.id);
  cb.setAttribute('aria-label', `Select ${displayTitle(item) || item.name}`);
  tile.classList.toggle('is-selected', cb.checked);
  cb.addEventListener('click', (e) => e.stopPropagation());
  cb.addEventListener('change', () => {
    if (cb.checked) selectedIds.add(item.id);
    else selectedIds.delete(item.id);
    tile.classList.toggle('is-selected', cb.checked);
    updateSelectionBar();
  });
  tile.append(cb);
}

function displayTitle(item) {
  return item.movieTitle || item.name || '';
}

function sortKey(item) {
  return displayTitle(item)
    .replace(/^(the|a|an)\s+/i, '')
    .trim()
    .toUpperCase();
}

function filteredItems() {
  let list = [...mediaItems];
  if (activeAlbum === 'general') list = list.filter((item) => item.source === 'upload' && !item.albumId);
  else if (activeAlbum === 'movies') list = list.filter((item) => item.source === 'folder');
  else if (activeAlbum !== 'all') list = list.filter((item) => item.albumId === activeAlbum);

  // Language filter only applies to library movies/series; uploads stay visible.
  // A movie matches if any of its audio languages fits — dubs included.
  if (activeLanguage !== 'all' && (activeAlbum === 'movies' || activeAlbum === 'all')) {
    list = list.filter((item) => item.source !== 'folder' || itemLanguages(item).includes(activeLanguage));
  }

  const q = searchQuery.trim().toLowerCase();
  if (q) {
    list = list.filter((item) => {
      const title = displayTitle(item).toLowerCase();
      const name = (item.name || '').toLowerCase();
      return title.includes(q) || name.includes(q);
    });
  }

  list.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  return list;
}

function syncLibrarySearch() {
  if (!librarySearch || !librarySearchInput) return;
  librarySearch.hidden = mediaItems.length === 0;
  if (librarySearchInput.value !== searchQuery) librarySearchInput.value = searchQuery;
  if (librarySearchClear) librarySearchClear.hidden = !searchQuery.trim();
}

function setSearchQuery(value) {
  searchQuery = value;
  if (searchQuery) storageSet(SEARCH_KEY, searchQuery);
  else storageRemove(SEARCH_KEY);
  syncLibrarySearch();
  renderLibrary();
}

function buildAlbumRail() {
  const hasMovies = mediaItems.some((item) => item.source === 'folder');
  const hasGeneral = mediaItems.some((item) => item.source === 'upload' && !item.albumId);
  const chips = [
    { id: 'all', label: 'All', count: mediaItems.length },
  ];
  if (hasMovies) {
    chips.push({
      id: 'movies',
      label: 'Movies',
      count: mediaItems.filter((item) => item.source === 'folder').length,
    });
  }
  for (const album of albumItems) {
    chips.push({ id: album.id, label: album.name, count: album.count || 0, deletable: true, album });
  }
  if (hasGeneral) {
    chips.push({
      id: 'general',
      label: 'Uploads',
      count: mediaItems.filter((item) => item.source === 'upload' && !item.albumId).length,
    });
  }

  // "All" and "Movies" hold the same titles when nothing else exists, so the rail
  // only appears once there is a folder or an upload to switch to.
  const onlyMovies = chips.every((chip) => chip.id === 'all' || chip.id === 'movies');
  if (onlyMovies && activeAlbum === 'movies') {
    activeAlbum = 'all';
    storageSet(ALBUM_KEY, 'all');
  }
  albumRail.hidden = (chips.length <= 1 || onlyMovies) && !(permissions.delete && albumItems.length);
  albumRail.innerHTML = '';
  for (const chip of chips) {
    const wrap = document.createElement('div');
    wrap.className = 'album-chip-wrap' + (chip.id === activeAlbum ? ' is-active' : '');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'album-chip' + (chip.id === activeAlbum ? ' is-active' : '');
    btn.setAttribute('aria-pressed', String(chip.id === activeAlbum));
    btn.innerHTML = `<span class="album-chip-name">${escapeHtml(chip.label)}</span><span class="album-chip-count">${chip.count}</span>`;
    btn.addEventListener('click', () => {
      if (activeAlbum !== chip.id) clearSelection();
      activeAlbum = chip.id;
      storageSet(ALBUM_KEY, chip.id);
      renderLibrary();
    });
    wrap.append(btn);

    if (chip.album?.canManage) {
      const share = document.createElement('button');
      share.type = 'button';
      share.className = 'album-chip-share';
      share.title = `Who can see “${chip.label}”`;
      share.setAttribute('aria-label', `Sharing settings for ${chip.label}`);
      share.innerHTML = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 9.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5Zm7 .5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM2 15.25C2 13 4.24 11.25 7 11.25S12 13 12 15.25c0 .69-.56 1.25-1.25 1.25h-7.5C2.56 16.5 2 15.94 2 15.25Zm11.1 1.25h3.65c.69 0 1.25-.56 1.25-1.25 0-1.8-1.79-3.25-4-3.25-.55 0-1.07.09-1.55.25.98.8 1.6 1.86 1.6 3 0 .45-.34.9-.95 1.25Z"/></svg>';
      share.addEventListener('click', (e) => {
        e.stopPropagation();
        openShareSheet(chip.album);
      });
      wrap.append(share);
    }

    const mayDeleteChip = permissions.delete
      || (chip.album?.owner && chip.album.owner === myMemberKey());
    if (mayDeleteChip && chip.deletable) {
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'album-chip-delete';
      del.title = `Delete folder “${chip.label}”`;
      del.setAttribute('aria-label', `Delete folder ${chip.label}`);
      del.innerHTML = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7.5 3h5l.5 1.5H16v1.5H4V4.5h3l.5-1.5ZM5.5 7h9l-.7 9.2A1.5 1.5 0 0 1 12.3 17.5H7.7a1.5 1.5 0 0 1-1.5-1.3L5.5 7Z"/></svg>';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteAlbum(chip.id, chip.label);
      });
      wrap.append(del);
    }

    albumRail.append(wrap);
  }
}

async function deleteAlbum(albumId, albumName) {
  if (!permissions.delete) return;
  const ok = confirm(`Delete folder “${albumName}” and all media inside it? This cannot be undone.`);
  if (!ok) return;
  try {
    const r = await fetch(`/api/albums/${albumId}`, { method: 'DELETE' });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Delete failed');
    if (activeAlbum === albumId) {
      activeAlbum = 'all';
      storageSet(ALBUM_KEY, 'all');
    }
    showPlayerToast(`Deleted folder “${albumName}”.`);
    await load();
  } catch (err) {
    showPlayerToast(err.message || 'Could not delete folder.');
  }
}

async function renameMediaItem(item, onDone) {
  if (!permissions.rename) return;
  const current = displayTitle(item);
  const next = prompt(`Rename “${current}”\n\nType a new title, or clear the box to restore the original name.`, current);
  if (next === null) return; // cancelled
  const title = next.trim();
  try {
    const r = await fetch(`/api/media/${item.id}/title`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Rename failed');
    // Reflect the change locally, then re-pull so every rail/search updates.
    item.movieTitle = body.title || undefined;
    showPlayerToast(body.title ? `Renamed to “${body.title}”.` : 'Restored original title.');
    try {
      const mediaRes = await fetch('/api/media');
      if (mediaRes.ok) { mediaItems = await mediaRes.json(); renderLibrary(); }
    } catch { /* the local update above still applied */ }
    if (typeof onDone === 'function') onDone(body.title || null);
  } catch (err) {
    showPlayerToast(err.message || 'Could not rename.');
  }
}

/** Who is streaming / part-way through these titles. Null if the check fails; it never blocks a delete. */
async function fetchViewers(ids) {
  try {
    const r = await fetch('/api/manage/viewers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

function viewerAgo(iso) {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86400000);
  if (!(days >= 0)) return '';
  return days === 0 ? 'Today' : days === 1 ? 'Yesterday' : `${days} days ago`;
}

function viewerNode(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/** One person: avatar, name, what they're doing, and how far in they are. */
function viewerRow(v, kind, prefix) {
  const li = viewerNode('li', 'viewer-row');
  // Viewers without an email are the vault PC itself (see viewersOf on the server).
  const pc = !/@/.test(v.who);
  const avatar = viewerNode('span', `viewer-avatar${pc ? ' is-pc' : ''}`);
  avatar.setAttribute('aria-hidden', 'true');
  if (pc) {
    avatar.innerHTML = '<svg viewBox="0 0 20 20" width="15" height="15"><path fill="currentColor" d="M3 5.25A2.25 2.25 0 0 1 5.25 3h9.5A2.25 2.25 0 0 1 17 5.25v6.5A2.25 2.25 0 0 1 14.75 14H11v1.5h1.75a.75.75 0 0 1 0 1.5h-5.5a.75.75 0 0 1 0-1.5H9V14H5.25A2.25 2.25 0 0 1 3 11.75v-6.5Zm2.25-.75a.75.75 0 0 0-.75.75v6.5c0 .41.34.75.75.75h9.5a.75.75 0 0 0 .75-.75v-6.5a.75.75 0 0 0-.75-.75h-9.5Z"/></svg>';
  } else {
    avatar.textContent = v.who.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?';
  }
  const text = viewerNode('span', 'viewer-text');
  const name = viewerNode('span', 'viewer-name', v.who);
  name.title = pc ? 'The vault PC (superadmin), no email sign-in' : v.who;
  const sub = viewerNode('span', 'viewer-sub');
  const at = formatPlayerTime(v.position);
  sub.textContent = kind === 'now'
    ? [prefix, v.device, v.state === 'paused' ? `Paused at ${at}` : `At ${at}`].filter(Boolean).join(' · ')
    : [prefix, `Stopped at ${at}`, viewerAgo(v.updatedAt)].filter(Boolean).join(' · ');
  text.append(name, sub);
  const pct = v.duration ? Math.min(100, Math.max(2, (v.position / v.duration) * 100)) : 0;
  const bar = viewerNode('span', 'viewer-progress');
  bar.setAttribute('aria-label', `${Math.round(pct)}% watched`);
  const fill = viewerNode('span');
  fill.style.width = `${pct}%`;
  bar.append(fill);
  li.append(avatar, text, bar);
  return li;
}

/**
 * The "who will this affect" block for a delete confirm. `labelFor(id)` names the title
 * on each row when several titles are being deleted at once (else return '').
 */
function viewerGroupsNode(data, labelFor = () => '') {
  const wrap = viewerNode('div', 'viewer-groups');
  const group = (kind, title, note) => {
    const rows = data.items.flatMap((r) => r[kind].map((v) => viewerRow(v, kind, labelFor(r.id))));
    if (!rows.length) return;
    const g = viewerNode('section', `viewer-group is-${kind}`);
    const head = viewerNode('div', 'viewer-group-head');
    head.append(viewerNode('span', 'viewer-dot'), viewerNode('span', 'viewer-group-title', `${title} · ${rows.length}`));
    const list = viewerNode('ul', 'viewer-list');
    list.setAttribute('role', 'list');
    list.append(...rows);
    g.append(head, list, viewerNode('p', 'viewer-note', note));
    wrap.append(g);
  };
  group('now', 'Watching now', 'Deleting stops their playback straight away.');
  group('partway', 'Partway through', 'They lose their place and can’t finish it.');
  if (!wrap.children.length) {
    const ok = viewerNode('p', 'viewer-clear');
    ok.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm3.53 6.03-4 4a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06L9 10.44l3.47-3.47a.75.75 0 1 1 1.06 1.06Z"/></svg>';
    ok.append('Nobody is watching it or partway through.');
    wrap.append(ok);
  }
  return wrap;
}

/** In-app delete confirm with the people it affects. Resolves true when Delete is pressed. */
function confirmDeleteDialog(item, { isMovie, label }) {
  const dlg = document.getElementById('delete-confirm');
  if (!dlg || typeof dlg.showModal !== 'function') {
    return Promise.resolve(confirm(`Delete “${label}”? This cannot be undone.`));
  }
  const title = dlg.querySelector('#delete-confirm-title');
  const body = dlg.querySelector('.delete-confirm-body');
  const viewersBox = dlg.querySelector('.delete-confirm-viewers');
  const go = dlg.querySelector('.delete-confirm-go');
  title.textContent = `Delete “${label}”?`;
  body.textContent = isMovie
    ? 'The movie file is removed from the PC for everyone. This can’t be undone.'
    : 'This file is removed for everyone. This can’t be undone.';
  go.textContent = isMovie ? 'Delete movie' : 'Delete';
  go.disabled = true;
  viewersBox.replaceChildren(viewerNode('p', 'viewer-checking', 'Checking who’s watching…'));
  const token = (confirmDeleteDialog.token = (confirmDeleteDialog.token || 0) + 1);
  fetchViewers([item.id]).then((data) => {
    if (token !== confirmDeleteDialog.token || !dlg.open) return;
    viewersBox.replaceChildren(data
      ? viewerGroupsNode(data)
      : viewerNode('p', 'viewer-checking', 'Couldn’t check who’s watching.'));
    if (data?.watchingNow) go.textContent = 'Delete anyway';
    go.disabled = false;
  });
  dlg.returnValue = '';
  dlg.showModal();
  dlg.querySelector('.delete-confirm-cancel').focus();
  return new Promise((resolve) => {
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'delete'), { once: true });
  });
}

async function deleteMediaItem(item) {
  const isMovie = item.source === 'folder';
  if (!permissions.delete || (isMovie && !isAdmin)) return;
  const label = displayTitle(item) || item.name || 'this item';
  if (!(await confirmDeleteDialog(item, { isMovie, label }))) return;
  try {
    const r = await fetch(`/api/media/${item.id}`, { method: 'DELETE' });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Delete failed');
    showPlayerToast(`Deleted “${label}”.`);
    await load();
  } catch (err) {
    showPlayerToast(err.message || 'Could not delete.');
  }
}

function itemLanguages(item) {
  return item.languages || (item.language ? [item.language] : []);
}

/** Languages the file actually plays; falls back to the catalogue list until ffprobe has run. */
function audioLanguagesOf(item) {
  return item.audioLanguages?.length ? item.audioLanguages : itemLanguages(item);
}

/** Short audio label for cards — "Telugu", "Telugu · Tamil", "Telugu +2". Tells same-name films apart. */
function languageLabel(item) {
  const langs = audioLanguagesOf(item);
  if (!langs.length) return '';
  if (langs.length <= 2) return langs.join(' · ');
  return `${langs[0]} +${langs.length - 1}`;
}

/** True when the selected language is available only as a dub on this item. */
function isDubbedForLanguage(item, lang) {
  if (!itemLanguages(item).includes(lang)) return false;
  if (item.language && item.language !== lang) return true;
  return Boolean(item.originalLanguage && item.originalLanguage !== lang);
}

function buildLanguageRail() {
  if (!langRail) return;
  const inMoviesView = activeAlbum === 'movies' || activeAlbum === 'all';
  const counts = new Map();
  for (const item of mediaItems) {
    if (item.source !== 'folder') continue;
    for (const lang of itemLanguages(item)) {
      counts.set(lang, (counts.get(lang) || 0) + 1);
    }
  }
  const langs = [...counts.keys()].sort((a, b) => a.localeCompare(b));
  if (!inMoviesView || !langs.length) {
    langRail.hidden = true;
    return;
  }
  if (activeLanguage !== 'all' && !counts.has(activeLanguage)) {
    activeLanguage = 'all';
    storageRemove(LANG_KEY);
  }
  langRail.hidden = false;
  langRail.innerHTML = '';
  const label = document.createElement('label');
  label.className = 'lang-rail-label';
  label.setAttribute('for', 'lang-select');
  label.textContent = 'Browse by language';
  const select = document.createElement('select');
  select.id = 'lang-select';
  select.className = 'lang-select';
  const optAll = document.createElement('option');
  optAll.value = 'all';
  optAll.textContent = 'All languages';
  select.append(optAll);
  for (const lang of langs) {
    const opt = document.createElement('option');
    opt.value = lang;
    opt.textContent = `${lang} (${counts.get(lang)})`;
    select.append(opt);
  }
  select.value = activeLanguage;
  select.addEventListener('change', () => {
    activeLanguage = select.value;
    if (activeLanguage === 'all') storageRemove(LANG_KEY);
    else storageSet(LANG_KEY, activeLanguage);
    renderLibrary();
  });
  langRail.append(label, select);
}

/** Heading above the poster grid ("All Movies · 27 titles") with the language picker at its end. */
let gridHead = null;
function renderGridHead(list, entries, override = null) {
  if (!gridHead) {
    gridHead = document.createElement('div');
    gridHead.className = 'shelf-head shelf-head--grid';
    gridHead.innerHTML = '<h3 id="all-titles-heading"></h3><p class="shelf-sub"></p>';
    gallery.before(gridHead);
    if (langRail) gridHead.append(langRail);
  }
  gridHead.hidden = !mediaItems.length || Boolean(override?.hidden);
  if (override) {
    gridHead.querySelector('h3').textContent = override.heading || '';
    gridHead.querySelector('.shelf-sub').textContent = override.sub || '';
    return;
  }
  const titles = entries.length;
  let heading = 'Titles';
  if (searchQuery.trim()) heading = 'Results';
  else if (activeLanguage !== 'all' && !langRail?.hidden) heading = `${activeLanguage} Movies`;
  else if (activeAlbum === 'movies' || (activeAlbum === 'all' && list.every(isLibraryVideo))) heading = 'All Movies';
  else if (activeAlbum === 'all') heading = 'All Titles';
  gridHead.querySelector('h3').textContent = heading;
  gridHead.querySelector('.shelf-sub').textContent = titles
    ? `${titles} title${titles === 1 ? '' : 's'}${isBrowseHome() ? ' · A to Z' : ''}`
    : '';
}

function renderLibrary() {
  syncPrimaryNav();
  if (onTabPage()) {
    renderTabPage();
    return;
  }
  buildAlbumRail();
  buildLanguageRail(); // may reset a stale saved language before filtering
  const list = filteredItems();
  gallery.innerHTML = '';
  syncLibrarySearch();
  updateSelectionBar();

  const total = mediaItems.length;
  if (!total) {
    clearBrowseHome();
    renderGridHead([], []);
    libraryCount.textContent = 'Empty';
    emptyState();
    return;
  }

  if (!list.length) {
    clearBrowseHome();
    renderGridHead([], []);
    const q = searchQuery.trim();
    libraryCount.textContent = q
      ? `No matches · ${total} total`
      : `No items here · ${total} total`;
    gallery.innerHTML = q
      ? `
      <div class="empty-state">
        <h3>No matches</h3>
        <p>Try a different search, or clear the search box.</p>
      </div>`
      : `
      <div class="empty-state">
        <h3>Nothing in this view</h3>
        <p>Try another folder, or upload media into a new one.</p>
      </div>`;
    return;
  }

  const entries = groupSeries(list);
  const shown = entries.length;
  const shows = entries.filter((e) => e.type === 'series').length;
  libraryCount.textContent = activeAlbum === 'all'
    ? (shows
      ? `${shown - shows} movie${shown - shows === 1 ? '' : 's'} · ${shows} series`
      : `${shown} item${shown === 1 ? '' : 's'}`)
    : `${shown} item${shown === 1 ? '' : 's'} · ${total} total`;

  if (isBrowseHome()) renderBrowseHome(list, entries);
  else clearBrowseHome();
  renderGridHead(list, entries);

  const posterGrid = list.some((item) => item.thumbStyle === 'poster' || item.movieTitle);
  gallery.classList.toggle('gallery--posters', posterGrid);
  entries.forEach((entry, i) => {
    gallery.append(entry.type === 'series'
      ? mountSeriesTile(entry.group, i)
      : mountItem(entry.item, i, { posterGrid }));
  });
}

function fmtCount(n) {
  const v = Number(n) || 0;
  if (v >= 1000000) return `${(v / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(v);
}

function updateEngagementUI(root, stats) {
  const views = root.querySelector('[data-views]');
  const likeBtn = root.querySelector('[data-vote="like"]');
  const dislikeBtn = root.querySelector('[data-vote="dislike"]');
  if (views) views.textContent = fmtCount(stats.views);
  if (likeBtn) {
    likeBtn.querySelector('.count').textContent = fmtCount(stats.likes);
    likeBtn.classList.toggle('is-active', stats.myVote === 'like');
    likeBtn.setAttribute('aria-pressed', String(stats.myVote === 'like'));
  }
  if (dislikeBtn) {
    dislikeBtn.querySelector('.count').textContent = fmtCount(stats.dislikes);
    dislikeBtn.classList.toggle('is-active', stats.myVote === 'dislike');
    dislikeBtn.setAttribute('aria-pressed', String(stats.myVote === 'dislike'));
  }
}

function engagementBar(item) {
  const bar = document.createElement('div');
  bar.className = 'engagement';
  bar.innerHTML = `
    <span class="views" title="Views">
      <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M10 4.5C4.5 4.5 1.2 9.2 1 10c.2.8 3.5 5.5 9 5.5s8.8-4.7 9-5.5c-.2-.8-3.5-5.5-9-5.5Zm0 9a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Zm0-2a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/></svg>
      <span data-views>${fmtCount(item.views)}</span>
    </span>
    <div class="vote-group" role="group" aria-label="Rate this">
      <button type="button" class="vote-btn" data-vote="like" aria-label="Like" aria-pressed="false">
        <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M7.5 17h7.2c.7 0 1.3-.4 1.5-1.1l1.6-5.2A1.5 1.5 0 0 0 16.4 9H12V5.8c0-1.2-.7-1.8-1.5-1.8-.5 0-.8.4-1 .9L8.2 9H4.8A1.8 1.8 0 0 0 3 10.8v4.4C3 16.2 3.8 17 4.8 17h2.7ZM5 11h2.5v4.5H5V11Z"/></svg>
        <span class="count">${fmtCount(item.likes)}</span>
      </button>
      <button type="button" class="vote-btn" data-vote="dislike" aria-label="Dislike" aria-pressed="false">
        <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12.5 3H5.3c-.7 0-1.3.4-1.5 1.1L2.2 9.3A1.5 1.5 0 0 0 3.6 11H8v3.2c0 1.2.7 1.8 1.5 1.8.5 0 .8-.4 1-.9L12.8 11h3.4A1.8 1.8 0 0 0 18 9.2V4.8C18 3.8 17.2 3 16.2 3h-3.7ZM15 9h-2.5V4.5H15V9Z"/></svg>
        <span class="count">${fmtCount(item.dislikes)}</span>
      </button>
    </div>`;

  updateEngagementUI(bar, item);

  bar.querySelectorAll('[data-vote]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = item.myVote === btn.dataset.vote ? 'none' : btn.dataset.vote;
      btn.disabled = true;
      try {
        const r = await fetch(`/api/media/${item.id}/vote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ vote: next }),
        });
        const body = await r.json();
        if (!r.ok) throw new Error(body.error || 'Vote failed');
        Object.assign(item, body);
        const idx = mediaItems.findIndex((x) => x.id === item.id);
        if (idx >= 0) Object.assign(mediaItems[idx], body);
        updateEngagementUI(bar, item);
      } catch (err) {
        console.warn(err);
      } finally {
        btn.disabled = false;
      }
    });
  });

  return bar;
}

function mountItem(item, index, { posterGrid = false, shelf = false, resume = false } = {}) {
  const card = document.querySelector('#card').content.cloneNode(true);
  const tile = card.querySelector('.tile');
  tile.dataset.itemId = item.id;
  tile.style.animationDelay = `${Math.min(index, 12) * 40}ms`;

  const isPosterItem = item.thumbStyle === 'poster' || Boolean(item.movieTitle);
  // Keep mixed All views aligned: uploads use the same poster card chrome as movies.
  if (isPosterItem || posterGrid) tile.classList.add('tile--poster');

  const previewEl = preview(item);
  tile.querySelector('.preview').append(previewEl);
  applyWatchBar(tile, item.id);

  if (previewEl.dataset?.external === '1') {
    tile.classList.add('tile--external');
    addTileOverflowMenu(tile, item, {
      url: previewEl.dataset.url,
      name: previewEl.dataset.name,
      mime: previewEl.dataset.mime,
      allowDownload: isDownloadable(item),
    });
  } else {
    addTileOverflowMenu(tile, item);
  }

  addTileSelect(tile, item);

  tile.querySelector('.name').textContent = displayTitle(item);
  tile.querySelector('.name').title = item.name;
  const badge = tile.querySelector('.type-badge');
  if (isPosterItem || posterGrid) {
    // Redundant in the Movies / poster grid — only eats title space
    badge.hidden = true;
  } else {
    badge.hidden = false;
    badge.textContent = typeLabel(item.mime);
  }
  const source = item.source === 'folder'
    ? 'Movies'
    : (item.albumName || (item.albumId ? 'Album' : 'Uploads'));
  const when = new Date(item.createdAt).toLocaleString();
  // addedBy is only present for canSeeAddedBy() users — the server strips it for everyone else.
  const addedBy = item.addedBy ? ` · Added by ${item.addedBy}` : '';
  const dubbed = activeLanguage !== 'all' && isDubbedForLanguage(item, activeLanguage);
  const dubTag = dubbed ? ' · Dubbed' : '';
  const langLabel = item.mime?.startsWith('video/') ? languageLabel(item) : '';
  tile.querySelector('.detail').textContent = posterGrid || isPosterItem
    ? `${fmt(item.size)} · ${source}${dubTag}${addedBy}`
    : `${fmt(item.size)} · ${source} · ${when}${dubTag}${addedBy}`;
  if (shelf) tile.querySelector('.detail').textContent = shelfDetail(item, { resume });
  if (dubbed) {
    const dubBadge = document.createElement('span');
    dubBadge.className = 'dub-badge';
    dubBadge.textContent = `${activeLanguage} Dub`;
    tile.querySelector('.preview').append(dubBadge);
  }
  if (langLabel && !item.series) {
    // Audio language pill under the title — two "Spider-Man" posters differ only here.
    const langPill = document.createElement('span');
    langPill.className = 'card-lang';
    langPill.textContent = langLabel;
    tile.querySelector('.meta-row').after(langPill);
  }
  tile.querySelector('.meta').append(engagementBar(item));

  if (permissions.delete && (item.source !== 'folder' || isAdmin)) {
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'tile-delete';
    del.title = 'Delete';
    del.setAttribute('aria-label', `Delete ${displayTitle(item) || item.name}`);
    del.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7.5 3h5l.5 1.5H16v1.5H4V4.5h3l.5-1.5ZM5.5 7h9l-.7 9.2A1.5 1.5 0 0 1 12.3 17.5H7.7a1.5 1.5 0 0 1-1.5-1.3L5.5 7Z"/></svg>';
    del.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      deleteMediaItem(item);
    });
    tile.append(del);
  }

  return card;
}

function skeletons(n = 6) {
  clearBrowseHome();
  gallery.innerHTML = '';
  libraryCount.textContent = 'Loading…';
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div');
    s.className = 'skeleton-card';
    s.style.animationDelay = `${i * 40}ms`;
    s.innerHTML = '<div class="skeleton-preview"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div>';
    gallery.append(s);
  }
}

function emptyState() {
  gallery.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
          <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.5"/>
          <circle cx="9" cy="11" r="2" stroke="currentColor" stroke-width="1.5"/>
          <path d="M3 16l5-4 3 2.5 4-4.5 6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h3>Nothing shared yet</h3>
      <p>Tap Upload to create a folder for an event, then add photos and videos.</p>
    </div>`;
}

async function loadAlbums() {
  const r = await fetch('/api/albums');
  if (!r.ok) throw new Error((await r.json()).error || 'Could not load folders.');
  albumItems = await r.json();
}

/* —— Folder sharing: the creator picks who can see a folder —— */
let membersDirectory = null;
let createShareState = null;
let shareSheetAlbum = null;
let shareSheetState = null;

function myMemberKey() {
  return String(myEmail || myIp || '').toLowerCase();
}

async function getMembersDirectory() {
  if (membersDirectory) return membersDirectory;
  try {
    const r = await fetch('/api/members');
    if (r.ok) membersDirectory = await r.json();
  } catch { /* transient */ }
  return membersDirectory; // null = could not load (caller shows a retry)
}

function newShareState(album) {
  return {
    visibility: album?.visibility === 'members' ? 'members' : 'all',
    members: new Set(album?.members || []),
    invites: new Set(album?.invites || []),
  };
}

function shareStatePayload(state) {
  return { visibility: state.visibility, members: [...state.members], invites: [...state.invites] };
}

async function renderShareControls(container, state) {
  if (!container) return;
  const dir = await getMembersDirectory() || { me: myMemberKey(), members: [], admins: [], failed: true };
  container.hidden = false;
  container.innerHTML = `
    <div class="share-mode" role="radiogroup" aria-label="Folder visibility">
      <label class="share-mode-opt">
        <input type="radio" name="share-mode-${container.id}" value="all" ${state.visibility !== 'members' ? 'checked' : ''}>
        <span class="share-mode-copy"><strong>Everyone in the vault</strong><small>All current and future members</small></span>
      </label>
      <label class="share-mode-opt">
        <input type="radio" name="share-mode-${container.id}" value="members" ${state.visibility === 'members' ? 'checked' : ''}>
        <span class="share-mode-copy"><strong>Only people I choose</strong><small>Pick members below or invite by email</small></span>
      </label>
    </div>
    <div class="share-pickers" ${state.visibility === 'members' ? '' : 'hidden'}>
      <div class="share-member-list"></div>
      <div class="share-invite-row">
        <input type="email" class="share-invite-input" placeholder="Invite by email" maxlength="120" autocomplete="off">
        <button type="button" class="secondary share-invite-add">Invite</button>
      </div>
      <p class="share-invite-hint">Invited people still sign up with Request access; once an admin approves them, they see this folder.</p>
      <div class="share-invite-chips"></div>
    </div>`;

  const pickers = container.querySelector('.share-pickers');
  container.querySelectorAll(`input[name="share-mode-${container.id}"]`).forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.visibility = radio.value === 'members' ? 'members' : 'all';
      pickers.hidden = state.visibility !== 'members';
    });
  });

  const listEl = container.querySelector('.share-member-list');
  const others = (dir.members || []).filter((m) => m !== (dir.me || myMemberKey()));
  if (dir.failed) {
    listEl.innerHTML = '<p class="access-empty">Couldn’t load the member list. <button type="button" class="ghost share-members-retry">Retry</button></p>';
    listEl.querySelector('.share-members-retry')?.addEventListener('click', () => {
      renderShareControls(container, state).catch(() => {});
    });
  } else {
    listEl.innerHTML = others.length
      ? others.map((m) => `
          <label class="share-member">
            <input type="checkbox" value="${escapeHtml(m)}" ${state.members.has(m) ? 'checked' : ''}>
            <span>${escapeHtml(m)}${(dir.admins || []).includes(m) ? ' <em class="share-member-role">admin</em>' : ''}</span>
          </label>`).join('')
      : '<p class="access-empty">No other members yet — invite someone below.</p>';
  }
  listEl.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (cb.checked) state.members.add(cb.value);
      else state.members.delete(cb.value);
    });
  });

  const chipsEl = container.querySelector('.share-invite-chips');
  const renderInviteChips = () => {
    chipsEl.innerHTML = [...state.invites].map((e) => `
      <span class="share-chip">${escapeHtml(e)}
        <button type="button" class="share-chip-x" data-email="${escapeHtml(e)}" aria-label="Remove ${escapeHtml(e)}">×</button>
      </span>`).join('');
    chipsEl.querySelectorAll('.share-chip-x').forEach((b) => {
      b.addEventListener('click', () => { state.invites.delete(b.dataset.email); renderInviteChips(); });
    });
  };
  renderInviteChips();

  const inviteInput = container.querySelector('.share-invite-input');
  const addInvite = () => {
    const email = inviteInput.value.trim().toLowerCase();
    if (!email || !email.includes('@')) return;
    state.invites.add(email);
    inviteInput.value = '';
    renderInviteChips();
  };
  container.querySelector('.share-invite-add').addEventListener('click', addInvite);
  inviteInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addInvite(); }
  });
}

async function openShareSheet(album) {
  const sheet = document.querySelector('#share-sheet');
  if (!sheet) return;
  shareSheetAlbum = album;
  shareSheetState = newShareState(album);
  const sub = document.querySelector('#share-sheet-sub');
  if (sub) sub.textContent = `“${album.name}” — changes apply as soon as you save.`;
  setStatus(document.querySelector('#share-status'), '');
  await renderShareControls(document.querySelector('#share-sheet-controls'), shareSheetState);
  if (typeof sheet.showModal === 'function' && !sheet.open) sheet.showModal();
  else sheet.setAttribute('open', '');
}

function closeShareSheet() {
  const sheet = document.querySelector('#share-sheet');
  if (sheet?.open) sheet.close();
}

document.querySelector('#close-share')?.addEventListener('click', closeShareSheet);
document.querySelector('#share-sheet')?.addEventListener('click', (e) => {
  if (e.target === document.querySelector('#share-sheet')) closeShareSheet();
});
document.querySelector('#share-save')?.addEventListener('click', async () => {
  if (!shareSheetAlbum || !shareSheetState) return;
  const statusEl = document.querySelector('#share-status');
  setStatus(statusEl, 'Saving…');
  try {
    const r = await fetch(`/api/albums/${shareSheetAlbum.id}/sharing`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(shareStatePayload(shareSheetState)),
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Could not save sharing.');
    const idx = albumItems.findIndex((a) => a.id === shareSheetAlbum.id);
    if (idx >= 0 && body.album) albumItems[idx] = { ...albumItems[idx], ...body.album };
    closeShareSheet();
    renderLibrary();
    showPlayerToast(`Sharing updated for “${shareSheetAlbum.name}”.`);
  } catch (err) {
    setStatus(statusEl, err.message || 'Could not save sharing.', 'error');
  }
});

function renderAlbumPicker() {
  albumPicker.innerHTML = '';
  const options = albumItems.map((album) => ({
    id: album.id,
    name: album.name,
    hint: `${album.count || 0} item${(album.count || 0) === 1 ? '' : 's'}`,
  }));
  if (!options.length) {
    albumPicker.innerHTML = '<p class="album-picker-empty">No folders yet — create one below to upload.</p>';
    return;
  }

  for (const opt of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'album-option' + (opt.id === selectedAlbumId ? ' is-selected' : '');
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(opt.id === selectedAlbumId));
    btn.innerHTML = `<span class="album-option-name">${escapeHtml(opt.name)}</span><span class="album-option-hint">${escapeHtml(opt.hint)}</span>`;
    btn.addEventListener('click', () => {
      selectedAlbumId = opt.id;
      renderAlbumPicker();
      syncUploadReady();
    });
    albumPicker.append(btn);
  }
}

function renderPendingFiles() {
  if (!pendingFiles.length) {
    fileList.hidden = true;
    fileList.innerHTML = '';
    return;
  }
  fileList.hidden = false;
  fileList.innerHTML = pendingFiles.map((file, i) => `
    <li data-i="${i}">
      <span class="file-list-bar" aria-hidden="true"></span>
      <span class="file-list-name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</span>
      <span class="file-list-size">${fmt(file.size)}</span>
      <button type="button" class="file-list-remove" data-i="${i}" aria-label="Remove ${escapeHtml(file.name)}">×</button>
    </li>
  `).join('');
  fileList.querySelectorAll('.file-list-remove').forEach((btn) => {
    btn.addEventListener('click', () => {
      pendingFiles.splice(Number(btn.dataset.i), 1);
      renderPendingFiles();
      syncUploadReady();
    });
  });
}

function syncUploadReady() {
  uploadBtn.disabled = !pendingFiles.length || !selectedAlbumId;
  if (pendingFiles.length && !selectedAlbumId) {
    setStatus(status, 'Choose or create a folder first — every upload lives in a folder.', 'error');
  } else if (pendingFiles.length) {
    const total = pendingFiles.reduce((sum, f) => sum + f.size, 0);
    setStatus(status, `${pendingFiles.length} file${pendingFiles.length === 1 ? '' : 's'} · ${fmt(total)}`);
  } else if (!status.classList.contains('is-ok') && !status.classList.contains('is-error')) {
    setStatus(status, '');
  }
}

function openUploadSheet() {
  selectedAlbumId = (activeAlbum !== 'all' && activeAlbum !== 'movies' && activeAlbum !== 'general')
    ? activeAlbum
    : '';
  pendingFiles = [];
  fileInput.value = '';
  newAlbumName.value = '';
  setStatus(status, '');
  createShareState = newShareState(null);
  renderShareControls(document.querySelector('#create-share-controls'), createShareState).catch(() => {});
  renderAlbumPicker();
  renderPendingFiles();
  syncUploadReady();
  if (typeof uploadSheet.showModal === 'function') uploadSheet.showModal();
  else uploadSheet.setAttribute('open', '');
}

function closeUploadSheet() {
  if (typeof uploadSheet.close === 'function') uploadSheet.close();
  else uploadSheet.removeAttribute('open');
}

async function createAlbumFromInput() {
  const name = newAlbumName.value.trim();
  if (!name) {
    setStatus(status, 'Enter a folder name, e.g. Birthday yesterday.', 'error');
    newAlbumName.focus();
    return;
  }
  createAlbumBtn.disabled = true;
  try {
    const r = await fetch('/api/albums', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, ...shareStatePayload(createShareState || newShareState(null)) }),
    });
    const body = await r.json();
    if (!r.ok) throw new Error(body.error || 'Could not create folder.');
    albumItems.unshift(body);
    selectedAlbumId = body.id;
    newAlbumName.value = '';
    renderAlbumPicker();
    setStatus(status, `Folder “${body.name}” ready — choose files to upload.`, 'ok');
  } catch (err) {
    setStatus(status, err.message || 'Could not create folder.', 'error');
  } finally {
    createAlbumBtn.disabled = false;
  }
}

// Resumable chunked upload (server: lib/chunk-upload.js). A single POST per file
// failed for phone videos — Cloudflare drops bodies over 100 MB and any network blip
// or iPhone screen lock lost the whole file. Chunks retry and resume from the
// server's byte count, so a dropped connection only costs the chunk in flight.
const UPLOAD_MAX_RETRIES = 40;
const uploadSleep = (ms) => new Promise((r) => setTimeout(r, ms));

class UploadHttpError extends Error {
  constructor(message, statusCode, body) { super(message); this.statusCode = statusCode; this.body = body || {}; }
}

async function uploadJson(url, opts) {
  const r = await fetch(url, opts);
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new UploadHttpError(body.error || `Upload failed (${r.status})`, r.status, body);
  return body;
}

/** Waits until the page is visible and online again (iOS freezes hidden tabs). */
function waitForUploadNetwork() {
  if (document.visibilityState === 'visible' && navigator.onLine !== false) return Promise.resolve();
  return new Promise((resolve) => {
    const check = () => {
      if (document.visibilityState === 'visible' && navigator.onLine !== false) {
        document.removeEventListener('visibilitychange', check);
        window.removeEventListener('online', check);
        resolve();
      }
    };
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
  });
}

const retryableUpload = (err) => !(err instanceof UploadHttpError) || err.statusCode === 409 || err.statusCode >= 500 && err.statusCode !== 507;

async function uploadOne(file, albumId, onProgress = () => {}) {
  const fingerprint = `${file.name}|${file.size}|${file.lastModified || 0}`;
  let session = null;
  let offset = 0;
  let failures = 0;
  for (;;) {
    try {
      await waitForUploadNetwork();
      if (!session) {
        session = await uploadJson('/api/uploads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: file.name, size: file.size, type: file.type, albumId, fingerprint }),
        });
        offset = session.received || 0;
      }
      onProgress(offset / file.size);
      while (offset < file.size) {
        const end = Math.min(file.size, offset + (session.chunkSize || 8 * 1024 * 1024));
        // Read the slice into memory first: iOS sometimes stalls streaming a Blob
        // slice from the Photos picker, and a buffer makes Content-Length exact.
        const chunk = await file.slice(offset, end).arrayBuffer();
        const res = await uploadJson(`/api/uploads/${session.uploadId}?offset=${offset}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: chunk,
        });
        offset = res.received;
        failures = 0;
        onProgress(offset / file.size);
      }
      return await uploadJson(`/api/uploads/${session.uploadId}/complete`, { method: 'POST' });
    } catch (err) {
      if (err instanceof UploadHttpError && err.statusCode === 404 && session) session = null; // expired → restart
      else if (!retryableUpload(err)) throw err;
      failures += 1;
      if (failures > UPLOAD_MAX_RETRIES) throw new Error(`${file.name}: connection kept failing. Tap Upload to resume.`);
      if (err instanceof UploadHttpError && typeof err.body.received === 'number') offset = err.body.received;
      else if (session) {
        try { offset = (await uploadJson(`/api/uploads/${session.uploadId}`)).received; } catch { /* retry below */ }
      }
      await uploadSleep(Math.min(30000, 1000 * 2 ** Math.min(failures - 1, 5)));
    }
  }
}

let uploadWakeLock = null;
async function holdUploadWakeLock(on) {
  try {
    if (on && !uploadWakeLock && navigator.wakeLock) {
      uploadWakeLock = await navigator.wakeLock.request('screen');
      uploadWakeLock.addEventListener('release', () => { uploadWakeLock = null; });
    } else if (!on && uploadWakeLock) {
      await uploadWakeLock.release();
      uploadWakeLock = null;
    }
  } catch { /* unsupported or denied */ }
}
let uploadsRunning = false;
window.addEventListener('beforeunload', (e) => {
  if (!uploadsRunning) return;
  e.preventDefault();
  e.returnValue = '';
});
document.addEventListener('visibilitychange', () => {
  // iOS drops the wake lock when the page hides; take it back on return.
  if (uploadsRunning && document.visibilityState === 'visible') holdUploadWakeLock(true);
});

function setFileProgress(index, fraction, state) {
  const li = fileList.querySelector(`li[data-i="${index}"]`);
  if (!li) return;
  const bar = li.querySelector('.file-list-bar');
  if (bar) bar.style.width = `${Math.round(Math.max(0, Math.min(1, fraction)) * 100)}%`;
  const size = li.querySelector('.file-list-size');
  if (size && state) size.textContent = state;
  li.classList.toggle('is-done', state === 'Done');
  li.classList.toggle('is-failed', state === 'Failed');
}

async function runUploads() {
  if (!pendingFiles.length) {
    setStatus(status, 'Choose files to upload.', 'error');
    return;
  }
  const albumId = selectedAlbumId;
  if (!albumId) {
    setStatus(status, 'Choose or create a folder first — every upload lives in a folder.', 'error');
    return;
  }
  const files = [...pendingFiles];
  uploadBtn.disabled = true;
  browseFile.disabled = true;
  createAlbumBtn.disabled = true;
  uploadsRunning = true;
  holdUploadWakeLock(true);
  fileList.querySelectorAll('.file-list-remove').forEach((b) => { b.hidden = true; });
  const totalBytes = files.reduce((sum, f) => sum + f.size, 0) || 1;
  let doneBytes = 0;
  let done = 0;
  let failed = 0;
  const failedFiles = [];
  try {
    for (const [i, file] of files.entries()) {
      done += 1;
      uploadBtn.textContent = `Uploading ${done}/${files.length}…`;
      setFileProgress(i, 0, '0%');
      try {
        await uploadOne(file, albumId, (f) => {
          const pct = Math.round(((doneBytes + f * file.size) / totalBytes) * 100);
          setFileProgress(i, f, `${Math.round(f * 100)}%`);
          setStatus(status, `Uploading ${done}/${files.length} · ${pct}% — keep this screen open`);
        });
        setFileProgress(i, 1, 'Done');
      } catch (err) {
        failed += 1;
        failedFiles.push(file);
        setFileProgress(i, 0, 'Failed');
        setStatus(status, err.message || `Failed: ${file.name}`, 'error');
      }
      doneBytes += file.size;
    }
    // Failed files stay queued so tapping Upload again resumes them where they stopped.
    pendingFiles = failedFiles;
    fileInput.value = '';
    if (!failed) renderPendingFiles();
    await loadAlbums().catch(() => {});
    await load().catch(() => {});
    if (albumId) {
      activeAlbum = albumId;
      storageSet(ALBUM_KEY, albumId);
      renderLibrary();
    }
    if (failed === 0) {
      setStatus(status, `Uploaded ${files.length} file${files.length === 1 ? '' : 's'}.`, 'ok');
      markUpdatesSeen();
      suppressUpdateUntil = Date.now() + 15000;
      setTimeout(closeUploadSheet, 700);
    } else {
      renderPendingFiles();
      setStatus(status, `${failed} file${failed === 1 ? '' : 's'} didn't finish — tap Upload to resume.`, 'error');
    }
  } finally {
    uploadsRunning = false;
    holdUploadWakeLock(false);
    uploadBtn.textContent = 'Upload';
    browseFile.disabled = false;
    createAlbumBtn.disabled = false;
    uploadBtn.disabled = !pendingFiles.length || !selectedAlbumId;
  }
}

function bindUploadSheet() {
  openUpload.addEventListener('click', async () => {
    try {
      await loadAlbums();
    } catch {
      /* still open; picker shows general only */
    }
    openUploadSheet();
  });
  closeUpload.addEventListener('click', closeUploadSheet);
  uploadSheet.addEventListener('click', (e) => {
    if (e.target === uploadSheet) closeUploadSheet();
  });
  browseFile.addEventListener('click', () => {
    // iOS copies (and may convert) every picked video before the page sees any of
    // them — with many clips the picker's tick looks dead for minutes. Say so.
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      setStatus(status, 'After tapping ✓, iPhone needs a moment to prepare videos — keep this screen open.');
    }
    fileInput.click();
  });
  fileInput.addEventListener('change', () => {
    const next = Array.from(fileInput.files || []);
    if (!next.length) return;
    pendingFiles = pendingFiles.concat(next);
    fileInput.value = '';
    renderPendingFiles();
    syncUploadReady();
  });
  createAlbumBtn.addEventListener('click', createAlbumFromInput);
  newAlbumName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      createAlbumFromInput();
    }
  });
  uploadBtn.addEventListener('click', runUploads);
}

async function load() {
  skeletons();
  if (librarySearch) librarySearch.hidden = true;
  if (albumRail) albumRail.hidden = true;
  const [mediaRes] = await Promise.all([
    fetch('/api/media'),
    loadAlbums().catch(() => { albumItems = []; }),
    loadWatchProgress(),
    loadMyList(),
    fetchPipeline(),
  ]);
  if (!mediaRes.ok) throw new Error((await mediaRes.json()).error);
  mediaItems = await mediaRes.json();
  startPipelineTicker();
  // A theatre that is still open for this viewer takes the screen; only otherwise does
  // the URL hash reopen a solo play.
  const theatreReady = (typeof Theatre !== 'undefined' && Theatre.ready) ? Theatre.ready : Promise.resolve();
  theatreReady.then(() => {
    if (typeof Theatre !== 'undefined' && Theatre.active()) { Theatre.refreshStage(); return; }
    openWatchFromHash();
  });

  if (activeAlbum !== 'all' && activeAlbum !== 'movies' && activeAlbum !== 'general'
    && !albumItems.some((a) => a.id === activeAlbum)
    && !mediaItems.some((item) => item.albumId === activeAlbum)) {
    activeAlbum = 'all';
    storageSet(ALBUM_KEY, 'all');
  }

  renderLibrary();
  startUpdateWatcher();
  if (typeof Theatre !== 'undefined') Theatre.refreshStage();
}

function alertsSupported() {
  return typeof Notification !== 'undefined';
}

function canUseSystemNotifications() {
  return alertsSupported()
    && window.isSecureContext
    && Notification.permission === 'granted';
}

function syncNotifyButton() {
  if (!notifyBtn) return;
  notifyBtn.setAttribute('aria-pressed', String(alertsEnabled));
  notifyBtn.classList.toggle('is-on', alertsEnabled);
  notifyBtn.title = alertsEnabled
    ? 'Alerts on — toast when new media is added (keep this page open)'
    : 'Turn on alerts for new media';
}

async function enableAlerts() {
  alertsEnabled = true;
  storageSet(ALERTS_KEY, '1');

  // iPhone Safari (especially on http://) usually cannot show system banners.
  // Prefer quiet in-app alerts — don't scare users with a "blocked" message.
  if (alertsSupported() && window.isSecureContext && Notification.permission === 'default') {
    try { await Notification.requestPermission(); } catch { /* ignore */ }
  }

  syncNotifyButton();
  showPlayerToast(
    canUseSystemNotifications()
      ? 'Alerts on.'
      : 'Alerts on. Keep this page open to see new media.',
    { ms: 4000 },
  );
}

function disableAlerts() {
  alertsEnabled = false;
  storageSet(ALERTS_KEY, '0');
  syncNotifyButton();
  showPlayerToast('Alerts off.', { ms: 2500 });
}

function markUpdatesSeen(latestAt) {
  if (latestAt) storageSet(SEEN_KEY, latestAt);
  else {
    fetch('/api/updates')
      .then((r) => r.json())
      .then((body) => {
        if (body.latestAt) storageSet(SEEN_KEY, body.latestAt);
      })
      .catch(() => {});
  }
}

function notifyNewMedia(items) {
  const count = items.length;
  const first = items[0];
  const label = first?.albumName
    ? `${first.name} in ${first.albumName}`
    : (first?.name || 'New media');
  const message = count === 1
    ? `New on Cinewave: ${label}`
    : `${count} new items on Cinewave (latest: ${label})`;

  showPlayerToast(message, { ms: 10000 });

  if (alertsEnabled && canUseSystemNotifications() && document.hidden) {
    try {
      const n = new Notification('Cinewave', {
        body: message,
        tag: 'cinewave-new',
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch {
      /* ignore */
    }
  }
}

async function checkForUpdates({ initial = false } = {}) {
  if (Date.now() < suppressUpdateUntil) return;
  try {
    const r = await fetch('/api/updates');
    if (!r.ok) return;
    const body = await r.json();
    if (body.pendingAccess) {
      updateAccessAttention(body.pendingAccess.count, body.pendingAccess.latestAt);
    }
    if (body.movieRequests) {
      updateRequestsAttention(body.movieRequests.count);
      // A count change means someone requested (or another admin answered) —
      // refresh the panel list so it is current when the sheet opens.
      if (isAdmin && body.movieRequests.count !== adminPendingRequestCount()) {
        loadAdminRequests().catch(() => {});
      }
    }
    if (body.myRequests) {
      updateMyRequestsAttention(body.myRequests.replied);
    }
    const seen = storageGet(SEEN_KEY) || '';
    if (initial || !seen) {
      if (body.latestAt) storageSet(SEEN_KEY, body.latestAt);
      return;
    }
    if (!body.latestAt || body.latestAt <= seen) return;

    const fresh = (body.newest || []).filter((item) => item.createdAt > seen);
    storageSet(SEEN_KEY, body.latestAt);
    if (!fresh.length) return;

    if (alertsEnabled) notifyNewMedia(fresh);
    // Quietly refresh library so guests see new tiles.
    await loadAlbums().catch(() => {});
    const mediaRes = await fetch('/api/media');
    if (mediaRes.ok) {
      mediaItems = await mediaRes.json();
      await loadWatchProgress();
      renderLibrary();
    }
  } catch {
    /* ignore transient network errors */
  }
}

/* —— Access-request attention: badges on Settings entries + library banner ——
   The badge is persistent state (outstanding requests); the banner is the
   "something new arrived" alert and can be dismissed until the next request. */
let accessBannerEl = null;

function setAttnCount(el, count) {
  if (!el) return;
  el.hidden = count <= 0;
  el.textContent = count > 99 ? '99+' : String(count);
}

function markAccessRequestsSeen() {
  const latest = document.body.dataset.pendingAccessAt || '';
  if (latest) storageSet(ACCESS_SEEN_KEY, latest);
  hideAccessBanner();
}

function hideAccessBanner() {
  if (!accessBannerEl) return;
  accessBannerEl.classList.remove('is-open');
  const el = accessBannerEl;
  setTimeout(() => { el.remove(); }, 250);
  accessBannerEl = null;
}

function showAccessBanner(count) {
  const main = document.querySelector('main');
  if (!main) return;
  if (!accessBannerEl) {
    accessBannerEl = document.createElement('div');
    accessBannerEl.className = 'access-banner';
    accessBannerEl.setAttribute('role', 'status');
    main.insertBefore(accessBannerEl, main.firstChild);
    requestAnimationFrame(() => accessBannerEl?.classList.add('is-open'));
  }
  const noun = count === 1 ? '1 person is' : `${count} people are`;
  accessBannerEl.innerHTML = `
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" class="access-banner-icon"><path fill="currentColor" d="M10 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM4 15.25C4 12.9 6.69 11 10 11s6 1.9 6 4.25c0 .97-.78 1.75-1.75 1.75h-8.5C4.78 17 4 16.22 4 15.25Z"/></svg>
    <span class="access-banner-text"><strong>${noun} waiting for access</strong> to your vault. Approve or reject them in Settings.</span>
    <span class="access-banner-actions">
      <button type="button" class="primary access-banner-review">Review</button>
      <button type="button" class="ghost access-banner-later">Later</button>
    </span>`;
  accessBannerEl.querySelector('.access-banner-review')?.addEventListener('click', () => {
    markAccessRequestsSeen();
    document.dispatchEvent(new CustomEvent('cinewave:open-settings', { detail: { panel: 'access-panel' } }));
  });
  accessBannerEl.querySelector('.access-banner-later')?.addEventListener('click', markAccessRequestsSeen);
}

/* The gear's badge totals every kind of work waiting inside Settings
   (access requests + movie requests); each tab badges its own count. */
function syncSettingsAttention() {
  const access = Number(document.body.dataset.pendingAccess || 0);
  const movies = Number(document.body.dataset.pendingRequests || 0);
  const total = access + movies;
  setAttnCount(document.querySelector('#settings-attn-topbar'), total);
  setAttnCount(document.querySelector('#account-attn'), total);
  const accountBtn = document.querySelector('#app-menu-btn');
  if (accountBtn) {
    if (total) {
      accountBtn.dataset.waiting = '1';
      accountBtn.setAttribute('aria-label', `Account and settings — ${total} waiting in Settings`);
    } else {
      delete accountBtn.dataset.waiting;
      accountBtn.setAttribute('aria-label', accountBtn.title || 'Account and settings');
    }
  }
  const topbarBtn = document.querySelector('#open-settings-topbar');
  if (topbarBtn) {
    const parts = [];
    if (access) parts.push(`${access} access request${access === 1 ? '' : 's'}`);
    if (movies) parts.push(`${movies} movie request${movies === 1 ? '' : 's'}`);
    topbarBtn.setAttribute('aria-label', total ? `Settings — ${parts.join(', ')} waiting` : 'Settings');
    topbarBtn.title = total ? `Settings · ${parts.join(' · ')} waiting` : 'Settings';
  }
}

// Tab badge inside the settings sheet (nav is rebuilt on open, so keep any
// live instance in sync too).
function syncNavBadge(panelId, n) {
  const navItem = document.querySelector(`.settings-nav-item[data-target="${panelId}"]`);
  if (!navItem) return;
  let badge = navItem.querySelector('.attn-count');
  if (n > 0) {
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'attn-count attn-count-inline';
      badge.setAttribute('aria-hidden', 'true');
      navItem.append(badge);
    }
    setAttnCount(badge, n);
  } else if (badge) {
    badge.remove();
  }
}

function updateAccessAttention(count, latestAt) {
  if (!canManageAccess || authMode !== 'password') return;
  const n = Math.max(0, Number(count) || 0);
  document.body.dataset.pendingAccess = String(n);
  document.body.dataset.pendingAccessAt = latestAt || '';

  setAttnCount(document.querySelector('#access-pending-count'), n);
  syncSettingsAttention();
  syncNavBadge('access-panel', n);

  const seen = storageGet(ACCESS_SEEN_KEY) || '';
  const settingsOpen = document.querySelector('#settings-sheet')?.open;
  if (n > 0 && latestAt && latestAt > seen && !settingsOpen) {
    showAccessBanner(n);
  } else if (n <= 0) {
    hideAccessBanner();
  }
}

function updateRequestsAttention(count) {
  if (!isAdmin) return;
  const n = Math.max(0, Number(count) || 0);
  document.body.dataset.pendingRequests = String(n);
  syncSettingsAttention();
  syncNavBadge('requests-panel', n);
}

document.addEventListener('cinewave:access-viewed', markAccessRequestsSeen);

/* —— Movie requests ——
   Guests ask for a title through the topbar Request sheet; admins answer from
   Settings → Movie requests, either queueing the download in one click or
   replying why it can't happen. */
const requestBtn = document.querySelector('#request-btn');
const requestSheet = document.querySelector('#request-sheet');
const requestForm = document.querySelector('#request-form');
const requestStatus = document.querySelector('#request-status');
const requestMineList = document.querySelector('#request-mine-list');
const requestMineTitle = document.querySelector('#request-mine-title');
const requestsAdminList = document.querySelector('#requests-admin-list');
const requestsAdminStatus = document.querySelector('#requests-admin-status');

let myMovieRequests = [];
let adminMovieRequests = [];
let adminCanQueueRequests = false;

const REQUEST_STATUS_META = {
  pending: { label: 'Waiting for admin', chip: 'is-pending' },
  added: { label: 'Added', chip: 'is-added' },
  declined: { label: 'Not possible', chip: 'is-declined' },
};

// Canned replies for the admin request editor; each also sets the status.
const REQUEST_QUICK_REPLIES = [
  { label: 'Already there', status: 'added', text: "It's already in Cinewave — search for it in the library." },
  { label: 'Not out yet', status: 'pending', text: "No good copy is out yet — I'll add it once there is." },
  { label: 'Not possible', status: 'declined', text: 'Not possible right now.' },
];

function requestFacts(r) {
  return [r.year, r.language].filter(Boolean).join(' · ');
}

function latestRequestReply(list) {
  let latest = '';
  for (const r of list) {
    if (r.status !== 'pending' && r.updatedAt > latest) latest = r.updatedAt;
  }
  return latest;
}

function updateMyRequestsAttention(repliedAts) {
  if (!requestBtn || requestBtn.hidden) return;
  const seen = storageGet(REQUEST_SEEN_KEY) || '';
  const fresh = (repliedAts || []).filter((at) => at > seen);
  setAttnCount(document.querySelector('#request-attn'), fresh.length);
  requestBtn.title = fresh.length
    ? `${fresh.length} of your requests ${fresh.length === 1 ? 'has' : 'have'} an answer`
    : 'Ask the admins to add a movie';
}

function renderMyRequests() {
  if (!requestMineList) return;
  const rows = [...myMovieRequests].sort((a, b) => String(b.requestedAt).localeCompare(String(a.requestedAt)));
  if (requestMineTitle) requestMineTitle.hidden = !rows.length;
  if (!rows.length) {
    requestMineList.innerHTML = '';
    return;
  }
  requestMineList.innerHTML = rows.map((r) => {
    const meta = REQUEST_STATUS_META[r.status] || REQUEST_STATUS_META.pending;
    const facts = requestFacts(r);
    return `
      <div class="req-row" data-id="${r.id}">
        <div class="req-copy">
          <div class="req-title">
            <strong>${escapeHtml(r.title)}</strong>
            ${facts ? `<span class="req-facts">${escapeHtml(facts)}</span>` : ''}
            <span class="req-chip ${meta.chip}">${meta.label}</span>
          </div>
          ${r.note ? `<small class="req-note">“${escapeHtml(r.note)}”</small>` : ''}
          ${r.comment ? `<small class="req-reply"><strong>Admin:</strong> ${escapeHtml(r.comment)}</small>` : ''}
          <small class="req-by">Requested ${escapeHtml(formatPendingRequestedAt(r.requestedAt))}</small>
        </div>
        ${r.status === 'pending'
          ? `<div class="req-actions"><button type="button" class="ghost req-withdraw" data-id="${r.id}">Withdraw</button></div>`
          : ''}
      </div>`;
  }).join('');
  requestMineList.querySelectorAll('.req-withdraw').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const r = await fetch(`/api/requests/${btn.dataset.id}`, { method: 'DELETE' });
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Could not withdraw.');
        myMovieRequests = myMovieRequests.filter((q) => q.id !== btn.dataset.id);
        renderMyRequests();
      } catch (err) {
        setStatus(requestStatus, err.message, 'error');
      }
    });
  });
}

async function loadMyRequests() {
  const r = await fetch('/api/requests');
  if (!r.ok) return;
  const data = await r.json();
  myMovieRequests = Array.isArray(data.requests) ? data.requests : [];
  renderMyRequests();
  // Opening the sheet counts as reading the admins' replies.
  const latest = latestRequestReply(myMovieRequests);
  if (latest) storageSet(REQUEST_SEEN_KEY, latest);
  setAttnCount(document.querySelector('#request-attn'), 0);
  if (requestBtn) requestBtn.title = 'Ask the admins to add a movie';
}

function openRequestSheet() {
  if (!requestSheet) return;
  setStatus(requestStatus, '');
  if (typeof requestSheet.showModal === 'function' && !requestSheet.open) requestSheet.showModal();
  else requestSheet.setAttribute('open', '');
  document.body.classList.add('sheet-open');
  loadMyRequests().catch(() => {});
}

function closeRequestSheet() {
  if (!requestSheet) return;
  if (requestSheet.open) requestSheet.close();
  document.body.classList.remove('sheet-open');
}

requestBtn?.addEventListener('click', openRequestSheet);
document.querySelector('#close-request')?.addEventListener('click', closeRequestSheet);

/* —— Presence heartbeat: tell the server when this person is really using the app —— */
const PRESENCE_PING_MS = 30000;
const PRESENCE_INTERACTION_WINDOW_MS = 60000;
let presenceLastInteraction = 0;
let presenceLastPing = 0;

function presenceIsWatching() {
  for (const v of document.querySelectorAll('video')) {
    if (!v.paused && !v.ended && v.readyState >= 2) return true;
  }
  return false;
}

function presencePing(force = false) {
  if (document.hidden) return;
  const now = Date.now();
  // A film playing reports every 15 s so Activity's "now playing" stays close to real time.
  const every = typeof window.__cwPlayerReport === 'function' ? PRESENCE_PING_MS / 2 : PRESENCE_PING_MS;
  if (!force && now - presenceLastPing < every - 500) return;
  const engaged = now - presenceLastInteraction < PRESENCE_INTERACTION_WINDOW_MS;
  const watching = presenceIsWatching();
  let player = null;
  try { player = typeof window.__cwPlayerReport === 'function' ? window.__cwPlayerReport() : null; } catch { player = null; }
  if (!engaged && !watching && !player) return; // nothing to report; the updates poll keeps "tab open" alive
  presenceLastPing = now;
  fetch('/api/presence/ping', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ engaged, watching, player }),
    keepalive: true,
  }).catch(() => {});
}

function presenceLeave() {
  try {
    navigator.sendBeacon('/api/presence/ping', new Blob([JSON.stringify({ leaving: true })], { type: 'application/json' }));
  } catch { /* best effort */ }
}

(function startPresenceHeartbeat() {
  const mark = () => {
    const now = Date.now();
    const quiet = now - presenceLastInteraction > PRESENCE_PING_MS;
    presenceLastInteraction = now;
    // Coming back after a pause: say so right away rather than at the next tick.
    if (quiet) presencePing(true);
  };
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']) {
    document.addEventListener(ev, mark, { passive: true, capture: true });
  }
  let moveTick = 0;
  document.addEventListener('pointermove', () => {
    const now = Date.now();
    if (now - moveTick < 1000) return;
    moveTick = now;
    mark();
  }, { passive: true, capture: true });
  document.addEventListener('play', mark, true);
  setInterval(() => presencePing(), PRESENCE_PING_MS / 2);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) presenceLeave();
    else presencePing(true);
  });
  window.addEventListener('pagehide', presenceLeave);
})();

/* —— Activity: who is watching what, on which device (admins, when turned on in Settings) —— */
const insightsSheet = document.querySelector('#insights-sheet');
const insightsBtn = document.querySelector('#insights-btn');
const insightsPanel = document.querySelector('#insights-panel');
const insightsList = document.querySelector('#insights-list');
const insightsEmpty = document.querySelector('#insights-empty');
const insightsStatus = document.querySelector('#insights-status');
const insightsUpdated = document.querySelector('#insights-updated');
const INSIGHTS_REFRESH_MS = 5000;

let insightsRefreshTimer = null;
let insightsLoading = false;
let insightsView = 'now';
let insightsData = null;
const insightsOpenPeople = new Set();

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  const minutes = Math.floor(totalSec / 60);
  if (minutes < 1) return totalSec >= 30 ? '<1m' : '0m';
  const hours = Math.floor(minutes / 60);
  if (hours < 1) return `${minutes}m`;
  const days = Math.floor(hours / 24);
  if (days < 1) return minutes % 60 ? `${hours}h ${String(minutes % 60).padStart(2, '0')}m` : `${hours}h`;
  return `${days}d ${hours % 24}h`;
}

function formatClock(ms) {
  try {
    return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function formatRelative(ms, now) {
  const at = Number(ms);
  if (!Number.isFinite(at) || at <= 0) return 'never';
  const diff = Math.max(0, now - at);
  const sec = Math.round(diff / 1000);
  if (sec < 45) return 'just now';
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 6) return `${hr}h ago`;
  const then = new Date(at);
  const today = new Date(now);
  if (then.toDateString() === today.toDateString()) return `today at ${formatClock(at)}`;
  const yesterday = new Date(now - 86400000);
  if (then.toDateString() === yesterday.toDateString()) return `yesterday at ${formatClock(at)}`;
  try {
    const opts = then.getFullYear() === today.getFullYear()
      ? { day: 'numeric', month: 'short' }
      : { day: 'numeric', month: 'short', year: 'numeric' };
    return `${then.toLocaleDateString([], opts)} at ${formatClock(at)}`;
  } catch {
    return then.toLocaleString();
  }
}

const INSIGHTS_ROLE_LABEL = { superadmin: 'Superadmin', admin: 'Admin', guest: 'Guest' };
const INSIGHTS_MODE_LABEL = { package: 'Packaged stream', transcode: 'Live transcode', direct: 'Direct play', download: 'Download' };
const INSIGHTS_MODE_HINT = {
  package: 'Pre-encoded adaptive stream: lightest on the PC',
  transcode: 'Encoded live on the GPU while watching',
  direct: 'Original file sent as is',
  download: 'Saving the file to a device',
};
const INSIGHTS_FORM_LABEL = { phone: 'Phone', tablet: 'Tablet', desktop: 'Computer', tv: 'TV' };
const INSIGHTS_FORM_ICON = {
  phone: '<path fill="currentColor" d="M6.75 2A1.75 1.75 0 0 0 5 3.75v12.5c0 .97.78 1.75 1.75 1.75h6.5A1.75 1.75 0 0 0 15 16.25V3.75A1.75 1.75 0 0 0 13.25 2h-6.5Zm-.25 1.75a.25.25 0 0 1 .25-.25h6.5a.25.25 0 0 1 .25.25v12.5a.25.25 0 0 1-.25.25h-6.5a.25.25 0 0 1-.25-.25V3.75ZM8.75 14a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5h-2.5Z"/>',
  tablet: '<path fill="currentColor" d="M4.75 2A1.75 1.75 0 0 0 3 3.75v12.5c0 .97.78 1.75 1.75 1.75h10.5A1.75 1.75 0 0 0 17 16.25V3.75A1.75 1.75 0 0 0 15.25 2H4.75ZM4.5 3.75a.25.25 0 0 1 .25-.25h10.5a.25.25 0 0 1 .25.25v12.5a.25.25 0 0 1-.25.25H4.75a.25.25 0 0 1-.25-.25V3.75ZM8.75 14a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5h-2.5Z"/>',
  desktop: '<path fill="currentColor" d="M3.75 3A1.75 1.75 0 0 0 2 4.75v8.5c0 .97.78 1.75 1.75 1.75h4.5v1.5H6.5a.75.75 0 0 0 0 1.5h7a.75.75 0 0 0 0-1.5h-1.75V15h4.5A1.75 1.75 0 0 0 18 13.25v-8.5A1.75 1.75 0 0 0 16.25 3H3.75Zm-.25 1.75a.25.25 0 0 1 .25-.25h12.5a.25.25 0 0 1 .25.25v8.5a.25.25 0 0 1-.25.25H3.75a.25.25 0 0 1-.25-.25v-8.5Z"/>',
  tv: '<path fill="currentColor" d="M6.47 2.22a.75.75 0 0 1 1.06 0L10 4.69l2.47-2.47a.75.75 0 1 1 1.06 1.06L11.81 5h4.44c.97 0 1.75.78 1.75 1.75v8.5A1.75 1.75 0 0 1 16.25 17H3.75A1.75 1.75 0 0 1 2 15.25v-8.5C2 5.78 2.78 5 3.75 5h4.44L6.47 3.28a.75.75 0 0 1 0-1.06ZM3.75 6.5a.25.25 0 0 0-.25.25v8.5c0 .14.11.25.25.25h12.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25H3.75Z"/>',
};

function insightsIcon(form) {
  return `<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">${INSIGHTS_FORM_ICON[form] || INSIGHTS_FORM_ICON.desktop}</svg>`;
}

function formatMbps(bps) {
  const n = Number(bps) || 0;
  if (n <= 0) return '0 Mbps';
  if (n < 1e6) return `${Math.max(1, Math.round(n / 1e3))} kbps`;
  return `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} Mbps`;
}

function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i += 1; }
  return `${v.toFixed(v < 10 ? 1 : 0)} ${units[i]}`;
}

function formatMediaTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

function formatUptime(sec) {
  return formatDuration((Number(sec) || 0) * 1000);
}

let countryNames = null;
function countryName(code) {
  const c = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(c) || c === 'XX' || c === 'T1') return '';
  try {
    countryNames = countryNames || new Intl.DisplayNames([], { type: 'region' });
    return countryNames.of(c) || c;
  } catch {
    return c;
  }
}

function qualityLabel(height) {
  const h = Number(height) || 0;
  if (!h) return '';
  if (h >= 2000) return '4K';
  if (h >= 1300) return '1440p';
  if (h >= 1000) return '1080p';
  if (h >= 700) return '720p';
  return `${h}p`;
}

function personName(u) {
  return u?.email || u?.ip || 'Unknown';
}

function whereLabel(d, { skipIp = '' } = {}) {
  if (!d) return '';
  const net = d.lan ? 'Home network' : (countryName(d.country) || 'Internet');
  return [net, d.ip && d.ip !== skipIp ? d.ip : ''].filter(Boolean).join(' · ');
}

function insightsUserLine(u, now) {
  const parts = [];
  if (u.status === 'active') {
    parts.push(u.currentRunMs >= 60000 ? `Using now for ${formatDuration(u.currentRunMs)}` : 'Using now');
  } else if (u.status === 'idle') {
    parts.push('Tab open, not using');
    parts.push(`last used ${formatRelative(u.lastActive || u.lastSeen, now)}`);
  } else {
    parts.push(`Last used ${formatRelative(u.lastActive || u.lastSeen, now)}`);
  }
  return parts.join(' · ');
}

/** Simple single-series bar chart (accent hue), hover/focus tooltips via data-tip. */
function insightsBars(rows, { valueOf, labelOf, tipOf, tickEvery = 1, compact = false, floor = 1 }) {
  // The floor keeps a single minute from filling the whole chart.
  const max = Math.max(floor, ...rows.map(valueOf));
  const bars = rows.map((r, i) => {
    const v = valueOf(r);
    const pct = v > 0 ? Math.max(3, (v / max) * 100) : 0;
    const tick = i % tickEvery === 0 || i === rows.length - 1 ? escapeHtml(labelOf(r)) : '';
    return `<div class="ins-bar" tabindex="0" data-tip="${escapeHtml(tipOf(r))}" aria-label="${escapeHtml(tipOf(r))}">
        <span class="ins-bar-track"><span class="ins-bar-fill${v > 0 ? '' : ' is-zero'}" style="height:${pct.toFixed(1)}%"></span></span>
        <small>${tick}</small>
      </div>`;
  }).join('');
  return `<div class="ins-bars${compact ? ' is-compact' : ''}" role="img">${bars}</div>`;
}

/** Ranked horizontal bars: label, bar, value. */
function insightsRank(rows, { total }) {
  if (!rows.length) return '<p class="insights-empty">No plays in the last 7 days.</p>';
  const max = Math.max(1, ...rows.map((r) => r.value));
  return `<ul class="ins-rank" role="list">${rows.map((r) => `
      <li>
        <span class="ins-rank-label">${r.icon || ''}${escapeHtml(r.label)}</span>
        <span class="ins-rank-bar"><i style="width:${Math.max(2, (r.value / max) * 100).toFixed(1)}%"></i></span>
        <span class="ins-rank-value">${escapeHtml(r.text)}${total ? ` <small>${Math.round((r.value / total) * 100)}%</small>` : ''}</span>
      </li>`).join('')}</ul>`;
}

function dayLabel(dk, { short = false } = {}) {
  const [y, m, d] = String(dk).split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  try {
    return short
      ? date.toLocaleDateString([], { day: 'numeric' })
      : date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
  } catch {
    return dk;
  }
}

function renderInsightsSummary(data) {
  const box = document.querySelector('#insights-summary');
  if (!box) return;
  const c = data.counts || {};
  const sv = data.server || {};
  const today = (data.stats?.daily || []).slice(-1)[0] || {};
  const tiles = [
    { value: c.streams || 0, label: c.downloads ? `Streaming · ${c.downloads} downloading` : 'Streaming now', live: (c.streams || 0) > 0 },
    { value: (c.active || 0), label: `Using now · ${(c.active || 0) + (c.idle || 0)} online` },
    { value: formatMbps(sv.bandwidth), label: 'Upload now' },
    { value: formatDuration(today.watchMs || 0), label: `Watched today · ${today.plays || 0} plays` },
  ];
  box.innerHTML = tiles.map((t) => `
    <div class="insights-stat${t.live ? ' is-active' : ''}"><strong>${escapeHtml(String(t.value))}</strong><span>${escapeHtml(t.label)}</span></div>`).join('');
}

function renderInsightsStreams(data) {
  const box = document.querySelector('#insights-streams');
  const note = document.querySelector('#insights-stream-note');
  if (!box) return;
  const streams = Array.isArray(data.streams) ? data.streams : [];
  if (note) note.textContent = streams.length ? `${streams.length} active` : '';
  if (!streams.length) {
    box.innerHTML = '<p class="insights-empty insights-empty-card">Nothing is playing right now.</p>';
    return;
  }
  box.innerHTML = streams.map((st) => {
    const pct = st.duration > 0 ? Math.min(100, (st.position / st.duration) * 100) : 0;
    const d = st.device || {};
    const q = qualityLabel(st.height);
    const stateLabel = { playing: 'Playing', paused: 'Paused', buffering: 'Buffering', downloading: 'Downloading' }[st.state] || st.state;
    const who = st.email || d.ip || 'Someone';
    const chips = [
      [INSIGHTS_MODE_LABEL[st.mode] || st.mode, INSIGHTS_MODE_HINT[st.mode] || '', `is-${st.mode}`],
      q ? [q + (st.width ? ` · ${st.width}×${st.height}` : ''), 'Picture being shown', ''] : null,
      st.bitrate ? [formatMbps(st.bitrate), 'Stream bitrate', ''] : null,
      [`↑ ${formatMbps(st.bandwidth)}`, 'Upload to this device right now', ''],
      st.speed && st.speed !== 1 ? [`${st.speed}×`, 'Playback speed', ''] : null,
      st.audio ? [`🔊 ${st.audio}`, 'Audio track', ''] : null,
      st.subtitle ? [`CC ${st.subtitle}`, 'Subtitles', ''] : null,
      st.buffer ? [`${st.buffer}s buffered`, 'Seconds loaded ahead', ''] : null,
      st.dropped > 50 ? [`${st.dropped} dropped frames`, 'Frames the device could not show in time', 'is-warn'] : null,
    ].filter(Boolean);
    const thumb = `/thumb/${encodeURIComponent(st.itemId)}${st.thumbVersion ? `?v=${encodeURIComponent(st.thumbVersion)}` : ''}`;
    return `
      <article class="ins-stream is-${escapeHtml(st.state)}">
        <img class="ins-stream-thumb" src="${thumb}" alt="">
        <div class="ins-stream-main">
          <div class="ins-stream-top">
            <div class="ins-stream-title">
              <strong>${escapeHtml(st.title)}</strong>
              <small>${escapeHtml([st.episode, st.year].filter(Boolean).join(' · '))}</small>
            </div>
            <span class="ins-state is-${escapeHtml(st.state)}">${escapeHtml(stateLabel)}</span>
          </div>
          <div class="ins-stream-who">
            <span class="ins-who-name">${escapeHtml(who)}${st.me ? ' <em class="insights-user-you">you</em>' : ''}</span>
            <span class="ins-who-device">${insightsIcon(d.form)} ${escapeHtml(d.label || '')}</span>
            <span class="ins-who-where">${escapeHtml(whereLabel(d, { skipIp: who }))}</span>
          </div>
          ${st.mode === 'download'
            ? `<div class="ins-progress-row"><span>${escapeHtml(formatBytes(st.bytes))} sent</span><span>started ${escapeHtml(formatRelative(st.startedAt, data.now))}</span></div>`
            : `<div class="ins-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><i style="width:${pct.toFixed(2)}%"></i></div>
               <div class="ins-progress-row"><span>${escapeHtml(formatMediaTime(st.position))} / ${escapeHtml(formatMediaTime(st.duration))}</span><span>${Math.round(pct)}% · watched ${escapeHtml(formatDuration(st.watchMs))}</span></div>`}
          <div class="ins-chips">${chips.map(([t, tip, cls]) => `<span class="ins-chip ${cls}" title="${escapeHtml(tip)}">${escapeHtml(t)}</span>`).join('')}</div>
        </div>
      </article>`;
  }).join('');
}

function renderInsightsServer(data) {
  const box = document.querySelector('#insights-server');
  if (!box) return;
  const sv = data.server || {};
  const c = data.counts || {};
  const memPct = sv.memTotal ? Math.round((sv.memUsed / sv.memTotal) * 100) : 0;
  const meter = (pct) => `<span class="ins-meter${pct >= 85 ? ' is-hot' : ''}"><i style="width:${Math.min(100, Math.max(0, pct))}%"></i></span>`;
  const p = sv.pipeline;
  const rows = [
    { label: 'CPU', value: sv.cpu == null ? '…' : `${sv.cpu}%`, extra: sv.cpu == null ? '' : meter(sv.cpu) },
    { label: 'Memory', value: `${formatBytes(sv.memUsed)} of ${formatBytes(sv.memTotal)}`, extra: meter(memPct) },
    sv.disk ? {
      label: 'Library disk',
      value: `${formatBytes(sv.disk.free)} free of ${formatBytes(sv.disk.total)}`,
      extra: meter(sv.disk.total ? ((sv.disk.total - sv.disk.free) / sv.disk.total) * 100 : 0),
    } : null,
    { label: 'Live transcodes', value: `${c.transcodes || 0} of ${sv.transcodeSlots || 0} slots`, extra: meter(sv.transcodeSlots ? ((c.transcodes || 0) / sv.transcodeSlots) * 100 : 0) },
    { label: 'Upload now', value: formatMbps(sv.bandwidth) },
    p ? {
      label: 'Encode queue',
      value: p.encoding.length
        ? p.encoding.map((j) => `${j.name} ${Math.round(j.progress)}%`).join(', ') + (p.queued ? ` · ${p.queued} waiting` : '')
        : (p.queued ? `${p.queued} waiting` : 'Idle'),
    } : null,
    p ? { label: 'Library streams', value: `${p.ready} ready${p.failed ? ` · ${p.failed} failed` : ''}` } : null,
    { label: 'Cinewave up for', value: `${formatUptime(sv.uptime)} · PC up ${formatUptime(sv.hostUptime)}` },
  ].filter(Boolean);
  box.innerHTML = rows.map((r) => `
    <div class="ins-server-row"><span>${escapeHtml(r.label)}</span><strong>${escapeHtml(r.value)}</strong>${r.extra || ''}</div>`).join('');
}

function renderInsightsPeople(data) {
  if (!insightsList) return;
  const now = Number(data.now) || Date.now();
  const users = Array.isArray(data.users) ? data.users : [];
  insightsList.innerHTML = users.map((u) => {
    const name = personName(u);
    const role = INSIGHTS_ROLE_LABEL[u.role] || (u.role ? 'Member' : 'No longer allowed');
    const statusLabel = u.status === 'active' ? 'Using now' : u.status === 'idle' ? 'Tab open, not using' : 'Offline';
    const open = insightsOpenPeople.has(u.key);
    const avg = u.runs ? u.totalMs / u.runs : 0;
    const facts = [
      ['Watched this week', formatDuration(u.weekWatchMs)],
      ['Watched in total', formatDuration(u.watchMs)],
      ['Time in Cinewave', `${formatDuration(u.totalMs)} · ${u.runs || 0} visits`],
      ['Average visit', formatDuration(avg)],
      ['Titles watched', String(u.titles || 0)],
      ['Data today', formatBytes(u.bytesToday)],
      ['Data this week', formatBytes(u.bytesWeek)],
      ['Data in total', formatBytes(u.bytesTotal)],
      ['First seen', formatRelative(u.firstSeen, now)],
      ['Last address', u.ip || '—'],
    ];
    const devices = (u.devices || []).map((d) => `
      <li>${insightsIcon(d.form)}<span><strong>${escapeHtml(d.label)}</strong><small>${escapeHtml([whereLabel(d), formatRelative(d.lastSeen, now)].filter(Boolean).join(' · '))}</small></span></li>`).join('');
    const recent = (u.recent || []).map((r) => {
      const pct = r.duration > 0 ? Math.round((r.position / r.duration) * 100) : 0;
      return `<li><span><strong>${escapeHtml(r.title)}${r.episode ? ` · ${escapeHtml(r.episode)}` : ''}</strong><small>${escapeHtml([formatRelative(r.end, now), r.device, INSIGHTS_MODE_LABEL[r.mode]].filter(Boolean).join(' · '))}</small></span><em>${escapeHtml(r.mode === 'download' ? 'Download' : `${formatDuration(r.watchMs)}${pct ? ` · ${pct}%` : ''}`)}</em></li>`;
    }).join('');
    const spark = insightsBars(u.daily || [], {
      valueOf: (r) => r.watchMs,
      labelOf: (r) => dayLabel(r.day, { short: true }),
      tipOf: (r) => `${dayLabel(r.day)}: ${formatDuration(r.watchMs)} watched`,
      tickEvery: 13,
      compact: true,
      floor: 30 * 60000,
    });
    return `
      <li class="insights-user is-${escapeHtml(u.status)}${open ? ' is-open' : ''}" data-key="${escapeHtml(u.key)}">
        <button type="button" class="insights-user-row" aria-expanded="${open}">
          <span class="insights-dot" role="img" aria-label="${statusLabel}"></span>
          <span class="insights-user-main">
            <strong class="insights-user-name">
              <span class="insights-user-email">${escapeHtml(name)}</span>
              ${u.me ? '<em class="insights-user-you">you</em>' : ''}
            </strong>
            <small class="insights-user-meta">${escapeHtml(role)} · ${escapeHtml(insightsUserLine(u, now))}${u.devices?.[0] ? ` · ${escapeHtml(u.devices[0].label)}` : ''}</small>
          </span>
          <span class="insights-user-time">
            <strong>${escapeHtml(formatDuration(u.todayMs))} today</strong>
            <small>${escapeHtml(formatDuration(u.totalMs))} in total</small>
          </span>
          <svg class="insights-chevron" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M5.22 7.72a.75.75 0 0 1 1.06 0L10 11.44l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.78a.75.75 0 0 1 0-1.06Z"/></svg>
        </button>
        <div class="insights-user-detail"${open ? '' : ' hidden'}>
          <dl class="ins-facts">${facts.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>
          <div class="ins-detail-cols">
            <section><h4>Watching, last 14 days</h4>${spark}</section>
            <section><h4>Devices</h4>${devices ? `<ul class="ins-devices" role="list">${devices}</ul>` : '<p class="insights-empty">No devices yet.</p>'}</section>
          </div>
          <section><h4>Recently watched</h4>${recent ? `<ul class="ins-recent" role="list">${recent}</ul>` : '<p class="insights-empty">Nothing watched since tracking began.</p>'}</section>
        </div>
      </li>`;
  }).join('');
  if (insightsEmpty) insightsEmpty.hidden = users.length > 0;
}

function renderInsightsStats(data) {
  const box = document.querySelector('#insights-stats');
  if (!box) return;
  const st = data.stats || {};
  const daily = st.daily || [];
  const today = daily[daily.length - 1] || {};
  const tiles = [
    [formatDuration(st.weekWatchMs), 'Watched, last 7 days'],
    [String(st.weekPlays || 0), 'Plays, last 7 days'],
    [String(today.peak || 0), 'Most streams at once today'],
    [formatBytes(today.bytes), 'Data sent today'],
  ];
  const watchTotal = (st.forms || []).reduce((s, r) => s + r.watchMs, 0);
  const modeTotal = (st.modes || []).reduce((s, r) => s + r.watchMs, 0);
  const top = (st.topTitles || []).map((t, i) => `
    <li><span class="ins-top-rank">${i + 1}</span><img src="/thumb/${encodeURIComponent(t.itemId)}${t.thumbVersion ? `?v=${encodeURIComponent(t.thumbVersion)}` : ''}" alt="" loading="lazy" decoding="async">
      <span><strong>${escapeHtml(t.title)}${t.episode ? ` · ${escapeHtml(t.episode)}` : ''}</strong><small>${t.viewers} ${t.viewers === 1 ? 'person' : 'people'} · ${t.plays} ${t.plays === 1 ? 'play' : 'plays'}</small></span>
      <em>${escapeHtml(formatDuration(t.watchMs))}</em></li>`).join('');
  const hours = (st.hours || []).map((ms, h) => ({ h, ms }));
  const hourName = (h) => {
    try { return new Date(2000, 0, 1, h).toLocaleTimeString([], { hour: 'numeric' }); } catch { return `${h}:00`; }
  };
  box.innerHTML = `
    <div class="insights-summary ins-stat-tiles">${tiles.map(([v, l]) => `<div class="insights-stat"><strong>${escapeHtml(v)}</strong><span>${escapeHtml(l)}</span></div>`).join('')}</div>
    <section class="ins-card">
      <div class="insights-section-head"><h3>Watch time, last 14 days</h3></div>
      ${insightsBars(daily, {
        valueOf: (r) => r.watchMs,
        labelOf: (r) => dayLabel(r.day, { short: true }),
        tipOf: (r) => `${dayLabel(r.day)}: ${formatDuration(r.watchMs)} watched · ${r.plays} plays · ${r.viewers} ${r.viewers === 1 ? 'person' : 'people'} · peak ${r.peak} at once · ${formatBytes(r.bytes)} sent`,
        tickEvery: 1,
        floor: 60 * 60000,
      })}
    </section>
    <div class="ins-stats-grid">
      <section class="ins-card">
        <div class="insights-section-head"><h3>Top titles, last 7 days</h3></div>
        ${top ? `<ol class="ins-top" role="list">${top}</ol>` : '<p class="insights-empty">No plays in the last 7 days.</p>'}
      </section>
      <section class="ins-card">
        <div class="insights-section-head"><h3>Devices</h3><span>watch time, 7 days</span></div>
        ${insightsRank((st.forms || []).map((r) => ({ label: INSIGHTS_FORM_LABEL[r.label] || r.label, icon: insightsIcon(r.label), value: r.watchMs, text: formatDuration(r.watchMs) })), { total: watchTotal })}
        <div class="insights-section-head"><h3>How it was streamed</h3></div>
        ${insightsRank((st.modes || []).map((r) => ({ label: INSIGHTS_MODE_LABEL[r.label] || r.label, value: r.watchMs, text: formatDuration(r.watchMs) })), { total: modeTotal })}
      </section>
    </div>
    <section class="ins-card">
      <div class="insights-section-head"><h3>Busiest hours, last 7 days</h3></div>
      ${insightsBars(hours, {
        valueOf: (r) => r.ms,
        labelOf: (r) => hourName(r.h),
        tipOf: (r) => `${hourName(r.h)}: ${formatDuration(r.ms)} of watching started`,
        tickEvery: 6,
        floor: 30 * 60000,
      })}
    </section>
    <p class="insights-foot">Watch time comes from the streams themselves, so the TV and Android apps count too. History began when this dashboard was added.</p>`;
}

/**
 * Audience: how many people Cinewave has and how engaged they are, using the usual
 * product-analytics measures (DAU / WAU / MAU, stickiness, retention, activation).
 */
function renderInsightsAudience(data) {
  const box = document.querySelector('#insights-audience');
  if (!box) return;
  const a = data.audience || {};
  if (a.error || !a.daily) {
    box.innerHTML = `<p class="insights-empty">Audience numbers are not available${a.error ? `: ${escapeHtml(a.error)}` : ''}.</p>`;
    return;
  }
  const st = data.stats || {};
  const pct = (x) => (x == null ? '—' : `${Math.round(x * 100)}%`);
  const acc = a.accounts || {};
  const f = a.funnel || {};
  const ret = a.retention || {};
  const comp = st.completion || {};
  const since = (ms) => {
    try { return new Date(ms).toLocaleDateString([], { day: 'numeric', month: 'short' }); } catch { return ''; }
  };
  const stickNote = a.stickiness >= 0.5 ? 'Great' : a.stickiness >= 0.2 ? 'Healthy' : 'Low';
  const tile = (value, label, hint, cls = '') => `
    <div class="insights-stat${cls ? ` ${cls}` : ''}" title="${escapeHtml(hint)}"><strong>${escapeHtml(String(value))}</strong><span>${escapeHtml(label)}</span></div>`;

  const tiles = [
    tile(acc.total || 0, `Accounts · ${acc.admins || 0} admins${acc.pending ? ` · ${acc.pending} waiting` : ''}`, 'Approved email logins. Waiting = access requests not yet approved.'),
    tile(a.dau, 'Active today (DAU)', 'Distinct people who used Cinewave today.'),
    tile(a.wau, 'Active, 7 days (WAU)', 'Distinct people active in the last 7 days.'),
    tile(a.mau, `Active, 30 days (MAU)${acc.total ? ` · ${pct(a.mau / acc.total)} of accounts` : ''}`, 'Distinct people active in the last 30 days.'),
    tile(pct(a.stickiness), `Stickiness · ${stickNote}`, `Average daily actives (${a.avgDau}) ÷ monthly actives. Consumer apps: 20% is healthy, 50% is great.`, a.stickiness >= 0.2 ? 'is-good' : 'is-warn'),
    tile(ret.rate == null ? '—' : pct(ret.rate), `Came back this week · ${ret.returned || 0} of ${ret.previous || 0}`, 'Week-over-week retention: of the people active 8–14 days ago, how many were active again in the last 7 days.'),
    tile(a.newWeek, `New this week · ${a.newMonth} in 30 days`, 'People seen for the first time.'),
    tile(comp.rate == null ? '—' : pct(comp.rate), `Finished what they started · ${comp.finished || 0} of ${comp.started || 0}`, 'Completion rate: titles a person watched to at least 90%, out of titles they started.'),
  ];

  const funnelRows = [
    ['Approved', f.approved],
    ['Set password', f.signedUp],
    ['Visited', f.visited],
    ['Watched', f.watched],
    ['Watched, 30 days', f.watched30],
  ].map(([label, value]) => ({ label, value: value || 0, text: String(value || 0) }));

  const now = data.now || Date.now();
  const dormant = (a.dormant || []).map((d) => `
      <li>
        <span class="aud-who"><strong>${escapeHtml(d.email)}</strong><small>${escapeHtml(d.role === 'admin' ? 'Admin' : 'Guest')}${d.signedUp ? '' : ' · never set a password'}</small></span>
        <span class="aud-when">${d.lastSeen ? `Last seen ${escapeHtml(formatRelative(d.lastSeen, now))}` : 'Never signed in'}</span>
      </li>`).join('');

  const top = (a.top || []).map((u, i) => `
      <li>
        <span class="ins-top-rank">${i + 1}</span>
        <span class="aud-who"><strong>${escapeHtml(u.email || u.ip || 'Unknown')}</strong><small>${u.titles} ${u.titles === 1 ? 'title' : 'titles'} watched</small></span>
        <span class="aud-when">${u.days} ${u.days === 1 ? 'day' : 'days'} · ${escapeHtml(formatDuration(u.activeMs))}</span>
      </li>`).join('');

  const perViewer = st.weekViewers ? st.weekWatchMs / st.weekViewers : 0;

  box.innerHTML = `
    <div class="insights-summary ins-stat-tiles aud-tiles">${tiles.join('')}</div>
    <section class="ins-card">
      <div class="insights-section-head"><h3>Active people per day, last 30 days</h3><span>avg ${escapeHtml(String(a.avgDau))} a day</span></div>
      ${insightsBars(a.daily, {
        valueOf: (r) => r.active,
        labelOf: (r) => dayLabel(r.day, { short: true }),
        tipOf: (r) => `${dayLabel(r.day)}: ${r.active} ${r.active === 1 ? 'person' : 'people'} active${r.new ? ` · ${r.new} new` : ''}`,
        tickEvery: 5,
        floor: 3,
      })}
    </section>
    <div class="ins-stats-grid">
      <section class="ins-card">
        <div class="insights-section-head"><h3>From invite to watching</h3><span>accounts</span></div>
        ${insightsRank(funnelRows, { total: f.approved || 0 })}
        <p class="insights-foot">Each step is a share of approved accounts. A big drop between two steps is where people get stuck.</p>
      </section>
      <section class="ins-card">
        <div class="insights-section-head"><h3>Most regular, last 30 days</h3><span>days active</span></div>
        ${top ? `<ol class="ins-top aud-list" role="list">${top}</ol>` : '<p class="insights-empty">Nobody was active in the last 30 days.</p>'}
        <div class="insights-section-head"><h3>Watching, last 7 days</h3></div>
        <ul class="aud-facts" role="list">
          <li><span>People who watched</span><strong>${st.weekViewers || 0}</strong></li>
          <li><span>Watch time per viewer</span><strong>${escapeHtml(formatDuration(perViewer))}</strong></li>
          <li><span>Plays per viewer</span><strong>${st.weekViewers ? (st.weekPlays / st.weekViewers).toFixed(1) : '0'}</strong></li>
        </ul>
      </section>
    </div>
    <section class="ins-card">
      <div class="insights-section-head"><h3>Not seen in 30 days</h3><span>${(a.dormant || []).length} of ${acc.total || 0} accounts</span></div>
      ${dormant ? `<ul class="aud-list aud-dormant" role="list">${dormant}</ul>` : '<p class="insights-empty">Every account has been active in the last 30 days.</p>'}
      <p class="insights-foot">Worth a reminder, or removing from Access in Settings if they no longer need it.</p>
    </section>
    <p class="insights-foot">People are counted once each, by login. Visits are tracked since ${escapeHtml(since(a.trackingSince))}${a.trackedDays < 30 ? `, so 30-day figures cover ${a.trackedDays} days so far` : ''}. Completion counts plays since ${st.historySince ? escapeHtml(since(st.historySince)) : 'history began'}.</p>`;
}

function renderInsights(data) {
  if (!data) return;
  insightsData = data;
  renderInsightsSummary(data);
  if (insightsView === 'now') {
    renderInsightsStreams(data);
    renderInsightsServer(data);
  } else if (insightsView === 'people') {
    renderInsightsPeople(data);
  } else if (insightsView === 'audience') {
    renderInsightsAudience(data);
  } else {
    renderInsightsStats(data);
  }
  if (insightsUpdated) insightsUpdated.textContent = `Live · updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}`;
}

function setInsightsView(view) {
  insightsView = view;
  document.querySelectorAll('.insights-tab').forEach((b) => {
    const on = b.dataset.view === view;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.insights-view').forEach((v) => { v.hidden = v.dataset.view !== view; });
  if (insightsData) renderInsights(insightsData);
}

async function loadInsights({ quiet = false } = {}) {
  if (insightsLoading) return;
  insightsLoading = true;
  try {
    const r = await fetch('/api/activity', { cache: 'no-store' });
    if (r.status === 403) {
      const body = await r.json().catch(() => ({}));
      if (insightsStatus) setStatus(insightsStatus, body.error || 'Activity is not available.', 'error');
      if (body.disabled && insightsBtn) insightsBtn.hidden = true;
      stopInsightsRefresh();
      return;
    }
    if (!r.ok) throw new Error(`Request failed (${r.status})`);
    renderInsights(await r.json());
    if (insightsStatus) setStatus(insightsStatus, '');
  } catch {
    if (!quiet && insightsStatus) setStatus(insightsStatus, 'Could not refresh. Check your connection.', 'error');
  } finally {
    insightsLoading = false;
  }
}

function startInsightsRefresh() {
  stopInsightsRefresh();
  insightsRefreshTimer = setInterval(() => {
    if (document.hidden || !insightsSheet?.open) return;
    loadInsights({ quiet: true }).catch(() => {});
  }, INSIGHTS_REFRESH_MS);
}

function stopInsightsRefresh() {
  if (insightsRefreshTimer) clearInterval(insightsRefreshTimer);
  insightsRefreshTimer = null;
}

function openInsightsSheet() {
  if (!insightsSheet) return;
  if (typeof insightsSheet.showModal === 'function' && !insightsSheet.open) insightsSheet.showModal();
  else insightsSheet.setAttribute('open', '');
  document.body.classList.add('sheet-open');
  if (insightsStatus) setStatus(insightsStatus, '');
  loadInsights().catch(() => {});
  startInsightsRefresh();
}

function closeInsightsSheet() {
  if (!insightsSheet) return;
  stopInsightsRefresh();
  if (insightsSheet.open) insightsSheet.close();
  document.body.classList.remove('sheet-open');
}

if (insightsSheet) {
  insightsBtn?.addEventListener('click', openInsightsSheet);
  document.querySelector('#close-insights')?.addEventListener('click', closeInsightsSheet);
  insightsSheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeInsightsSheet();
  });
  insightsSheet.addEventListener('click', (e) => {
    // A tap on the scrim (outside the card) closes, like the other sheets.
    if (e.target === insightsSheet) closeInsightsSheet();
  });
  document.querySelectorAll('.insights-tab').forEach((b) => b.addEventListener('click', () => setInsightsView(b.dataset.view)));
  insightsList?.addEventListener('click', (e) => {
    const row = e.target.closest('.insights-user-row');
    if (!row) return;
    const li = row.closest('.insights-user');
    const key = li?.dataset.key;
    if (!key) return;
    const open = !insightsOpenPeople.has(key);
    if (open) insightsOpenPeople.add(key); else insightsOpenPeople.delete(key);
    li.classList.toggle('is-open', open);
    row.setAttribute('aria-expanded', String(open));
    const detail = li.querySelector('.insights-user-detail');
    if (detail) detail.hidden = !open;
  });
  document.querySelector('#insights-refresh')?.addEventListener('click', () => loadInsights().catch(() => {}));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && insightsSheet.open) loadInsights({ quiet: true }).catch(() => {});
  });
}

/* Settings → Activity: the superadmin turns the dashboard on or off for admins. */
const activityPanel = document.querySelector('#activity-panel');
const activityToggle = document.querySelector('#activity-enabled');
activityToggle?.addEventListener('change', async () => {
  const status = document.querySelector('#activity-settings-status');
  const enabled = activityToggle.checked;
  activityToggle.disabled = true;
  try {
    const r = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activity: { enabled } }),
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Could not save.');
    if (insightsBtn) insightsBtn.hidden = !enabled;
    if (!enabled) closeInsightsSheet();
    setStatus(status, enabled ? 'On. Activity is in the account menu.' : 'Off. Activity is hidden for everyone.', 'ok');
  } catch (err) {
    activityToggle.checked = !enabled;
    setStatus(status, err.message || 'Could not save.', 'error');
  } finally {
    activityToggle.disabled = false;
  }
});
requestSheet?.addEventListener('close', () => document.body.classList.remove('sheet-open'));
requestSheet?.addEventListener('click', (e) => {
  if (e.target === requestSheet) closeRequestSheet();
});

requestForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.querySelector('#request-title')?.value.trim();
  if (!title) {
    setStatus(requestStatus, 'Enter a movie title.', 'error');
    return;
  }
  const payload = {
    title,
    year: document.querySelector('#request-year')?.value.trim() || '',
    language: document.querySelector('#request-language')?.value.trim() || '',
    note: document.querySelector('#request-note')?.value.trim() || '',
  };
  setStatus(requestStatus, 'Sending…');
  try {
    const r = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Could not send the request.');
    ['#request-title', '#request-year', '#request-language', '#request-note'].forEach((sel) => {
      const el = document.querySelector(sel);
      if (el) el.value = '';
    });
    if (body.request) myMovieRequests.push(body.request);
    renderMyRequests();
    setStatus(requestStatus, 'Request sent — the admins have been flagged.', 'ok');
  } catch (err) {
    setStatus(requestStatus, err.message || 'Could not send the request.', 'error');
  }
});

/* ---- admin side ---- */
function adminPendingRequestCount() {
  return adminMovieRequests.filter((r) => r.status === 'pending').length;
}

async function mutateMovieRequest(id, body, method = 'PUT') {
  setStatus(requestsAdminStatus, 'Saving…');
  try {
    const r = await fetch(`/api/requests/${id}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: method === 'DELETE' ? undefined : JSON.stringify(body),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Could not update the request.');
    setStatus(requestsAdminStatus, 'Saved.', 'ok');
    await loadAdminRequests();
    return true;
  } catch (err) {
    setStatus(requestsAdminStatus, err.message || 'Update failed.', 'error');
    return false;
  }
}

function renderAdminRequests() {
  if (!requestsAdminList) return;
  const pending = adminMovieRequests
    .filter((r) => r.status === 'pending')
    .sort((a, b) => String(b.requestedAt).localeCompare(String(a.requestedAt)));
  const resolved = adminMovieRequests
    .filter((r) => r.status !== 'pending')
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

  if (!pending.length && !resolved.length) {
    requestsAdminList.innerHTML = '<p class="access-empty">No movie requests yet. Guests can send one from the Request button in the top bar.</p>';
    return;
  }

  const row = (r) => {
    const meta = REQUEST_STATUS_META[r.status] || REQUEST_STATUS_META.pending;
    const facts = requestFacts(r);
    const isPending = r.status === 'pending';
    return `
      <div class="req-row ${isPending ? 'is-open' : 'is-done'}" data-id="${r.id}">
        <div class="req-copy">
          <div class="req-title">
            <strong>${escapeHtml(r.title)}</strong>
            ${facts ? `<span class="req-facts">${escapeHtml(facts)}</span>` : ''}
            ${!isPending ? `<span class="req-chip ${meta.chip}">${meta.label}</span>` : ''}
          </div>
          ${r.note ? `<small class="req-note">“${escapeHtml(r.note)}”</small>` : ''}
          <small class="req-by">${escapeHtml(r.requestedBy)} · ${escapeHtml(formatPendingRequestedAt(r.requestedAt))}</small>
          ${r.comment ? `<small class="req-reply"><strong>Reply:</strong> ${escapeHtml(r.comment)}</small>` : ''}
        </div>
        <div class="req-actions">
          ${isPending && adminCanQueueRequests
            ? `<button type="button" class="primary req-add">Add to downloads</button>` : ''}
          <button type="button" class="ghost req-edit">${r.comment ? 'Edit reply' : 'Reply'}</button>
          ${!isPending ? `<button type="button" class="ghost req-delete">Delete</button>` : ''}
        </div>
        <div class="req-editor" hidden>
          <div class="req-quick">
            ${REQUEST_QUICK_REPLIES.map((q, i) =>
              `<button type="button" class="req-quick-btn" data-i="${i}">${escapeHtml(q.label)}</button>`).join('')}
          </div>
          <select class="req-status" aria-label="Mark request as">
            <option value="pending"${r.status === 'pending' ? ' selected' : ''}>Keep waiting</option>
            <option value="added"${r.status === 'added' ? ' selected' : ''}>Added</option>
            <option value="declined"${r.status === 'declined' ? ' selected' : ''}>Not possible</option>
          </select>
          <input type="text" class="req-comment" maxlength="300"
            placeholder="Reply to the requester"
            value="${escapeHtml(r.comment || '')}">
          <button type="button" class="primary req-editor-save">Send reply</button>
          <button type="button" class="ghost req-editor-cancel">Cancel</button>
        </div>
      </div>`;
  };

  requestsAdminList.innerHTML = [
    pending.length ? `<h3 class="settings-label">Waiting (${pending.length})</h3>` : '',
    ...pending.map(row),
    resolved.length ? `<h3 class="settings-label req-resolved-label">Answered</h3>` : '',
    ...resolved.map(row),
  ].join('');

  requestsAdminList.querySelectorAll('.req-row').forEach((rowEl) => {
    const id = rowEl.dataset.id;
    const editor = rowEl.querySelector('.req-editor');
    const request = adminMovieRequests.find((q) => q.id === id);
    rowEl.querySelector('.req-add')?.addEventListener('click', async (e) => {
      e.target.disabled = true;
      e.target.textContent = 'Queueing…';
      const ok = await mutateMovieRequest(id, { action: 'add' });
      if (ok && permissions.telegram) loadTelegramJobs().catch(() => {});
      if (!ok) {
        e.target.disabled = false;
        e.target.textContent = 'Add to downloads';
      }
    });
    const showEditor = () => {
      if (!editor) return;
      editor.hidden = false;
      editor.querySelector('.req-comment')?.focus();
    };
    rowEl.querySelector('.req-edit')?.addEventListener('click', showEditor);
    rowEl.querySelector('.req-editor-cancel')?.addEventListener('click', () => { if (editor) editor.hidden = true; });
    editor?.querySelectorAll('.req-quick-btn').forEach((btn) => btn.addEventListener('click', () => {
      const q = REQUEST_QUICK_REPLIES[Number(btn.dataset.i)];
      editor.querySelector('.req-status').value = q.status;
      editor.querySelector('.req-comment').value = q.text;
    }));
    rowEl.querySelector('.req-editor-save')?.addEventListener('click', () => {
      const status = editor?.querySelector('.req-status')?.value || request?.status;
      const comment = editor?.querySelector('.req-comment')?.value.trim() || '';
      mutateMovieRequest(id, {
        status,
        comment: comment || (status === 'declined' ? 'Not possible right now.' : ''),
      });
    });
    rowEl.querySelector('.req-delete')?.addEventListener('click', () => {
      mutateMovieRequest(id, null, 'DELETE');
    });
  });
}

async function loadAdminRequests() {
  if (!isAdmin) return;
  const r = await fetch('/api/requests');
  if (!r.ok) return;
  const data = await r.json();
  adminMovieRequests = Array.isArray(data.requests) ? data.requests : [];
  adminCanQueueRequests = Boolean(data.canQueue);
  renderAdminRequests();
  updateRequestsAttention(adminPendingRequestCount());
}

function startUpdateWatcher() {
  if (updateTimer) return;
  checkForUpdates({ initial: true });
  updateTimer = setInterval(() => checkForUpdates(), 20000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkForUpdates();
  });
}

function formatExpiry(until) {
  if (!until) return '';
  const ms = Date.parse(until) - Date.now();
  if (!Number.isFinite(ms) || ms <= 0) return 'expired';
  const hrs = Math.floor(ms / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  if (hrs >= 1) return `${hrs}h ${mins}m left`;
  return `${Math.max(1, mins)}m left`;
}

function setAccessStatus(message, kind = '') {
  if (!accessStatus) return;
  accessStatus.textContent = message || '';
  accessStatus.classList.toggle('is-error', kind === 'error');
  accessStatus.classList.toggle('is-ok', kind === 'ok');
}

function renderIpChips(container, entries, selectedId, onSelect, onRemove) {
  if (!container) return;
  container.innerHTML = '';
  if (!entries.length) {
    container.innerHTML = `<p class="access-empty">No ${accessSubjectLabel()}s yet.</p>`;
    return;
  }
  for (const entry of entries) {
    const id = subjectId(entry);
    const chip = document.createElement('div');
    chip.className = `access-ip-chip${selectedId === id ? ' is-selected' : ''}`;
    chip.innerHTML = `
      <button type="button" class="access-ip-select">${escapeHtml(id)}</button>
      <button type="button" class="access-ip-remove" title="Remove" aria-label="Remove ${escapeHtml(id)}"><svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L8.94 10l-4.72 4.72a.75.75 0 1 0 1.06 1.06L10 11.06l4.72 4.72a.75.75 0 1 0 1.06-1.06L11.06 10l4.72-4.72a.75.75 0 0 0-1.06-1.06L10 8.94 5.28 4.22Z"/></svg></button>`;
    chip.querySelector('.access-ip-select').addEventListener('click', () => onSelect(id));
    chip.querySelector('.access-ip-remove').addEventListener('click', (e) => {
      e.stopPropagation();
      onRemove(id);
    });
    container.append(chip);
  }
}

function formatPendingRequestedAt(value) {
  const ms = Date.parse(value || '');
  if (!Number.isFinite(ms)) return '';
  try {
    return new Date(ms).toLocaleString();
  } catch {
    return '';
  }
}

function renderPendingRequests(container, pending) {
  if (!container) return;
  const rows = Array.isArray(pending) ? pending : [];
  const pendingTitle = document.querySelector('#access-pending-title');
  const showPending = isEmailAuthMode() && authMode === 'password';
  container.hidden = !showPending;
  if (pendingTitle) pendingTitle.hidden = !showPending;
  if (!showPending) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML = '';
  if (!rows.length) {
    container.innerHTML = '<p class="access-empty">No pending access requests.</p>';
    return;
  }
  for (const entry of rows) {
    const email = String(entry.email || entry.id || '').trim();
    if (!email) continue;
    const row = document.createElement('div');
    row.className = 'access-pending-row';
    const when = formatPendingRequestedAt(entry.requestedAt);
    row.innerHTML = `
      <div class="access-pending-copy">
        <strong>${escapeHtml(email)}</strong>
        ${when ? `<small>Requested ${escapeHtml(when)}</small>` : '<small>Awaiting approval</small>'}
      </div>
      <div class="access-pending-actions">
        <button type="button" class="primary access-pending-approve">Approve</button>
        <button type="button" class="ghost access-pending-reject">Reject</button>
      </div>`;
    row.querySelector('.access-pending-approve')?.addEventListener('click', () => {
      selectedGuestIp = email;
      mutateAccess('/api/access/guests', { action: 'approve', email });
    });
    row.querySelector('.access-pending-reject')?.addEventListener('click', () => {
      mutateAccess('/api/access/guests', { action: 'reject', email });
    });
    container.append(row);
  }
}

function renderGrantControls(container, entry, kind) {
  if (!container) return;
  container.innerHTML = '';
  if (!entry) {
    container.innerHTML = `<p class="access-empty">Select an ${accessSubjectLabel()} to edit features.</p>`;
    return;
  }
  const id = subjectId(entry);
  const title = document.createElement('h4');
  title.className = 'access-grants-title';
  title.textContent = `Features for ${id}`;
  container.append(title);

  for (const [feature, label] of Object.entries(ACCESS_FEATURE_LABELS)) {
    const g = entry.grants?.[feature] || { enabled: false, until: null };
    const row = document.createElement('div');
    row.className = 'access-grant-row';

    const left = document.createElement('div');
    left.className = 'access-grant-copy';
    left.innerHTML = `<strong>${escapeHtml(label)}</strong>`;
    if (kind === 'guest' && g.enabled && g.until) {
      const hint = document.createElement('small');
      hint.textContent = `Expires ${new Date(g.until).toLocaleString()} · ${formatExpiry(g.until)}`;
      left.append(hint);
    }

    const right = document.createElement('div');
    right.className = 'access-grant-actions';

    if (kind === 'guest' && !g.enabled) {
      const hours = document.createElement('select');
      hours.className = 'access-hours';
      hours.setAttribute('aria-label', 'Duration hours');
      for (let h = 1; h <= 24; h++) {
        const opt = document.createElement('option');
        opt.value = String(h);
        opt.textContent = `${h}h`;
        if (h === 2) opt.selected = true;
        hours.append(opt);
      }
      right.append(hours);
      const enableBtn = document.createElement('button');
      enableBtn.type = 'button';
      enableBtn.className = 'secondary';
      enableBtn.textContent = 'Enable';
      enableBtn.addEventListener('click', () => {
        setGrant(id, feature, true, Number(hours.value));
      });
      right.append(enableBtn);
    } else if (kind === 'guest' && g.enabled) {
      const off = document.createElement('button');
      off.type = 'button';
      off.className = 'ghost';
      off.textContent = 'Revoke';
      off.addEventListener('click', () => setGrant(id, feature, false));
      right.append(off);
    } else {
      const toggle = document.createElement('input');
      toggle.type = 'checkbox';
      toggle.className = 'settings-switch';
      toggle.checked = Boolean(g.enabled);
      toggle.addEventListener('change', () => {
        setGrant(id, feature, toggle.checked);
      });
      right.append(toggle);
    }

    row.append(left, right);
    container.append(row);
  }
}

function renderAccessUi() {
  if (!accessState) return;
  syncAccessLabels();
  const showAdmin = canManageAdmins;
  const showGuest = canManageAccess;
  if (accessAdminSection) accessAdminSection.hidden = !showAdmin;
  if (accessGuestSection) accessGuestSection.hidden = !showGuest;

  if (showAdmin) {
    const admins = accessState.admins || [];
    if (!selectedAdminIp || !admins.some((a) => subjectId(a) === selectedAdminIp)) {
      selectedAdminIp = subjectId(admins[0]) || '';
    }
    renderIpChips(
      accessAdminIps,
      admins,
      selectedAdminIp,
      (id) => {
        selectedAdminIp = id;
        if (accessAdminPicker) accessAdminPicker.hidden = true;
        renderAccessUi();
      },
      (id) => {
        if (!confirm(`Remove ${id} from Admins?\n\nThey lose admin rights straight away.`)) return;
        mutateAccess('/api/access/admins', { action: 'remove', ...accessPayloadKey(id) });
      }
    );
    const selected = admins.find((a) => subjectId(a) === selectedAdminIp);
    renderGrantControls(accessAdminGrants, selected, 'admin');
  }

  if (showGuest) {
    renderPendingRequests(accessPendingList, accessState.pending || []);
    const guests = accessState.guests || [];
    if (!selectedGuestIp || !guests.some((g) => subjectId(g) === selectedGuestIp)) {
      selectedGuestIp = subjectId(guests[0]) || '';
    }
    renderIpChips(
      accessGuestIps,
      guests,
      selectedGuestIp,
      (id) => {
        selectedGuestIp = id;
        if (accessGuestAddForm) accessGuestAddForm.hidden = true;
        renderAccessUi();
      },
      (id) => {
        if (!confirm(`Remove ${id} from Guests?\n\nThey can no longer open Cinewave.`)) return;
        mutateAccess('/api/access/guests', { action: 'remove', ...accessPayloadKey(id) });
      }
    );
    const selected = guests.find((g) => subjectId(g) === selectedGuestIp);
    renderGrantControls(accessGuestGrants, selected, 'guest');
  }

  if (authMode === 'password') {
    const pending = Array.isArray(accessState.pending) ? accessState.pending : [];
    let latest = '';
    for (const p of pending) {
      const at = String(p.requestedAt || '');
      if (at > latest) latest = at;
    }
    updateAccessAttention(pending.length, latest);
  }
}

async function mutateAccess(url, body) {
  setAccessStatus('Saving…');
  try {
    const r = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Could not update access.');
    accessState = data;
    renderAccessUi();
    setAccessStatus('Saved.', 'ok');
  } catch (err) {
    setAccessStatus(err.message || 'Update failed.', 'error');
  }
}

async function setGrant(id, feature, enabled, hours) {
  const body = { ...accessPayloadKey(id), feature, enabled };
  if (enabled && hours != null) body.hours = hours;
  await mutateAccess('/api/access/grants', body);
}

async function loadAccess() {
  if (!canManageAccess) return;
  const r = await fetch('/api/access');
  if (!r.ok) return;
  accessState = await r.json();
  renderAccessUi();
}

/* The account button and the top of its menu: your initial, your role, and the
   email or address you are signed in as (in full, so nobody has to guess). */
function renderAccountIdentity() {
  const roleLabel = userRole === 'superadmin' ? 'Superadmin' : userRole === 'admin' ? 'Admin' : 'Guest';
  const idLabel = myEmail || myIp || '';
  const initial = myEmail
    ? myEmail.trim().charAt(0).toUpperCase()
    : (userRole === 'superadmin' ? 'SA' : roleLabel.charAt(0));
  for (const id of ['#account-avatar', '#account-avatar-lg']) {
    const el = document.querySelector(id);
    if (el) {
      el.textContent = initial || '·';
      el.dataset.role = userRole;
    }
  }
  const role = document.querySelector('#account-role');
  if (role) role.textContent = roleLabel;
  const who = document.querySelector('#account-id');
  if (who) {
    who.textContent = idLabel;
    who.hidden = !idLabel;
  }
  const btn = document.querySelector('#app-menu-btn');
  if (btn) {
    const label = idLabel ? `Account and settings · ${roleLabel} · ${idLabel}` : `Account and settings · ${roleLabel}`;
    btn.title = label;
    if (!btn.dataset.waiting) btn.setAttribute('aria-label', label);
  }
}

function applyPanelVisibility() {
  const anyPanel = isAdmin || canManageAccess || permissions.folder || permissions.email || permissions.telegram;
  if (folderSection) folderSection.hidden = !anyPanel;
  if (accessPanel) accessPanel.hidden = !canManageAccess;
  const requestsPanelEl = document.querySelector('#requests-panel');
  if (requestsPanelEl) requestsPanelEl.hidden = !isAdmin;
  if (folderPanel) folderPanel.hidden = !permissions.folder;
  if (emailPanel) emailPanel.hidden = !permissions.email;
  if (telegramPanel) telegramPanel.hidden = !permissions.telegram;
  // Downloads is the Telegram bot's queue, so it rides on the same permission.
  if (downloadsPanel) downloadsPanel.hidden = !permissions.telegram;
  if (openDownloads) openDownloads.hidden = !permissions.telegram;
  // Film details affect what every viewer sees on a title, so it sits with the
  // other library-wide settings rather than behind its own permission.
  if (metadataPanel) metadataPanel.hidden = !permissions.folder;
}

async function loadSettings() {
  const w = await fetch('/api/whoami');
  if (w.status === 401) {
    const body = await w.json().catch(() => ({}));
    if (body.needLogin || body.authMode === 'password') {
      window.location.href = '/login';
      return;
    }
  }
  if (!w.ok) return;
  const me = await w.json();
  userRole = me.role || (me.admin ? 'admin' : 'guest');
  isAdmin = Boolean(me.admin) || userRole === 'superadmin';
  isHost = Boolean(me.host);
  myIp = me.ip || '';
  myEmail = me.email || '';
  authMode = me.authMode === 'password' || me.authMode === 'cloudflare' || me.authMode === 'ip'
    ? me.authMode
    : 'ip';
  canManageAccess = Boolean(me.canManageAccess);
  canManageAdmins = Boolean(me.canManageAdmins);
  permissions = {
    delete: Boolean(me.permissions?.delete),
    folder: Boolean(me.permissions?.folder),
    email: Boolean(me.permissions?.email),
    telegram: Boolean(me.permissions?.telegram),
  };
  document.body.classList.toggle('is-admin', isAdmin);
  if (packagingPanel) packagingPanel.hidden = !isAdmin;
  // Activity: the superadmin switches it on in Settings; admins then find it in the menu.
  if (activityPanel) activityPanel.hidden = userRole !== 'superadmin';
  if (activityToggle) activityToggle.checked = Boolean(me.activityEnabled);
  if (insightsBtn) insightsBtn.hidden = !me.activity;
  document.body.classList.toggle('is-superadmin', userRole === 'superadmin');
  document.body.classList.toggle('is-host', isHost);
  document.body.dataset.role = userRole;
  document.body.dataset.authMode = authMode;
  syncAccessLabels();

  if (logoutBtn) {
    logoutBtn.hidden = authMode !== 'password' || isHost;
    // The separator only exists to set Sign out apart — drop it when there is
    // nothing below it.
    const sep = document.querySelector('#app-menu-logout-sep');
    if (sep) sep.hidden = logoutBtn.hidden;
  }

  renderAccountIdentity();

  applyPanelVisibility();

  if (permissions.folder || permissions.email) {
    const browseBtn = document.querySelector('#browse-folder');
    const pathHint = document.querySelector('#folder-path-hint');
    if (browseBtn) browseBtn.hidden = !isHost;
    if (pathHint && permissions.folder) {
      pathHint.hidden = false;
      pathHint.textContent = isHost
        ? 'Browse opens a folder picker on this PC, or type a path below.'
        : 'On phones and other devices, type the vault PC path (e.g. D:\\Movies). Browse is only on the vault PC.';
    }
    const r = await fetch('/api/settings');
    if (r.ok) {
      const settings = await r.json();
      if (folderPath) folderPath.value = settings.sharedFolder || '';
      fillNotifyForm(settings);
      fillMetadataForm(settings);
    }
  }

  // Movie requests: guests send them, admins answer them.
  if (requestBtn) requestBtn.hidden = isAdmin;
  if (isAdmin) await loadAdminRequests().catch(() => {});

  if (canManageAccess) await loadAccess();
  if (permissions.telegram) {
    await loadTelegramConfig();
    startTelegramJobsWatcher();
  }
  if (isAdmin) startPackagingWatcher();
}

// —— Packaging panel (admin): live view of the background encode queue ——
function startPackagingWatcher() {
  if (packagingTimer || !packagingList) return;
  loadPackagingJobs();
  packagingTimer = setInterval(() => { if (!document.hidden) loadPackagingJobs(); }, 5000);
}

async function loadPackagingJobs() {
  if (!packagingList) return;
  try {
    const r = await fetch('/api/packages');
    if (!r.ok) return;
    renderPackagingJobs(await r.json());
  } catch { /* ignore */ }
}

function renderPackagingJobs(data) {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  const order = { processing: 0, pending: 1, failed: 2, ready: 3 };
  jobs.sort((a, b) => {
    const d = (order[a.status] ?? 9) - (order[b.status] ?? 9);
    if (d) return d;
    if (a.status === 'pending') {
      const qa = a.queuePosition < 0 ? 1e9 : a.queuePosition;
      const qb = b.queuePosition < 0 ? 1e9 : b.queuePosition;
      if (qa !== qb) return qa - qb;
    }
    // Newest first, so a movie that just finished is at the top rather than buried
    // alphabetically among 100+ ready packages.
    const t = String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    return t || String(a.name).localeCompare(String(b.name));
  });
  const count = (st) => jobs.filter((j) => j.status === st).length;
  const parts = [];
  if (count('processing')) parts.push(`${count('processing')} building`);
  if (count('pending')) parts.push(`${count('pending')} queued`);
  if (count('failed')) parts.push(`${count('failed')} failed`);
  parts.push(`${count('ready')} ready`);
  const paused = data?.liveNow >= data?.deferAtLive;
  if (packagingSummary) {
    packagingSummary.textContent = `${parts.join(' · ')}${paused ? ` — paused while ${data.liveNow} live streams run` : ''}`;
  }
  if (!jobs.length) {
    packagingList.innerHTML = '<p class="telegram-jobs-empty">No packages yet.</p>';
    return;
  }
  packagingList.innerHTML = jobs.map((j) => {
    const st = j.status;
    const cls = st === 'processing' ? 'is-active' : st === 'pending' ? 'is-queued' : st === 'failed' ? 'is-failed' : 'is-completed';
    const label = st === 'processing' ? `${j.progress}%` : st === 'pending'
      ? (j.queuePosition >= 0 ? `Queued #${j.queuePosition + 1}` : 'Queued')
      : st === 'failed' ? 'Failed' : 'Ready';
    const detail = st === 'processing' ? j.stage
      : st === 'ready' ? [j.ladder ? j.ladder.join(' + ') : '', j.encoder].filter(Boolean).join(' · ')
      : st === 'failed' ? (j.error || 'Build failed') : '';
    const removeBtn = st !== 'processing'
      ? `<button type="button" class="ghost pkg-action" data-id="${j.id}" data-act="remove" title="Drop this job and delete its package files">Remove</button>`
      : '';
    const actions = (st === 'pending' && j.queuePosition > 0
      ? `<button type="button" class="ghost pkg-action" data-id="${j.id}" data-act="next">Build next</button>`
      : st === 'failed'
        ? `<button type="button" class="ghost pkg-action" data-id="${j.id}" data-act="retry">Retry</button>`
        : st === 'ready'
          ? `<button type="button" class="ghost pkg-action" data-id="${j.id}" data-act="retry" title="Delete and rebuild this package">Rebuild</button>`
          : '') + removeBtn;
    return `
      <div class="telegram-job ${cls}" data-id="${j.id}">
        <div class="telegram-job-head">
          <strong>${esc(j.name)}</strong>
          <span class="telegram-job-state">${esc(label)}</span>
        </div>
        ${detail ? `<div class="telegram-job-status">${esc(detail)}</div>` : ''}
        ${st === 'processing' ? `<div class="telegram-job-progress"><div class="telegram-job-progress-bar" style="width:${j.progress}%"></div></div>` : ''}
        ${actions ? `<div class="telegram-job-actions">${actions}</div>` : ''}
      </div>`;
  }).join('');
  packagingList.querySelectorAll('.pkg-action').forEach((btn) => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        await fetch(`/api/packages/${btn.dataset.id}/${btn.dataset.act}`, { method: 'POST' });
      } catch { /* ignore */ }
      await loadPackagingJobs();
    });
  });
}

function fillNotifyForm(settings) {
  const n = settings.notifyEmail || {};
  const smtp = n.smtp || {};
  notifyEnabled.checked = Boolean(n.enabled);
  notifyTo.value = Array.isArray(n.to) ? n.to.join('\n') : String(n.to || '');
  loadNotifyMembers().catch(() => {});
  notifyFrom.value = n.from || '';
  notifyVaultUrl.value = n.vaultUrl || '';
  notifySmtpHost.value = smtp.host || '';
  notifySmtpPort.value = smtp.port != null && smtp.port !== '' ? smtp.port : '';
  notifySmtpSecure.checked = Boolean(smtp.secure);
  notifySmtpUser.value = smtp.user || '';
  notifySmtpPass.value = '';
  notifySmtpPass.placeholder = smtp.hasPass ? 'Saved — leave blank to keep' : 'App password';
  if (notifyPassHint) {
    notifyPassHint.hidden = !smtp.hasPass;
    notifyPassHint.textContent = smtp.hasPass
      ? 'Password on file. Leave blank to keep it.'
      : '';
  }
}

function fillMetadataForm(settings) {
  if (!omdbKeyInput) return;
  omdbKeyInput.value = '';
  omdbKeyInput.placeholder = settings.hasOmdbApiKey
    ? 'Saved — leave blank to keep'
    : 'Paste your OMDb key';
  if (omdbKeyHint) {
    if (settings.hasOmdbApiKey) {
      omdbKeyHint.textContent = 'Key on file. IMDb and Rotten Tomatoes scores are shown.';
    } else if (settings.hasTmdbApiKey) {
      omdbKeyHint.textContent = 'Without a key, titles still show descriptions, cast and a TMDB score.';
    } else {
      omdbKeyHint.textContent = 'No TMDB key either — film details are unavailable until one is set.';
    }
  }
}

metadataForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const key = omdbKeyInput.value.trim();
  if (!key) {
    setStatus(metadataStatus, 'Enter a key, or leave the field alone to keep the saved one.', 'error');
    return;
  }
  // Catch dead keys at save time: a fresh OMDb key returns "Invalid API key!"
  // until its email activation link is clicked, and the failure is otherwise silent.
  setStatus(metadataStatus, 'Checking the key with OMDb…');
  try {
    const test = await fetch(`https://www.omdbapi.com/?apikey=${encodeURIComponent(key)}&t=Inception`);
    const verdict = await test.json();
    if (verdict?.Response === 'False' && /api key/i.test(verdict.Error || '')) {
      setStatus(metadataStatus, 'OMDb rejected this key. If it is new, click the activation link OMDb emailed you, then save again.', 'error');
      return;
    }
  } catch { /* offline or CORS hiccup — let the save proceed */ }
  setStatus(metadataStatus, 'Saving…');
  const r = await fetch('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metadata: { omdbApiKey: key } }),
  });
  const body = await r.json();
  if (!r.ok) {
    setStatus(metadataStatus, body.error || 'Could not save the key.', 'error');
    return;
  }
  fillMetadataForm(body);
  // Cached entries were built without ratings, so drop them and let the next open
  // refetch. Cheap: the server re-reads TMDB from its own cache path anyway.
  infoCache.clear();
  setStatus(metadataStatus, 'Saved. IMDb and Rotten Tomatoes scores will appear on next open.', 'ok');
});

folderForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setStatus(folderStatus, 'Saving…');
  const r = await fetch('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sharedFolder: folderPath.value }),
  });
  const body = await r.json();
  if (!r.ok) {
    setStatus(folderStatus, body.error, 'error');
    return;
  }
  setStatus(
    folderStatus,
    body.sharedFolder ? 'Folder is now shared.' : 'Folder sharing cleared.',
    'ok',
  );
  load();
});

notifyForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setStatus(notifyStatus, 'Saving…');
  const payload = {
    notifyEmail: {
      enabled: notifyEnabled.checked,
      to: notifyTo.value,
      from: notifyFrom.value.trim(),
      vaultUrl: notifyVaultUrl.value.trim(),
      smtp: {
        host: notifySmtpHost.value.trim(),
        port: Number(notifySmtpPort.value || 587),
        secure: notifySmtpSecure.checked,
        user: notifySmtpUser.value.trim(),
        pass: notifySmtpPass.value,
      },
    },
  };
  const r = await fetch('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await r.json();
  if (!r.ok) {
    setStatus(notifyStatus, body.error || 'Could not save.', 'error');
    return;
  }
  fillNotifyForm(body);
  setStatus(notifyStatus, 'Email settings saved.', 'ok');
});

if (accessAddAdmin) {
  accessAddAdmin.addEventListener('click', () => {
    if (!accessAdminPicker || !accessState) return;
    const remaining = accessState.remainingForAdmin || [];
    if (!remaining.length) {
      setAccessStatus(
        isEmailAuthMode()
          ? 'No remaining guest emails to promote. Add a guest first.'
          : 'No remaining allowlisted IPs to promote. Add a guest first.',
        'error',
      );
      accessAdminPicker.hidden = true;
      return;
    }
    accessAdminPicker.hidden = false;
    accessAdminPicker.innerHTML = remaining.map((id) => `
      <button type="button" class="secondary access-pick-ip" data-id="${escapeHtml(id)}">${escapeHtml(id)}</button>
    `).join('');
    accessAdminPicker.querySelectorAll('.access-pick-ip').forEach((btn) => {
      btn.addEventListener('click', () => {
        accessAdminPicker.hidden = true;
        selectedAdminIp = btn.dataset.id;
        mutateAccess('/api/access/admins', { action: 'add', ...accessPayloadKey(btn.dataset.id) });
      });
    });
  });
}

if (accessAddGuest) {
  accessAddGuest.addEventListener('click', () => {
    if (!accessGuestAddForm) return;
    accessGuestAddForm.hidden = false;
    accessGuestIpInput?.focus();
  });
}

if (accessGuestIpCancel) {
  accessGuestIpCancel.addEventListener('click', () => {
    if (accessGuestAddForm) accessGuestAddForm.hidden = true;
  });
}

if (accessGuestIpSave) {
  accessGuestIpSave.addEventListener('click', () => {
    const id = (accessGuestIpInput?.value || '').trim();
    if (!id) {
      setAccessStatus(`Enter a guest ${accessSubjectLabel()}.`, 'error');
      return;
    }
    const payload = { action: 'add', ...accessPayloadKey(id) };
    selectedGuestIp = id;
    mutateAccess('/api/access/guests', payload).then(() => {
      if (accessGuestAddForm) accessGuestAddForm.hidden = true;
      if (accessGuestIpInput) accessGuestIpInput.value = '';
    });
  });
}

logoutBtn?.addEventListener('click', async () => {
  try {
    await fetch('/api/logout', { method: 'POST' });
  } catch {
    /* still leave */
  }
  window.location.href = '/login';
});

document.querySelector('#browse-folder')?.addEventListener('click', async () => {
  if (!isHost) {
    setStatus(
      folderStatus,
      'Browse is only on the vault PC. Type the path here (e.g. D:\\Movies) and tap Use this folder.',
      'error',
    );
    return;
  }
  setStatus(folderStatus, 'Opening folder picker…');
  const browseBtn = document.querySelector('#browse-folder');
  browseBtn.disabled = true;
  try {
    const r = await fetch('/api/choose-folder', { method: 'POST' });
    const body = await r.json();
    if (!r.ok) {
      setStatus(folderStatus, body.error, 'error');
      return;
    }
    if (body.sharedFolder) folderPath.value = body.sharedFolder;
    setStatus(
      folderStatus,
      body.sharedFolder
        ? 'Folder selected. Click “Use this folder” to share it.'
        : 'No folder selected.',
    );
  } catch (err) {
    setStatus(folderStatus, err.message || 'Browse failed. You can type the path instead.', 'error');
  } finally {
    browseBtn.disabled = false;
  }
});

playerSheet.addEventListener('click', (e) => {
  if (e.target === playerSheet) playerSheet.close();
});

closeLightboxBtn.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
lightbox.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeLightbox();
});

copyLinkBtn.addEventListener('click', async () => {
  const url = copyLinkInput.value;
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch {
    copyLinkInput.focus();
    copyLinkInput.select();
    ok = copyViaExecCommand(url) || Boolean(document.execCommand && (() => {
      try {
        return document.execCommand('copy');
      } catch {
        return false;
      }
    })());
  }
  if (ok) {
    copyLinkBtn.textContent = 'Copied';
    copyLinkBtn.classList.add('is-copied');
    showPlayerToast(
      isWindows()
        ? 'Copied. In VLC: Media → Open Network Stream (Ctrl+N) → Paste → Play.'
        : 'Stream link copied.',
    );
    setTimeout(closeCopyLinkDialog, 650);
  } else {
    copyLinkInput.focus();
    copyLinkInput.select();
    showPlayerToast('Select the URL and press Ctrl+C to copy.');
  }
});

closeCopySheet.addEventListener('click', closeCopyLinkDialog);
copySheet.addEventListener('click', (e) => {
  if (e.target === copySheet) closeCopyLinkDialog();
});

if (selectAllCheckbox) {
  selectAllCheckbox.addEventListener('change', () => {
    const visible = selectableItems();
    if (selectAllCheckbox.checked) {
      visible.forEach((item) => selectedIds.add(item.id));
    } else {
      visible.forEach((item) => selectedIds.delete(item.id));
    }
    renderLibrary();
  });
}

if (clearSelectionBtn) {
  clearSelectionBtn.addEventListener('click', () => {
    clearSelection();
    renderLibrary();
  });
}

if (downloadSelectedBtn) {
  downloadSelectedBtn.addEventListener('click', () => {
    const items = mediaItems.filter((item) => selectedIds.has(item.id) && isBulkDownloadable(item));
    if (!items.length) return;
    openDownloadDialog(items);
  });
}

if (closeDownloadSheet) {
  closeDownloadSheet.addEventListener('click', closeDownloadDialog);
}

if (downloadSheet) {
  downloadSheet.addEventListener('click', (e) => {
    if (e.target === downloadSheet) closeDownloadDialog();
  });
}

if (downloadAsZipBtn) {
  downloadAsZipBtn.addEventListener('click', async () => {
    const items = [...pendingDownloadItems];
    if (!items.length) return;
    downloadAsZipBtn.disabled = true;
    downloadIndividualBtn.disabled = true;
    try {
      await downloadAsZip(items, currentFolderLabel());
      closeDownloadDialog();
      showPlayerToast(`Downloading ${items.length} file${items.length === 1 ? '' : 's'} as ZIP.`);
    } catch (err) {
      showPlayerToast(err.message || 'ZIP download failed.');
    } finally {
      downloadAsZipBtn.disabled = false;
      downloadIndividualBtn.disabled = false;
    }
  });
}

if (downloadIndividualBtn) {
  downloadIndividualBtn.addEventListener('click', async () => {
    const items = [...pendingDownloadItems];
    if (!items.length) return;
    downloadAsZipBtn.disabled = true;
    downloadIndividualBtn.disabled = true;
    try {
      await downloadIndividually(items);
      closeDownloadDialog();
      showPlayerToast(`Downloading ${items.length} file${items.length === 1 ? '' : 's'}…`);
    } catch (err) {
      showPlayerToast(err.message || 'Download failed.');
    } finally {
      downloadAsZipBtn.disabled = false;
      downloadIndividualBtn.disabled = false;
    }
  });
}

/* —— Telegram bot —— */
function fillTelegramForm(config) {
  if (!telegramForm) return;
  telegramEnabled.checked = Boolean(config.enabled);
  telegramApiId.value = config.apiId || '';
  telegramApiHash.value = '';
  telegramApiHash.placeholder = config.hasApiHash ? 'Saved — leave blank to keep' : 'Your API hash from my.telegram.org';
  telegramSession.value = '';
  telegramSession.placeholder = config.hasSession ? 'Saved — leave blank to keep' : 'Paste your session string';
  telegramChannels.value = Array.isArray(config.movieChannels) ? config.movieChannels.join('\n') : '';
  telegramDownloadFolder.value = config.downloadFolder || 'D:\\Movies';
}

async function loadTelegramConfig() {
  if (!telegramForm) return;
  try {
    const r = await fetch('/api/telegram/config');
    if (!r.ok) return;
    fillTelegramForm(await r.json());
  } catch {
    /* ignore */
  }
}

async function loadTelegramJobs() {
  if (!telegramJobsList) return;
  try {
    const r = await fetch('/api/telegram/jobs');
    if (!r.ok) return;
    const body = await r.json();
    telegramJobs = body.jobs || [];
    renderTelegramJobs();
  } catch {
    /* ignore */
  }
}

function jobStateLabel(state, job) {
  const labels = {
    queued: job?.queuePosition
      ? `Queued #${job.queuePosition}`
      : 'Queued',
    searching: 'Searching',
    found_links: 'Found links',
    opening_link: 'Opening link',
    joining_channel: 'Joining channel',
    downloading: 'Downloading',
    completed: 'Done',
    failed: 'Failed',
    cancelled: 'Cancelled',
  };
  return labels[state] || state || 'Unknown';
}

function renderTelegramJobs() {
  if (!telegramJobsList) return;
  if (!telegramJobs.length) {
    telegramJobsList.innerHTML = '<p class="telegram-jobs-empty">No movie downloads yet. Add a movie above to start.</p>';
    return;
  }

  const queuedJobs = telegramJobs.filter((j) => j.state === 'queued');
  const canReorder = queuedJobs.length > 1;

  telegramJobsList.innerHTML = telegramJobs.map((job) => {
    const state = job.state || 'queued';
    const isDone = state === 'completed' || state === 'failed' || state === 'cancelled';
    const isQueued = state === 'queued';
    const isActive = !isDone && !isQueued;
    const progress = job.progress || 0;
    const time = job.createdAt ? new Date(job.createdAt).toLocaleString() : '';
    const statusText = String(job.status || '');
    // The status line usually already says "Downloaded to <path>": show the path only if it doesn't.
    const result = job.filePath && !statusText.includes(job.filePath)
      ? `<div class="telegram-job-result">${escapeHtml(job.filePath)}</div>`
      : '';
    // Saved files are renamed to the requested title, so show the Telegram name the
    // bot actually picked — that's where a wrong match ("Lenin Pandiyan") shows up.
    const picked = job.selectedResult && state !== 'queued' && state !== 'cancelled'
      ? String(job.selectedResult.buttonText || job.selectedResult.text || '')
        .split('\n').map((l) => l.trim()).find(Boolean) || ''
      : '';
    const source = picked && !statusText.includes(picked.slice(0, 40))
      ? `<div class="telegram-job-source" title="${escapeHtml(picked)}">Telegram file: ${escapeHtml(picked.slice(0, 160))}</div>`
      : '';
    const errorText = String(job.error || '');
    const errorAlreadyInStatus = errorText && statusText.includes(errorText);
    const error = errorText && !errorAlreadyInStatus
      ? `<div class="telegram-job-error">${escapeHtml(errorText)}</div>`
      : '';
    const queueIdx = isQueued ? queuedJobs.findIndex((j) => j.id === job.id) : -1;
    const queueControls = isQueued && canReorder
      ? `<div class="telegram-job-queue-controls">
          <button type="button" class="ghost telegram-job-move" data-id="${job.id}" data-dir="up" ${queueIdx <= 0 ? 'disabled' : ''} title="Move up" aria-label="Move up in queue">↑</button>
          <button type="button" class="ghost telegram-job-move" data-id="${job.id}" data-dir="down" ${queueIdx >= queuedJobs.length - 1 ? 'disabled' : ''} title="Move down" aria-label="Move down in queue">↓</button>
        </div>`
      : '';

    return `
      <div class="telegram-job ${isDone ? `is-${state}` : isActive ? 'is-active' : 'is-queued'}" data-id="${job.id}">
        <div class="telegram-job-head">
          <strong>${escapeHtml(job.movieName)}${job.year && job.mediaType !== 'webseries' ? ` <span class="telegram-job-year">(${job.year})</span>` : ''}</strong>
          <span class="telegram-job-state">${jobStateLabel(state, job)}</span>
        </div>
        ${job.mediaType === 'webseries'
          ? `<div class="telegram-job-kind">${job.jobKind === 'discover' ? 'Webseries · find episodes' : 'Webseries'}</div>`
          : (job.quality && job.quality !== 'Best' ? `<div class="telegram-job-kind">Movie · ${escapeHtml(job.quality)}</div>` : '')}
        <div class="telegram-job-status">${escapeHtml(job.status || '')}</div>
        ${isActive || isQueued
          ? `<div class="telegram-job-progress"><div class="telegram-job-progress-bar" style="width:${isQueued ? 0 : progress}%"></div></div>`
          : ''}
        ${source}
        ${result}
        ${error}
        <div class="telegram-job-meta">
          <small>${time}${job.addedBy ? ` · Added by ${escapeHtml(job.addedBy)}` : ''}</small>
          <div class="telegram-job-actions">
            ${queueControls}
            ${isActive
              ? `<button type="button" class="secondary telegram-job-cancel" data-id="${job.id}">Cancel download</button>`
              : ''}
            ${state === 'failed'
              ? `<button type="button" class="secondary telegram-job-retry" data-id="${job.id}">Retry</button>`
              : ''}
            ${isActive
              ? ''
              : `<button type="button" class="ghost telegram-job-delete" data-id="${job.id}">Delete</button>`}
          </div>
        </div>
      </div>`;
  }).join('');

  telegramJobsList.querySelectorAll('.telegram-job-cancel').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const job = telegramJobs.find((j) => j.id === btn.dataset.id);
      const label = job?.movieName || 'this download';
      const ok = confirm(`Cancel the download of "${label}"?\n\nAny partial file in the download folder will be removed.`);
      if (!ok) return;
      try {
        const r = await fetch(`/api/telegram/jobs/${btn.dataset.id}/cancel`, { method: 'POST' });
        if (!r.ok) throw new Error((await r.json()).error || 'Cancel failed');
        showPlayerToast(`Cancelled download of "${label}".`);
        await loadTelegramJobs();
      } catch (err) {
        showPlayerToast(err.message || 'Cancel failed.');
      }
    });
  });

  telegramJobsList.querySelectorAll('.telegram-job-retry').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const r = await fetch(`/api/telegram/jobs/${btn.dataset.id}/retry`, { method: 'POST' });
        if (!r.ok) throw new Error((await r.json()).error || 'Retry failed');
        await loadTelegramJobs();
      } catch (err) {
        showPlayerToast(err.message || 'Retry failed.');
      }
    });
  });

  telegramJobsList.querySelectorAll('.telegram-job-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const r = await fetch(`/api/telegram/jobs/${btn.dataset.id}`, { method: 'DELETE' });
        if (!r.ok) throw new Error((await r.json()).error || 'Delete failed');
        await loadTelegramJobs();
      } catch (err) {
        showPlayerToast(err.message || 'Delete failed.');
      }
    });
  });

  telegramJobsList.querySelectorAll('.telegram-job-move').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const r = await fetch(`/api/telegram/jobs/${btn.dataset.id}/move`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ direction: btn.dataset.dir }),
        });
        if (!r.ok) throw new Error((await r.json()).error || 'Could not reorder');
        const body = await r.json();
        if (body.jobs) {
          telegramJobs = body.jobs;
          renderTelegramJobs();
        } else {
          await loadTelegramJobs();
        }
      } catch (err) {
        showPlayerToast(err.message || 'Could not reorder queue.');
      }
    });
  });
}

// The jobs list lives in the settings sheet, so only poll while it can be seen. It used
// to poll every 5 s from page load, even in a background tab — rebuilding ~1,500 hidden
// nodes each time, part of what got the iPhone Safari tab killed right after opening.
// openSettings() loads it immediately.
function telegramJobsVisible() {
  return !document.hidden && document.body.classList.contains('sheet-open');
}
function startTelegramJobsWatcher() {
  if (telegramJobsTimer) return;
  telegramJobsTimer = setInterval(() => { if (telegramJobsVisible()) loadTelegramJobs(); }, 5000);
}

if (telegramForm) {
  telegramForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(telegramStatus, 'Saving…');
    const payload = {
      enabled: telegramEnabled.checked,
      apiId: Number(telegramApiId.value || 0),
      apiHash: telegramApiHash.value,
      session: telegramSession.value,
      movieChannels: telegramChannels.value.split('\n').map((s) => s.trim()).filter(Boolean),
      downloadFolder: telegramDownloadFolder.value.trim(),
    };
    try {
      const r = await fetch('/api/telegram/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body.error || 'Could not save.');
      fillTelegramForm(body);
      setStatus(telegramStatus, 'Telegram settings saved.', 'ok');
    } catch (err) {
      setStatus(telegramStatus, err.message || 'Could not save.', 'error');
    }
  });
}

if (telegramTestBtn) {
  telegramTestBtn.addEventListener('click', async () => {
    setStatus(telegramStatus, 'Testing connection…');
    telegramTestBtn.disabled = true;
    try {
      const r = await fetch('/api/telegram/test', { method: 'POST' });
      const body = await r.json();
      if (!r.ok) throw new Error(body.error || 'Test failed');
      if (body.ok) {
        setStatus(telegramStatus, body.message || 'Connected.', 'ok');
      } else {
        setStatus(telegramStatus, body.message || 'Connection failed.', 'error');
      }
    } catch (err) {
      setStatus(telegramStatus, err.message || 'Test failed.', 'error');
    } finally {
      telegramTestBtn.disabled = false;
    }
  });
}

if (telegramListDialogsBtn) {
  telegramListDialogsBtn.addEventListener('click', async () => {
    setStatus(telegramStatus, 'Loading your channels…');
    telegramListDialogsBtn.disabled = true;
    try {
      const r = await fetch('/api/telegram/dialogs');
      const body = await r.json();
      if (!r.ok) throw new Error(body.error || 'Could not list channels.');
      const channels = body.channels || [];
      if (!channels.length) {
        telegramDialogs.hidden = false;
        telegramDialogs.innerHTML = '<p class="telegram-jobs-empty">No channels found. Join some movie channels in Telegram first, then try again.</p>';
        setStatus(telegramStatus, 'No channels found.', 'error');
        return;
      }
      telegramDialogs.hidden = false;
      telegramDialogs.innerHTML = channels.map((ch) => {
        const ref = ch.username || ch.id;
        const idBadge = ch.id ? `<code class="tg-dialog-id">${escapeHtml(ch.id)}</code>` : '';
        const userBadge = ch.username ? `<code class="tg-dialog-un">@${escapeHtml(ch.username)}</code>` : '<span class="tg-dialog-noun">(private — use ID)</span>';
        return `
          <div class="tg-dialog">
            <div class="tg-dialog-info">
              <strong>${escapeHtml(ch.title)}</strong>
              <div class="tg-dialog-refs">
                ${userBadge}
                ${idBadge}
                <span class="tg-dialog-type">${escapeHtml(ch.type)}</span>
              </div>
            </div>
            <button type="button" class="secondary tg-dialog-add" data-ref="${escapeHtml(ref)}">Add</button>
          </div>`;
      }).join('');
      setStatus(telegramStatus, `Found ${channels.length} channel(s). Click "Add" to copy one into the list above.`, 'ok');
      telegramDialogs.querySelectorAll('.tg-dialog-add').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ref = btn.dataset.ref;
          const current = telegramChannels.value.split('\n').map((s) => s.trim()).filter(Boolean);
          if (current.includes(ref)) {
            setStatus(telegramStatus, `"${ref}" is already in the list.`, 'error');
            return;
          }
          current.push(ref);
          telegramChannels.value = current.join('\n');
          setStatus(telegramStatus, `Added "${ref}". Click "Save settings" to apply.`, 'ok');
        });
      });
    } catch (err) {
      setStatus(telegramStatus, err.message || 'Could not list channels.', 'error');
    } finally {
      telegramListDialogsBtn.disabled = false;
    }
  });
}

if (telegramMovieForm) {
  function getTelegramMediaType() {
    const checked = telegramMovieForm.querySelector('input[name="telegram-media-type"]:checked');
    return checked ? checked.value : 'movie';
  }

  function getTelegramEpisodeMode() {
    const checked = telegramMovieForm.querySelector('input[name="telegram-episode-mode"]:checked');
    return checked ? checked.value : 'one';
  }

  function syncTelegramAddForm() {
    const mediaType = getTelegramMediaType();
    const isSeries = mediaType === 'webseries';
    if (telegramWebseriesOptions) telegramWebseriesOptions.hidden = !isSeries;
    const episodeMode = getTelegramEpisodeMode();
    if (telegramEpisodeField) telegramEpisodeField.hidden = !isSeries || episodeMode === 'all';
    if (telegramAddBtn) {
      if (!isSeries) telegramAddBtn.textContent = 'Add movie';
      else if (episodeMode === 'all') telegramAddBtn.textContent = 'Add season';
      else telegramAddBtn.textContent = 'Add episode';
    }
  }

  telegramMovieForm.querySelectorAll('input[name="telegram-media-type"]').forEach((el) => {
    el.addEventListener('change', syncTelegramAddForm);
  });
  telegramMovieForm.querySelectorAll('input[name="telegram-episode-mode"]').forEach((el) => {
    el.addEventListener('change', syncTelegramAddForm);
  });
  syncTelegramAddForm();

  // ---- Poster picker: look the typed title up on TMDB so people queue the real
  // title instead of a misspelling the Telegram bots will never match. ----
  const telegramTitleResults = document.querySelector('#telegram-title-results');
  const telegramTitlePicked = document.querySelector('#telegram-title-picked');
  let telegramPicked = null; // { tmdbId, title, year, mediaType, poster }
  let telegramPickedLanguage = null; // 'Telugu' | … | '' (= any)
  const TELEGRAM_LANGUAGES = ['Telugu', 'Tamil', 'Hindi', 'Malayalam', 'Kannada', 'English'];
  const TMDB_LANG_NAMES = { te: 'Telugu', ta: 'Tamil', hi: 'Hindi', ml: 'Malayalam', kn: 'Kannada', en: 'English', bn: 'Bengali', mr: 'Marathi', ko: 'Korean', ja: 'Japanese' };
  let telegramLookupTimer = null;
  let telegramLookupSeq = 0;

  function telegramTitleLabel(r) {
    const type = r.mediaType === 'webseries' ? 'Series' : 'Movie';
    const bits = [r.year, type];
    if (r.language) bits.push(r.language.toUpperCase());
    return bits.filter(Boolean).join(' · ');
  }

  function hideTelegramTitleResults() {
    if (!telegramTitleResults) return;
    telegramTitleResults.hidden = true;
    telegramTitleResults.innerHTML = '';
  }

  function clearTelegramPick() {
    telegramPicked = null;
    telegramPickedLanguage = null;
    if (telegramTitlePicked) {
      telegramTitlePicked.hidden = true;
      telegramTitlePicked.innerHTML = '';
    }
  }

  function showTelegramPick(r) {
    telegramPicked = r;
    telegramMovieName.value = r.title;
    const radio = telegramMovieForm.querySelector(`input[name="telegram-media-type"][value="${r.mediaType}"]`);
    if (radio && !radio.checked) {
      radio.checked = true;
      syncTelegramAddForm();
    }
    if (telegramTitlePicked) {
      telegramTitlePicked.innerHTML = `
        ${r.poster ? `<img src="${escapeHtml(r.poster)}" alt="">` : ''}
        <div class="telegram-title-picked-text">
          <strong>${escapeHtml(r.title)}</strong>
          <small>${escapeHtml(telegramTitleLabel(r))}${r.originalTitle ? ` · ${escapeHtml(r.originalTitle)}` : ''}</small>
        </div>
        <button type="button" class="ghost" id="telegram-title-unpick" aria-label="Clear selection">Change</button>
        <div class="telegram-lang-row" role="group" aria-label="Audio language">
          <span class="telegram-lang-label">Which audio?</span>
          ${TELEGRAM_LANGUAGES.map((l) => `<button type="button" class="telegram-lang-chip" data-lang="${l}">${l}${TMDB_LANG_NAMES[r.language] === l ? ' <small>original</small>' : ''}</button>`).join('')}
          <button type="button" class="telegram-lang-chip" data-lang="">Any</button>
        </div>`;
      telegramTitlePicked.hidden = false;
    }
    hideTelegramTitleResults();
    telegramPickedLanguage = null;
    const firstChip = telegramTitlePicked?.querySelector('.telegram-lang-chip');
    if (firstChip) firstChip.focus();
  }

  function pickTelegramLanguage(lang) {
    telegramPickedLanguage = lang;
    telegramTitlePicked?.querySelectorAll('.telegram-lang-chip').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.lang === lang);
    });
    setStatus(telegramMovieStatus, '');
    if (telegramPicked?.mediaType === 'webseries' && telegramSeason && !telegramSeason.value) telegramSeason.focus();
    else if (telegramAddBtn) telegramAddBtn.focus();
  }

  function renderTelegramTitleResults(results, query) {
    if (!telegramTitleResults) return;
    if (!results.length) {
      telegramTitleResults.innerHTML = `<div class="telegram-title-empty">No titles found for "${escapeHtml(query)}". Check the spelling, or press Add to search Telegram with this text anyway.</div>`;
      telegramTitleResults.hidden = false;
      return;
    }
    const approxNote = results.some((r) => r.approx)
      ? `<div class="telegram-title-empty">Nothing matches "${escapeHtml(query)}" exactly — closest titles:</div>`
      : '';
    telegramTitleResults.innerHTML = approxNote + results.map((r, i) => `
      <button type="button" class="telegram-title-card" role="option" data-idx="${i}" title="${escapeHtml(r.overview || r.title)}">
        ${r.poster
          ? `<img src="${escapeHtml(r.poster)}" alt="" loading="lazy">`
          : '<div class="telegram-title-noposter">No poster</div>'}
        <span>
          <strong>${escapeHtml(r.title)}</strong>
          <small>${escapeHtml(telegramTitleLabel(r))}</small>
          ${r.overview ? `<small class="telegram-title-overview">${escapeHtml(r.overview)}</small>` : ''}
        </span>
      </button>`).join('');
    telegramTitleResults.hidden = false;
    telegramTitleResults.querySelectorAll('.telegram-title-card').forEach((btn) => {
      btn.addEventListener('click', () => showTelegramPick(results[Number(btn.dataset.idx)]));
    });
  }

  async function lookupTelegramTitles() {
    const q = telegramMovieName.value.trim();
    if (q.length < 2) { hideTelegramTitleResults(); return; }
    const seq = ++telegramLookupSeq;
    try {
      const params = new URLSearchParams({ q, type: getTelegramMediaType() });
      const r = await fetch(`/api/telegram/title-search?${params}`);
      const body = await r.json().catch(() => ({}));
      if (seq !== telegramLookupSeq) return; // a newer keystroke won
      if (telegramMovieName.value.trim() !== q) return;
      // TMDB pads results with stubs that have neither a poster nor a date; they
      // are never what someone is looking for and only push real matches down.
      const results = (Array.isArray(body.results) ? body.results : []).filter((r) => r.poster || r.year);
      renderTelegramTitleResults(results, q);
    } catch {
      if (seq === telegramLookupSeq) hideTelegramTitleResults();
    }
  }

  telegramMovieName.addEventListener('input', () => {
    if (telegramPicked && telegramMovieName.value.trim() !== telegramPicked.title) clearTelegramPick();
    clearTimeout(telegramLookupTimer);
    telegramLookupTimer = setTimeout(lookupTelegramTitles, 350);
  });
  telegramMovieName.addEventListener('focus', () => {
    if (!telegramPicked && telegramMovieName.value.trim().length >= 2 && telegramTitleResults?.hidden) {
      lookupTelegramTitles();
    }
  });
  const telegramTouchKeyboard = () => window.matchMedia?.('(hover: none) and (pointer: coarse)').matches;
  telegramMovieName.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && telegramTitleResults && !telegramTitleResults.hidden) {
      e.preventDefault();
      hideTelegramTitleResults();
      return;
    }
    // On a phone the return key is "Done": close the keyboard and leave the
    // posters up to tap. Submitting from here queued misspelt titles by accident.
    if (e.key === 'Enter' && telegramTouchKeyboard()) {
      e.preventDefault();
      telegramMovieName.blur();
      if (telegramMovieName.value.trim().length >= 2 && telegramTitleResults?.hidden && !telegramPicked) lookupTelegramTitles();
    }
  });
  telegramMovieForm.querySelectorAll('input[name="telegram-media-type"]').forEach((el) => {
    el.addEventListener('change', () => {
      // Switching Movie ↔ Webseries re-runs the lookup against the other TMDB index.
      if (telegramPicked && telegramPicked.mediaType !== getTelegramMediaType()) clearTelegramPick();
      if (telegramMovieName.value.trim().length >= 2) lookupTelegramTitles();
    });
  });
  if (telegramTitlePicked) {
    telegramTitlePicked.addEventListener('click', (e) => {
      if (e.target.closest('#telegram-title-unpick')) {
        clearTelegramPick();
        telegramMovieName.focus();
        lookupTelegramTitles();
        return;
      }
      const chip = e.target.closest('.telegram-lang-chip');
      if (chip) pickTelegramLanguage(chip.dataset.lang);
    });
  }
  document.addEventListener('click', (e) => {
    if (!telegramTitleResults || telegramTitleResults.hidden) return;
    if (e.target.closest('#telegram-title-results') || e.target === telegramMovieName) return;
    hideTelegramTitleResults();
  });

  telegramMovieForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = telegramMovieName.value.trim();
    if (!title) {
      setStatus(telegramMovieStatus, 'Enter a title.', 'error');
      return;
    }

    const mediaType = getTelegramMediaType();
    const payload = { title, movieName: title, mediaType };
    if (telegramPicked && telegramPicked.title === title && telegramPicked.mediaType === mediaType) {
      if (telegramPickedLanguage == null) {
        setStatus(telegramMovieStatus, 'Choose the audio language first (or "Any").', 'error');
        telegramTitlePicked?.querySelector('.telegram-lang-chip')?.focus();
        return;
      }
      if (telegramPicked.year) payload.year = telegramPicked.year;
      if (telegramPicked.tmdbId) payload.tmdbId = telegramPicked.tmdbId;
      if (telegramPickedLanguage) payload.language = telegramPickedLanguage;
    }
    hideTelegramTitleResults();

    if (mediaType === 'movie') {
      payload.quality = 'Best';
    } else {
      const season = Number(telegramSeason?.value);
      if (!Number.isInteger(season) || season < 1) {
        setStatus(telegramMovieStatus, 'Enter a valid season number.', 'error');
        return;
      }
      payload.season = season;
      const episodeMode = getTelegramEpisodeMode();
      if (episodeMode === 'all') {
        payload.downloadAllEpisodes = true;
      } else {
        const episode = Number(telegramEpisode?.value);
        if (!Number.isInteger(episode) || episode < 1) {
          setStatus(telegramMovieStatus, 'Enter a valid episode number.', 'error');
          return;
        }
        payload.episode = episode;
        payload.downloadAllEpisodes = false;
      }
    }

    setStatus(telegramMovieStatus, 'Adding to queue…');
    try {
      const r = await fetch('/api/telegram/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body.error || 'Could not add download.');
      const label = body.job?.movieName || title;
      telegramMovieName.value = '';
      clearTelegramPick();
      if (telegramSeason) telegramSeason.value = '';
      if (telegramEpisode) telegramEpisode.value = '';
      setStatus(telegramMovieStatus, `Added "${label}" to the Add to Cinewave queue.`, 'ok');
      await loadTelegramJobs();
    } catch (err) {
      setStatus(telegramMovieStatus, err.message || 'Could not add download.', 'error');
    }
  });

  // ---- OTT releases: films that reached OTT in India, week by week, grouped by
  // language. Add queues one film exactly like the search box; nothing else
  // downloads on its own. ----
  const ottView = document.querySelector('#ott-view');
  const ottList = document.querySelector('#ott-list');
  const ottLangs = document.querySelector('#ott-langs');
  const OTT_GROUPS = [['te', 'Telugu'], ['ta', 'Tamil'], ['kn', 'Kannada'], ['ml', 'Malayalam'], ['hi', 'Hindi'], ['en', 'English'], ['other', 'Others']];
  let ottWeek = 0;
  let ottData = null;
  let ottSeq = 0;
  let ottSel = []; // empty = every language
  try { ottSel = JSON.parse(localStorage.getItem('cw-ott-langs') || '[]'); } catch { ottSel = []; }
  const ottGroup = (lang) => (OTT_GROUPS.some(([k]) => k === lang) ? lang : 'other');
  const ottDay = (ymd) => {
    const [y, m, d] = ymd.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  };

  function ottCard(it) {
    let btn;
    if (it.inLibrary) btn = '<button type="button" class="ott-btn is-done" disabled>In library</button>';
    else if (it.jobState === 'completed') btn = '<button type="button" class="ott-btn is-done" disabled>Downloaded</button>';
    else if (it.jobState && it.jobState !== 'failed') btn = '<button type="button" class="ott-btn is-done" disabled>In queue</button>';
    else btn = `<button type="button" class="ott-btn primary" data-add="${it.tmdbId}">${it.jobState === 'failed' ? 'Try again' : 'Add'}</button>`;
    return `
      <div class="ott-card${it.inLibrary ? ' is-owned' : ''}">
        <button type="button" class="ott-open" data-info="${it.tmdbId}" aria-label="Details for ${escapeHtml(it.title)}">
          <span class="ott-poster">
            ${it.poster ? `<img src="${escapeHtml(it.poster)}" alt="" loading="lazy">` : `<span class="ott-noposter">${escapeHtml(it.title)}</span>`}
            ${it.ott ? `<span class="ott-service">${escapeHtml(it.ott)}</span>` : ''}
            ${it.rating ? `<span class="ott-rating">★ ${escapeHtml(it.rating)}</span>` : ''}
          </span>
          <strong class="ott-title">${escapeHtml(it.title)}</strong>
        </button>
        <small class="ott-when">${escapeHtml(ottDay(it.date))}${it.year ? ` · ${escapeHtml(it.year)}` : ''}</small>
        ${btn}
      </div>`;
  }

  function renderOtt() {
    if (!ottData) return;
    const items = ottData.items || [];
    const count = (k) => items.filter((it) => ottGroup(it.language) === k).length;
    ottLangs.innerHTML = `<button type="button" data-lang="" class="${ottSel.length ? '' : 'is-on'}" aria-pressed="${!ottSel.length}">All <small>${items.length}</small></button>`
      + OTT_GROUPS.filter(([k]) => count(k) || ottSel.includes(k)).map(([k, n]) => `<button type="button" data-lang="${k}" class="${ottSel.includes(k) ? 'is-on' : ''}" aria-pressed="${ottSel.includes(k)}">${n} <small>${count(k)}</small></button>`).join('');
    const shelves = OTT_GROUPS
      .filter(([k]) => !ottSel.length || ottSel.includes(k))
      .map(([k, n]) => {
        const list = items.filter((it) => ottGroup(it.language) === k).sort((a, b) => b.date.localeCompare(a.date));
        return list.length ? `<section class="ott-shelf"><h4>${n} <small>${list.length}</small></h4><div class="ott-cards">${list.map(ottCard).join('')}</div></section>` : '';
      }).join('');
    ottList.innerHTML = shelves || '<p class="access-empty">Nothing released on OTT in these languages this week.</p>';
  }

  async function loadOtt() {
    const seq = ++ottSeq;
    document.querySelector('#ott-week').textContent = ottWeek === 0 ? 'This week' : ottWeek === -1 ? 'Last week' : `${-ottWeek} weeks ago`;
    document.querySelector('#ott-range').textContent = '';
    document.querySelector('#ott-next').disabled = ottWeek >= 0;
    document.querySelector('#ott-prev').disabled = ottWeek <= -8;
    ottList.innerHTML = '<p class="access-empty">Loading releases…</p>';
    try {
      const r = await fetch(`/api/telegram/ott-releases?week=${ottWeek}`);
      const body = await r.json().catch(() => ({}));
      if (seq !== ottSeq) return;
      if (!r.ok) throw new Error(body.error || 'Could not load OTT releases.');
      ottData = body;
      document.querySelector('#ott-range').textContent = `${ottDay(body.from)} – ${ottDay(body.to)}`;
      renderOtt();
    } catch (err) {
      if (seq === ottSeq) ottList.innerHTML = `<p class="access-empty">${escapeHtml(err.message)}</p>`;
    }
  }

  document.querySelectorAll('.add-mode [data-mode]').forEach((tab) => tab.addEventListener('click', () => {
    const ott = tab.dataset.mode === 'ott';
    document.querySelectorAll('.add-mode [data-mode]').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    if (ottView) ottView.hidden = !ott;
    telegramMovieForm.hidden = ott;
    if (ott && !ottData) loadOtt();
  }));
  document.querySelector('#ott-prev')?.addEventListener('click', () => { ottWeek -= 1; loadOtt(); });
  document.querySelector('#ott-next')?.addEventListener('click', () => { ottWeek += 1; loadOtt(); });
  ottLangs?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-lang]');
    if (!b) return;
    const k = b.dataset.lang;
    // Tapping a language shows only it; tapping more adds them; All resets.
    ottSel = !k ? [] : ottSel.includes(k) ? ottSel.filter((x) => x !== k) : [...ottSel, k];
    try { localStorage.setItem('cw-ott-langs', JSON.stringify(ottSel)); } catch { /* private mode */ }
    renderOtt();
  });
  /** Queue one OTT film, exactly like the search box. Throws with the server's message. */
  async function ottAdd(it) {
    const payload = { title: it.title, movieName: it.title, mediaType: 'movie', quality: 'Best', tmdbId: it.tmdbId };
    if (it.year) payload.year = it.year;
    if (TMDB_LANG_NAMES[it.language]) payload.language = TMDB_LANG_NAMES[it.language];
    const r = await fetch('/api/telegram/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Could not add download.');
    it.jobState = 'queued';
    renderOtt();
    loadTelegramJobs().catch(() => {});
  }

  const ottState = (it) => (it.inLibrary ? 'In library'
    : it.jobState === 'completed' ? 'Downloaded'
      : it.jobState && it.jobState !== 'failed' ? 'In queue' : '');

  /** The film's info sheet, as for a library film, with Add where Play would be. */
  function openOttInfo(it) {
    openInfoSheet({
      id: `ott-${it.tmdbId}`,
      name: it.title,
      movieTitle: it.title,
      mime: 'video/ott',
      audioLanguages: TMDB_LANG_NAMES[it.language] ? [TMDB_LANG_NAMES[it.language]] : [],
      infoUrl: `/api/telegram/ott-info/${it.tmdbId}`,
      ott: {
        poster: it.poster,
        button() {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'info-play';
          // The + only on an action; a state (In library, In queue…) is plain text.
          const label = (text, icon = true) => { b.innerHTML = `${icon ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>' : ''}<span>${escapeHtml(text)}</span>`; };
          const state = ottState(it);
          label(state || (it.jobState === 'failed' ? 'Try again' : 'Add'), !state);
          b.disabled = Boolean(state);
          b.addEventListener('click', async () => {
            b.disabled = true;
            label('Adding…');
            try {
              await ottAdd(it);
              label('In queue', false);
            } catch (err) {
              b.disabled = false;
              label(err.message || 'Could not add download.', false);
            }
          });
          return b;
        },
      },
    });
  }

  ottList?.addEventListener('click', async (e) => {
    const open = e.target.closest('button[data-info]');
    const it0 = open && ottData?.items.find((x) => String(x.tmdbId) === open.dataset.info);
    if (it0) { openOttInfo(it0); return; }
    const b = e.target.closest('button[data-add]');
    if (!b) return;
    const it = ottData?.items.find((x) => String(x.tmdbId) === b.dataset.add);
    if (!it) return;
    b.disabled = true;
    b.textContent = 'Adding…';
    try {
      await ottAdd(it);
    } catch (err) {
      b.disabled = false;
      b.textContent = 'Try again';
      b.insertAdjacentHTML('afterend', `<small class="ott-error">${escapeHtml(err.message || 'Could not add download.')}</small>`);
    }
  });
}

function bindLibrarySearch() {
  if (!librarySearchInput) return;
  librarySearchInput.addEventListener('input', () => {
    setSearchQuery(librarySearchInput.value);
  });
  librarySearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && librarySearchInput.value) {
      e.preventDefault();
      setSearchQuery('');
    }
  });
  if (librarySearchClear) {
    librarySearchClear.addEventListener('click', () => {
      setSearchQuery('');
      librarySearchInput.focus();
    });
  }
}

initTheme();
bindUploadSheet();
bindLibrarySearch();
syncNotifyButton();

(function bindBackToTop() {
  const btn = document.querySelector('#back-to-top');
  if (!btn) return;
  const threshold = 420;
  let ticking = false;
  const sync = () => {
    ticking = false;
    const show = window.scrollY > threshold;
    btn.hidden = false;
    btn.classList.toggle('is-visible', show);
    btn.setAttribute('aria-hidden', show ? 'false' : 'true');
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(sync);
  };
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  sync();
})();

document.addEventListener('click', (e) => {
  if (!e.target.closest('.tile-menu, .tile-menu-panel')) closeAllTileMenus();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllTileMenus();
});

if (notifyBtn) {
  notifyBtn.addEventListener('click', () => {
    if (alertsEnabled) disableAlerts();
    else enableAlerts();
  });
}
loadSettings().then(() => {
  if (typeof Theatre !== 'undefined') Theatre.init().catch(() => {});
  return load();
}).catch((e) => {
  gallery.innerHTML = `<p class="loading-msg">${e.message}</p>`;
  libraryCount.textContent = '';
});

/* Cinewave shell: sticky toolbar, overflow menu, and the settings sheet.
   Kept separate from app.js — app.js owns data, this owns chrome. */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------------------------------------------------------- toolbar */
  (function stickyToolbar() {
    const bar = $('#topbar');
    if (!bar) return;
    let ticking = false;
    const sync = () => {
      ticking = false;
      bar.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(sync);
    }, { passive: true });
    sync();
  })();

  /* ------------------------------------------------------------- app menu */
  const menuBtn = $('#app-menu-btn');
  const menu = $('#app-menu');

  function closeMenu(focusBtn) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    menu.classList.remove('is-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
    if (focusBtn) menuBtn?.focus();
  }

  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    // next frame so the transition has a start state to animate from
    requestAnimationFrame(() => menu.classList.add('is-open'));
    menuBtn?.setAttribute('aria-expanded', 'true');
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.hidden ? openMenu() : closeMenu(false);
    });
    menu.addEventListener('click', (e) => {
      // Theme buttons keep the menu open so the choice can be compared.
      if (e.target.closest('[data-theme-set]')) return;
      if (e.target.closest('button')) closeMenu(false);
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.app-menu-wrap')) closeMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) closeMenu(true);
    });
  }

  // Downloads: the Android app's native screen, or the web page everywhere else.
  initDeviceDownloads();

  /* -------------------------------------------------------- settings sheet */
  const sheet = $('#settings-sheet');
  const panes = $('#settings-panes');
  const nav = $('#settings-nav');
  const topbarSettingsBtn = $('#open-settings-topbar');
  const folderSection = $('#folder-section');

  const visiblePanels = () =>
    $$('#folder-section > details').filter((d) => !d.hidden);

  // Everyday work first, one-time setup below. Anything not listed goes last.
  const SETTINGS_GROUPS = [
    { label: 'Manage', ids: ['requests-panel', 'downloads-panel', 'access-panel', 'activity-panel'] },
    { label: 'Set up', ids: ['folder-panel', 'telegram-panel', 'email-panel', 'metadata-panel', 'packaging-panel'] },
  ];
  const SETTINGS_ICONS = {
    'requests-panel': '<path fill="currentColor" fill-rule="evenodd" d="M3 6.75A1.75 1.75 0 0 1 4.75 5h10.5A1.75 1.75 0 0 1 17 6.75v1.4a.6.6 0 0 1-.44.58 1.3 1.3 0 0 0 0 2.54.6.6 0 0 1 .44.58v1.4A1.75 1.75 0 0 1 15.25 15H4.75A1.75 1.75 0 0 1 3 13.25v-1.4a.6.6 0 0 1 .44-.58 1.3 1.3 0 0 0 0-2.54.6.6 0 0 1-.44-.58v-1.4Zm1.75-.25a.25.25 0 0 0-.25.25v.96a2.8 2.8 0 0 1 0 4.58v.96c0 .14.11.25.25.25h10.5a.25.25 0 0 0 .25-.25v-.96a2.8 2.8 0 0 1 0-4.58v-.96a.25.25 0 0 0-.25-.25H4.75Z"/>',
    'downloads-panel': '<path fill="currentColor" d="M10 3.25a.75.75 0 0 1 .75.75v5.25H16a.75.75 0 0 1 0 1.5h-5.25V16a.75.75 0 0 1-1.5 0v-5.25H4a.75.75 0 0 1 0-1.5h5.25V4a.75.75 0 0 1 .75-.75Z"/>',
    'access-panel': '<path fill="currentColor" d="M7.5 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6 6a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm7.5-1a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm-1 2.5a1 1 0 1 1 2 0 1 1 0 0 1-2 0ZM2 15c0-2.48 2.47-4.25 5.5-4.25S13 12.52 13 15a.75.75 0 0 1-1.5 0c0-1.42-1.6-2.75-4-2.75S3.5 13.58 3.5 15A.75.75 0 0 1 2 15Zm11.5-3.5c2.32 0 4.5 1.3 4.5 3.5a.75.75 0 0 1-1.5 0c0-1.12-1.27-2-3-2a.75.75 0 0 1 0-1.5Z"/>',
    'folder-panel': '<path fill="currentColor" d="M2.75 5.25A1.75 1.75 0 0 1 4.5 3.5h3.13c.46 0 .9.18 1.24.51l1.12 1.12c.05.05.11.07.18.07h5.33a1.75 1.75 0 0 1 1.75 1.75v7.3a1.75 1.75 0 0 1-1.75 1.75H4.5a1.75 1.75 0 0 1-1.75-1.75v-9Zm1.75-.25a.25.25 0 0 0-.25.25v9c0 .14.11.25.25.25h11a.25.25 0 0 0 .25-.25v-7.3a.25.25 0 0 0-.25-.25h-5.33c-.46 0-.9-.18-1.24-.51L7.81 5.07A.25.25 0 0 0 7.63 5H4.5Z"/>',
    'telegram-panel': '<path fill="currentColor" d="M17.2 3.3a.9.9 0 0 0-.94-.14L2.9 8.5a.9.9 0 0 0 .05 1.69l3.3 1.08 1.27 4.06a.9.9 0 0 0 1.49.37l1.86-1.84 3.3 2.43a.9.9 0 0 0 1.42-.53l2.06-11.43a.9.9 0 0 0-.46-1.03ZM8.3 11.1l5.55-4.2-4.38 5.1-.33 2.07-.84-2.97Z"/>',
    'email-panel': '<path fill="currentColor" d="M3.75 4.5A1.75 1.75 0 0 0 2 6.25v7.5c0 .97.78 1.75 1.75 1.75h12.5c.97 0 1.75-.78 1.75-1.75v-7.5A1.75 1.75 0 0 0 16.25 4.5H3.75Zm-.25 2.1 6.1 4.06c.24.16.56.16.8 0L16.5 6.6v7.15a.25.25 0 0 1-.25.25H3.75a.25.25 0 0 1-.25-.25V6.6Zm12-.6L10 9.66 4.5 6h11Z"/>',
    'metadata-panel': '<path fill="currentColor" d="M10 2.75a.75.75 0 0 1 .67.42l1.83 3.7 4.09.6a.75.75 0 0 1 .41 1.28l-2.96 2.88.7 4.07a.75.75 0 0 1-1.09.79L10 14.57l-3.65 1.92a.75.75 0 0 1-1.09-.79l.7-4.07L3 8.75a.75.75 0 0 1 .42-1.28l4.08-.6 1.83-3.7A.75.75 0 0 1 10 2.75Zm0 2.44L8.67 7.88a.75.75 0 0 1-.56.41l-2.97.43 2.15 2.1c.18.17.26.42.22.66l-.51 2.96 2.65-1.4a.75.75 0 0 1 .7 0l2.65 1.4-.5-2.96a.75.75 0 0 1 .21-.66l2.15-2.1-2.97-.43a.75.75 0 0 1-.56-.41L10 5.19Z"/>',
    'activity-panel': '<path fill="currentColor" d="M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM4 10a6 6 0 1 1 12 0 6 6 0 0 1-12 0Zm6-3.25a.875.875 0 1 1 0 1.75.875.875 0 0 1 0-1.75ZM9.25 9.5a.75.75 0 0 1 1.5 0v4a.75.75 0 0 1-1.5 0v-4Z"/>',
    'packaging-panel': '<path fill="currentColor" d="M11.36 2.31a.75.75 0 0 1 .4.85L10.69 8h4.56a.75.75 0 0 1 .58 1.22l-6.5 8a.75.75 0 0 1-1.31-.64L9.08 12H4.75a.75.75 0 0 1-.58-1.22l6.25-8.25a.75.75 0 0 1 .94-.22ZM6.29 10.5h3.71a.75.75 0 0 1 .73.92l-.6 2.63 3.54-4.55h-3.92a.75.75 0 0 1-.73-.91l.65-2.94-3.38 4.85Z"/>',
  };
  const shell = $('.settings-shell');
  const isPhoneSettings = () => window.matchMedia('(max-width: 640px)').matches;
  const orderedPanels = () => {
    const panels = visiblePanels();
    const known = SETTINGS_GROUPS.flatMap((g) => g.ids);
    return [
      ...known.map((id) => panels.find((p) => p.id === id)).filter(Boolean),
      ...panels.filter((p) => !known.includes(p.id)),
    ];
  };

  // Each pane opens with its own name and one line on what it's for, plus a way
  // back to the list on phones.
  const paneHead = document.createElement('div');
  paneHead.className = 'settings-pane-head';
  paneHead.innerHTML = `
    <button type="button" class="settings-back" aria-label="Back to all settings">
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12.78 4.97a.75.75 0 0 1 0 1.06L8.81 10l3.97 3.97a.75.75 0 1 1-1.06 1.06l-4.5-4.5a.75.75 0 0 1 0-1.06l4.5-4.5a.75.75 0 0 1 1.06 0Z"/></svg>
      <span>Settings</span>
    </button>
    <h3 class="settings-pane-title"></h3>
    <p class="settings-pane-lead"></p>`;
  panes?.prepend(paneHead);
  paneHead.querySelector('.settings-back').addEventListener('click', () => showSettingsList());

  function showSettingsList() {
    shell?.classList.add('is-list');
    nav?.querySelector('.settings-nav-item.is-active')?.focus({ preventScroll: true });
    if (nav) nav.scrollTop = 0;
  }

  function selectPanel(panel, { fromList = false } = {}) {
    const summary = panel.querySelector('.folder-summary');
    paneHead.querySelector('.settings-pane-title').textContent = summary?.querySelector('span')?.textContent?.trim() || '';
    paneHead.querySelector('.settings-pane-lead').textContent = summary?.querySelector('small')?.textContent?.trim() || '';
    shell?.classList.remove('is-list');
    if (fromList) paneHead.querySelector('.settings-back')?.focus({ preventScroll: true });
    visiblePanels().forEach((d) => {
      const on = d === panel;
      d.open = on;
      d.classList.toggle('is-active', on);
    });
    $$('.settings-nav-item', nav).forEach((b) => {
      const on = b.dataset.target === panel.id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    if (panes) panes.scrollTop = 0;
    const activeTab = nav?.querySelector('.settings-nav-item.is-active');
    activeTab?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (panel.id === 'access-panel') {
      document.dispatchEvent(new CustomEvent('cinewave:access-viewed'));
    }
  }

  function buildNav() {
    if (!nav) return;
    // Remember where the user actually is: a rebuild must never yank them back to
    // the first panel just because the list was regenerated.
    const previousId = nav.querySelector('.settings-nav-item.is-active')?.dataset.target
      || visiblePanels().find((d) => d.open)?.id
      || null;
    nav.innerHTML = '';
    const panels = orderedPanels();
    const addItem = (panel) => {
      const summary = panel.querySelector('.folder-summary');
      const title = summary?.querySelector('span')?.textContent?.trim() || panel.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'settings-nav-item';
      btn.dataset.target = panel.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', 'false');
      btn.tabIndex = -1;
      btn.innerHTML = `<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">${SETTINGS_ICONS[panel.id] || ''}</svg><span class="settings-nav-label"></span>`;
      btn.querySelector('.settings-nav-label').textContent = title;
      const attnDataset = { 'access-panel': 'pendingAccess', 'requests-panel': 'pendingRequests' }[panel.id];
      if (attnDataset) {
        const pending = Number(document.body.dataset[attnDataset] || 0);
        if (pending > 0) {
          const badge = document.createElement('span');
          badge.className = 'attn-count attn-count-inline';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = pending > 99 ? '99+' : String(pending);
          btn.append(badge);
        }
      }
      btn.addEventListener('click', () => selectPanel(panel, { fromList: isPhoneSettings() }));
      return btn;
    };
    const placed = new Set();
    for (const group of SETTINGS_GROUPS) {
      const inGroup = group.ids.map((id) => panels.find((p) => p.id === id)).filter(Boolean);
      if (!inGroup.length) continue;
      const head = document.createElement('div');
      head.className = 'settings-nav-group';
      head.setAttribute('role', 'presentation');
      head.textContent = group.label;
      nav.append(head);
      const box = document.createElement('div');
      box.className = 'settings-nav-box';
      box.setAttribute('role', 'presentation');
      inGroup.forEach((p) => { box.append(addItem(p)); placed.add(p.id); });
      nav.append(box);
    }
    const rest = panels.filter((p) => !placed.has(p.id));
    if (rest.length) {
      const box = document.createElement('div');
      box.className = 'settings-nav-box';
      box.setAttribute('role', 'presentation');
      rest.forEach((p) => box.append(addItem(p)));
      nav.append(box);
    }
    nav.setAttribute('role', 'tablist');
    nav.setAttribute('aria-orientation', 'vertical');
    nav.hidden = panels.length < 2;
    shell?.classList.toggle('is-single', panels.length < 2);
    if (!panels.length) return;
    selectPanel(panels.find((p) => p.id === previousId) || panels[0]);
  }

  function openSettings({ panel = null } = {}) {
    if (!sheet) return;
    buildNav();
    if (panel) selectPanel(panel);
    // Phones start on the list of sections (unless sent to one), like iPhone Settings.
    if (isPhoneSettings() && !panel && orderedPanels().length > 1) showSettingsList();
    if (typeof sheet.showModal === 'function' && !sheet.open) sheet.showModal();
    else sheet.setAttribute('open', '');
    // showModal() focuses the first button (the ×), which paints a focus ring on
    // every open. Start on the title instead: same place for a screen reader, no ring.
    $('#settings-sheet-title')?.focus({ preventScroll: true });
    document.body.classList.add('sheet-open');
    if (telegramJobsTimer) loadTelegramJobs();
  }

  function closeSettings() {
    if (!sheet) return;
    if (sheet.open) sheet.close();
    document.body.classList.remove('sheet-open');
  }

  topbarSettingsBtn?.addEventListener('click', () => openSettings());
  // Deep link (e.g. the access-request banner's Review button): open the
  // sheet directly on a specific panel.
  document.addEventListener('cinewave:open-settings', (e) => {
    const target = e.detail?.panel && document.getElementById(e.detail.panel);
    openSettings({ panel: target && !target.hidden ? target : null });
  });
  $('#close-settings')?.addEventListener('click', closeSettings);
  sheet?.addEventListener('close', () => document.body.classList.remove('sheet-open'));
  // Click on the backdrop (the dialog element itself) dismisses.
  sheet?.addEventListener('click', (e) => {
    if (e.target === sheet) closeSettings();
  });

  /* The settings entry only exists for roles that have at least one panel.
     app.js owns that decision via #folder-section[hidden] — mirror it. */
  function syncSettingsEntry() {
    if (!folderSection) return;
    if (topbarSettingsBtn) topbarSettingsBtn.hidden = folderSection.hidden;
  }
  if (folderSection) {
    syncSettingsEntry();
    new MutationObserver(syncSettingsEntry)
      .observe(folderSection, { attributes: true, attributeFilter: ['hidden'] });
    // Panel-level visibility changes should refresh the tab strip too. Scope this to
    // the panels themselves: Manage Access toggles `hidden` on its pickers, add-forms
    // and role sections constantly, and rebuilding on those was throwing the user back
    // to the first panel every time they clicked an IP.
    new MutationObserver((records) => {
      if (!sheet?.open) return;
      const panelChanged = records.some(({ target }) => (
        target === folderSection
        || (target.parentElement === folderSection && target.tagName === 'DETAILS')
      ));
      if (panelChanged) buildNav();
    }).observe(folderSection, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  }

  /* --------------------------------------------------- keyboard shortcuts */
  const searchInput = $('#library-search-input');
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
      || e.target.isContentEditable;

    if ((e.key === '/' || (e.key === 'f' && (e.metaKey || e.ctrlKey))) && !typing) {
      const field = $('#library-search');
      if (field && !field.hidden && searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    if (e.key === 'Escape' && e.target === searchInput) {
      if (searchInput.value) {
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        searchInput.blur();
      }
    }
  });
})();


/* ══════════════════════════════════════════════════════════════════
   Browse home — Netflix-style shelves for the "All" view.
   Hero billboard, then horizontal rails: Continue Watching, Recently Added,
   Top 10, Web Series, Movies, genres, languages, shared folders. The A–Z grid
   (#gallery) stays underneath as "All Movies" so nothing is ever out of reach.
   Folder chips, search and the language picker keep the flat grid — this only
   runs for the unfiltered "All" view.
   ══════════════════════════════════════════════════════════════════ */
const browseRoot = document.querySelector('#browse');
const shelfScroll = new Map(); // shelf id -> scrollLeft; survives re-renders
const DAY_MS = 86400000;
const NEW_WINDOW_MS = 7 * DAY_MS;

function isBrowseHome() {
  return Boolean(browseRoot) && activeTab === 'home' && activeAlbum === 'all' && activeLanguage === 'all' && !searchQuery.trim();
}

function addedAt(item) {
  return Date.parse(item.createdAt) || 0;
}

function isLibraryVideo(item) {
  return item.source === 'folder' && String(item.mime || '').startsWith('video/');
}

function isFilm(item) {
  return isLibraryVideo(item) && !isEpisode(item);
}

function inProgress(id) {
  const f = watchedFraction(id);
  return f > 0 && f < 0.97;
}

function progressStamp(id) {
  return Date.parse(watchProgress[id]?.updatedAt || '') || 0;
}

function ratingOf(item) {
  return Number(item.rating) || 0;
}

/** Engagement heat: views count once, a like counts as three, a dislike takes one back. */
function heatOf(item) {
  return (Number(item.views) || 0) + (Number(item.likes) || 0) * 3 - (Number(item.dislikes) || 0);
}

function isNewTitle(item) {
  return Date.now() - addedAt(item) < NEW_WINDOW_MS;
}

function newestEpisode(group) {
  return group.episodes.reduce((best, e) => (addedAt(e) > addedAt(best) ? e : best), group.episodes[0]);
}

/** Facts for an entry (film or show): genres / rating / year live on the episodes. */
function entryFacts(entry) {
  if (entry.type === 'series') {
    const src = entry.group.episodes.find((e) => e.genres?.length || e.rating || e.year) || entry.group.episodes[0];
    return src || {};
  }
  return entry.item;
}

/** One entry per title: episodes collapse into their series group, order of first sight kept. */
function collapseSeries(items, groupIndex) {
  const out = [];
  const seen = new Set();
  for (const item of items) {
    if (isEpisode(item)) {
      const key = item.series.key;
      if (seen.has(key)) continue;
      seen.add(key);
      const group = groupIndex.get(key);
      if (group) out.push({ type: 'series', group, item });
      continue;
    }
    out.push({ type: 'item', item });
  }
  return out;
}

function shelfDetail(item, { resume = false } = {}) {
  const bits = [];
  if (resume) {
    const entry = watchProgress[item.id] || {};
    const left = Math.max(0, (Number(entry.duration) || 0) - (Number(entry.position) || 0));
    if (item.episodeLabel) bits.push(item.episodeLabel);
    if (left > 0) {
      bits.push(left >= 3600
        ? `${Math.floor(left / 3600)}h ${Math.round((left % 3600) / 60)}m left`
        : `${Math.max(1, Math.round(left / 60))} min left`);
    }
    if (bits.length) return bits.join(' · ');
  }
  if (item.episodeLabel) bits.push(item.episodeLabel);
  else if (item.year) bits.push(String(item.year));
  if (item.runtimeLabel) bits.push(item.runtimeLabel);
  else if (item.genres?.[0]) bits.push(item.genres[0]);
  if (!bits.length) bits.push(item.source === 'folder' ? 'Movies' : (item.albumName || 'Uploads'));
  return bits.join(' · ');
}

function compareQuality(a, b) {
  return ratingOf(entryFacts(b)) - ratingOf(entryFacts(a))
    || addedAt(entryFacts(b)) - addedAt(entryFacts(a));
}

function entryKey(entry) {
  return entry.type === 'series' ? `s:${entry.group.key}` : `i:${entry.item.id}`;
}

function seriesIndexOf(entries) {
  return new Map(entries.filter((e) => e.type === 'series').map((e) => [e.group.key, e.group]));
}

/** Continue watching — most recent activity first, one card per show. */
function continueShelf(list, id = 'continue') {
  const seenShow = new Set();
  const resumable = list
    .filter((item) => inProgress(item.id))
    .sort((a, b) => progressStamp(b.id) - progressStamp(a.id) || addedAt(b) - addedAt(a))
    // The episode touched most recently stands for the series.
    .filter((item) => {
      if (!isEpisode(item)) return true;
      if (seenShow.has(item.series.key)) return false;
      seenShow.add(item.series.key);
      return true;
    });
  if (!resumable.length) return null;
  return {
    id,
    title: 'Continue Watching',
    sub: 'Pick up where you left off',
    entries: resumable.map((item) => ({ type: 'item', item, resume: true })),
  };
}

/** Newest first, one tile per title; the newest episode decides a show's place. */
function recentShelf(list, groupIndex, { id, kind, title, sub, since = 0, min = 2, limit = 24 }) {
  const newest = list.filter((item) => addedAt(item) >= since).sort((a, b) => addedAt(b) - addedAt(a));
  const entries = collapseSeries(newest, groupIndex).slice(0, limit);
  return entries.length >= min ? { id, kind, title, sub, entries } : null;
}

/** Top 10 by engagement heat, episodes pooled into their show. */
function topShelf(list, groupIndex, { id, title, sub, min = 3 }) {
  const heat = new Map();
  for (const item of list) {
    const score = heatOf(item);
    if (score <= 0) continue;
    const key = isEpisode(item) ? `s:${item.series.key}` : `i:${item.id}`;
    heat.set(key, (heat.get(key) || 0) + score);
  }
  const ranked = collapseSeries(list, groupIndex)
    .filter((entry) => heat.has(entryKey(entry)))
    .sort((a, b) => heat.get(entryKey(b)) - heat.get(entryKey(a)) || compareQuality(a, b))
    .slice(0, 10);
  return ranked.length >= min ? { id, kind: 'top', title, sub, entries: ranked } : null;
}

/** One row per key (genre, language…) deep enough to scroll, biggest first. */
function groupShelves(titles, keysOf, {
  idPrefix, title, sub = (n) => `${n} titles`, min = 4, limit = 6, minGroups = 1,
}) {
  const byKey = new Map();
  for (const entry of titles) {
    for (const key of new Set(keysOf(entry))) {
      if (!key) continue;
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(entry);
    }
  }
  const groups = [...byKey.entries()].filter(([, arr]) => arr.length >= min);
  if (groups.length < minGroups) return [];
  return groups
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([key, arr]) => ({ id: `${idPrefix}:${key}`, title: title(key), sub: sub(arr.length), entries: [...arr].sort(compareQuality) }));
}

function buildShelves(list, entries) {
  const groupIndex = seriesIndexOf(entries);
  const newest = [...list].sort((a, b) => addedAt(b) - addedAt(a));
  const shelves = [
    comingSoonShelf(list),
    continueShelf(list),
  ].filter(Boolean);
  const cont = shelves.find((x) => x.id === 'continue');
  shelves.push(...[
    becauseShelf(list, groupIndex, cont),
    recentShelf(list, groupIndex, {
      id: 'added', kind: 'added', title: 'Just added', sub: 'New on Cinewave', since: Date.now() - 14 * DAY_MS, min: 1, limit: 16,
    }),
    topShelf(list, groupIndex, { id: 'top', title: 'Top 10 on Cinewave', sub: 'Most watched right now' }),
  ].filter(Boolean));

  // Web series — shows with the freshest episode first.
  const series = entries
    .filter((e) => e.type === 'series')
    .map((e) => ({ type: 'series', group: e.group, item: newestEpisode(e.group) }))
    .sort((a, b) => addedAt(b.item) - addedAt(a.item));
  if (series.length) {
    shelves.push({ id: 'series', title: 'Web Series', sub: `${series.length} show${series.length === 1 ? '' : 's'}`, entries: series });
  }

  // Language rows, then genre rows — best first in each.
  const titles = collapseSeries(list.filter(isLibraryVideo), groupIndex);
  if (activeLanguage === 'all') {
    shelves.push(...groupShelves(titles, (entry) => itemLanguages(entryFacts(entry)), {
      idPrefix: 'lang', title: (lang) => `${lang} movies & series`, limit: 3, minGroups: 2,
    }));
  }
  shelves.push(...groupShelves(titles, (entry) => entryFacts(entry).genres || [], {
    idPrefix: 'genre', title: (genre) => genre, limit: 4,
  }));

  // Shared folders and loose uploads, newest first — mirrors the TV app.
  for (const album of albumItems) {
    const inAlbum = newest.filter((item) => item.albumId === album.id);
    if (!inAlbum.length) continue;
    shelves.push({
      id: `album:${album.id}`,
      title: album.name,
      sub: `${inAlbum.length} item${inAlbum.length === 1 ? '' : 's'} · Shared folder`,
      entries: inAlbum.map((item) => ({ type: 'item', item })),
    });
  }
  const loose = newest.filter((item) => item.source !== 'folder' && !item.albumId);
  if (loose.length) {
    shelves.push({
      id: 'uploads',
      title: 'Uploads',
      sub: `${loose.length} item${loose.length === 1 ? '' : 's'}`,
      entries: loose.map((item) => ({ type: 'item', item })),
    });
  }

  return shelves;
}

/** Billboard slides: everything added this week that has real artwork, newest first.
 *  A quiet week falls back to the six newest titles with artwork so the top never goes blank. */
function pickHeroEntries(list, entries) {
  const groupIndex = new Map(entries.filter((e) => e.type === 'series').map((e) => [e.group.key, e.group]));
  const newest = list.filter(isLibraryVideo).sort((a, b) => addedAt(b) - addedAt(a));
  const withArt = collapseSeries(newest, groupIndex).filter((entry) => (entry.type === 'series'
    ? entry.group.episodes.some((e) => e.seriesBackdrop)
    : entry.item.hasBackdrop));
  const thisWeek = withArt.filter((entry) => isNewTitle(entry.type === 'series' ? newestEpisode(entry.group) : entry.item));
  const slides = (thisWeek.length ? thisWeek : withArt.slice(0, 6)).slice(0, 8);
  return { slides, fresh: thisWeek.length > 0 };
}

function buildHeroSlide(entry, { fresh, index, total }) {
  const isSeries = entry.type === 'series';
  const group = isSeries ? entry.group : null;
  const facts = entryFacts(entry);
  const item = isSeries ? (nextUpEpisode(group) || group.episodes[0]) : entry.item;
  const title = isSeries ? group.title : displayTitle(item);
  const resume = inProgress(item.id);

  const slide = document.createElement('article');
  slide.className = 'hero-slide';
  if (facts.trailer) slide.dataset.trailer = facts.trailer;
  slide.dataset.index = String(index);
  slide.setAttribute('role', 'group');
  slide.setAttribute('aria-roledescription', 'slide');
  slide.setAttribute('aria-label', `${index + 1} of ${total}: ${title}`);

  const art = document.createElement('div');
  art.className = 'hero-art';
  const img = document.createElement('img');
  img.alt = '';
  img.decoding = 'async';
  if (index === 0) img.fetchPriority = 'high';
  else img.loading = 'lazy';
  img.src = isSeries ? `/backdrop/series/${encodeURIComponent(group.key)}` : `/backdrop/${item.id}${item.thumbVersion ? `?v=${encodeURIComponent(item.thumbVersion)}` : ''}`;
  img.addEventListener('load', () => img.classList.add('is-ready'));
  img.addEventListener('error', () => slide.classList.add('no-art'));
  // Phones show the tall poster instead of the wide backdrop.
  const picture = document.createElement('picture');
  const tall = document.createElement('source');
  tall.media = '(max-width: 760px)';
  tall.srcset = `/thumb/${(isSeries ? group.episodes[0] : item).id}?v=poster&w=600`;
  picture.append(tall, img);
  art.append(picture);

  const scrim = document.createElement('div');
  scrim.className = 'hero-scrim';
  scrim.setAttribute('aria-hidden', 'true');

  const meta = [];
  if (facts.year) meta.push(`<span>${escapeHtml(String(facts.year))}</span>`);
  if (isSeries) {
    const n = group.seasons.length;
    meta.push(`<span>${n} season${n === 1 ? '' : 's'}</span>`);
  } else if (facts.runtimeLabel) {
    meta.push(`<span>${escapeHtml(facts.runtimeLabel)}</span>`);
  }
  if (!isSeries && languageLabel(item)) meta.push(`<span class="hero-lang">${escapeHtml(languageLabel(item))}</span>`);
  (facts.genres || []).slice(0, 2).forEach((g) => meta.push(`<span>${escapeHtml(g)}</span>`));
  if (ratingOf(facts) > 0) {
    meta.push(`<span class="hero-rating"><svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7L10 1.8Z"/></svg>${ratingOf(facts).toFixed(1)}</span>`);
  }
  if (certLabel(facts.certification)) meta.push(`<span class="hero-cert">${escapeHtml(certLabel(facts.certification))}</span>`);

  let kicker;
  if (fresh) kicker = isSeries ? 'New episodes this week' : 'New this week';
  else kicker = isSeries ? 'Series · Recently added' : 'Film · Recently added';
  const overview = facts.overview || facts.tagline || '';
  let playLabel = 'Play';
  if (resume) playLabel = isSeries ? `Resume ${episodeCode(item)}` : 'Resume';
  else if (isSeries && item !== group.episodes[0]) playLabel = `Play ${episodeCode(item)}`;

  const body = document.createElement('div');
  body.className = 'hero-body';
  body.innerHTML = `
    <p class="hero-kicker">${escapeHtml(kicker)}</p>
    <h2 class="hero-title">${escapeHtml(title)}</h2>
    ${meta.length ? `<p class="hero-meta">${meta.join('')}</p>` : ''}
    ${overview ? `<p class="hero-overview">${escapeHtml(overview)}</p>` : ''}
    <div class="hero-actions">
      <button type="button" class="hero-play">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg>
        <span>${escapeHtml(playLabel)}</span>
      </button>
      <span class="hero-mylist-slot"></span>
      <button type="button" class="hero-info hero-more">
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm0 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM10 8.5c.41 0 .75.34.75.75v4a.75.75 0 0 1-1.5 0v-4c0-.41.34-.75.75-.75Zm0-3a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"/></svg>
        <span>More info</span>
      </button>
    </div>`;

  body.querySelector('.hero-play').addEventListener('click', () => {
    if (document.querySelector('.nf-player')) return;
    if (isSeries) playEpisode(group, item);
    else inlinePlayer(item);
  });
  const listBtn = myListButton(myListRefFor(item));
  listBtn.classList.add('hero-mylist');
  body.querySelector('.hero-mylist-slot').replaceWith(listBtn);
  body.querySelector('.hero-more').addEventListener('click', () => {
    if (isSeries) openSeriesSheet(group);
    else openInfoSheet(item);
  });

  slide.append(art, scrim, body);
  return slide;
}

/* —— Background trailers ——
   Like the big streamers: the artwork shows first, then the title's trailer fades in behind
   the text, muted, and the artwork returns when it ends. YouTube is driven over postMessage
   (enablejsapi) so no third-party script loads into the page. */
let trailerMuted = true;
const TRAILER_DELAY_MS = 2200;

// Safety net for any low-memory browser: a tab that has loaded this page 3+ times inside
// 45s is being killed and restarted by the OS, so stop mounting trailers in it.
const reloadLooping = (() => {
  try {
    const now = Date.now();
    const loads = JSON.parse(sessionStorage.getItem('cinewave-loads') || '[]').filter((t) => now - t < 45000);
    loads.push(now);
    sessionStorage.setItem('cinewave-loads', JSON.stringify(loads));
    return loads.length >= 3;
  } catch { return false; }
})();

function trailersAllowed() {
  if (reloadLooping) return false;
  if (navigator.connection?.saveData) return false;
  // iPhone / iPad: WebKit caps a tab's memory hard, and a YouTube embed on top of the
  // library pushes it over — iOS then kills and reloads the page, again and again
  // (Safari, Brave and Chrome alike; they are all WebKit there). Artwork only.
  if (isIOS()) return false;
  // TV browsers decode in software and have little RAM — artwork only there.
  return document.documentElement.dataset.tv !== '1';
}

/**
 * Mount a muted, chrome-less trailer inside `host` (a positioned box), just under `before`.
 * Returns a controller, or null when trailers are off. `onState('playing' | 'ended' | 'error')`.
 */
function mountTrailer(host, key, { before = null, onState = () => {} } = {}) {
  const id = String(key || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!id || !host || !trailersAllowed()) return null;
  const wrap = document.createElement('div');
  wrap.className = 'trailer-bg';
  wrap.setAttribute('aria-hidden', 'true');
  const params = new URLSearchParams({
    autoplay: '1', mute: '1', controls: '0', playsinline: '1', rel: '0', modestbranding: '1',
    iv_load_policy: '3', disablekb: '1', fs: '0', cc_load_policy: '0', enablejsapi: '1', origin: location.origin,
  });
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;
  frame.allow = 'autoplay; encrypted-media';
  frame.tabIndex = -1;
  frame.setAttribute('frameborder', '0');
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  wrap.append(frame);

  let dead = false;
  const send = (msg) => { try { frame.contentWindow?.postMessage(JSON.stringify(msg), '*'); } catch { /* frame gone */ } };
  const command = (func, args = []) => send({ event: 'command', func, args });
  const applyMute = () => command(trailerMuted ? 'mute' : 'unMute');
  const stop = () => {
    if (dead) return;
    dead = true;
    window.removeEventListener('message', onMessage);
    clearInterval(handshake);
    clearTimeout(giveUp);
    wrap.classList.remove('is-playing');
    command('pauseVideo');
    // Let the fade finish before the node goes.
    setTimeout(() => wrap.remove(), 450);
  };
  const onMessage = (e) => {
    if (dead || e.source !== frame.contentWindow) return;
    let data = e.data;
    if (typeof data === 'string') { try { data = JSON.parse(data); } catch { return; } }
    clearInterval(handshake);
    if (data?.event === 'onError') { stop(); onState('error'); return; }
    const state = data?.info?.playerState;
    if (state === 1 && !wrap.classList.contains('is-playing')) {
      clearTimeout(giveUp);
      applyMute();
      wrap.classList.add('is-playing');
      onState('playing');
    } else if (state === 0) {
      stop();
      onState('ended');
    }
  };
  window.addEventListener('message', onMessage);
  // Embedding disabled by the uploader, or no network: the artwork simply stays.
  const giveUp = setTimeout(() => { stop(); onState('error'); }, 15000);
  // The player only reports state to a listener that introduced itself; repeat until it answers.
  const hello = () => {
    send({ event: 'listening', id: 1, channel: 'widget' });
    command('addEventListener', ['onError']);
  };
  let handshake = 0;
  frame.addEventListener('load', () => { hello(); handshake = setInterval(hello, 500); });
  host.insertBefore(wrap, before);
  return { stop, applyMute };
}

/** Speaker toggle shown while a background trailer plays. */
function trailerMuteButton(getTrailer) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'trailer-mute';
  btn.hidden = true;
  const paint = () => {
    btn.setAttribute('aria-label', trailerMuted ? 'Unmute trailer' : 'Mute trailer');
    btn.innerHTML = trailerMuted
      ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 9.5h3.5L12 6v12l-4.5-3.5H4zM16 9.5l5 5M21 9.5l-5 5"/></svg>'
      : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 9.5h3.5L12 6v12l-4.5-3.5H4zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>';
  };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    trailerMuted = !trailerMuted;
    paint();
    getTrailer()?.applyMute();
  });
  paint();
  return btn;
}

/** Trailer behind an info sheet's header; stops when the sheet closes or re-renders. */
let sheetTrailer = null;
function stopSheetTrailer() {
  if (!sheetTrailer) return;
  clearTimeout(sheetTrailer.timer);
  sheetTrailer.ctl?.stop();
  sheetTrailer.mute.remove();
  sheetTrailer = null;
}
function playSheetTrailer(dlg, trailer) {
  stopSheetTrailer();
  const hero = dlg.querySelector('.info-hero');
  if (!trailer?.key || !hero || !trailersAllowed()) return;
  const mine = { ctl: null, timer: 0, mute: trailerMuteButton(() => mine.ctl) };
  sheetTrailer = mine;
  hero.append(mine.mute);
  mine.timer = setTimeout(() => {
    if (sheetTrailer !== mine || !dlg.open) return;
    // Above the still backdrop, behind the fade and the title.
    mine.ctl = mountTrailer(hero, trailer.key, {
      before: hero.querySelector('.info-hero-fade'),
      onState: (s) => { mine.mute.hidden = s !== 'playing'; },
    });
  }, 1200);
  dlg.addEventListener('close', () => { if (sheetTrailer === mine) stopSheetTrailer(); }, { once: true });
}

/** Trailers for the billboard: the resting slide's trailer starts after a beat. */
let heroTrailerStop = () => {};
function heroTrailers(hero, track, { current, onEnded }) {
  let ctl = null;
  let timer = 0;
  let watch = 0;
  const mute = trailerMuteButton(() => ctl);
  mute.classList.add('hero-mute');
  hero.append(mute);
  const blocked = () => document.hidden || !hero.isConnected
    || Boolean(document.querySelector('.nf-player') || document.querySelector('dialog[open]'));
  const inView = () => {
    const r = hero.getBoundingClientRect();
    return r.top > -r.height * 0.5 && r.bottom < window.innerHeight + r.height * 0.5;
  };
  const halt = () => {
    clearTimeout(timer);
    timer = 0;
    if (ctl) ctl.stop();
    ctl = null;
    mute.hidden = true;
  };
  const stop = () => { halt(); clearInterval(watch); watch = 0; };
  let played = -1; // slide whose trailer already ran — it is not looped
  const start = () => {
    timer = 0;
    const at = current();
    const slide = track.children[at];
    if (!slide?.dataset.trailer || blocked() || !inView()) return;
    ctl = mountTrailer(slide, slide.dataset.trailer, {
      before: slide.querySelector('.hero-scrim'),
      onState: (s) => {
        if (s === 'playing') { mute.hidden = false; return; }
        played = at;
        halt();
        if (s === 'ended') onEnded();
      },
    });
  };
  const schedule = () => {
    halt();
    played = -1;
    if (!trailersAllowed()) return;
    timer = setTimeout(start, TRAILER_DELAY_MS);
    // Sheets, the player, a hidden tab or scrolling away end it and the artwork returns;
    // once the billboard is back in front, the trailer gets another go.
    if (!watch) {
      watch = setInterval(() => {
        if (!hero.isConnected) { stop(); return; }
        const away = blocked() || !inView();
        if (away) { if (ctl || timer) halt(); return; }
        if (!ctl && !timer && played !== current()) timer = setTimeout(start, TRAILER_DELAY_MS);
      }, 700);
    }
  };
  heroTrailerStop = stop;
  return { schedule, stop, get playing() { return Boolean(ctl); } };
}

let heroAutoTimer = 0;
const HERO_AUTO_MS = 8000;

function stopHeroAuto() {
  clearInterval(heroAutoTimer);
  heroAutoTimer = 0;
}

/** The billboard carousel: swipe on touch, chevrons on desktop, dots everywhere, gentle auto-advance. */
function buildHero(slides, { fresh }) {
  const hero = document.createElement('section');
  hero.className = 'hero';
  hero.setAttribute('aria-roledescription', 'carousel');
  hero.setAttribute('aria-label', fresh ? 'New this week' : 'Featured');
  if (slides.length > 1) hero.classList.add('has-many');

  const track = document.createElement('div');
  track.className = 'hero-track';
  slides.forEach((entry, index) => track.append(buildHeroSlide(entry, { fresh, index, total: slides.length })));
  hero.append(track);
  if (slides.length === 1) {
    const solo = heroTrailers(hero, track, { current: () => 0, onEnded: () => {} });
    setTimeout(solo.schedule, 0);
    return hero;
  }

  const chevron = (dir) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hero-nav hero-nav--${dir}`;
    btn.setAttribute('aria-label', dir === 'prev' ? 'Previous title' : 'Next title');
    btn.innerHTML = dir === 'prev'
      ? '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12.5 4.5 7 10l5.5 5.5"/></svg>'
      : '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m7.5 4.5 5.5 5.5-5.5 5.5"/></svg>';
    return btn;
  };
  const prev = chevron('prev');
  const next = chevron('next');

  const dots = document.createElement('div');
  dots.className = 'hero-dots';
  dots.setAttribute('role', 'tablist');
  dots.setAttribute('aria-label', 'Choose title');
  const dotEls = slides.map((entry, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'hero-dot';
    d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', `Show ${entry.type === 'series' ? entry.group.title : displayTitle(entry.item)}`);
    d.addEventListener('click', () => goTo(i, { user: true }));
    dots.append(d);
    return d;
  });

  const count = slides.length;
  // The index is tracked, not read from scrollLeft: mid-animation the offset still rounds to
  // the old slide, so a click during a smooth scroll would re-target the slide already in flight.
  // While a button/timer scroll is animating, the target index is the truth: the offset still
  // rounds to the old slide, so a click mid-animation would re-target the slide already in flight.
  // Otherwise (swipes, at rest) the offset is the truth.
  let index = 0;
  let animating = false;
  let touching = false;
  // Slide offsets are exact; clientWidth is rounded, which drifts under browser zoom.
  const slideLeft = (i) => track.children[i]?.offsetLeft ?? i * track.clientWidth;
  const fromScroll = () => {
    let best = 0;
    for (let i = 1; i < count; i++) {
      if (Math.abs(slideLeft(i) - track.scrollLeft) < Math.abs(slideLeft(best) - track.scrollLeft)) best = i;
    }
    return best;
  };
  const current = () => (animating ? index : fromScroll());
  // Own tween rather than `behavior: 'smooth'`: Chrome turns native smooth scrolling into a hard
  // jump whenever the OS has animations switched off, and its speed varies with distance.
  let glideFrame = 0;
  const glideTo = (target) => {
    cancelAnimationFrame(glideFrame);
    const from = track.scrollLeft;
    const dist = target - from;
    if (Math.abs(dist) < 1) return;
    const started = performance.now();
    const ms = 620;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now) => {
      if (touching) return; // the finger takes over
      const t = Math.min(1, (now - started) / ms);
      track.scrollLeft = from + dist * ease(t);
      if (t < 1) glideFrame = requestAnimationFrame(step);
    };
    glideFrame = requestAnimationFrame(step);
  };
  const goTo = (i, { user = false } = {}) => {
    index = ((i % count) + count) % count;
    animating = true;
    trailers.stop();
    // Snapping is suspended for a button-driven move: mandatory snap can otherwise yank a
    // programmatic scroll straight back to the slide it started from.
    track.style.scrollSnapType = 'none';
    glideTo(slideLeft(index));
    syncDots();
    settle();
    if (user) restartAuto();
  };
  const syncDots = () => {
    const idx = current();
    dotEls.forEach((d, i) => {
      d.classList.toggle('is-active', i === idx);
      d.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
  };
  let settleTimer = 0;
  const settle = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      cancelAnimationFrame(glideFrame);
      if (animating && Math.abs(track.scrollLeft - slideLeft(index)) > 2) track.scrollLeft = slideLeft(index); // never stop short
      track.style.scrollSnapType = '';
      animating = false;
      syncDots();
      // A new resting slide gets its trailer; the same one keeps playing.
      if (current() !== trailerIndex) { trailerIndex = current(); trailers.schedule(); }
    }, 150);
  };
  let trailerIndex = 0;
  const trailers = heroTrailers(hero, track, { current, onEnded: () => goTo(current() + 1) });
  track.addEventListener('scroll', () => {
    if (touching) animating = false; // a finger on the track always wins
    syncDots();
    settle();
  }, { passive: true });

  prev.addEventListener('click', () => goTo(current() - 1, { user: true }));
  next.addEventListener('click', () => goTo(current() + 1, { user: true }));
  hero.addEventListener('keydown', (e) => {
    if (e.target.closest('.hero-play, .hero-info') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current() - 1, { user: true }); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current() + 1, { user: true }); }
  });

  // Auto-advance only while the page is visible and nobody is hovering, touching or focused on it.
  let paused = false;
  const restartAuto = () => {
    stopHeroAuto();
    if (reducedMotion()) return;
    heroAutoTimer = setInterval(() => {
      if (trailers.playing) return; // the trailer's end advances the billboard instead
      if (paused || document.hidden || !hero.isConnected) return;
      if (document.querySelector('.nf-player') || document.querySelector('dialog[open]')) return;
      goTo(current() + 1);
    }, HERO_AUTO_MS);
  };
  const pause = () => { paused = true; };
  const resume = () => { paused = false; };
  // Mouse only: a finger fires pointerleave the moment the browser takes over the swipe, which
  // used to un-pause mid-gesture and let a tick scroll against the viewer.
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') pause(); });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') resume(); });
  hero.addEventListener('focusin', pause);
  hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget)) resume(); });
  // A swipe owns the track: no ticks while the finger is down, and a full interval after it lifts.
  track.addEventListener('touchstart', () => { touching = true; animating = false; track.style.scrollSnapType = ''; stopHeroAuto(); trailers.stop(); trailerIndex = -1; }, { passive: true });
  const touchDone = () => { touching = false; paused = false; restartAuto(); };
  track.addEventListener('touchend', touchDone, { passive: true });
  track.addEventListener('touchcancel', touchDone, { passive: true });

  hero.append(prev, next, dots);
  // setTimeout, not rAF: a background tab never paints, but the dots must still be right when it shows.
  setTimeout(() => { syncDots(); restartAuto(); trailers.schedule(); }, 0);
  return hero;
}

function shelfCell(entry, index, shelf) {
  const cell = document.createElement('div');
  cell.className = 'shelf-cell';
  if (shelf.kind === 'top') {
    const rank = document.createElement('span');
    rank.className = 'shelf-rank';
    rank.setAttribute('aria-hidden', 'true');
    rank.textContent = String(index + 1);
    cell.append(rank);
  }
  if (entry.type === 'pending') {
    cell.append(mountPendingTile(entry, index));
    return cell;
  }
  const card = entry.type === 'series'
    ? mountSeriesTile(entry.group, index)
    : mountItem(entry.item, index, { posterGrid: true, shelf: true, resume: Boolean(entry.resume) });
  const tile = card.querySelector('.tile');
  if (shelf.id === 'coming' && entry.type === 'item') {
    tile.querySelector('.detail').textContent = encodingNote(entry.item.id);
  }
  if (shelf.kind === 'top') {
    tile.setAttribute('aria-label', `Number ${index + 1}: ${entry.type === 'series' ? entry.group.title : displayTitle(entry.item)}`);
  }

  const fresh = entry.type === 'series' ? isNewTitle(newestEpisode(entry.group)) : isNewTitle(entry.item);
  if (fresh && !entry.resume && (entry.type === 'series' || isLibraryVideo(entry.item))) {
    const flag = document.createElement('span');
    flag.className = 'tile-flag';
    flag.textContent = entry.type === 'series' ? 'New episode' : 'New';
    tile.querySelector('.preview')?.append(flag);
  }
  cell.append(card);
  return cell;
}

function buildShelf(shelf) {
  const section = document.createElement('section');
  section.className = `shelf${shelf.kind ? ` shelf--${shelf.kind}` : ''}`;
  const headingId = `shelf-${shelf.id.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
  section.setAttribute('aria-labelledby', headingId);

  const head = document.createElement('div');
  head.className = 'shelf-head';
  head.innerHTML = `<h3 id="${headingId}">${escapeHtml(shelf.title)}</h3>${shelf.sub ? `<p class="shelf-sub">${escapeHtml(shelf.sub)}</p>` : ''}`;

  const rail = document.createElement('div');
  rail.className = 'shelf-rail';
  const track = document.createElement('div');
  track.className = 'shelf-track';
  track.setAttribute('role', 'list');
  track.dataset.shelf = shelf.id;
  shelf.entries.forEach((entry, i) => track.append(shelfCell(entry, i, shelf)));

  const paddle = (dir) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `shelf-paddle shelf-paddle--${dir}`;
    btn.tabIndex = -1; // the tiles themselves are the keyboard path
    btn.setAttribute('aria-label', dir === 'prev' ? `Scroll ${shelf.title} back` : `Scroll ${shelf.title} forward`);
    btn.innerHTML = dir === 'prev'
      ? '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12.5 4.5 7 10l5.5 5.5"/></svg>'
      : '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m7.5 4.5 5.5 5.5-5.5 5.5"/></svg>';
    btn.addEventListener('click', () => {
      const step = Math.max(160, Math.floor(track.clientWidth * 0.9));
      track.scrollBy({ left: dir === 'prev' ? -step : step, behavior: reducedMotion() ? 'auto' : 'smooth' });
    });
    return btn;
  };
  const prev = paddle('prev');
  const next = paddle('next');

  const syncPaddles = () => {
    const max = track.scrollWidth - track.clientWidth;
    prev.hidden = track.scrollLeft <= 8;
    next.hidden = max <= 8 || track.scrollLeft >= max - 8;
  };
  track.addEventListener('scroll', () => {
    closeAllTileMenus(); // a viewport-pinned menu would drift away from its button
    syncPaddles();
  }, { passive: true });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => syncPaddles()).observe(track);

  rail.append(prev, track, next);
  section.append(head, rail);
  // Put the viewer back where they were in this row before the re-render.
  setTimeout(() => {
    const saved = shelfScroll.get(shelf.id);
    if (saved) track.scrollLeft = saved;
    syncPaddles();
  }, 0);
  return section;
}

function reducedMotion() {
  // `lite` is set by index.html's crash-loop guard after iOS killed this tab twice.
  if (document.documentElement.classList.contains('lite')) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
}

function rememberShelfScroll() {
  browseRoot?.querySelectorAll('.shelf-track[data-shelf]').forEach((track) => {
    if (track.scrollLeft > 0) shelfScroll.set(track.dataset.shelf, track.scrollLeft);
    else shelfScroll.delete(track.dataset.shelf);
  });
}

function clearBrowseHome() {
  if (!browseRoot) return;
  stopHeroAuto();
  heroTrailerStop();
  rememberShelfScroll();
  browseRoot.innerHTML = '';
  browseRoot.hidden = true;
  document.body.classList.remove('is-browsing', 'home-hero');
}

/** Continue watching as wide stills: play button, time left, progress. */
function buildContinueWide(shelf, groupIndex) {
  const section = document.createElement('section');
  section.className = 'cw';
  section.setAttribute('aria-labelledby', 'shelf-continue');
  section.innerHTML = '<div class="home-head"><h3 id="shelf-continue">Continue watching</h3></div>';
  const grid = document.createElement('div');
  grid.className = 'cw-grid';
  grid.setAttribute('role', 'list');
  shelf.entries.forEach(({ item }) => {
    const group = isEpisode(item) ? groupIndex.get(item.series.key) : null;
    const title = group ? group.title : displayTitle(item);
    const art = group && item.series && group.episodes.some((e) => e.seriesBackdrop)
      ? `/backdrop/series/${encodeURIComponent(group.key)}`
      : (item.hasBackdrop ? `/backdrop/${item.id}${item.thumbVersion ? `?v=${encodeURIComponent(item.thumbVersion)}` : ''}` : `/thumb/${item.id}`);
    const pct = Math.round(Math.min(1, Math.max(0, watchedFraction(item.id))) * 100);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'cw-card';
    card.setAttribute('role', 'listitem');
    card.setAttribute('aria-label', `Resume ${title}, ${shelfDetail(item, { resume: true })}`);
    card.innerHTML = `
      <img src="${escapeHtml(art)}" alt="" loading="lazy" decoding="async">
      <span class="cw-shade" aria-hidden="true"></span>
      <span class="cw-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg></span>
      <span class="cw-text"><b>${escapeHtml(title)}</b><small>${escapeHtml(shelfDetail(item, { resume: true }))}</small></span>
      <span class="cw-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>`;
    card.addEventListener('click', () => {
      if (document.querySelector('.nf-player')) return;
      if (group) playEpisode(group, item);
      else inlinePlayer(item);
    });
    grid.append(card);
  });
  section.append(grid);
  return section;
}

/** The "Can't find a movie?" tile at the end of Just added; null when this viewer can do neither. */
function requestTile() {
  const request = document.querySelector('#request-btn');
  const add = document.querySelector('#open-downloads');
  const target = (request && !request.hidden && request) || (add && !add.hidden && add);
  if (!target) return null;
  const cell = document.createElement('div');
  cell.className = 'shelf-cell';
  cell.setAttribute('role', 'listitem');
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'request-tile';
  b.innerHTML = '<span class="request-tile-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg></span><b>Can’t find a movie?</b><small>Request it and we’ll add it</small>';
  b.addEventListener('click', () => target.click());
  cell.append(b);
  return cell;
}

/** Just added: TODAY / NEW badges in place of the generic flag, request tile last. */
function buildJustAdded(shelf) {
  const section = buildShelf(shelf);
  const now = Date.now();
  section.querySelectorAll('.shelf-track > .shelf-cell').forEach((cell, i) => {
    const entry = shelf.entries[i];
    if (!entry) return;
    const when = entry.type === 'series' ? addedAt(newestEpisode(entry.group)) : addedAt(entry.item);
    const badge = HomeLogic.addedBadge(when, now);
    if (!badge) return;
    let flag = cell.querySelector('.tile-flag');
    if (!flag) {
      flag = document.createElement('span');
      flag.className = 'tile-flag';
      cell.querySelector('.preview')?.append(flag);
    }
    flag.textContent = badge === 'TODAY' ? 'Today' : 'New';
    flag.classList.toggle('is-today', badge === 'TODAY');
  });
  const tile = requestTile();
  if (tile) section.querySelector('.shelf-track').append(tile);
  return section;
}

/* —— Mood tiles: six moods mapped to genres; a tile opens its titles as a row below —— */
const HOME_MOODS = [
  { id: 'feel', name: 'Feel-good', genres: ['Comedy', 'Family', 'Music', 'Animation'], icon: '<circle cx="12" cy="12" r="9"/><path d="M8 14.5a5 5 0 0 0 8 0M9 9.5h.01M15 9.5h.01"/>' },
  { id: 'edge', name: 'Edge of your seat', genres: ['Thriller', 'Action', 'Crime', 'Mystery'], icon: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>' },
  { id: 'date', name: 'Date night', genres: ['Romance'], icon: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>' },
  { id: 'laugh', name: 'Laugh out loud', genres: ['Comedy'], icon: '<circle cx="12" cy="12" r="9"/><path d="M7.5 13h9a4.5 4.5 0 0 1-9 0zM8.5 9l1.5-1 1.5 1M12.5 9l1.5-1 1.5 1"/>' },
  { id: 'epic', name: 'Epic stories', genres: ['Adventure', 'Fantasy', 'History', 'War'], icon: '<path d="m2 20 7-12 4 6 3-4 6 10z"/><circle cx="17" cy="6" r="2"/>' },
  { id: 'mind', name: 'Mind-bending', genres: ['Science Fiction', 'Mystery'], icon: '<path d="M12 12a1.5 1.5 0 1 1 1.5-1.5A3 3 0 0 1 10.5 14 4.5 4.5 0 0 1 6 9.5 6 6 0 0 1 12 3.5a7.5 7.5 0 0 1 7.5 7.5A9 9 0 0 1 10.5 20"/>' },
];
let openMoodId = '';

function buildMoodTiles(titles) {
  const moods = HOME_MOODS
    .map((m) => ({ ...m, entries: titles.filter((e) => (entryFacts(e).genres || []).some((g) => m.genres.includes(g))).sort(compareQuality) }))
    .filter((m) => m.entries.length >= 3);
  if (moods.length < 2) return null;
  const section = document.createElement('section');
  section.className = 'moods-sec';
  section.setAttribute('aria-labelledby', 'moods-title');
  section.innerHTML = '<div class="home-head"><h3 id="moods-title">What are you in the mood for?</h3></div>';
  const grid = document.createElement('div');
  grid.className = 'moods';
  const slot = document.createElement('div');
  slot.className = 'moods-open';
  const open = (m, btn) => {
    const same = openMoodId === m.id;
    openMoodId = same ? '' : m.id;
    grid.querySelectorAll('.mood').forEach((b) => b.setAttribute('aria-expanded', String(b === btn && !same)));
    slot.replaceChildren();
    if (!same) slot.append(buildShelf({ id: `mood:${m.id}`, title: m.name, sub: `${m.entries.length} titles`, entries: m.entries }));
  };
  moods.forEach((m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `mood mood--${m.id}`;
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">${m.icon}</svg><span>${escapeHtml(m.name)}</span>`;
    b.addEventListener('click', () => open(m, b));
    grid.append(b);
    if (openMoodId === m.id) { openMoodId = ''; open(m, b); }
  });
  section.append(grid, slot);
  return section;
}

/* —— Phone-only chip row under the hero: Surprise me + quick filters —— */
function buildHomeChips(titles) {
  const wrap = document.createElement('div');
  wrap.className = 'home-chips';
  const chip = (label, onClick, cls = '') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `home-chip ${cls}`.trim();
    b.innerHTML = label;
    b.addEventListener('click', onClick);
    wrap.append(b);
  };
  if (titles.length) {
    chip('<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/></svg><span>Surprise me</span>', () => {
      const e = titles[Math.floor(Math.random() * titles.length)];
      if (e.type === 'series') openSeriesSheet(e.group);
      else openInfoSheet(e.item);
    }, 'is-hot');
  }
  const tabs = [...document.querySelectorAll('#primary-nav .primary-nav-link[data-tab]')].filter((b) => b.dataset.tab !== 'home' && !b.hidden);
  tabs.forEach((t) => chip(escapeHtml(t.dataset.tab === 'languages' ? 'Languages' : t.textContent.trim()), () => t.click()));
  return wrap.children.length ? wrap : null;
}

/** "Because you watched X": titles sharing a genre with the newest thing in progress. */
function becauseShelf(list, groupIndex, cont) {
  const seed = cont && cont.entries[0];
  if (!seed) return null;
  const seedFacts = entryFacts(seed);
  const genres = seedFacts.genres || [];
  if (!genres.length) return null;
  const watching = new Set(cont.entries.map((e) => entryKey(e)));
  const titles = collapseSeries(list.filter(isLibraryVideo), groupIndex)
    .filter((e) => !watching.has(entryKey(e)) && (entryFacts(e).genres || []).some((g) => genres.includes(g)))
    .sort(compareQuality)
    .slice(0, 16);
  if (titles.length < 3) return null;
  const name = seed.type === 'series' ? seed.group.title : (isEpisode(seed.item) ? (groupIndex.get(seed.item.series.key)?.title || displayTitle(seed.item)) : displayTitle(seed.item));
  return { id: 'because', title: `Because you watched ${name}`, sub: '', entries: titles };
}

function renderBrowseHome(list, entries) {
  if (!browseRoot) return;
  rememberShelfScroll();
  const frag = document.createDocumentFragment();
  stopHeroAuto();
  heroTrailerStop();
  const { slides, fresh } = pickHeroEntries(list, entries);
  if (slides.length) frag.append(buildHero(slides, { fresh }));
  document.body.classList.toggle('home-hero', slides.length > 0);
  const groupIndex = seriesIndexOf(entries);
  const titles = collapseSeries(list.filter((i) => isLibraryVideo(i) && !stillEncoding(i)), groupIndex);
  const chips = buildHomeChips(titles);
  if (chips) frag.append(chips);
  for (const shelf of buildShelves(list, entries)) {
    if (shelf.id === 'continue') frag.append(buildContinueWide(shelf, groupIndex));
    else if (shelf.kind === 'added') frag.append(buildJustAdded(shelf));
    else frag.append(buildShelf(shelf));
    // Mood tiles sit right after Top 10 (or after the personal rows when there is no Top 10).
    if (shelf.id === 'top') { const moods = buildMoodTiles(titles); if (moods) frag.append(moods); }
  }
  if (!frag.querySelector('.moods-sec')) { const moods = buildMoodTiles(titles); if (moods) frag.append(moods); }

  browseRoot.replaceChildren(frag);
  browseRoot.hidden = false;
  document.body.classList.add('is-browsing');
}

/** Rebuild just the shelves (e.g. after the player closes) without touching the grid. */
function refreshBrowseHome() {
  if (onTabPage()) {
    renderTabPage();
    return;
  }
  if (!isBrowseHome() || !browseRoot || browseRoot.hidden) return;
  const list = filteredItems();
  if (!list.length) return;
  renderBrowseHome(list, groupSeries(list));
}

/* ══════════════════════════════════════════════════════════════════
   Browse tabs — Netflix's top navigation.
   Home is the shelves + A–Z grid above. Series and Movies are the same rows
   scoped to one kind, with a Genres picker; My List
   is this viewer's saved titles; Browse by Languages is a filtered, sortable
   grid. A search always shows its results, whichever tab is open.
   ══════════════════════════════════════════════════════════════════ */
const tabGenre = { series: '', movies: '' };
const LANG_BROWSE_KEY = 'cinewave-browse-language';
const langBrowse = { mode: 'original', lang: storageGet(LANG_BROWSE_KEY) || '', sort: 'suggested' };
const MONTH_MS = 30 * DAY_MS;

function onTabPage() {
  return Boolean(browseRoot) && activeTab !== 'home' && !searchQuery.trim() && mediaItems.some(isLibraryVideo);
}

function syncPrimaryNav() {
  if (!primaryNav) return;
  const videos = mediaItems.filter(isLibraryVideo);
  const available = {
    home: true,
    series: videos.some(isEpisode),
    movies: videos.some((item) => !isEpisode(item)),
    new: true,
    mylist: true,
    languages: videos.some((item) => itemLanguages(item).length > 0),
  };
  if (activeTab !== 'home' && (!videos.length || !available[activeTab])) {
    activeTab = 'home';
    storageSet(TAB_KEY, 'home');
  }
  primaryNav.hidden = !videos.length;
  const searching = Boolean(searchQuery.trim());
  primaryNav.querySelectorAll('[data-tab]').forEach((link) => {
    link.hidden = !available[link.dataset.tab];
    const current = link.dataset.tab === activeTab && !searching;
    link.classList.toggle('is-active', current);
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.body.dataset.tab = activeTab;
  syncTabbar(videos.length > 0, searching);
}

/* —— Phone bottom tab bar: mirrors the Browse nav, plus Search and Theatre —— */
function syncTabbar(show, searching) {
  if (!tabbar) return;
  tabbar.hidden = !show;
  document.body.classList.toggle('has-tabbar', show);
  const searchOpen = searching || document.body.classList.contains('m-search');
  tabbar.querySelectorAll('[data-tabbar]').forEach((b) => {
    const k = b.dataset.tabbar;
    if (k === 'theatre') b.hidden = !document.querySelector('#theatre-btn') || document.querySelector('#theatre-btn').hidden;
    const on = k === 'search' ? searchOpen : (!searchOpen && k === activeTab);
    b.classList.toggle('is-active', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}
tabbar?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tabbar]');
  if (!b) return;
  const k = b.dataset.tabbar;
  if (k === 'theatre') { document.querySelector('#theatre-btn')?.click(); return; }
  if (k === 'search') {
    document.body.classList.add('m-search');
    const input = document.querySelector('#library-search-input');
    input?.focus();
    window.scrollTo({ top: 0 });
    syncTabbar(true, Boolean(searchQuery.trim()));
    return;
  }
  document.body.classList.remove('m-search');
  primaryNav?.querySelector(`[data-tab="${k}"]`)?.click();
  syncTabbar(true, Boolean(searchQuery.trim()));
});
document.querySelector('#library-search-input')?.addEventListener('blur', () => {
  if (searchQuery.trim()) return;
  setTimeout(() => { document.body.classList.remove('m-search'); syncTabbar(!tabbar?.hidden, false); }, 150);
});

primaryNav?.addEventListener('click', (e) => {
  const link = e.target.closest('[data-tab]');
  if (!link) return;
  const tab = link.dataset.tab;
  const searching = Boolean(searchQuery.trim());
  if (tab === activeTab && !searching) {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    return;
  }
  closeAllTileMenus();
  activeTab = tab;
  storageSet(TAB_KEY, tab);
  // Picking a tab leaves the search, the way the big streamers do.
  if (searching) setSearchQuery('');
  else renderLibrary();
  window.scrollTo(0, 0);
});
// The logo is "Home" as well.
document.querySelector('.topbar .brand')?.addEventListener('click', () => storageSet(TAB_KEY, 'home'));

/* —— My List —— */
async function loadMyList() {
  try {
    const r = await fetch('/api/mylist');
    const body = r.ok ? await r.json() : {};
    myList = new Map((body.items || []).map((e) => [e.ref, e.addedAt]));
  } catch {
    myList = new Map();
  }
}

function myListRefFor(item) {
  return isEpisode(item) ? `s:${item.series.key}` : `i:${item.id}`;
}

function inMyList(ref) {
  return myList.has(ref);
}

function paintMyListButton(btn) {
  const on = inMyList(btn.dataset.mylistRef);
  btn.classList.toggle('is-on', on);
  btn.setAttribute('aria-pressed', String(on));
  btn.title = on ? 'Remove from My List' : 'Add to My List';
  btn.innerHTML = on
    ? '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m4.5 10.5 3.5 3.5 7.5-8"/></svg><span>My List</span>'
    : '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10 4v12M4 10h12"/></svg><span>My List</span>';
}

function myListButton(ref) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'info-secondary mylist-btn';
  btn.dataset.mylistRef = ref;
  paintMyListButton(btn);
  btn.addEventListener('click', () => setMyList(ref, !inMyList(ref)));
  return btn;
}

function syncMyListButtons(ref) {
  document.querySelectorAll('[data-mylist-ref]').forEach((btn) => {
    if (btn.dataset.mylistRef === ref) paintMyListButton(btn);
  });
}

async function setMyList(ref, on) {
  const before = new Map(myList);
  if (on) myList = new Map([[ref, new Date().toISOString()], ...[...myList].filter(([r]) => r !== ref)]);
  else myList.delete(ref);
  syncMyListButtons(ref);
  const refreshPage = () => { if (activeTab === 'mylist' && onTabPage()) renderTabPage(); };
  refreshPage();
  try {
    const r = await fetch('/api/mylist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref, on }),
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'My List update failed');
    myList = new Map((body.items || []).map((e) => [e.ref, e.addedAt]));
    showPlayerToast(on ? 'Added to My List.' : 'Removed from My List.', { ms: 2500 });
  } catch {
    myList = before;
    syncMyListButtons(ref);
    refreshPage();
    showPlayerToast('Could not update My List. Try again.', { ms: 4000 });
  }
}

/* —— Page pieces —— */
function tabHead(title, { sub = '', controls = [] } = {}) {
  const head = document.createElement('div');
  head.className = 'tab-head';
  const text = document.createElement('div');
  text.className = 'tab-head-text';
  const h = document.createElement('h2');
  h.className = 'tab-title';
  h.textContent = title;
  text.append(h);
  if (sub) {
    const p = document.createElement('p');
    p.className = 'tab-sub';
    p.textContent = sub;
    text.append(p);
  }
  head.append(text);
  if (controls.length) {
    const box = document.createElement('div');
    box.className = 'tab-controls';
    box.append(...controls);
    head.append(box);
  }
  return head;
}

function tabSelect(label, options, value, onChange) {
  const wrap = document.createElement('label');
  wrap.className = 'tab-select';
  const text = document.createElement('span');
  text.className = 'tab-select-label';
  text.textContent = label;
  const select = document.createElement('select');
  select.className = 'lang-select';
  for (const opt of options) {
    const el = document.createElement('option');
    el.value = opt.value;
    el.textContent = opt.label;
    select.append(el);
  }
  select.value = value;
  select.addEventListener('change', () => onChange(select.value));
  wrap.append(text, select);
  return wrap;
}

function tabEmpty(title, text) {
  const box = document.createElement('div');
  box.className = 'empty-state tab-empty';
  box.innerHTML = `<h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p>`;
  return box;
}

function entryItems(entry) {
  return entry.type === 'series' ? entry.group.episodes : [entry.item];
}

function entryTitleKey(entry) {
  return entry.type === 'series'
    ? String(entry.group.title || '').replace(/^(the|a|an)\s+/i, '').trim().toUpperCase()
    : sortKey(entry.item);
}

function appendShelves(frag, shelves) {
  shelves.filter(Boolean).forEach((shelf) => frag.append(buildShelf(shelf)));
}

function appendHero(frag, list, entries) {
  const { slides, fresh } = pickHeroEntries(list, entries);
  if (slides.length) frag.append(buildHero(slides, { fresh }));
}

/* —— Series / Movies —— */
function renderKindPage(frag, pool, kind) {
  const shows = kind === 'series';
  const label = shows ? 'Series' : 'Movies';
  const all = groupSeries(pool.filter((item) => isLibraryVideo(item) && isEpisode(item) === shows));
  const genreCounts = new Map();
  for (const entry of all) {
    for (const genre of entryFacts(entry).genres || []) genreCounts.set(genre, (genreCounts.get(genre) || 0) + 1);
  }
  if (tabGenre[kind] && !genreCounts.has(tabGenre[kind])) tabGenre[kind] = '';
  const genre = tabGenre[kind];

  const controls = [];
  if (genreCounts.size) {
    const options = [{ value: '', label: 'All genres' }, ...[...genreCounts.keys()]
      .sort((a, b) => a.localeCompare(b))
      .map((g) => ({ value: g, label: `${g} (${genreCounts.get(g)})` }))];
    controls.push(tabSelect('Genres', options, genre, (value) => {
      tabGenre[kind] = value;
      renderTabPage();
      window.scrollTo(0, 0);
    }));
  }
  frag.append(tabHead(genre ? `${genre} ${label}` : label, { controls }));

  const titles = genre ? all.filter((e) => (entryFacts(e).genres || []).includes(genre)) : all;
  const scoped = titles.flatMap(entryItems);
  const groupIndex = seriesIndexOf(titles);
  appendHero(frag, scoped, titles);

  const acclaimed = titles.filter((e) => ratingOf(entryFacts(e)) > 0).sort(compareQuality).slice(0, 20);
  appendShelves(frag, [
    continueShelf(scoped, `${kind}:continue`),
    recentShelf(scoped, groupIndex, {
      id: `${kind}:recent`,
      title: shows ? 'New Episodes' : 'Recently Added',
      sub: shows ? 'Shows with fresh episodes' : `New ${label.toLowerCase()} on Cinewave`,
    }),
    topShelf(scoped, groupIndex, { id: `${kind}:top`, title: `Top 10 ${label}`, sub: 'Most watched on Cinewave' }),
    acclaimed.length >= 3 ? { id: `${kind}:acclaimed`, title: 'Critically Acclaimed', sub: 'Highest rated first', entries: acclaimed } : null,
    ...(genre ? [] : groupShelves(titles, (e) => entryFacts(e).genres || [], {
      idPrefix: `${kind}:genre`, title: (g) => g, min: 3, limit: 8,
    })),
    ...groupShelves(titles, (e) => itemLanguages(entryFacts(e)), {
      idPrefix: `${kind}:lang`, title: (lang) => `${lang} ${label}`, min: 3, limit: 4, minGroups: 2,
    }),
  ]);

  const n = titles.length;
  return {
    heading: genre ? `All ${genre} ${label}` : `All ${label}`,
    sub: `${n} title${n === 1 ? '' : 's'} · A to Z`,
    entries: titles,
  };
}

/* —— My List —— */
function renderMyListPage(frag, pool) {
  const byRef = new Map(groupSeries(pool.filter(isLibraryVideo)).map((e) => [entryKey(e), e]));
  const entries = [...myList.keys()].map((ref) => byRef.get(ref)).filter(Boolean);
  const n = entries.length;
  frag.append(tabHead('My List', { sub: n ? `${n} title${n === 1 ? '' : 's'} · Most recently added first` : '' }));
  if (!n) {
    frag.append(tabEmpty('Your list is empty', 'Add movies and shows with the “My List” button on their info page, or “Add to My List” in a poster’s menu.'));
  }
  return { hidden: true, entries };
}

/* —— Browse by Languages —— */
const LANG_MODES = [
  { value: 'original', label: 'Original Language' },
  { value: 'dubbed', label: 'Dubbing' },
  { value: 'audio', label: 'Any Audio' },
];
const LANG_SORTS = [
  { value: 'suggested', label: 'Suggestions For You' },
  { value: 'year', label: 'Year Released' },
  { value: 'az', label: 'A–Z' },
  { value: 'za', label: 'Z–A' },
];

function languagesOf(item, mode) {
  if (mode === 'original') {
    const original = item.originalLanguage || item.language;
    // A dub-only file (a Telugu dub of a Malayalam film) cannot be watched in the original
    // language, so it belongs under Dubbing, not here.
    if (!original || !audioLanguagesOf(item).includes(original)) return [];
    return [original];
  }
  if (mode === 'dubbed') return itemLanguages(item).filter((lang) => isDubbedForLanguage(item, lang));
  return itemLanguages(item);
}

function renderLanguagesPage(frag, pool) {
  const all = groupSeries(pool.filter(isLibraryVideo));
  const countsFor = (mode) => {
    const counts = new Map();
    for (const entry of all) {
      const langs = new Set(entryItems(entry).flatMap((item) => languagesOf(item, mode)));
      for (const lang of langs) counts.set(lang, (counts.get(lang) || 0) + 1);
    }
    return counts;
  };
  const modes = LANG_MODES.filter((m) => countsFor(m.value).size > 0);
  if (!modes.some((m) => m.value === langBrowse.mode)) langBrowse.mode = modes[0]?.value || 'audio';
  const counts = countsFor(langBrowse.mode);
  if (!counts.has(langBrowse.lang)) {
    langBrowse.lang = counts.has(activeLanguage)
      ? activeLanguage
      : ([...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] || '');
  }
  const { mode, lang, sort } = langBrowse;
  const heat = (entry) => entryItems(entry).reduce((sum, item) => sum + heatOf(item), 0);
  const compare = {
    suggested: (a, b) => heat(b) - heat(a) || compareQuality(a, b),
    year: (a, b) => (Number(entryFacts(b).year) || 0) - (Number(entryFacts(a).year) || 0)
      || entryTitleKey(a).localeCompare(entryTitleKey(b)),
    az: (a, b) => entryTitleKey(a).localeCompare(entryTitleKey(b)),
    za: (a, b) => entryTitleKey(b).localeCompare(entryTitleKey(a)),
  }[sort] || compareQuality;
  const titles = all
    .filter((entry) => entryItems(entry).some((item) => languagesOf(item, mode).includes(lang)))
    .sort(compare);

  const controls = [
    tabSelect('Preference', modes, mode, (value) => { langBrowse.mode = value; renderTabPage(); }),
    tabSelect('Language', [...counts.keys()].sort((a, b) => a.localeCompare(b))
      .map((l) => ({ value: l, label: `${l} (${counts.get(l)})` })), lang, (value) => {
      langBrowse.lang = value;
      storageSet(LANG_BROWSE_KEY, value);
      renderTabPage();
    }),
    tabSelect('Sort by', LANG_SORTS, sort, (value) => { langBrowse.sort = value; renderTabPage(); }),
  ];
  const n = titles.length;
  frag.append(tabHead('Browse by Languages', {
    sub: lang ? `${n} title${n === 1 ? '' : 's'} in ${lang}` : '',
    controls,
  }));
  if (!n) frag.append(tabEmpty('No titles', 'Try another language or preference.'));
  return { hidden: true, entries: titles };
}

function renderTabPage() {
  if (!browseRoot) return;
  document.body.classList.remove('home-hero');
  closeAllTileMenus();
  rememberShelfScroll();
  stopHeroAuto();
  heroTrailerStop();
  if (albumRail) albumRail.hidden = true;
  if (langRail) langRail.hidden = true;
  if (selectionBar) selectionBar.hidden = true;
  syncLibrarySearch();
  gallery.innerHTML = '';

  const pool = [...mediaItems].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const frag = document.createDocumentFragment();
  let grid;
  if (activeTab === 'series' || activeTab === 'movies') grid = renderKindPage(frag, pool, activeTab);
  else if (activeTab === 'mylist') grid = renderMyListPage(frag, pool);
  else grid = renderLanguagesPage(frag, pool);

  browseRoot.replaceChildren(frag);
  browseRoot.hidden = false;
  document.body.classList.add('is-browsing');

  const entries = grid.entries || [];
  renderGridHead([], entries, { heading: grid.heading, sub: grid.sub, hidden: grid.hidden || !entries.length });
  gallery.classList.add('gallery--posters');
  entries.forEach((entry, i) => {
    gallery.append(entry.type === 'series'
      ? mountSeriesTile(entry.group, i)
      : mountItem(entry.item, i, { posterGrid: true }));
  });
}

/* ── On-screen keyboard: keep the field being typed in visible ───────────
 * Android Chrome honours `interactive-widget=resizes-content` in the viewport
 * meta, so the layout viewport shrinks and bottom sheets / dvh units adapt on
 * their own. iOS Safari (and older WebViews) only shrink the *visual* viewport:
 * fixed-position sheets stay glued to the layout viewport and the keyboard
 * covers their lower half. Here we measure how much of the layout viewport the
 * keyboard hides and publish it as --kb-inset; style.css lifts open sheets and
 * dialogs by that amount. We also nudge the focused control into view once the
 * keyboard has finished animating, which the browser does not do for controls
 * inside a top-layer <dialog>. */
(function initKeyboardInset() {
  const root = document.documentElement;
  const vv = window.visualViewport;
  let raf = 0;

  function measure() {
    raf = 0;
    let inset = 0;
    if (vv) {
      inset = Math.round(window.innerHeight - (vv.offsetTop + vv.height));
    }
    // Anything under ~120px is browser chrome shifting, not a keyboard.
    if (!Number.isFinite(inset) || inset < 120) inset = 0;
    const prev = Number(root.style.getPropertyValue('--kb-inset').replace('px', '')) || 0;
    if (prev === inset) return;
    root.style.setProperty('--kb-inset', `${inset}px`);
    root.classList.toggle('kb-open', inset > 0);
  }

  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(measure);
  }

  if (vv) {
    vv.addEventListener('resize', schedule);
    vv.addEventListener('scroll', schedule);
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('orientationchange', schedule);

  function isTextControl(el) {
    if (!el || !(el instanceof Element)) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (tag !== 'INPUT') return false;
    const type = String(el.type || 'text').toLowerCase();
    return !['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'file', 'color', 'hidden', 'image'].includes(type);
  }

  function reveal(el) {
    if (!el || !el.isConnected || document.activeElement !== el) return;
    const rect = el.getBoundingClientRect();
    const top = vv ? vv.offsetTop : 0;
    const bottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const margin = 16;
    if (rect.top >= top + margin && rect.bottom <= bottom - margin) return;
    try {
      el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    } catch {
      el.scrollIntoView(true);
    }
  }

  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!isTextControl(el)) return;
    // Keyboards take ~250-350ms to slide up; measure and reveal after that.
    setTimeout(() => { measure(); reveal(el); }, 350);
    setTimeout(() => reveal(el), 700);
  });

  document.addEventListener('focusout', () => setTimeout(schedule, 100));
  schedule();
})();

/* ── Email alerts: one-tap recipients from everyone who has signed in ──── */
const notifyMembers = document.querySelector('#notify-members');
const notifyMembersList = document.querySelector('#notify-members-list');
const notifyMembersAll = document.querySelector('#notify-members-all');
let notifyMemberRows = [];

function notifyRecipientSet() {
  return new Set(String(notifyTo?.value || '').split(/[\n,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean));
}

function setNotifyRecipients(set) {
  if (!notifyTo) return;
  notifyTo.value = [...set].join('\n');
  notifyTo.dispatchEvent(new Event('input', { bubbles: true }));
  renderNotifyMembers();
}

function renderNotifyMembers() {
  if (!notifyMembers || !notifyMembersList) return;
  const chosen = notifyRecipientSet();
  const roleLabel = { admin: 'Admin', guest: 'Member', visitor: 'Visitor' };
  const known = new Set(notifyMemberRows.map((m) => m.email));
  // Everyone who has signed in, then any other address already on the list.
  const rows = [
    ...notifyMemberRows.map((m) => ({ email: m.email, role: roleLabel[m.role] || '', member: true })),
    ...[...chosen].filter((e) => !known.has(e)).map((email) => ({ email, role: 'Other', member: false })),
  ];
  notifyMembersList.replaceChildren(...rows.map((m) => {
    const on = chosen.has(m.email);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `notify-member${on ? ' is-on' : ''}`;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Remove from recipients' : 'Add to recipients';
    btn.innerHTML = '<span class="notify-member-mark" aria-hidden="true"></span><span class="notify-member-email"></span><span class="notify-member-role"></span>';
    btn.querySelector('.notify-member-email').textContent = m.email;
    btn.querySelector('.notify-member-role').textContent = m.role;
    btn.addEventListener('click', () => {
      const next = notifyRecipientSet();
      if (next.has(m.email)) next.delete(m.email); else next.add(m.email);
      setNotifyRecipients(next);
    });
    return btn;
  }));
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'field-hint';
    empty.textContent = 'Nobody yet. Add an address below.';
    notifyMembersList.replaceChildren(empty);
  }
  const allIn = notifyMemberRows.length > 0 && notifyMemberRows.every((m) => chosen.has(m.email));
  if (notifyMembersAll) notifyMembersAll.hidden = allIn || !notifyMemberRows.length;
  notifyMembers.hidden = false;
}

async function loadNotifyMembers() {
  if (!notifyMembers) return;
  const r = await fetch('/api/notify/members');
  const data = r.ok ? await r.json().catch(() => ({})) : {};
  notifyMemberRows = Array.isArray(data.members) ? data.members : [];
  renderNotifyMembers();
}

if (notifyMembersAll) {
  notifyMembersAll.addEventListener('click', () => {
    const next = notifyRecipientSet();
    for (const m of notifyMemberRows) next.add(m.email);
    setNotifyRecipients(next);
  });
}
// The saved list arrives in the (hidden) box: keep the list in step with it.
notifyTo?.addEventListener('input', () => renderNotifyMembers());

// "Add another address": anyone, not only people who have signed in.
const notifyAddInput = document.querySelector('#notify-add-input');
const notifyAddBtn = document.querySelector('#notify-add-btn');
function addNotifyRecipient() {
  const raw = String(notifyAddInput?.value || '').trim().toLowerCase();
  if (!raw) return;
  const fresh = raw.split(/[\s,;]+/).filter(Boolean);
  const bad = fresh.find((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
  if (bad) {
    setStatus(notifyStatus, `“${bad}” isn't an email address.`, 'error');
    return;
  }
  const next = notifyRecipientSet();
  fresh.forEach((e) => next.add(e));
  setNotifyRecipients(next);
  notifyAddInput.value = '';
  setStatus(notifyStatus, 'Added. Save to keep it.', '');
}
notifyAddBtn?.addEventListener('click', addNotifyRecipient);
notifyAddInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); addNotifyRecipient(); }
});

/* ── App builds: "Get the apps" + update prompts ─────────────────────────
 * /api/apps lists the published Android / Android TV builds (written by each app's
 * build.ps1 through tools/publish-app.js). Three surfaces hang off it:
 *  - the app-menu entry and its sheet, for anyone in a browser;
 *  - inside the Android app (UA carries "CinewaveAndroid/<version>"): a bar offering the
 *    newer shell. The web side of that app updates by itself — it is this site;
 *  - in a browser: a one-off bar when a build newer than the last one seen is published.
 * The TV app is native and checks /api/apps itself at launch. */
(function initAppBuilds() {
  const btn = document.querySelector('#apps-btn');
  const sheet = document.querySelector('#apps-sheet');
  const list = document.querySelector('#apps-list');
  const dot = document.querySelector('#apps-new-dot');
  const bar = document.querySelector('#app-update-bar');
  const barText = document.querySelector('#app-update-text');
  const barGo = document.querySelector('#app-update-go');
  if (!btn || !sheet || !bar) return;
  if (document.documentElement.dataset.tv === '1') { btn.hidden = true; return; }
  // The iPhone app (D:\apps\cinewave-ios): nothing here to install, and TestFlight updates it.
  if (/CinewaveIOS\//.test(navigator.userAgent)) { btn.hidden = true; return; }

  const SEEN_KEY = 'cinewave-apps-seen';
  const shell = (navigator.userAgent.match(/CinewaveAndroid\/([\d.]+)/) || [])[1] || null;
  const isAndroid = /Android/i.test(navigator.userAgent);
  let builds = null;

  /** -1 / 0 / 1 for dotted version names ("1.10" > "1.9"). */
  const cmpVersion = (a, b) => {
    const x = String(a).split('.').map(Number);
    const y = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
      const d = (x[i] || 0) - (y[i] || 0);
      if (d) return d < 0 ? -1 : 1;
    }
    return 0;
  };
  const readSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch { return null; } };
  const markSeen = () => {
    if (!builds) return;
    const seen = {};
    Object.keys(builds).forEach((k) => { seen[k] = builds[k].versionCode; });
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch { /* private mode */ }
    if (dot) dot.hidden = true;
  };
  const absolute = (p) => new URL(p, location.origin).href;

  /** Install / update the Android shell. New shells do it natively; 1.2 and older cannot
   *  download inside their WebView, so hand the APK to Chrome (any non-http link leaves the app). */
  const updateShell = () => {
    const url = absolute(builds.android.url);
    if (window.CinewaveApp && typeof window.CinewaveApp.update === 'function') {
      window.CinewaveApp.update(url);
      return;
    }
    location.href = `googlechrome://navigate?url=${encodeURIComponent(url)}`;
    // No Chrome (BlueStacks, some phones): the old shell swallows the link and nothing
    // happens. If we are still on screen, say where to get the APK instead.
    setTimeout(() => {
      if (document.hidden) return;
      const shown = url.replace(/^https?:\/\//, '');
      showBar(`Open ${shown} in your browser to update.`, 'Copy link', () => {
        const done = () => { barGo.textContent = 'Copied'; };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, () => {});
        } else {
          const ta = document.createElement('textarea');
          ta.value = url;
          document.body.append(ta);
          ta.select();
          try { document.execCommand('copy'); done(); } catch { /* ignore */ }
          ta.remove();
        }
      });
    }, 1500);
  };

  const showBar = (text, action, onGo) => {
    barText.textContent = text;
    barGo.textContent = action;
    barGo.onclick = onGo;
    bar.hidden = false;
    requestAnimationFrame(() => bar.classList.add('is-on'));
  };
  const hideBar = () => {
    bar.classList.remove('is-on');
    setTimeout(() => { bar.hidden = true; }, 320);
  };
  document.querySelector('#app-update-x').addEventListener('click', () => { hideBar(); markSeen(); });

  const CARDS = [
    { key: 'android', title: 'Android phone & tablet', blurb: 'Cinewave as an app: full screen, no browser bars, opens shared links.' },
    { key: 'tv', title: 'Android TV', blurb: 'Built for the remote, with smooth hardware-decoded playback. Open this page in the TV browser, or send the file to the TV, and install it.' },
  ];
  const renderSheet = () => {
    list.innerHTML = '';
    CARDS.filter((c) => builds && builds[c.key]).forEach((c) => {
      const b = builds[c.key];
      const mine = c.key === 'android' && shell;
      const stale = mine && cmpVersion(shell, b.versionName) < 0;
      const status = mine
        ? (stale ? `You have v${escapeHtml(shell)}` : 'You have the latest version')
        : `${(b.size / 1048576).toFixed(1)} MB · updated ${new Date(b.updatedAt).toLocaleDateString()}`;
      const el = document.createElement('div');
      el.className = 'apps-card';
      el.innerHTML = `
        <div class="apps-card-head">
          <strong>${escapeHtml(c.title)}</strong>
          <span class="apps-card-version">v${escapeHtml(b.versionName)}</span>
        </div>
        <p>${escapeHtml(c.blurb)}</p>
        ${b.notes ? `<p class="apps-card-notes"><b>New:</b> ${escapeHtml(b.notes)}</p>` : ''}
        <div class="apps-card-foot"><small>${status}</small></div>`;
      const foot = el.querySelector('.apps-card-foot');
      if (mine) {
        if (stale) {
          const go = document.createElement('button');
          go.type = 'button';
          go.className = 'apps-card-get';
          go.textContent = 'Update';
          go.addEventListener('click', updateShell);
          foot.append(go);
        }
      } else if (shell) {
        // Inside the phone app a plain link cannot download; show the address to type on the TV.
        const a = document.createElement('small');
        a.className = 'apps-card-url';
        a.textContent = absolute(b.url).replace(/^https?:\/\//, '');
        foot.append(a);
      } else {
        const a = document.createElement('a');
        a.className = 'apps-card-get';
        a.href = b.url;
        a.setAttribute('download', b.url.slice(1));
        a.textContent = 'Download';
        foot.append(a);
      }
      list.append(el);
    });
    if (!list.children.length) list.innerHTML = '<p class="sheet-sub" style="padding:0 20px 20px">No app builds are published yet.</p>';
  };

  const open = () => {
    renderSheet();
    markSeen();
    hideBar();
    if (typeof sheet.showModal === 'function') sheet.showModal(); else sheet.setAttribute('open', '');
  };
  const close = () => { if (typeof sheet.close === 'function') sheet.close(); else sheet.removeAttribute('open'); };
  btn.addEventListener('click', open);
  document.querySelector('#close-apps-sheet').addEventListener('click', close);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });

  fetch('/api/apps')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || !Object.keys(data).length) { btn.hidden = true; return; }
      builds = data;
      // Inside the Android app: is the shell behind?
      if (shell && builds.android && cmpVersion(shell, builds.android.versionName) < 0) {
        if (dot) dot.hidden = false;
        showBar(`Cinewave app v${builds.android.versionName} is ready.`, 'Update', updateShell);
        return;
      }
      if (shell) return;
      // Browser: the first visit just remembers what is live; later, announce anything newer.
      const seen = readSeen();
      if (!seen) {
        if (isAndroid && builds.android) showBar('Cinewave has an Android app.', 'Get it', open);
        else markSeen();
        return;
      }
      const fresh = CARDS.filter((c) => builds[c.key] && builds[c.key].versionCode > (seen[c.key] || 0));
      if (!fresh.length) return;
      if (dot) dot.hidden = false;
      const f = fresh[0];
      showBar(`New ${f.key === 'tv' ? 'Android TV' : 'Android'} app v${builds[f.key].versionName} is out.`, 'See what is new', open);
    })
    .catch(() => { btn.hidden = true; });
}());

/* ------------------------------------------------------------ device downloads
   "Downloads" in the account menu. The Android app (1.6+) has its own native screen
   and floating progress button, so it just opens that. In a browser the page cannot
   see its own downloads, so every movie Download link gets a token (?dl=) and the
   server counts the bytes it sends for it (GET /api/device-downloads). The list lives
   in this browser's storage: it is "what I saved on this device". */
function initDeviceDownloads() {
  const menuBtn = document.querySelector('#device-downloads-btn');
  if (!menuBtn) return;
  if (window.CinewaveApp && typeof window.CinewaveApp.openDownloads === 'function') {
    menuBtn.hidden = false;
    menuBtn.addEventListener('click', () => window.CinewaveApp.openDownloads());
    return;
  }
  const sheet = document.querySelector('#device-dl-sheet');
  const list = document.querySelector('#device-dl-list');
  const empty = document.querySelector('#device-dl-empty');
  const pill = document.querySelector('#device-dl-pill');
  if (!sheet || !list || !pill) return;
  menuBtn.hidden = false;

  const STORE = 'cinewave-device-downloads';
  const NO_START_MS = 90 * 1000; // the browser never asked for the file (blocked, or cancelled at its prompt)
  const STALL_MS = 60 * 1000; // no bytes for this long while "downloading": treat as stopped
  const RING = 2 * Math.PI * 19;
  let entries = load();
  let polling = null;
  let finishedFlash = null; // { entry, until }

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(STORE) || '[]');
      return Array.isArray(v) ? v : [];
    } catch { return []; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(entries.slice(0, 60))); } catch { /* private mode */ }
  }
  function newToken() {
    const a = new Uint8Array(12);
    window.crypto.getRandomValues(a);
    return Array.prototype.map.call(a, (b) => (b < 16 ? '0' : '') + b.toString(16)).join('');
  }
  function bytes(n) {
    if (!Number.isFinite(n) || n <= 0) return '0 MB';
    if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} GB`;
    return `${Math.max(1, Math.round(n / 1e6))} MB`;
  }
  const pct = (e) => (e.total > 0 ? Math.min(100, Math.floor((e.sent / e.total) * 100)) : 0);
  const isActive = (e) => e.state === 'starting' || e.state === 'downloading';
  const escapeHtml = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const findItem = (id) => mediaItems.find((x) => x.id === id) || null;

  function labelFor(item, fallback) {
    if (!item) return fallback || 'Movie';
    const s = item.series;
    const ep = s && s.season != null && s.episode != null ? ` · S${s.season}E${s.episode}` : '';
    return (displayTitle(item) || fallback || 'Movie') + ep;
  }

  // Every Download link on a video (tile menu, player sheet, bulk download) passes here
  // in the capture phase, so the token is on the URL before the browser follows it.
  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href*="download=1"]') : null;
    if (!a) return;
    const m = a.getAttribute('href').match(/\/media\/([0-9a-f-]{32,36})\?download=1/i);
    if (!m) return;
    const item = findItem(m[1]);
    if (item && !String(item.mime || '').startsWith('video/')) return;
    const token = newToken();
    a.setAttribute('href', `${a.getAttribute('href').replace(/&dl=[^&]*/, '')}&dl=${token}`);
    entries.unshift({
      token,
      mediaId: m[1],
      title: labelFor(item, a.getAttribute('download')),
      file: a.getAttribute('download') || '',
      total: item && item.size ? item.size : 0,
      sent: 0,
      state: 'starting',
      startedAt: Date.now(),
      updatedAt: Date.now(),
    });
    save();
    setTimeout(closeAllTileMenus, 0);
    showPlayerToast('Download started. Follow it under Downloads.', { ms: 3000 });
    render();
    startPolling();
  }, true);

  async function poll() {
    const active = entries.filter(isActive);
    if (!active.length) { stopPolling(); return; }
    let downloads = {};
    try {
      const r = await fetch(`/api/device-downloads?tokens=${active.map((e) => e.token).join(',')}`, { credentials: 'same-origin' });
      if (r.ok) downloads = (await r.json()).downloads || {};
    } catch { return; } // offline for a moment: try again next tick
    const now = Date.now();
    for (const e of active) {
      const s = downloads[e.token];
      if (s) {
        e.total = s.total || e.total;
        e.sent = s.sent;
        if (s.state === 'done') e.state = 'done';
        // Mobile browsers sometimes drop the first request and re-ask with a Range;
        // give it a moment before calling it stopped.
        else if (s.state === 'interrupted') e.state = now - s.updatedAt > 8000 ? 'stopped' : 'downloading';
        else e.state = now - s.updatedAt > STALL_MS ? 'stopped' : 'downloading';
        e.updatedAt = s.updatedAt;
        if (e.state === 'done') finishedFlash = { entry: e, until: now + 5000 };
      } else if (now - e.startedAt > NO_START_MS) {
        e.state = 'failed';
      }
    }
    save();
    render();
  }
  function startPolling() {
    if (polling) return;
    poll();
    polling = setInterval(poll, 1500);
  }
  function stopPolling() {
    if (polling) clearInterval(polling);
    polling = null;
    render();
    // Let the "Downloaded" message fade out on its own.
    if (finishedFlash) setTimeout(renderPill, Math.max(0, finishedFlash.until - Date.now()) + 50);
  }

  function renderPill() {
    const active = entries.filter(isActive);
    const flash = finishedFlash && finishedFlash.until > Date.now() ? finishedFlash.entry : null;
    const playerOpen = Boolean(document.querySelector('.nf-player'));
    if ((!active.length && !flash) || playerOpen) { pill.hidden = true; return; }
    pill.hidden = false;
    pill.classList.toggle('is-done', !active.length);
    const fill = document.querySelector('#device-dl-ring-fill');
    const ringText = document.querySelector('#device-dl-ring-text');
    const title = document.querySelector('#device-dl-pill-title');
    const sub = document.querySelector('#device-dl-pill-sub');
    let p;
    if (active.length) {
      const total = active.reduce((n, e) => n + (e.total || 0), 0);
      const sent = active.reduce((n, e) => n + (e.sent || 0), 0);
      p = total > 0 ? Math.min(100, Math.floor((sent / total) * 100)) : 0;
      ringText.textContent = `${p}%`;
      if (active.length === 1) {
        title.textContent = active[0].title;
        sub.textContent = active[0].state === 'starting' ? 'Starting…' : `${bytes(sent)} of ${bytes(total)}`;
      } else {
        title.textContent = `${active.length} movies downloading`;
        sub.textContent = `${bytes(sent)} of ${bytes(total)}`;
      }
    } else {
      p = 100;
      ringText.textContent = '✓';
      title.textContent = flash.title;
      sub.textContent = 'Downloaded · tap to see your downloads';
    }
    fill.style.strokeDasharray = `${RING}`;
    fill.style.strokeDashoffset = `${RING * (1 - p / 100)}`;
  }

  function statusLine(e) {
    switch (e.state) {
      case 'starting': return 'Starting…';
      case 'downloading': return `${pct(e)}% · ${bytes(e.sent)} of ${bytes(e.total)}`;
      case 'done': return `Downloaded · ${bytes(e.total)}`;
      case 'stopped': return `Stopped at ${pct(e)}%`;
      default: return 'Didn’t start';
    }
  }

  const ICON_PLAY = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6.5 4.6v10.8c0 .6.66.97 1.17.65l8.6-5.4a.77.77 0 0 0 0-1.3l-8.6-5.4a.77.77 0 0 0-1.17.65Z"/></svg>';
  const ICON_AGAIN = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 2.75a.75.75 0 0 1 .75.75v7.69l2.72-2.72a.75.75 0 1 1 1.06 1.06l-4 4a.75.75 0 0 1-1.06 0l-4-4a.75.75 0 0 1 1.06-1.06l2.72 2.72V3.5a.75.75 0 0 1 .75-.75ZM3.5 13.25a.75.75 0 0 1 .75.75v1.25c0 .14.11.25.25.25h11a.25.25 0 0 0 .25-.25V14a.75.75 0 0 1 1.5 0v1.25A1.75 1.75 0 0 1 15.5 17h-11a1.75 1.75 0 0 1-1.75-1.75V14a.75.75 0 0 1 .75-.75Z"/></svg>';
  const ICON_REMOVE = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L8.94 10l-4.72 4.72a.75.75 0 1 0 1.06 1.06L10 11.06l4.72 4.72a.75.75 0 1 0 1.06-1.06L11.06 10l4.72-4.72a.75.75 0 0 0-1.06-1.06L10 8.94 5.28 4.22Z"/></svg>';

  function renderList() {
    if (!sheet.open) return;
    empty.hidden = entries.length > 0;
    list.innerHTML = entries.map((e) => {
      const canPlay = Boolean(findItem(e.mediaId));
      const again = e.state === 'stopped' || e.state === 'failed';
      return `<li class="device-dl-row is-${e.state}" data-token="${e.token}">
        <span class="device-dl-thumb" style="background-image:url('/thumb/${e.mediaId}')" aria-hidden="true"></span>
        <span class="device-dl-info">
          <strong>${escapeHtml(e.title)}</strong>
          <small>${escapeHtml(statusLine(e))}</small>
          ${isActive(e) ? `<span class="device-dl-bar"><span style="width:${pct(e)}%"></span></span>` : ''}
        </span>
        <span class="device-dl-actions">
          ${canPlay ? `<button type="button" class="device-dl-act" data-act="play" aria-label="Play ${escapeHtml(e.title)}" title="Play">${ICON_PLAY}</button>` : ''}
          ${again ? `<a class="device-dl-act" data-act="again" href="/media/${e.mediaId}?download=1" download="${escapeHtml(e.file)}" aria-label="Download again" title="Download again">${ICON_AGAIN}</a>` : ''}
          ${isActive(e) ? '' : `<button type="button" class="device-dl-act" data-act="remove" aria-label="Remove from list" title="Remove from list">${ICON_REMOVE}</button>`}
        </span>
      </li>`;
    }).join('');
  }

  function render() {
    renderPill();
    renderList();
  }

  function openSheet() {
    if (typeof sheet.showModal === 'function' && !sheet.open) sheet.showModal();
    else sheet.setAttribute('open', '');
    document.body.classList.add('sheet-open');
    renderList();
    if (entries.some(isActive)) startPolling();
  }
  function closeSheet() {
    if (sheet.open && typeof sheet.close === 'function') sheet.close();
    else sheet.removeAttribute('open');
    document.body.classList.remove('sheet-open');
  }

  menuBtn.addEventListener('click', openSheet);
  pill.addEventListener('click', openSheet);
  document.querySelector('#close-device-dl').addEventListener('click', closeSheet);
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) { closeSheet(); return; }
    const act = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!act) return;
    const row = act.closest('.device-dl-row');
    const entry = entries.find((x) => row && x.token === row.dataset.token);
    if (!entry) return;
    if (act.dataset.act === 'remove') {
      entries = entries.filter((x) => x !== entry);
      save();
      renderList();
    } else if (act.dataset.act === 'play') {
      const item = findItem(entry.mediaId);
      if (!item) return;
      closeSheet();
      const group = item.series && item.series.key ? seriesGroupFor(item.series.key) : null;
      if (group) playEpisode(group, item);
      else inlinePlayer(item);
    } else if (act.dataset.act === 'again') {
      // The capture listener above already queued a fresh entry for this click.
      entries = entries.filter((x) => x !== entry);
      save();
      setTimeout(renderList, 0);
    }
  });

  // Picks up downloads still running from before a reload.
  if (entries.some(isActive)) startPolling();
  render();
}
