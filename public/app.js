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
const alphaIndex = document.querySelector('#alpha-index');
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
const allowlistForm = document.querySelector('#allowlist-form');
const allowlistIps = document.querySelector('#allowlist-ips');
const allowlistStatus = document.querySelector('#allowlist-status');
const allowlistYourIp = document.querySelector('#allowlist-your-ip');
const allowlistAddMine = document.querySelector('#allowlist-add-mine');

const THEME_KEY = 'media-vault-theme';
const PLAYER_KEY = 'media-vault-preferred-player';
const ALPHA_KEY = 'media-vault-alpha';
const ALBUM_KEY = 'media-vault-album';
const SEEN_KEY = 'media-vault-seen-at';
const ALERTS_KEY = 'media-vault-alerts';
const BROWSER_VIDEO = new Set(['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v']);

let mediaItems = [];
let albumItems = [];
let selectedAlbumId = ''; // for upload destination; '' = general
let activeAlbum = localStorage.getItem(ALBUM_KEY) || 'all';
let activeLetter = localStorage.getItem(ALPHA_KEY) || 'all';
let pendingFiles = [];
let playerToastTimer = 0;
let isAdmin = false;
let isHost = false;
let updateTimer = 0;
let alertsEnabled = localStorage.getItem(ALERTS_KEY) === '1';
let suppressUpdateUntil = 0;
const selectedIds = new Set();
let pendingDownloadItems = [];
let myIp = '';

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
  localStorage.setItem(THEME_KEY, pref);
  if (themeColorMeta) themeColorMeta.content = resolved === 'dark' ? '#000000' : '#f5f5f7';
  document.querySelectorAll('[data-theme-set]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.themeSet === pref));
  });
}

function initTheme() {
  const pref = localStorage.getItem(THEME_KEY) || 'system';
  applyTheme(pref);
  document.querySelectorAll('[data-theme-set]').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeSet));
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if ((localStorage.getItem(THEME_KEY) || 'system') === 'system') applyTheme('system');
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
  if (!opt.action) localStorage.setItem(PLAYER_KEY, opt.id);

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
  const preferred = localStorage.getItem(PLAYER_KEY);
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

function externalActions(url, name, mime, { allowDownload = true } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'external-links';

  const absolute = new URL(url, location.origin).href;
  const preferredId = localStorage.getItem(PLAYER_KEY);
  const preferredOpt = preferredId
    ? playerOptions(absolute, mime).find((o) => o.id === preferredId && !o.action)
    : null;

  if (preferredOpt) {
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'open-player-btn';
    play.textContent = preferredOpt.id === 'vlc' && isWindows()
      ? 'Play in VLC (copy link)'
      : `Play in ${preferredOpt.label}`;
    play.addEventListener('click', () => runPlayerAction(preferredOpt, absolute, name));
    wrap.append(play);
  }

  const choose = document.createElement('button');
  choose.type = 'button';
  choose.className = preferredOpt ? 'dl-link' : 'open-player-btn';
  choose.textContent = preferredOpt ? 'Other player…' : 'Open with…';
  choose.addEventListener('click', () => openPlayerSheet(url, name, mime));
  wrap.append(choose);

  if (allowDownload) {
    const dl = document.createElement('a');
    dl.href = `${url}?download=1`;
    dl.download = name;
    dl.className = 'dl-link';
    dl.textContent = 'Download';
    wrap.append(dl);
  }

  return wrap;
}

function playBadge() {
  const badge = document.createElement('span');
  badge.className = 'play-badge';
  badge.setAttribute('aria-hidden', 'true');
  badge.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg>';
  return badge;
}

function enterFullscreen(video, shell) {
  try {
    if (typeof video.webkitEnterFullscreen === 'function') {
      video.webkitEnterFullscreen();
      return;
    }
    const target = shell || video;
    if (target.requestFullscreen) target.requestFullscreen();
    else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
    else if (video.requestFullscreen) video.requestFullscreen();
  } catch (err) {
    console.warn('Fullscreen failed', err);
  }
}

