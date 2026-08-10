const gallery = document.querySelector('#gallery');
const fileInput = document.querySelector('#file-input');
const browseFile = document.querySelector('#browse-file');
const uploadBtn = document.querySelector('#upload-btn');
const openUpload = document.querySelector('#open-upload');
const closeUpload = document.querySelector('#close-upload');
const uploadSheet = document.querySelector('#upload-sheet');
const albumPicker = document.querySelector('#album-picker');
const albumRail = document.querySelector('#album-rail');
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
const folderSection = document.querySelector('#folder-section');
const ACCESS_FEATURE_LABELS = {
  delete: 'Delete media / albums',
  folder: 'Share a PC folder',
  email: 'Movie email alerts',
  telegram: 'Telegram movie bot',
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
const telegramMovieOptions = document.querySelector('#telegram-movie-options');
const telegramWebseriesOptions = document.querySelector('#telegram-webseries-options');
const telegramMovieQuality = document.querySelector('#telegram-movie-quality');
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
let albumItems = [];
let selectedAlbumId = ''; // for upload destination; '' = general
let activeAlbum = storageGet(ALBUM_KEY) || 'all';
let searchQuery = storageGet(SEARCH_KEY) || '';
let pendingFiles = [];
let playerToastTimer = 0;
let isAdmin = false;
let isHost = false;
let userRole = 'guest';
let canManageAccess = false;
let canManageAdmins = false;
let permissions = { delete: false, folder: false, email: false, telegram: false };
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
      intro.textContent = 'New users request access from the login page and wait in Pending until an admin or superadmin approves them into Guests. Superadmin promotes guests to Admin and sets permanent feature grants. Admins manage Guests and can grant features for 1–24 hours.';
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
      intro.textContent = 'Superadmin promotes guest emails to Admin and sets permanent feature grants. Admins manage Guests and can grant features for 1–24 hours. Guests must also be allowed in your Cloudflare Access policy.';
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
      intro.textContent = 'Superadmin promotes allowlisted IPs to Admin and sets permanent feature grants. Admins manage Guests and can grant features for 1–24 hours.';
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

const fmt = (n) => (n < 1024 * 1024
  ? `${Math.ceil(n / 1024)} KB`
  : `${(n / 1024 / 1024).toFixed(1)} MB`);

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
  if (themeColorMeta) themeColorMeta.content = resolved === 'dark' ? '#000000' : '#f5f5f7';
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
    if (panel) panel.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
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
      row.className = `tile-menu-item${entry.primary ? ' is-primary' : ''}`;
      row.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeAllTileMenus();
        entry.onClick?.();
      });
    }
    row.setAttribute('role', 'menuitem');
    row.textContent = entry.label;
    row.addEventListener('click', (e) => e.stopPropagation());
    panel.append(row);
  }

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const willOpen = panel.hidden;
    closeAllTileMenus(menu);
    panel.hidden = !willOpen;
    menu.classList.toggle('is-open', willOpen);
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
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

function isFsActive(shell, video) {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
  if (fsEl && shell && (fsEl === shell || shell.contains(fsEl))) return true;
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
  try {
    if (video.ended) video.currentTime = Math.max(0, video.currentTime - 0.05);
    if (video.paused) await video.play();
  } catch { /* autoplay / gesture restrictions */ }
}