function inlinePlayer(item) {
  const url = `/media/${item.id}`;
  const shell = document.createElement('div');
  shell.className = 'inline-player';

  const v = document.createElement('video');
  v.src = url;
  v.controls = true;
  v.autoplay = true;
  v.playsInline = true;
  v.preload = 'metadata';
  v.poster = `/thumb/${item.id}`;
  v.setAttribute('controlsList', 'nodownload');

  const fs = document.createElement('button');
  fs.type = 'button';
  fs.className = 'fs-btn';
  fs.setAttribute('aria-label', 'Full screen');
  fs.title = 'Full screen';
  fs.innerHTML = `
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path fill="currentColor" d="M3 3h5v1.75H4.75V8H3V3Zm9 0h5v5h-1.75V4.75H12V3ZM3 12h1.75v3.25H8V17H3v-5Zm13.25 0H17v5h-5v-1.75h3.25V12Z"/>
    </svg>
    <span>Full screen</span>`;
  fs.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    enterFullscreen(v, shell);
  });

  shell.append(v, fs);
  return shell;
}

function videoThumb(item, { external = false } = {}) {
  const url = `/media/${item.id}`;
  const wrap = document.createElement('div');
  wrap.className = 'video-thumb is-loading' + (external ? '' : ' is-playable');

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
  // Play affordance only for in-browser playable formats — not MKV/etc.
  if (!external) wrap.append(playBadge());

  if (external) {
    wrap.dataset.external = '1';
    wrap.dataset.url = url;
    wrap.dataset.name = item.name;
    wrap.dataset.mime = item.mime;
  } else {
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'button');
    wrap.setAttribute('aria-label', `Play ${item.name}`);
    const play = () => {
      const player = inlinePlayer(item);
      wrap.replaceWith(player);
    };
    wrap.addEventListener('click', play);
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        play();
      }
    });
  }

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
    return videoThumb(item, { external: !BROWSER_VIDEO.has(item.mime) });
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
  return album?.name || 'media-vault';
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
  if (!isDownloadable(item)) return;
  if (tile.querySelector('.external-links .dl-link')) return;

  let actions = tile.querySelector('.tile-actions');
  if (!actions) {
    actions = document.createElement('div');
    actions.className = 'tile-actions';
    tile.querySelector('.preview').after(actions);
  }
  if (actions.querySelector('.tile-dl-btn')) return;

  const dl = document.createElement('a');
  dl.href = `/media/${item.id}?download=1`;
  dl.download = item.name || 'download';
  dl.className = 'dl-link tile-dl-btn';
  dl.textContent = 'Download';
  dl.addEventListener('click', (e) => e.stopPropagation());
  actions.append(dl);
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

function titleLetter(item) {
  const ch = sortKey(item).charAt(0);
  return /[A-Z]/.test(ch) ? ch : '#';
}

function filteredItems() {
  let list = [...mediaItems];
  if (activeAlbum === 'general') list = list.filter((item) => item.source === 'upload' && !item.albumId);
  else if (activeAlbum === 'movies') list = list.filter((item) => item.source === 'folder');
  else if (activeAlbum !== 'all') list = list.filter((item) => item.albumId === activeAlbum);

  list.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  if (activeLetter === 'all') return list;
  return list.filter((item) => titleLetter(item) === activeLetter);
}

function buildAlphaIndex() {
  const available = new Set(mediaItems.map(titleLetter));
  const letters = ['all', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), '#'];
  alphaIndex.hidden = mediaItems.length === 0;
  alphaIndex.innerHTML = '';

  for (const letter of letters) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'alpha-chip';
    btn.dataset.letter = letter;
    btn.textContent = letter === 'all' ? 'All' : letter;
    btn.setAttribute('aria-pressed', String(letter === activeLetter));
    if (letter === activeLetter) btn.classList.add('is-active');
    if (letter !== 'all' && !available.has(letter)) {
      btn.disabled = true;
      btn.title = 'No titles';
    } else {
      btn.addEventListener('click', () => {
        activeLetter = letter;
        localStorage.setItem(ALPHA_KEY, letter);
        renderLibrary();
      });
    }
    alphaIndex.append(btn);
  }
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

  albumRail.hidden = chips.length <= 1 && !(isAdmin && albumItems.length);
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
      localStorage.setItem(ALBUM_KEY, chip.id);
      renderLibrary();
    });
    wrap.append(btn);

    if (isAdmin && chip.deletable) {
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
  if (!isAdmin) return;
  const ok = confirm(`Delete folder “${albumName}” and all media inside it? This cannot be undone.`);
  if (!ok) return;
  try {
    const r = await fetch(`/api/albums/${albumId}`, { method: 'DELETE' });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Delete failed');
    if (activeAlbum === albumId) {
      activeAlbum = 'all';
      localStorage.setItem(ALBUM_KEY, 'all');
    }
    showPlayerToast(`Deleted folder “${albumName}”.`);
    await load();
  } catch (err) {
    showPlayerToast(err.message || 'Could not delete folder.');
  }
}