async function enterFullscreen(shell, video) {
  let mode = 'css';

  // Android/desktop: Fullscreen API on the player shell keeps our custom controls
  // and hides browser chrome.
  const allowElementFs = !isAppleTouchDevice();
  if (allowElementFs) {
    const req = shell.requestFullscreen
      || shell.webkitRequestFullscreen
      || shell.webkitRequestFullScreen
      || shell.mozRequestFullScreen
      || shell.msRequestFullscreen;
    if (req) {
      try {
        const result = req.call(shell, { navigationUI: 'hide' });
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
      await waitForVideoMetadata(video);
      await ensurePlaying(video);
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
  await lockLandscapeOrientation();
  setTimeout(() => {
    lockLandscapeOrientation();
    ensurePlaying(video);
  }, 150);
  setTimeout(() => {
    lockLandscapeOrientation();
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
  exitFs: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>',
};

/** Netflix-style full-viewport video player with custom controls. */
function inlinePlayer(item, onClose) {
  const url = `/media/${item.id}`;
  const browserPlayable = isBrowserPlayable(item.mime);
  const title = item.movieTitle || item.name || 'Video';

  const shell = document.createElement('div');
  shell.className = 'nf-player';
  shell.setAttribute('role', 'dialog');
  shell.setAttribute('aria-label', `Playing ${title}`);

  const v = document.createElement('video');
  v.className = 'nf-video';
  v.autoplay = true;
  v.playsInline = true;
  v.preload = 'metadata';
  v.poster = `/thumb/${item.id}`;
  v.setAttribute('playsinline', '');
  v.setAttribute('webkit-playsinline', '');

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
  seekThumb.style.backgroundImage = `url("/thumb/${item.id}")`;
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

  rightControls.append(audioSubBtn, fsBtn);
  controls.append(leftControls, rightControls);
  bottom.append(progressWrap, controls);
  overlay.append(top, bottom);

  const centerFlash = document.createElement('div');
  centerFlash.className = 'nf-center-flash';
  centerFlash.setAttribute('aria-hidden', 'true');

  const tapLayer = document.createElement('div');
  tapLayer.className = 'nf-tap-layer';
  tapLayer.setAttribute('aria-hidden', 'true');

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

  shell.append(v, tapLayer, overlay, centerFlash, panel);
  document.body.append(shell);
  document.body.classList.add('nf-player-open');

  let hls = null;
  let hideTimer = 0;
  let flashTimer = 0;
  let seeking = false;
  let hoveringProgress = false;
  let destroyed = false;
  let selectedAudio = 0;
  let selectedSub = -1;
  let trackInfo = { audio: [], subtitles: [], duration: 0 };
  let usingHls = !browserPlayable;
  let streamOffset = 0;
  let knownDuration = 0;
  let audioSwitching = false;
  let seekRestarting = false;
  let seekPreviewTimer = 0;
  let seekSprite = null; // { interval, columns, rows, tileWidth, tileHeight, count, url, image }
  let seekSpritePoll = 0;
  const blobUrls = [];
  let lastVolume = 1;
  try {
    const savedVol = Number(localStorage.getItem('cinewave-volume'));
    if (Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1) lastVolume = savedVol;
  } catch { /* ignore */ }
  v.volume = lastVolume;
  volumeSlider.value = String(lastVolume);

  const hlsPlaylistUrl = (audioIndex = 0, startSec = 0) => {
    const a = Math.max(0, Number(audioIndex) || 0);
    const s = Math.max(0, Math.floor(Number(startSec) || 0));
    return `/hls/${item.id}/master.m3u8?audio=${a}&start=${s}`;
  };

  const mediaTime = () => streamOffset + (v.currentTime || 0);

  const totalDuration = () => {
    if (knownDuration > 0) return knownDuration;
    if (Number.isFinite(v.duration) && v.duration > 0) return streamOffset + v.duration;
    return 0;
  };

  const stopHls = (notifyServer = true) => {
    if (hls) {
      try { hls.destroy(); } catch { /* ignore */ }
      hls = null;
    }
    if (notifyServer && usingHls) {
      fetch(`/hls/${item.id}/stop`, { method: 'POST' }).catch(() => {});
    }
  };

  const clearTextTracks = () => {
    Array.from(v.querySelectorAll('track')).forEach((el) => el.remove());
    while (blobUrls.length) {
      try { URL.revokeObjectURL(blobUrls.pop()); } catch { /* ignore */ }
    }
    try {
      Array.from(v.textTracks || []).forEach((t) => { t.mode = 'disabled'; });
    } catch { /* ignore */ }
  };

  const applySubtitleSelection = () => {
    Array.from(v.querySelectorAll('track')).forEach((el) => {
      const idx = Number(el.dataset.subIndex);
      const textTrack = el.track;
      if (!textTrack) return;
      if (selectedSub >= 0 && idx === selectedSub) textTrack.mode = 'showing';
      else textTrack.mode = 'hidden';
    });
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

  const shiftVttText = (text, offsetSec) => {
    if (!offsetSec) return text;
    return text.replace(
      /(\d{2}:\d{2}:\d{2}\.\d{3}|\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}\.\d{3}|\d{2}:\d{2}\.\d{3})/g,
      (_, a, b) => `${shiftVttTimestamp(a, offsetSec)} --> ${shiftVttTimestamp(b, offsetSec)}`,
    );
  };

  const ensureSubtitleTracks = async () => {
    if (!trackInfo.subtitles.length) return;
    clearTextTracks();
    await Promise.all(trackInfo.subtitles.map(async (sub) => {
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.label = sub.label || `Subtitle ${sub.index + 1}`;
      track.srclang = (sub.language || 'und').slice(0, 8);
      track.dataset.subIndex = String(sub.index);
      track.default = false;
      try {
        const res = await fetch(`/hls/${item.id}/sub${sub.index}.vtt`);
        if (!res.ok) throw new Error('vtt missing');
        const raw = await res.text();
        const shifted = shiftVttText(raw, streamOffset);
        const blobUrl = URL.createObjectURL(new Blob([shifted], { type: 'text/vtt' }));
        blobUrls.push(blobUrl);
        track.src = blobUrl;
      } catch {
        track.src = `/hls/${item.id}/sub${sub.index}.vtt`;
      }
      v.append(track);
    }));
    applySubtitleSelection();
  };

  const syncPlayIcon = () => {
    const paused = v.paused;
    playBtn.innerHTML = paused ? NF_ICONS.play : NF_ICONS.pause;
    playBtn.setAttribute('aria-label', paused ? 'Play' : 'Pause');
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

  const toggleMute = () => {
    if (v.muted || v.volume === 0) {
      setVolume(lastVolume > 0 ? lastVolume : 1);
    } else {
      lastVolume = v.volume > 0 ? v.volume : lastVolume;
      setVolume(0);
    }
  };

  const flashCenterIcon = (pausedAfter) => {
    centerFlash.innerHTML = pausedAfter ? NF_ICONS.pause : NF_ICONS.play;
    centerFlash.classList.remove('is-on');
    // force reflow so animation restarts
    void centerFlash.offsetWidth;
    centerFlash.classList.add('is-on');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => centerFlash.classList.remove('is-on'), 520);
  };

  const togglePlayPause = (withFlash = false) => {
    if (v.paused) {
      v.play().catch(() => {});
      if (withFlash) flashCenterIcon(false);
    } else {
      v.pause();
      if (withFlash) flashCenterIcon(true);
    }
    showControls();
  };

  const syncFsIcon = () => {
    const fs = isFsActive(shell, v);
    fsBtn.innerHTML = fs ? NF_ICONS.exitFs : NF_ICONS.fullscreen;
    fsBtn.setAttribute('aria-label', fs ? 'Exit full screen' : 'Full screen');
  };

  const onFsChange = () => {
    syncFsIcon();
    if (isFsActive(shell, v)) {
      lockLandscapeOrientation();
      ensurePlaying(v);
    } else {
      unlockOrientation();
    }
  };

  const onVvChange = () => syncMobileViewport(shell);

  const toggleFullscreen = () => {
    if (isFsActive(shell, v)) {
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

  const showControls = () => {
    shell.classList.remove('nf-controls-hidden');
    clearTimeout(hideTimer);
    if (!v.paused && panel.hidden && !hoveringProgress && !seeking) {
      hideTimer = setTimeout(() => {
        if (!panel.hidden || hoveringProgress || seeking || v.paused) return;
        shell.classList.add('nf-controls-hidden');
      }, 2500);
    }
  };

  const closePanel = () => {
    panel.hidden = true;
    audioSubBtn.setAttribute('aria-expanded', 'false');
    showControls();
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
        if (opt.id === selectedAudio) return;
        switchAudioTrack(opt.id);
      }));
    });

    subOptions.forEach((opt) => {
      const active = opt.id === selectedSub;
      subList.append(makeTrackItem(opt.name, active, () => {
        selectedSub = opt.id;
        ensureSubtitleTracks();
        applySubtitleSelection();
        rebuildTrackLists();
      }));
    });
  };

  const attachHls = (audioIndex, startAt = 0) => {
    stopHls(false);
    clearTextTracks();
    usingHls = true;
    selectedAudio = audioIndex;
    streamOffset = Math.max(0, Math.floor(Number(startAt) || 0));

    if (!(window.Hls && window.Hls.isSupported())) {
      if (v.canPlayType('application/vnd.apple.mpegurl')) {
        v.src = hlsPlaylistUrl(audioIndex, streamOffset);
        const onMeta = () => {
          ensureSubtitleTracks();
          v.play().catch(() => {});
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
    });
    hls.loadSource(hlsPlaylistUrl(audioIndex, streamOffset));
    hls.attachMedia(v);

    hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
      const ready = () => {
        ensureSubtitleTracks();
        v.play().catch(() => {});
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

  const switchAudioTrack = (audioIndex) => {
    if (audioSwitching || seekRestarting) return;
    audioSwitching = true;
    selectedAudio = audioIndex;
    const abs = mediaTime();
    rebuildTrackLists();
    closePanel();
    showPlayerToast('Switching audio…');
    fetch(`/hls/${item.id}/stop`, { method: 'POST' })
      .catch(() => {})
      .finally(() => {
        if (destroyed) return;
        attachHls(audioIndex, abs);
      });
  };

  const seekToMediaTime = (targetSec) => {
    const dur = totalDuration();
    const target = Math.max(0, Math.min(dur > 0 ? dur - 0.25 : targetSec, targetSec));
    playedBar.style.width = `${dur > 0 ? (target / dur) * 100 : 0}%`;
    knob.style.left = `${dur > 0 ? (target / dur) * 100 : 0}%`;
    currentEl.textContent = formatPlayerTime(target);

    if (!usingHls) {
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

    if (seekRestarting || audioSwitching) return;
    seekRestarting = true;
    showPlayerToast('Seeking…');
    fetch(`/hls/${item.id}/stop`, { method: 'POST' })
      .catch(() => {})
      .finally(() => {
        if (destroyed) return;
        attachHls(selectedAudio, target);
      });
  };

  const onKey = (e) => {
    if (destroyed) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!panel.hidden) closePanel();
      else destroy();
      return;
    }
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      togglePlayPause(true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      seekToMediaTime(mediaTime() - 10);
      showControls();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      seekToMediaTime(mediaTime() + 10);
      showControls();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setVolume(Math.min(1, (v.muted ? 0 : v.volume) + 0.05));
      showControls();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setVolume(Math.max(0, (v.muted ? 0 : v.volume) - 0.05));
      showControls();
    } else if (e.key === 'm') {
      e.preventDefault();
      toggleMute();
      showControls();
    } else if (e.key === 'f') {
      e.preventDefault();
      toggleFullscreen();
    }
  };

  const onBeforeUnload = () => stopHls(true);

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    clearTimeout(hideTimer);
    clearTimeout(flashTimer);
    clearTimeout(seekPreviewTimer);
    clearTimeout(seekSpritePoll);
    exitFullscreen(shell, v);
    disableMobilePlayerLayout(shell);
    document.body.classList.remove('nf-player-open');
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', onFsChange);
    document.removeEventListener('webkitfullscreenchange', onFsChange);
    v.removeEventListener('webkitbeginfullscreen', onFsChange);
    v.removeEventListener('webkitendfullscreen', onFsChange);
    window.visualViewport?.removeEventListener('resize', onVvChange);
    window.visualViewport?.removeEventListener('scroll', onVvChange);
    window.removeEventListener('beforeunload', onBeforeUnload);
    stopHls(true);
    clearTextTracks();
    v.pause();
    v.removeAttribute('src');
    v.load();
    shell.remove();
    if (typeof onClose === 'function') onClose();
  };

  // Events
  backBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    destroy();
  });

  playBtn.addEventListener('click', (e) => {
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
    seekToMediaTime(mediaTime() - 10);
    showControls();
  });

  forwardBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    seekToMediaTime(mediaTime() + 10);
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

  panel.addEventListener('click', (e) => {
    if (e.target === panel) closePanel();
  });

  // Netflix-style: tap/click the video area to play/pause.
  tapLayer.addEventListener('click', () => {
    if (!panel.hidden) {
      closePanel();
      return;
    }
    togglePlayPause(true);
  });

  overlay.addEventListener('click', (e) => {
    // Ignore clicks on real controls; empty gradient areas fall through via pointer-events.
    if (e.target.closest('.nf-btn')
      || e.target.closest('.nf-progress')
      || e.target.closest('.nf-volume')
      || e.target.closest('.nf-top')
      || e.target.closest('.nf-bottom')) {
      return;
    }
    if (!panel.hidden) {
      closePanel();
      return;
    }
    togglePlayPause(true);
  });

  shell.addEventListener('mousemove', showControls);
  shell.addEventListener('touchstart', showControls, { passive: true });
  syncMuteIcon();
  v.addEventListener('volumechange', syncMuteIcon);

  const hideSeekPreview = () => {
    seekPreview.hidden = true;
    seekCursor.hidden = true;
  };

  const SEEK_FRAME_BUCKET = 2;
  let lastLivePreviewUrl = '';
  let livePreviewToken = 0;

  const applySpriteFrame = (targetSec) => {
    if (!seekSprite?.image) return false;
    const {
      interval, columns, rows, tileWidth, tileHeight, count, url,
    } = seekSprite;
    const idx = Math.min(
      count - 1,
      Math.max(0, Math.floor(Math.max(0, targetSec) / interval)),
    );
    const col = idx % columns;
    const row = Math.floor(idx / columns);
    const displayW = seekThumb.clientWidth || tileWidth;
    const displayH = seekThumb.clientHeight || tileHeight;
    const scaleX = displayW / tileWidth;
    const scaleY = displayH / tileHeight;
    seekThumb.style.backgroundImage = `url("${url}")`;
    seekThumb.style.backgroundSize = `${columns * tileWidth * scaleX}px ${rows * tileHeight * scaleY}px`;
    seekThumb.style.backgroundPosition = `-${col * tileWidth * scaleX}px -${row * tileHeight * scaleY}px`;
    seekThumb.style.backgroundRepeat = 'no-repeat';
    seekPreview.classList.add('is-ready');
    return true;
  };

  const loadLiveFrame = (targetSec) => {
    const bucket = Math.floor(Math.max(0, targetSec) / SEEK_FRAME_BUCKET) * SEEK_FRAME_BUCKET;
    const url = `/seek-preview/${item.id}/frame.jpg?t=${bucket}`;
    if (url === lastLivePreviewUrl) return;
    lastLivePreviewUrl = url;
    const token = ++livePreviewToken;
    const img = new Image();
    img.onload = () => {
      if (destroyed || token !== livePreviewToken || seekSprite?.image) return;
      seekThumb.style.backgroundImage = `url("${url}")`;
      seekThumb.style.backgroundSize = 'cover';
      seekThumb.style.backgroundPosition = 'center';
      seekThumb.style.backgroundRepeat = 'no-repeat';
      seekPreview.classList.add('is-ready');
    };
    img.src = url;
  };

  const updateSeekPreview = (clientX) => {
    const rect = progress.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const dur = totalDuration();
    const target = dur > 0 ? ratio * dur : 0;
    const x = ratio * rect.width;

    seekTimeEl.textContent = formatPlayerTime(target);
    seekCursor.style.left = `${x}px`;
    seekCursor.hidden = false;

    const previewWidth = seekPreview.offsetWidth || 168;
    const pad = previewWidth / 2 + 4;
    const previewX = Math.min(rect.width - pad, Math.max(pad, x));
    seekPreview.style.left = `${previewX}px`;
    seekPreview.hidden = false;

    if (dur > 0) {
      if (!applySpriteFrame(target)) {
        clearTimeout(seekPreviewTimer);
        seekPreviewTimer = setTimeout(() => loadLiveFrame(target), 50);
      }
    }
    return target;
  };

  const attachSeekSprite = (meta) => {
    if (!meta?.ready || !meta.url) return;
    const img = new Image();
    img.onload = () => {
      if (destroyed) return;
      seekSprite = {
        interval: Number(meta.interval) || 10,
        columns: Number(meta.columns) || 10,
        rows: Number(meta.rows) || 1,
        tileWidth: Number(meta.tileWidth) || 160,
        tileHeight: Number(meta.tileHeight) || 90,
        count: Number(meta.count) || 1,
        url: meta.url,
        image: img,
      };
      seekPreview.classList.add('is-ready');
    };
    img.src = meta.url;
  };

  const warmSeekSprite = () => {
    const poll = () => {
      if (destroyed) return;
      fetch(`/seek-preview/${item.id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((meta) => {
          if (destroyed || !meta) return;
          if (meta.ready) {
            attachSeekSprite(meta);
            return;
          }
          if (meta.generating) {
            seekSpritePoll = setTimeout(poll, 2000);
          }
        })
        .catch(() => {
          if (!destroyed) seekSpritePoll = setTimeout(poll, 4000);
        });
    };
    poll();
  };

  const previewSeekRatio = (clientX) => {
    const rect = progress.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const dur = totalDuration();
    const target = dur > 0 ? ratio * dur : 0;
    playedBar.style.width = `${ratio * 100}%`;
    knob.style.left = `${ratio * 100}%`;
    currentEl.textContent = formatPlayerTime(target);
    updateSeekPreview(clientX);
    return target;
  };

  let pendingSeek = null;
  progress.addEventListener('pointerenter', (e) => {
    hoveringProgress = true;
    showControls();
    if (!seeking) updateSeekPreview(e.clientX);
  });
  progress.addEventListener('pointerleave', () => {
    if (seeking) return;
    hoveringProgress = false;
    hideSeekPreview();
    showControls();
  });
  progress.addEventListener('pointermove', (e) => {
    if (seeking) {
      pendingSeek = previewSeekRatio(e.clientX);
      return;
    }
    hoveringProgress = true;
    updateSeekPreview(e.clientX);
    showControls();
  });
  progress.addEventListener('pointerdown', (e) => {
    seeking = true;
    hoveringProgress = true;
    progress.setPointerCapture(e.pointerId);
    pendingSeek = previewSeekRatio(e.clientX);
    showControls();
  });
  progress.addEventListener('pointerup', (e) => {
    if (!seeking) return;
    seeking = false;
    pendingSeek = previewSeekRatio(e.clientX);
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

  v.addEventListener('timeupdate', updateProgress);
  v.addEventListener('loadedmetadata', updateProgress);
  v.addEventListener('durationchange', updateProgress);
  v.addEventListener('progress', updateProgress);
  v.addEventListener('play', () => { syncPlayIcon(); showControls(); });
  v.addEventListener('pause', () => { syncPlayIcon(); showControls(); });
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  v.addEventListener('webkitbeginfullscreen', onFsChange);
  v.addEventListener('webkitendfullscreen', onFsChange);
  document.addEventListener('keydown', onKey);
  window.addEventListener('beforeunload', onBeforeUnload);
  window.visualViewport?.addEventListener('resize', onVvChange);
  window.visualViewport?.addEventListener('scroll', onVvChange);

  // Phones/tablets: size the player to the visual viewport (keeps our custom controls).
  if (isAppleTouchDevice() || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) {
    enableMobilePlayerLayout(shell);
  }

  const loadTrackInfo = () =>
    fetch(`/hls/${item.id}/info`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        trackInfo = {
          audio: Array.isArray(data.audio) ? data.audio : [],
          subtitles: Array.isArray(data.subtitles) ? data.subtitles : [],
          duration: Number(data.duration) || 0,
        };
        if (trackInfo.duration > 0) knownDuration = trackInfo.duration;
        if (selectedAudio < 0 && trackInfo.audio.length) selectedAudio = trackInfo.audio[0].index;
        updateProgress();
        rebuildTrackLists();
      })
      .catch(() => {});

  const setupPlayer = async () => {
    await loadTrackInfo();
    if (destroyed) return;

    const needsTrackSwitching = trackInfo.audio.length > 1 || trackInfo.subtitles.length > 0;
    if (browserPlayable && !needsTrackSwitching) {
      usingHls = false;
      streamOffset = 0;
      v.src = url;
      v.addEventListener('loadedmetadata', () => {
        if (!knownDuration && Number.isFinite(v.duration)) knownDuration = v.duration;
        updateProgress();
      }, { once: true });
      v.play().catch(() => {});
      rebuildTrackLists();
      return;
    }

    // Multi-track or non-browser formats go through HLS so audio/subs are selectable.
    attachHls(selectedAudio || 0, 0);
  };

  setupPlayer();
  warmSeekSprite();
  showControls();
  backBtn.focus();

  return shell;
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
  img.src = `/thumb/${item.id}?v=${encodeURIComponent(item.thumbStyle || 'frame')}`;
  img.alt = item.movieTitle || item.name || 'Video';
  img.loading = 'eager';
  img.decoding = 'async';
  img.addEventListener('load', () => {
    wrap.classList.remove('is-loading');
    img.classList.add('is-ready');
  });
  img.addEventListener('error', () => {
    if (!img.dataset.retried) {
      img.dataset.retried = '1';
      img.src = `/thumb/${item.id}?retry=${Date.now()}`;
      return;
    }
    wrap.classList.remove('is-loading');
    wrap.classList.add('no-thumb');
    img.remove();
  });

  wrap.append(img);
  wrap.append(playBadge());

  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'button');
  wrap.setAttribute('aria-label', `Play ${item.name}`);
  const play = () => {
    if (document.querySelector('.nf-player')) return;
    inlinePlayer(item);
  };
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
    chips.push({ id: album.id, label: album.name, count: album.count || 0, deletable: true });
  }
  if (hasGeneral) {
    chips.push({
      id: 'general',
      label: 'Uploads',
      count: mediaItems.filter((item) => item.source === 'upload' && !item.albumId).length,
    });
  }

  albumRail.hidden = chips.length <= 1 && !(permissions.delete && albumItems.length);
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

    if (permissions.delete && chip.deletable) {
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

async function deleteMediaItem(item) {
  if (!permissions.delete || item.source === 'folder') return;
  const label = displayTitle(item) || item.name || 'this item';
  const ok = confirm(`Delete “${label}”? This cannot be undone.`);
  if (!ok) return;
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

function renderLibrary() {
  const list = filteredItems();
  gallery.innerHTML = '';
  buildAlbumRail();
  syncLibrarySearch();
  updateSelectionBar();

  const total = mediaItems.length;
  if (!total) {
    libraryCount.textContent = 'Empty';
    emptyState();
    return;
  }

  if (!list.length) {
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

  libraryCount.textContent = activeAlbum === 'all'
    ? `${list.length} item${list.length === 1 ? '' : 's'}`
    : `${list.length} item${list.length === 1 ? '' : 's'} · ${total} total`;

  const posterGrid = list.some((item) => item.thumbStyle === 'poster' || item.movieTitle);
  gallery.classList.toggle('gallery--posters', posterGrid);
  list.forEach((item, i) => gallery.append(mountItem(item, i, { posterGrid })));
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

function mountItem(item, index, { posterGrid = false } = {}) {
  const card = document.querySelector('#card').content.cloneNode(true);
  const tile = card.querySelector('.tile');
  tile.dataset.itemId = item.id;
  tile.style.animationDelay = `${Math.min(index, 12) * 40}ms`;

  const isPosterItem = item.thumbStyle === 'poster' || Boolean(item.movieTitle);
  // Keep mixed All views aligned: uploads use the same poster card chrome as movies.
  if (isPosterItem || posterGrid) tile.classList.add('tile--poster');

  const previewEl = preview(item);
  tile.querySelector('.preview').append(previewEl);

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
  tile.querySelector('.detail').textContent = posterGrid || isPosterItem
    ? `${fmt(item.size)} · ${source}`
    : `${fmt(item.size)} · ${source} · ${when}`;
  tile.querySelector('.meta').append(engagementBar(item));

  if (permissions.delete && item.source !== 'folder') {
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

function renderAlbumPicker() {
  albumPicker.innerHTML = '';
  const options = [
    { id: '', name: 'General uploads', hint: 'No folder — goes into Uploads' },
    ...albumItems.map((album) => ({
      id: album.id,
      name: album.name,
      hint: `${album.count || 0} item${(album.count || 0) === 1 ? '' : 's'}`,
    })),
  ];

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
    <li>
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
  uploadBtn.disabled = !pendingFiles.length;
  if (pendingFiles.length) {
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
      body: JSON.stringify({ name }),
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

async function uploadOne(file, albumId) {
  const fd = new FormData();
  fd.append('file', file, file.name);
  if (albumId) fd.append('albumId', albumId);
  const r = await fetch('/api/media', { method: 'POST', body: fd });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(body.error || `Failed: ${file.name}`);
  return body;
}

async function runUploads() {
  if (!pendingFiles.length) {
    setStatus(status, 'Choose files to upload.', 'error');
    return;
  }
  const albumId = selectedAlbumId;
  const files = [...pendingFiles];
  uploadBtn.disabled = true;
  browseFile.disabled = true;
  createAlbumBtn.disabled = true;
  let done = 0;
  let failed = 0;
  try {
    for (const file of files) {
      done += 1;
      uploadBtn.textContent = `Uploading ${done}/${files.length}…`;
      setStatus(status, `Uploading ${file.name} (${done}/${files.length})…`);
      try {
        await uploadOne(file, albumId);
      } catch (err) {
        failed += 1;
        setStatus(status, err.message || `Failed: ${file.name}`, 'error');
      }
    }
    pendingFiles = [];
    fileInput.value = '';
    renderPendingFiles();
    await loadAlbums();
    await load();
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
      setStatus(status, `Finished with ${failed} error${failed === 1 ? '' : 's'}.`, 'error');
    }
  } finally {
    uploadBtn.textContent = 'Upload';
    browseFile.disabled = false;
    createAlbumBtn.disabled = false;
    syncUploadReady();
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
  browseFile.addEventListener('click', () => fileInput.click());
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
  ]);
  if (!mediaRes.ok) throw new Error((await mediaRes.json()).error);
  mediaItems = await mediaRes.json();

  if (activeAlbum !== 'all' && activeAlbum !== 'movies' && activeAlbum !== 'general'
    && !albumItems.some((a) => a.id === activeAlbum)
    && !mediaItems.some((item) => item.albumId === activeAlbum)) {
    activeAlbum = 'all';
    storageSet(ALBUM_KEY, 'all');
  }

  renderLibrary();
  startUpdateWatcher();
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
      renderLibrary();
    }
  } catch {
    /* ignore transient network errors */
  }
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
      <button type="button" class="access-ip-remove" title="Remove" aria-label="Remove ${escapeHtml(id)}">−</button>`;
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
      (id) => mutateAccess('/api/access/admins', { action: 'remove', ...accessPayloadKey(id) })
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
      (id) => mutateAccess('/api/access/guests', { action: 'remove', ...accessPayloadKey(id) })
    );
    const selected = guests.find((g) => subjectId(g) === selectedGuestIp);
    renderGrantControls(accessGuestGrants, selected, 'guest');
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

function applyPanelVisibility() {
  const anyPanel = canManageAccess || permissions.folder || permissions.email || permissions.telegram;
  if (folderSection) folderSection.hidden = !anyPanel;
  if (accessPanel) accessPanel.hidden = !canManageAccess;
  if (folderPanel) folderPanel.hidden = !permissions.folder;
  if (emailPanel) emailPanel.hidden = !permissions.email;
  if (telegramPanel) telegramPanel.hidden = !permissions.telegram;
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
  document.body.classList.toggle('is-superadmin', userRole === 'superadmin');
  document.body.classList.toggle('is-host', isHost);
  document.body.dataset.role = userRole;
  document.body.dataset.authMode = authMode;
  syncAccessLabels();

  if (logoutBtn) {
    logoutBtn.hidden = authMode !== 'password' || isHost;
  }

  const pill = document.querySelector('.access-pill');
  if (pill) {
    const roleLabel = userRole === 'superadmin' ? 'Superadmin' : userRole === 'admin' ? 'Admin' : 'Guest';
    const idLabel = myEmail || myIp || '';
    pill.title = idLabel ? `${roleLabel} · ${idLabel}` : roleLabel;
    pill.innerHTML = `
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M8 1a3 3 0 0 0-3 3v2H4a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-1V4a3 3 0 0 0-3-3Zm1.5 5h-3V4a1.5 1.5 0 1 1 3 0v2Z"/></svg>
      <span class="access-pill-role">${roleLabel}</span>${idLabel ? `<span class="access-pill-ip"> · ${escapeHtml(idLabel)}</span>` : ''}`;
    pill.classList.toggle('is-admin-pill', userRole === 'superadmin' || userRole === 'admin');
    pill.classList.toggle('is-guest-pill', userRole === 'guest');
  }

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
    }
  }

  if (canManageAccess) await loadAccess();
  if (permissions.telegram) {
    await loadTelegramConfig();
    await loadTelegramJobs();
    startTelegramJobsWatcher();
  }
}

function fillNotifyForm(settings) {
  const n = settings.notifyEmail || {};
  const smtp = n.smtp || {};
  notifyEnabled.checked = Boolean(n.enabled);
  notifyTo.value = Array.isArray(n.to) ? n.to.join('\n') : String(n.to || '');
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
    completed: 'Completed',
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
    const result = job.filePath
      ? `<div class="telegram-job-result">📁 ${escapeHtml(job.filePath)}</div>`
      : '';
    const statusText = String(job.status || '');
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
          <strong>${escapeHtml(job.movieName)}</strong>
          <span class="telegram-job-state">${jobStateLabel(state, job)}</span>
        </div>
        ${job.mediaType === 'webseries'
          ? `<div class="telegram-job-kind">${job.jobKind === 'discover' ? 'Webseries · find episodes' : 'Webseries'}</div>`
          : (job.quality && job.quality !== 'Best' ? `<div class="telegram-job-kind">Movie · ${escapeHtml(job.quality)}</div>` : '')}
        <div class="telegram-job-status">${escapeHtml(job.status || '')}</div>
        ${isActive || isQueued
          ? `<div class="telegram-job-progress"><div class="telegram-job-progress-bar" style="width:${isQueued ? 0 : progress}%"></div></div>`
          : ''}
        ${result}
        ${error}
        <div class="telegram-job-meta">
          <small>${time}</small>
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

function startTelegramJobsWatcher() {
  if (telegramJobsTimer) return;
  loadTelegramJobs();
  telegramJobsTimer = setInterval(loadTelegramJobs, 5000);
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
    if (telegramMovieOptions) telegramMovieOptions.hidden = isSeries;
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

  telegramMovieForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = telegramMovieName.value.trim();
    if (!title) {
      setStatus(telegramMovieStatus, 'Enter a title.', 'error');
      return;
    }

    const mediaType = getTelegramMediaType();
    const payload = { title, movieName: title, mediaType };

    if (mediaType === 'movie') {
      payload.quality = telegramMovieQuality ? telegramMovieQuality.value : 'Best';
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
      if (telegramSeason) telegramSeason.value = '';
      if (telegramEpisode) telegramEpisode.value = '';
      setStatus(telegramMovieStatus, `Added "${label}" to the download queue.`, 'ok');
      await loadTelegramJobs();
    } catch (err) {
      setStatus(telegramMovieStatus, err.message || 'Could not add download.', 'error');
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
  if (!e.target.closest('.tile-menu')) closeAllTileMenus();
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
loadSettings().then(() => load()).catch((e) => {
  gallery.innerHTML = `<p class="loading-msg">${e.message}</p>`;
  libraryCount.textContent = '';
});