async function deleteMediaItem(item) {
  if (!isAdmin || item.source === 'folder') return;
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
  buildAlphaIndex();
  updateSelectionBar();

  const total = mediaItems.length;
  if (!total) {
    libraryCount.textContent = 'Empty';
    emptyState();
    return;
  }

  if (!list.length) {
    libraryCount.textContent = `No items here · ${total} total`;
    gallery.innerHTML = `
      <div class="empty-state">
        <h3>Nothing in this view</h3>
        <p>Try another folder, or upload media into a new one.</p>
      </div>`;
    return;
  }

  libraryCount.textContent = activeAlbum === 'all'
    ? `${list.length} item${list.length === 1 ? '' : 's'}`
    : `${list.length} item${list.length === 1 ? '' : 's'} · ${total} total`;

  list.forEach((item, i) => gallery.append(mountItem(item, i)));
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

function mountItem(item, index) {
  const card = document.querySelector('#card').content.cloneNode(true);
  const tile = card.querySelector('.tile');
  tile.dataset.itemId = item.id;
  tile.style.animationDelay = `${Math.min(index, 12) * 40}ms`;

  if (item.thumbStyle === 'poster' || item.movieTitle) tile.classList.add('tile--poster');

  const previewEl = preview(item);
  tile.querySelector('.preview').append(previewEl);

  if (previewEl.dataset?.external === '1') {
    tile.classList.add('tile--external');
    const actions = document.createElement('div');
    actions.className = 'tile-actions';
    actions.append(externalActions(
      previewEl.dataset.url,
      previewEl.dataset.name,
      previewEl.dataset.mime,
      { allowDownload: isDownloadable(item) },
    ));
    tile.querySelector('.preview').after(actions);
  } else {
    addTileDownload(tile, item);
  }

  addTileSelect(tile, item);

  tile.querySelector('.name').textContent = displayTitle(item);
  tile.querySelector('.name').title = item.name;
  tile.querySelector('.type-badge').textContent =
    (item.movieTitle || item.thumbStyle === 'poster') ? 'Movie' : typeLabel(item.mime);
  const source = item.source === 'folder'
    ? 'Movies'
    : (item.albumName || (item.albumId ? 'Album' : 'Uploads'));
  tile.querySelector('.detail').textContent =
    `${fmt(item.size)} · ${source} · ${new Date(item.createdAt).toLocaleString()}`;
  tile.querySelector('.meta').append(engagementBar(item));

  if (isAdmin && item.source !== 'folder') {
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
      localStorage.setItem(ALBUM_KEY, albumId);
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
  alphaIndex.hidden = true;
  if (albumRail) albumRail.hidden = true;
  const [mediaRes] = await Promise.all([
    fetch('/api/media'),
    loadAlbums().catch(() => { albumItems = []; }),
  ]);
  if (!mediaRes.ok) throw new Error((await mediaRes.json()).error);
  mediaItems = await mediaRes.json();

  if (activeLetter !== 'all' && !mediaItems.some((item) => titleLetter(item) === activeLetter)) {
    activeLetter = 'all';
    localStorage.setItem(ALPHA_KEY, 'all');
  }
  if (activeAlbum !== 'all' && activeAlbum !== 'movies' && activeAlbum !== 'general'
    && !albumItems.some((a) => a.id === activeAlbum)
    && !mediaItems.some((item) => item.albumId === activeAlbum)) {
    activeAlbum = 'all';
    localStorage.setItem(ALBUM_KEY, 'all');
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
  localStorage.setItem(ALERTS_KEY, '1');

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
  localStorage.setItem(ALERTS_KEY, '0');
  syncNotifyButton();
  showPlayerToast('Alerts off.', { ms: 2500 });
}

function markUpdatesSeen(latestAt) {
  if (latestAt) localStorage.setItem(SEEN_KEY, latestAt);
  else {
    fetch('/api/updates')
      .then((r) => r.json())
      .then((body) => {
        if (body.latestAt) localStorage.setItem(SEEN_KEY, body.latestAt);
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
    ? `New in the vault: ${label}`
    : `${count} new items in the vault (latest: ${label})`;

  showPlayerToast(message, { ms: 10000 });

  if (alertsEnabled && canUseSystemNotifications() && document.hidden) {
    try {
      const n = new Notification('Media Vault', {
        body: message,
        tag: 'media-vault-new',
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
    const seen = localStorage.getItem(SEEN_KEY) || '';
    if (initial || !seen) {
      if (body.latestAt) localStorage.setItem(SEEN_KEY, body.latestAt);
      return;
    }
    if (!body.latestAt || body.latestAt <= seen) return;

    const fresh = (body.newest || []).filter((item) => item.createdAt > seen);
    localStorage.setItem(SEEN_KEY, body.latestAt);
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

function fillAllowlistForm(data) {
  if (!allowlistIps) return;
  const ips = Array.isArray(data?.ips) ? data.ips : [];
  allowlistIps.value = ips.join('\n');
  myIp = data?.yourIp || myIp || '';
  if (allowlistYourIp) {
    allowlistYourIp.hidden = !myIp;
    allowlistYourIp.textContent = myIp
      ? `Your IP right now: ${myIp}`
      : '';
  }
}

function allowlistHasIp(ip) {
  if (!ip || !allowlistIps) return false;
  return allowlistIps.value
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(ip);
}

async function loadAllowlist() {
  const r = await fetch('/api/allowlist');
  if (!r.ok) return;
  fillAllowlistForm(await r.json());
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

async function loadSettings() {
  const w = await fetch('/api/whoami');
  if (!w.ok) return;
  const me = await w.json();
  isAdmin = Boolean(me.admin);
  isHost = Boolean(me.host);
  myIp = me.ip || '';
  document.body.classList.toggle('is-admin', isAdmin);
  document.body.classList.toggle('is-host', isHost);

  const pill = document.querySelector('.access-pill');
  if (pill) {
    const role = isAdmin ? 'Admin' : 'Guest';
    const ipLabel = me.ip || '';
    pill.title = ipLabel
      ? `${role} · your IP ${ipLabel}`
      : (isAdmin ? 'Host admin' : 'Allowlisted guest');
    pill.innerHTML = `
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M8 1a3 3 0 0 0-3 3v2H4a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-1V4a3 3 0 0 0-3-3Zm1.5 5h-3V4a1.5 1.5 0 1 1 3 0v2Z"/></svg>
      ${role}${ipLabel ? ` · ${ipLabel}` : ''}`;
    pill.classList.toggle('is-admin-pill', isAdmin);
    pill.classList.toggle('is-guest-pill', !isAdmin);
  }

  if (!isAdmin) return;
  document.querySelector('#folder-section').hidden = false;
  const browseBtn = document.querySelector('#browse-folder');
  const pathHint = document.querySelector('#folder-path-hint');
  if (browseBtn) browseBtn.hidden = !isHost;
  if (pathHint) {
    pathHint.hidden = false;
    pathHint.textContent = isHost
      ? 'Browse opens a folder picker on this PC, or type a path below.'
      : 'On phones and other devices, type the vault PC path (e.g. D:\\Movies). Browse is only on the vault PC.';
  }
  const r = await fetch('/api/settings');
  if (!r.ok) return;
  const settings = await r.json();
  folderPath.value = settings.sharedFolder || '';
  fillNotifyForm(settings);
  await loadAllowlist().catch(() => {});
}

folderForm.addEventListener('submit', async (e) => {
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

notifyForm.addEventListener('submit', async (e) => {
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

if (allowlistAddMine) {
  allowlistAddMine.addEventListener('click', () => {
    if (!myIp) {
      setStatus(allowlistStatus, 'Could not detect your IP yet. Refresh and try again.', 'error');
      return;
    }
    if (allowlistHasIp(myIp)) {
      setStatus(allowlistStatus, `${myIp} is already listed.`, 'ok');
      return;
    }
    const current = allowlistIps.value.trim();
    allowlistIps.value = current ? `${current}\n${myIp}` : myIp;
    setStatus(allowlistStatus, `Added ${myIp}. Click Save allowlist to apply.`, 'ok');
  });
}

if (allowlistForm) {
  allowlistForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(allowlistStatus, 'Saving…');
    const r = await fetch('/api/allowlist', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ips: allowlistIps.value }),
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) {
      setStatus(allowlistStatus, body.error || 'Could not save allowlist.', 'error');
      return;
    }
    fillAllowlistForm(body);
    setStatus(allowlistStatus, `Saved ${body.ips.length} allowlisted IP${body.ips.length === 1 ? '' : 's'}.`, 'ok');
  });
}

document.querySelector('#browse-folder').addEventListener('click', async () => {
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

document.querySelector('#refresh').onclick = () =>
  load().catch((e) => {
    gallery.innerHTML = `<p class="loading-msg">${e.message}</p>`;
    libraryCount.textContent = '';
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

initTheme();
bindUploadSheet();
syncNotifyButton();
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
