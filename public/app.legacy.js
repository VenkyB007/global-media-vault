var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __pow = Math.pow;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k;
const gallery = document.querySelector("#gallery");
const fileInput = document.querySelector("#file-input");
const browseFile = document.querySelector("#browse-file");
const uploadBtn = document.querySelector("#upload-btn");
const openUpload = document.querySelector("#open-upload");
const closeUpload = document.querySelector("#close-upload");
const uploadSheet = document.querySelector("#upload-sheet");
const albumPicker = document.querySelector("#album-picker");
const albumRail = document.querySelector("#album-rail");
const langRail = document.querySelector("#lang-rail");
const primaryNav = document.querySelector("#primary-nav");
const tabbar = document.querySelector("#tabbar");
const newAlbumName = document.querySelector("#new-album-name");
const createAlbumBtn = document.querySelector("#create-album");
const fileList = document.querySelector("#file-list");
const status = document.querySelector("#status");
const folderForm = document.querySelector("#folder-form");
const folderPath = document.querySelector("#folder-path");
const folderStatus = document.querySelector("#folder-status");
const notifyForm = document.querySelector("#notify-form");
const notifyStatus = document.querySelector("#notify-status");
const notifyEnabled = document.querySelector("#notify-enabled");
const notifyTo = document.querySelector("#notify-to");
const notifyFrom = document.querySelector("#notify-from");
const notifyVaultUrl = document.querySelector("#notify-vault-url");
const notifySmtpHost = document.querySelector("#notify-smtp-host");
const notifySmtpPort = document.querySelector("#notify-smtp-port");
const notifySmtpSecure = document.querySelector("#notify-smtp-secure");
const notifySmtpUser = document.querySelector("#notify-smtp-user");
const notifySmtpPass = document.querySelector("#notify-smtp-pass");
const notifyPassHint = document.querySelector("#notify-pass-hint");
const libraryCount = document.querySelector("#library-count");
const librarySearch = document.querySelector("#library-search");
const librarySearchInput = document.querySelector("#library-search-input");
const librarySearchClear = document.querySelector("#library-search-clear");
const playerSheet = document.querySelector("#player-sheet");
const playerList = document.querySelector("#player-list");
const playerSheetFile = document.querySelector("#player-sheet-file");
const lightbox = document.querySelector("#lightbox");
const lightboxImg = document.querySelector("#lightbox-img");
const lightboxCaption = document.querySelector("#lightbox-caption");
const lightboxDownload = document.querySelector("#lightbox-download");
const closeLightboxBtn = document.querySelector("#close-lightbox");
const copySheet = document.querySelector("#copy-sheet");
const copyLinkInput = document.querySelector("#copy-link-input");
const copyLinkBtn = document.querySelector("#copy-link-btn");
const closeCopySheet = document.querySelector("#close-copy-sheet");
const notifyBtn = document.querySelector("#notify-btn");
const themeColorMeta = document.querySelector("#theme-color-meta");
const selectionBar = document.querySelector("#selection-bar");
const selectAllCheckbox = document.querySelector("#select-all");
const selectionCount = document.querySelector("#selection-count");
const downloadSelectedBtn = document.querySelector("#download-selected");
const clearSelectionBtn = document.querySelector("#clear-selection");
const downloadSheet = document.querySelector("#download-sheet");
const downloadSheetCount = document.querySelector("#download-sheet-count");
const closeDownloadSheet = document.querySelector("#close-download-sheet");
const downloadAsZipBtn = document.querySelector("#download-as-zip");
const downloadIndividualBtn = document.querySelector("#download-individual");
const allowlistForm = null;
const allowlistIps = null;
const allowlistStatus = null;
const allowlistYourIp = null;
const allowlistAddMine = null;
const accessPanel = document.querySelector("#access-panel");
const accessAdminSection = document.querySelector("#access-admin-section");
const accessGuestSection = document.querySelector("#access-guest-section");
const accessAdminIps = document.querySelector("#access-admin-ips");
const accessGuestIps = document.querySelector("#access-guest-ips");
const accessPendingList = document.querySelector("#access-pending-list");
const accessAdminGrants = document.querySelector("#access-admin-grants");
const accessGuestGrants = document.querySelector("#access-guest-grants");
const accessAdminPicker = document.querySelector("#access-admin-picker");
const accessAddAdmin = document.querySelector("#access-add-admin");
const accessAddGuest = document.querySelector("#access-add-guest");
const accessGuestAddForm = document.querySelector("#access-guest-add-form");
const accessGuestIpInput = document.querySelector("#access-guest-ip-input");
const accessGuestIpSave = document.querySelector("#access-guest-ip-save");
const accessGuestIpCancel = document.querySelector("#access-guest-ip-cancel");
const accessStatus = document.querySelector("#access-status");
const logoutBtn = document.querySelector("#logout-btn");
const folderPanel = document.querySelector("#folder-panel");
const emailPanel = document.querySelector("#email-panel");
const telegramPanel = document.querySelector("#telegram-panel");
const downloadsPanel = document.querySelector("#downloads-panel");
const openDownloads = document.querySelector("#open-downloads");
openDownloads == null ? void 0 : openDownloads.addEventListener("click", () => {
  document.dispatchEvent(new CustomEvent("cinewave:open-settings", { detail: { panel: "downloads-panel" } }));
  setTimeout(() => {
    var _a2;
    return (_a2 = document.querySelector("#telegram-movie-name")) == null ? void 0 : _a2.focus();
  }, 50);
});
const packagingPanel = document.querySelector("#packaging-panel");
const packagingList = document.querySelector("#packaging-list");
const packagingSummary = document.querySelector("#packaging-summary");
let packagingTimer = 0;
const metadataPanel = document.querySelector("#metadata-panel");
const metadataForm = document.querySelector("#metadata-form");
const metadataStatus = document.querySelector("#metadata-status");
const omdbKeyInput = document.querySelector("#omdb-key");
const omdbKeyHint = document.querySelector("#omdb-key-hint");
const folderSection = document.querySelector("#folder-section");
const ACCESS_FEATURE_LABELS = {
  delete: "Delete media / albums",
  folder: "Share a PC folder",
  email: "Movie email alerts",
  telegram: "Telegram movie bot",
  rename: "Rename titles"
};
const telegramForm = document.querySelector("#telegram-form");
const telegramStatus = document.querySelector("#telegram-status");
const telegramEnabled = document.querySelector("#telegram-enabled");
const telegramApiId = document.querySelector("#telegram-api-id");
const telegramApiHash = document.querySelector("#telegram-api-hash");
const telegramSession = document.querySelector("#telegram-session");
const telegramChannels = document.querySelector("#telegram-channels");
const telegramDownloadFolder = document.querySelector("#telegram-download-folder");
const telegramTestBtn = document.querySelector("#telegram-test");
const telegramListDialogsBtn = document.querySelector("#telegram-list-dialogs");
const telegramDialogs = document.querySelector("#telegram-dialogs");
const telegramMovieForm = document.querySelector("#telegram-movie-form");
const telegramMovieName = document.querySelector("#telegram-movie-name");
const telegramMovieStatus = document.querySelector("#telegram-movie-status");
const telegramWebseriesOptions = document.querySelector("#telegram-webseries-options");
const telegramSeason = document.querySelector("#telegram-season");
const telegramEpisode = document.querySelector("#telegram-episode");
const telegramEpisodeField = document.querySelector("#telegram-episode-field");
const telegramAddBtn = document.querySelector("#telegram-add-btn");
const telegramJobsList = document.querySelector("#telegram-jobs-list");
let telegramJobs = [];
let telegramJobsTimer = 0;
const THEME_KEY = "cinewave-theme";
const PLAYER_KEY = "cinewave-preferred-player";
const ALBUM_KEY = "cinewave-album";
const SEARCH_KEY = "cinewave-search";
const SEEN_KEY = "cinewave-seen-at";
const ALERTS_KEY = "cinewave-alerts";
const ACCESS_SEEN_KEY = "cinewave-access-seen-at";
const REQUEST_SEEN_KEY = "cinewave-requests-seen-at";
const LEGACY_STORAGE_KEYS = {
  [THEME_KEY]: "media-vault-theme",
  [PLAYER_KEY]: "media-vault-preferred-player",
  [ALBUM_KEY]: "media-vault-album",
  [SEARCH_KEY]: "media-vault-search",
  [SEEN_KEY]: "media-vault-seen-at",
  [ALERTS_KEY]: "media-vault-alerts"
};
function storageGet(key) {
  const value = localStorage.getItem(key);
  if (value != null && value !== "") return value;
  const legacy = LEGACY_STORAGE_KEYS[key];
  if (!legacy) return value;
  const old = localStorage.getItem(legacy);
  if (old != null && old !== "") {
    try {
      localStorage.setItem(key, old);
    } catch (e) {
    }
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
const BROWSER_VIDEO = /* @__PURE__ */ new Set(["video/mp4", "video/webm", "video/quicktime", "video/x-m4v"]);
function isBrowserPlayable(mime) {
  return BROWSER_VIDEO.has(mime);
}
let mediaItems = [];
let watchProgress = {};
let myList = /* @__PURE__ */ new Map();
function loadWatchProgress() {
  return __async(this, null, function* () {
    try {
      const r = yield fetch("/api/progress");
      watchProgress = r.ok ? yield r.json() : {};
    } catch (e) {
      watchProgress = {};
    }
  });
}
function watchedFraction(itemId) {
  const entry = watchProgress[itemId];
  if (!entry) return 0;
  const pos = Number(entry.position) || 0;
  const dur = Number(entry.duration) || 0;
  if (dur <= 0 || pos <= 0) return 0;
  return Math.min(1, pos / dur);
}
function applyWatchBar(tile, itemId) {
  const preview2 = tile.querySelector(".preview");
  if (!preview2) return;
  const existing = preview2.querySelector(".tile-progress");
  const fraction = watchedFraction(itemId);
  if (!fraction) {
    existing == null ? void 0 : existing.remove();
    return;
  }
  const bar = existing || document.createElement("div");
  if (!existing) {
    bar.className = "tile-progress";
    bar.innerHTML = "<span></span>";
    preview2.append(bar);
  }
  const fill = bar.querySelector("span");
  fill.style.width = `${Math.max(2, Math.round(fraction * 100))}%`;
  const entry = watchProgress[itemId] || {};
  bar.title = `Watched ${formatPlayerTime(entry.position)} of ${formatPlayerTime(entry.duration)}`;
}
let albumItems = [];
let selectedAlbumId = "";
let activeAlbum = storageGet(ALBUM_KEY) || "all";
let searchQuery = storageGet(SEARCH_KEY) || "";
const LANG_KEY = "cinewave-language";
let activeLanguage = storageGet(LANG_KEY) || "all";
const TAB_KEY = "cinewave-tab";
const BROWSE_TABS = ["home", "series", "movies", "mylist", "languages"];
let activeTab = BROWSE_TABS.includes(storageGet(TAB_KEY)) ? storageGet(TAB_KEY) : "home";
let pendingFiles = [];
let playerToastTimer = 0;
let isAdmin = false;
let isHost = false;
let userRole = "guest";
let canManageAccess = false;
let canManageAdmins = false;
let permissions = { delete: false, folder: false, email: false, telegram: false, rename: false };
let accessState = null;
let selectedAdminIp = "";
let selectedGuestIp = "";
let updateTimer = 0;
let alertsEnabled = storageGet(ALERTS_KEY) === "1";
let suppressUpdateUntil = 0;
const selectedIds = /* @__PURE__ */ new Set();
let pendingDownloadItems = [];
let myIp = "";
let myEmail = "";
let authMode = "ip";
function subjectId(entry) {
  if (!entry) return "";
  if (typeof entry === "string") return entry;
  return entry.id || entry.email || entry.ip || "";
}
function isEmailAuthMode() {
  return authMode === "cloudflare" || authMode === "password";
}
function accessSubjectLabel() {
  return isEmailAuthMode() ? "email" : "IP";
}
function accessPayloadKey(id) {
  return isEmailAuthMode() ? { email: id, ip: id } : { ip: id };
}
function syncAccessLabels() {
  const intro = document.querySelector("#access-intro-copy");
  const adminTitle = document.querySelector("#access-admin-title");
  const guestTitle = document.querySelector("#access-guest-title");
  const pendingTitle = document.querySelector("#access-pending-title");
  const guestInput = accessGuestIpInput;
  if (authMode === "password") {
    if (intro) {
      intro.textContent = "New people ask to join from the sign-in page. Approve them here. Only Superadmin can make someone an Admin.";
    }
    if (adminTitle) adminTitle.textContent = "Admin emails";
    if (guestTitle) guestTitle.textContent = "Guest emails";
    if (pendingTitle) pendingTitle.textContent = "Pending requests";
    if (guestInput) {
      guestInput.placeholder = "friend@example.com";
      guestInput.type = "email";
      guestInput.inputMode = "email";
    }
  } else if (authMode === "cloudflare") {
    if (intro) {
      intro.textContent = "Guests watch, Admins manage Guests. Guests must also be allowed in your Cloudflare Access policy.";
    }
    if (adminTitle) adminTitle.textContent = "Admin emails";
    if (guestTitle) guestTitle.textContent = "Guest emails";
    if (pendingTitle) pendingTitle.textContent = "Pending requests";
    if (guestInput) {
      guestInput.placeholder = "friend@example.com";
      guestInput.type = "email";
      guestInput.inputMode = "email";
    }
  } else {
    if (intro) {
      intro.textContent = "Guests watch, Admins manage Guests. Only Superadmin can make someone an Admin.";
    }
    if (adminTitle) adminTitle.textContent = "Admin IPs";
    if (guestTitle) guestTitle.textContent = "Guest IPs";
    if (pendingTitle) pendingTitle.textContent = "Pending requests";
    if (guestInput) {
      guestInput.placeholder = "100.x.x.x";
      guestInput.type = "text";
      guestInput.inputMode = "text";
    }
  }
}
const fmt = (n) => {
  const mb = n / 1024 / 1024;
  if (n < 1024 * 1024) return `${Math.ceil(n / 1024)} KB`;
  if (mb >= 1024) return `${(mb / 1024).toFixed(mb / 1024 >= 10 ? 0 : 1)} GB`;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
};
const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const typeLabel = (mime) => {
  if (mime.startsWith("image/")) return "Photo";
  if (mime.startsWith("video/")) return "Video";
  if (mime.startsWith("audio/")) return "Audio";
  if (mime === "application/pdf") return "PDF";
  return "File";
};
function setStatus(el, message, kind = "") {
  el.textContent = message;
  el.classList.remove("is-error", "is-ok");
  if (kind) el.classList.add(kind === "error" ? "is-error" : "is-ok");
}
function resolvedTheme(pref) {
  if (pref === "dark") return "dark";
  if (pref === "light") return "light";
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function applyTheme(pref) {
  const resolved = resolvedTheme(pref);
  document.documentElement.dataset.theme = pref;
  document.documentElement.dataset.resolved = resolved;
  storageSet(THEME_KEY, pref);
  if (themeColorMeta) themeColorMeta.content = resolved === "dark" ? "#141416" : "#fafafc";
  document.querySelectorAll("[data-theme-set]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.themeSet === pref));
  });
}
function initTheme() {
  const pref = storageGet(THEME_KEY) || "system";
  applyTheme(pref);
  document.querySelectorAll("[data-theme-set]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeSet));
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if ((storageGet(THEME_KEY) || "system") === "system") applyTheme("system");
  });
}
function isAndroid() {
  return /Android/i.test(navigator.userAgent);
}
function isIOS() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}
function isWindows() {
  return /Windows/i.test(navigator.userAgent);
}
function androidIntent(url, mime, pkg) {
  const u = new URL(url);
  const pathAndQuery = `${u.host}${u.pathname}${u.search}`;
  const parts = [
    `intent://${pathAndQuery}#Intent`,
    `scheme=${u.protocol.replace(":", "")}`,
    `type=${mime && mime.startsWith("video/") ? "video/*" : mime || "*/*"}`,
    "action=android.intent.action.VIEW"
  ];
  if (pkg) parts.push(`package=${pkg}`);
  parts.push("end");
  return parts.join(";");
}
function vlcHref(absolute) {
  const encoded = encodeURIComponent(absolute);
  if (isAndroid()) return androidIntent(absolute, "video/*", "org.videolan.vlc");
  if (isIOS()) return `vlc-x-callback://x-callback-url/stream?url=${encoded}`;
  return `vlc://weblink?url=${encoded}`;
}
function playerOptions(absolute, mime) {
  const noScheme = absolute.replace(/^https?:\/\//, "");
  const encoded = encodeURIComponent(absolute);
  const options = [
    {
      id: "system",
      label: "Choose installed app",
      hint: isAndroid() ? "Pick MX Player, VLC, or any player on this phone" : "Opens the stream URL — your OS may offer a player",
      href: isAndroid() ? androidIntent(absolute, mime) : absolute,
      target: isAndroid() ? void 0 : "_blank"
    },
    {
      id: "mx",
      label: "MX Player",
      hint: "Android",
      href: androidIntent(absolute, mime, "com.mxtech.videoplayer.ad"),
      androidOnly: true
    },
    {
      id: "mx-pro",
      label: "MX Player Pro",
      hint: "Android",
      href: androidIntent(absolute, mime, "com.mxtech.videoplayer.pro"),
      androidOnly: true
    },
    {
      id: "vlc",
      label: "VLC",
      hint: isWindows() ? "Copies the link — paste in VLC: Media → Open Network Stream" : "Desktop & mobile",
      href: vlcHref(absolute)
    },
    {
      id: "nplayer",
      label: "nPlayer",
      hint: "iOS & Android",
      href: absolute.startsWith("https") ? `nplayer-https://${noScheme}` : `nplayer-http://${noScheme}`
    },
    {
      id: "infuse",
      label: "Infuse",
      hint: "Apple devices",
      href: `infuse://x-callback-url/play?url=${encoded}`
    },
    {
      id: "iina",
      label: "IINA",
      hint: "Mac",
      href: `iina://weblink?url=${encoded}`
    },
    {
      id: "potplayer",
      label: "PotPlayer",
      hint: "Windows",
      href: `potplayer://${absolute}`
    },
    {
      id: "copy",
      label: "Copy stream link",
      hint: isWindows() ? "Then in VLC: Media → Open Network Stream (Ctrl+N) → Paste → Play" : "Paste into any player that supports network URLs",
      action: "copy"
    },
    {
      id: "download",
      label: "Download file",
      hint: "Open the downloaded file in your preferred player",
      action: "download"
    }
  ];
  if (!isAndroid()) return options.filter((o) => !o.androidOnly);
  return options;
}
function initials(label) {
  return label.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}
function ensurePlayerToast() {
  let el = document.querySelector("#player-toast");
  if (el) return el;
  el = document.createElement("div");
  el.id = "player-toast";
  el.className = "player-toast";
  el.setAttribute("role", "status");
  el.hidden = true;
  document.body.append(el);
  return el;
}
function showPlayerToast(message, { ms = 9e3 } = {}) {
  const el = ensurePlayerToast();
  el.textContent = message;
  el.hidden = false;
  el.classList.add("is-visible");
  el.onclick = () => {
    clearTimeout(playerToastTimer);
    el.classList.remove("is-visible");
    el.hidden = true;
  };
  clearTimeout(playerToastTimer);
  playerToastTimer = setTimeout(() => {
    el.classList.remove("is-visible");
    el.hidden = true;
  }, ms);
}
function openCopyLinkDialog(absolute) {
  copyLinkInput.value = absolute;
  copyLinkBtn.textContent = "Copy";
  copyLinkBtn.classList.remove("is-copied");
  if (typeof copySheet.showModal === "function") copySheet.showModal();
  else copySheet.setAttribute("open", "");
  requestAnimationFrame(() => {
    copyLinkInput.focus();
    copyLinkInput.select();
  });
}
function closeCopyLinkDialog() {
  if (typeof copySheet.close === "function") copySheet.close();
  else copySheet.removeAttribute("open");
}
function copyViaExecCommand(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
  document.body.append(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (e) {
    ok = false;
  }
  ta.remove();
  return ok;
}
function copyStreamLink(_0) {
  return __async(this, arguments, function* (absolute, { forceDialog = false } = {}) {
    if (!forceDialog) {
      try {
        yield navigator.clipboard.writeText(absolute);
        return true;
      } catch (e) {
        if (copyViaExecCommand(absolute)) return true;
      }
    }
    openCopyLinkDialog(absolute);
    return false;
  });
}
function openExternalHref(href, { target } = {}) {
  if (!href) return;
  const isHttp = /^https?:/i.test(href);
  if (target === "_blank" || isHttp) {
    window.open(href, target || "_blank", "noopener");
    return;
  }
  try {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText = "position:fixed;width:0;height:0;border:0;visibility:hidden";
    iframe.src = href;
    document.body.append(iframe);
    setTimeout(() => iframe.remove(), 2500);
  } catch (e) {
  }
  const a = document.createElement("a");
  a.href = href;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.append(a);
  a.click();
  a.remove();
}
function runPlayerAction(opt, absolute, name) {
  return __async(this, null, function* () {
    if (!opt.action) storageSet(PLAYER_KEY, opt.id);
    if (opt.action === "copy") {
      const ok = yield copyStreamLink(absolute);
      if (ok) {
        showPlayerToast(
          isWindows() ? "Link copied. Open VLC → Media → Open Network Stream (Ctrl+N) → Paste → Play." : "Stream link copied — paste it in your player."
        );
        if (playerSheet.open) playerSheetFile.textContent = "Link copied";
      } else if (playerSheet.open) {
        playerSheet.close();
      }
      return;
    }
    if (opt.action === "download") {
      const a = document.createElement("a");
      a.href = `${absolute}?download=1`;
      a.download = name;
      a.rel = "noopener";
      document.body.append(a);
      a.click();
      a.remove();
      if (playerSheet.open) playerSheet.close();
      return;
    }
    if (!opt.href) return;
    const customScheme = !/^https?:/i.test(opt.href);
    let copied = false;
    if (!isAndroid() && customScheme) {
      copied = yield copyStreamLink(absolute);
    }
    openExternalHref(opt.href, { target: opt.target });
    if (!isAndroid() && customScheme && copied) {
      if (opt.id === "vlc") {
        showPlayerToast(
          isWindows() || !isIOS() ? "Stream link copied. If VLC did not open: Media → Open Network Stream (Ctrl+N), paste, Play." : "Opening VLC… If nothing happens, paste the copied link in VLC."
        );
      } else {
        showPlayerToast(
          `Trying to open ${opt.label}… If nothing happens, use “Copy stream link” and paste it in the app.`
        );
      }
    }
    if (playerSheet.open) playerSheet.close();
  });
}
function openPlayerSheet(url, name, mime) {
  const absolute = new URL(url, location.origin).href;
  const preferred = storageGet(PLAYER_KEY);
  playerSheetFile.textContent = name;
  playerList.innerHTML = "";
  const options = playerOptions(absolute, mime);
  options.sort((a, b) => {
    if (a.id === preferred) return -1;
    if (b.id === preferred) return 1;
    return 0;
  });
  for (const opt of options) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "player-row" + (opt.id === preferred ? " is-preferred" : "");
    row.setAttribute("role", "listitem");
    row.innerHTML = `
      <span class="player-icon" aria-hidden="true">${initials(opt.label)}</span>
      <span class="player-meta">
        ${opt.label}
        <small>${opt.hint}</small>
      </span>
      ${opt.id === preferred ? '<span class="preferred-tag">Usual</span>' : ""}`;
    row.addEventListener("click", () => runPlayerAction(opt, absolute, name));
    playerList.append(row);
  }
  if (typeof playerSheet.showModal === "function") playerSheet.showModal();
  else playerSheet.setAttribute("open", "");
}
function closeAllTileMenus(except = null) {
  document.querySelectorAll(".tile-menu.is-open").forEach((menu) => {
    if (menu === except) return;
    menu.classList.remove("is-open");
    const panel = menu.querySelector(".tile-menu-panel");
    const btn = menu.querySelector(".tile-menu-btn");
    if (panel) {
      panel.hidden = true;
      panel.removeAttribute("style");
    } else if (menu._detachedPanel) {
      const detached = menu._detachedPanel;
      detached.hidden = true;
      detached.removeAttribute("style");
      detached.classList.remove("is-detached");
      menu.append(detached);
      menu._detachedPanel = null;
    }
    if (btn) btn.setAttribute("aria-expanded", "false");
  });
}
function placeTileMenuPanel(menu, btn, panel) {
  panel.removeAttribute("style");
  if (!menu.closest(".shelf-track")) return;
  const r = btn.getBoundingClientRect();
  menu._detachedPanel = panel;
  panel.classList.add("is-detached");
  document.body.append(panel);
  panel.style.position = "fixed";
  panel.style.right = "auto";
  panel.style.zIndex = "1200";
  panel.style.top = `${Math.round(r.bottom + 6)}px`;
  const width = panel.offsetWidth || 200;
  const height = panel.offsetHeight || 0;
  panel.style.left = `${Math.max(8, Math.min(Math.round(r.right - width), window.innerWidth - width - 8))}px`;
  if (r.bottom + 6 + height > window.innerHeight - 8) panel.style.top = `${Math.max(8, Math.round(r.top - 6 - height))}px`;
}
function buildTileMenuItems(item, externalOpts = null) {
  const items = [];
  if (externalOpts == null ? void 0 : externalOpts.url) {
    const absolute = new URL(externalOpts.url, location.origin).href;
    const preferredId = storageGet(PLAYER_KEY);
    const preferredOpt = preferredId ? playerOptions(absolute, externalOpts.mime).find((o) => o.id === preferredId && !o.action) : null;
    if (preferredOpt) {
      items.push({
        label: preferredOpt.id === "vlc" && isWindows() ? "Play in VLC (copy link)" : `Play in ${preferredOpt.label}`,
        primary: true,
        onClick: () => runPlayerAction(preferredOpt, absolute, externalOpts.name)
      });
    }
    items.push({
      label: preferredOpt ? "Other player…" : "Open with…",
      onClick: () => openPlayerSheet(externalOpts.url, externalOpts.name, externalOpts.mime)
    });
    if (externalOpts.allowDownload !== false && isDownloadable(item)) {
      items.push({
        label: "Download",
        href: `${externalOpts.url}?download=1`,
        download: externalOpts.name || item.name || "download"
      });
    }
  } else if (isDownloadable(item)) {
    items.push({
      label: "Download",
      href: `/media/${item.id}?download=1`,
      download: item.name || "download"
    });
  }
  if (isLibraryVideo(item)) {
    const ref = myListRefFor(item);
    items.unshift({
      label: () => inMyList(ref) ? "Remove from My List" : "Add to My List",
      onClick: () => setMyList(ref, !inMyList(ref))
    });
  }
  if (permissions.delete && (item.source !== "folder" || isAdmin)) {
    items.push({ label: "Delete", danger: true, onClick: () => deleteMediaItem(item) });
  }
  return items;
}
function addTileOverflowMenu(tile, item, externalOpts = null) {
  const entries = buildTileMenuItems(item, externalOpts);
  if (!entries.length) return;
  const metaRow = tile.querySelector(".meta-row");
  if (!metaRow || metaRow.querySelector(".tile-menu")) return;
  const menu = document.createElement("div");
  menu.className = "tile-menu";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tile-menu-btn";
  btn.setAttribute("aria-label", `Actions for ${displayTitle(item) || item.name}`);
  btn.setAttribute("aria-haspopup", "menu");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="4" cy="10" r="1.6" fill="currentColor"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/><circle cx="16" cy="10" r="1.6" fill="currentColor"/></svg>';
  const panel = document.createElement("div");
  panel.className = "tile-menu-panel";
  panel.setAttribute("role", "menu");
  panel.hidden = true;
  const liveLabels = [];
  for (const entry of entries) {
    let row;
    if (entry.href) {
      row = document.createElement("a");
      row.href = entry.href;
      row.download = entry.download || "";
      row.className = "tile-menu-item";
    } else {
      row = document.createElement("button");
      row.type = "button";
      row.className = `tile-menu-item${entry.primary ? " is-primary" : ""}${entry.danger ? " is-danger" : ""}`;
      row.addEventListener("click", (e) => {
        var _a2;
        e.preventDefault();
        e.stopPropagation();
        closeAllTileMenus();
        (_a2 = entry.onClick) == null ? void 0 : _a2.call(entry);
      });
    }
    row.setAttribute("role", "menuitem");
    if (typeof entry.label === "function") {
      liveLabels.push([row, entry.label]);
      row.textContent = entry.label();
    } else {
      row.textContent = entry.label;
    }
    row.addEventListener("click", (e) => e.stopPropagation());
    panel.append(row);
  }
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const willOpen = panel.hidden;
    if (willOpen) liveLabels.forEach(([row, label]) => {
      row.textContent = label();
    });
    closeAllTileMenus(menu);
    panel.hidden = !willOpen;
    menu.classList.toggle("is-open", willOpen);
    btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    if (willOpen) placeTileMenuPanel(menu, btn, panel);
  });
  menu.append(btn, panel);
  metaRow.append(menu);
}
function externalActions(url, name, mime, { allowDownload = true } = {}) {
  const wrap = document.createElement("div");
  wrap.className = "external-links";
  wrap.hidden = true;
  wrap.dataset.url = url;
  wrap.dataset.name = name;
  wrap.dataset.mime = mime;
  wrap.dataset.allowDownload = allowDownload ? "1" : "0";
  return wrap;
}
function playBadge() {
  const badge = document.createElement("span");
  badge.className = "play-badge";
  badge.setAttribute("aria-hidden", "true");
  badge.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg>';
  return badge;
}
function certLabel(raw) {
  let c = String(raw || "").replace(/\s*\([A-Z]{2}\)$/, "").trim();
  if (!c || /^(NR|N\/A|Not Rated|Unrated)$/i.test(c)) return "";
  if (/^\d+A?$/.test(c)) c = `${parseInt(c, 10)}+`;
  return c;
}
function formatPlayerTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor(total % 3600 / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}
function isAppleTouchDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}
function playerFsHost() {
  let host = document.getElementById("nf-fs-host");
  if (!host) {
    host = document.createElement("div");
    host.id = "nf-fs-host";
    document.body.append(host);
  }
  return host;
}
function isFsActive(shell, video) {
  var _a2;
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
  if (fsEl && shell && (fsEl === shell || shell.contains(fsEl) || fsEl.contains(shell))) return true;
  if (video && video.webkitDisplayingFullscreen) return true;
  if ((_a2 = shell == null ? void 0 : shell.classList) == null ? void 0 : _a2.contains("nf-player--fs")) return true;
  return false;
}
function syncMobileViewport(shell) {
  if (!shell) return;
  if (!shell.classList.contains("nf-player--mobile") && !shell.classList.contains("nf-player--fs")) return;
  const vv = window.visualViewport;
  if (!vv) {
    shell.style.top = "0";
    shell.style.left = "0";
    shell.style.width = "100%";
    shell.style.height = "100dvh";
    return;
  }
  shell.style.position = "fixed";
  if (shell.classList.contains("nf-player--rotated")) {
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
  shell.classList.add("nf-player--mobile");
  document.documentElement.classList.add("nf-player-mobile");
  document.body.classList.add("nf-player-mobile");
  syncMobileViewport(shell);
}
function disableMobilePlayerLayout(shell) {
  document.documentElement.classList.remove("nf-player-mobile");
  document.body.classList.remove("nf-player-mobile");
  if (!shell) return;
  shell.classList.remove("nf-player--mobile");
  if (!shell.classList.contains("nf-player--fs")) {
    shell.style.top = "";
    shell.style.left = "";
    shell.style.width = "";
    shell.style.height = "";
  }
}
function enterCssFullscreen(shell) {
  if (!shell) return;
  shell.classList.add("nf-player--fs");
  document.documentElement.classList.add("nf-player-fs");
  document.body.classList.add("nf-player-fs");
  enableMobilePlayerLayout(shell);
  syncMobileViewport(shell);
  try {
    window.scrollTo(0, 1);
    setTimeout(() => window.scrollTo(0, 1), 50);
  } catch (e) {
  }
}
function exitCssFullscreen(shell) {
  document.documentElement.classList.remove("nf-player-fs");
  document.body.classList.remove("nf-player-fs");
  if (!shell) return;
  shell.classList.remove("nf-player--fs");
  if (!shell.classList.contains("nf-player--mobile")) {
    shell.style.top = "";
    shell.style.left = "";
    shell.style.width = "";
    shell.style.height = "";
  } else {
    syncMobileViewport(shell);
  }
}
function waitForVideoMetadata(video, ms = 800) {
  return __async(this, null, function* () {
    if (!video || video.readyState >= 1) return;
    yield new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        video.removeEventListener("loadedmetadata", done);
        resolve();
      };
      video.addEventListener("loadedmetadata", done);
      setTimeout(done, ms);
    });
  });
}
function lockLandscapeOrientation() {
  return __async(this, null, function* () {
    try {
      const orient = screen.orientation;
      if (orient == null ? void 0 : orient.lock) {
        for (const mode of ["landscape", "landscape-primary", "landscape-secondary"]) {
          try {
            yield orient.lock(mode);
            return true;
          } catch (e) {
          }
        }
      }
    } catch (e) {
    }
    try {
      const lock = screen.lockOrientation || screen.mozLockOrientation || screen.msLockOrientation;
      if (typeof lock === "function") {
        const ok = lock.call(screen, ["landscape-primary", "landscape-secondary", "landscape"]);
        if (ok !== false) return true;
      }
    } catch (e) {
    }
    return false;
  });
}
function unlockOrientation() {
  var _a2;
  try {
    if ((_a2 = screen.orientation) == null ? void 0 : _a2.unlock) screen.orientation.unlock();
  } catch (e) {
  }
  try {
    const unlock = screen.unlockOrientation || screen.mozUnlockOrientation || screen.msUnlockOrientation;
    if (typeof unlock === "function") unlock.call(screen);
  } catch (e) {
  }
}
function ensurePlaying(video) {
  return __async(this, null, function* () {
    if (!video) return;
    if (typeof video.__cwHold === "function" && video.__cwHold()) return;
    try {
      if (video.ended) video.currentTime = Math.max(0, video.currentTime - 0.05);
      if (video.paused) yield video.play();
    } catch (e) {
    }
  });
}
function enterFullscreen(shell, video) {
  return __async(this, null, function* () {
    var _a2;
    let mode = "css";
    const landscape = !(video && video.videoWidth > 0 && video.videoHeight > video.videoWidth);
    const allowElementFs = !isAppleTouchDevice();
    if (allowElementFs) {
      const target = ((_a2 = shell.parentElement) == null ? void 0 : _a2.id) === "nf-fs-host" ? shell.parentElement : shell;
      const req = target.requestFullscreen || target.webkitRequestFullscreen || target.webkitRequestFullScreen || target.mozRequestFullScreen || target.msRequestFullscreen;
      if (req) {
        try {
          const result = req.call(target, { navigationUI: "hide" });
          if (result && typeof result.then === "function") yield result;
          if (document.fullscreenElement || document.webkitFullscreenElement) {
            mode = "native";
          }
        } catch (err) {
          console.warn("Fullscreen API failed", err);
        }
      }
    }
    if (mode === "css" && video && typeof video.webkitEnterFullscreen === "function") {
      try {
        if (video.readyState < 1) yield waitForVideoMetadata(video);
        video.webkitEnterFullscreen();
        mode = "ios-video";
      } catch (err) {
        console.warn("iOS video fullscreen failed", err);
      }
    }
    if (mode === "css") enterCssFullscreen(shell);
    yield ensurePlaying(video);
    if (landscape) yield lockLandscapeOrientation();
    setTimeout(() => {
      if (landscape) lockLandscapeOrientation();
      ensurePlaying(video);
    }, 150);
    setTimeout(() => {
      if (landscape) lockLandscapeOrientation();
      ensurePlaying(video);
    }, 400);
    return mode;
  });
}
function exitFullscreen(shell, video) {
  return __async(this, null, function* () {
    try {
      if ((video == null ? void 0 : video.webkitDisplayingFullscreen) && typeof video.webkitExitFullscreen === "function") {
        video.webkitExitFullscreen();
      }
    } catch (e) {
    }
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.webkitCancelFullScreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if (exit) {
          const result = exit.call(document);
          if (result && typeof result.then === "function") yield result;
        }
      }
    } catch (e) {
    }
    exitCssFullscreen(shell);
    unlockOrientation();
  });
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
  exitFs: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>'
};
let pipelineState = { downloads: [], finished: [], encoding: [] };
let pipelineTimer = null;
let pipelineKeys = "";
const PIPE_POLL_MS = 3e3;
const PIPE_IDLE_POLL_MS = 15e3;
function fetchPipeline() {
  return __async(this, null, function* () {
    try {
      const r = yield fetch("/api/pipeline");
      if (r.ok) pipelineState = yield r.json();
    } catch (e) {
    }
    return pipelineState;
  });
}
function stillEncoding(item) {
  return Boolean(item && String(item.mime || "").startsWith("video/") && (item.pkg === "pending" || item.pkg === "processing"));
}
function pipelineModel(ref) {
  var _a2;
  const s = pipelineState;
  let itemId = ref.itemId || null;
  const dl = ref.jobId ? s.downloads.find((d) => d.id === ref.jobId) : itemId ? s.downloads.find((d) => d.itemId === itemId) : null;
  if (!itemId && ref.jobId) itemId = (dl == null ? void 0 : dl.itemId) || ((_a2 = s.finished.find((f) => f.id === ref.jobId)) == null ? void 0 : _a2.itemId) || null;
  if (dl) return { stage: "download", dl, itemId };
  const enc = itemId ? s.encoding.find((e) => e.id === itemId) : null;
  if ((enc == null ? void 0 : enc.status) === "failed") return { stage: "failed", itemId };
  if (enc) return { stage: "encode", enc, itemId };
  if (itemId) return { stage: "ready", itemId };
  return { stage: "gone" };
}
function pipeEta(sample, pct) {
  if (!sample || pct <= sample.p || pct < 2) return "";
  const rate = (pct - sample.p) / ((Date.now() - sample.t) / 1e3);
  if (!(rate > 0)) return "";
  const min = Math.ceil((100 - pct) / rate / 60);
  return min <= 1 ? "about a minute left" : `about ${min} min left`;
}
let pipeDialog = null;
function ensurePipeDialog() {
  if (pipeDialog) return pipeDialog;
  const dlg = document.createElement("dialog");
  dlg.className = "sheet pipe-sheet";
  dlg.setAttribute("aria-labelledby", "pipe-title");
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
        ${step("download", "Downloading")}
        ${step("encode", "Preparing for streaming")}
        ${step("ready", "Ready to stream")}
      </ol>
      <p class="pipe-lead" role="status" aria-live="polite"></p>
      <div class="pipe-actions"></div>
    </div>`;
  dlg.querySelector(".pipe-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => {
    clearInterval(dlg._timer);
    dlg._timer = null;
  });
  document.body.append(dlg);
  pipeDialog = dlg;
  return dlg;
}
function pipeButton(label, cls, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}
function openExternalForItem(item) {
  return __async(this, null, function* () {
    try {
      const r = yield fetch(`/api/media/${item.id}/external-link`);
      const body = yield r.json();
      if (!r.ok) throw new Error(body.error || "Could not create a player link.");
      if (pipeDialog == null ? void 0 : pipeDialog.open) pipeDialog.close();
      openPlayerSheet(new URL(body.path, location.origin).href, displayTitle(item) || item.name, item.mime);
    } catch (err) {
      showPlayerToast(err.message || "Could not create a player link.");
    }
  });
}
function playReadyItem(item) {
  var _a2;
  const group = ((_a2 = item.series) == null ? void 0 : _a2.key) ? seriesGroupFor(item.series.key) : null;
  if (group) playEpisode(group, item);
  else inlinePlayer(item, null, { skipEncodeGate: true });
}
function downloadItemFile(item) {
  const a = document.createElement("a");
  a.href = `/media/${item.id}?download=1`;
  a.download = String(item.name || "").split(/[\\/]/).pop();
  document.body.append(a);
  a.click();
  a.remove();
}
function openPipelineDialog(ref) {
  const dlg = ensurePipeDialog();
  const samples = {};
  let refreshedLibrary = false;
  dlg.querySelector(".pipe-name").textContent = ref.title || "";
  const setStep = (key, state, note = "", pct = null) => {
    const li = dlg.querySelector(`.pipe-step[data-step="${key}"]`);
    li.dataset.state = state;
    li.querySelector(".pipe-step-note").textContent = note;
    const bar = li.querySelector(".pipe-bar");
    bar.hidden = pct == null;
    if (pct != null) bar.firstElementChild.style.width = `${Math.max(2, Math.min(100, pct))}%`;
  };
  const stopPolling = () => {
    clearInterval(dlg._timer);
    dlg._timer = null;
  };
  const render = () => __async(null, null, function* () {
    const m = pipelineModel(ref);
    const actions2 = dlg.querySelector(".pipe-actions");
    const lead = dlg.querySelector(".pipe-lead");
    if (m.stage === "download") {
      const { dl } = m;
      if (dl.state === "downloading" && !samples.dl) samples.dl = { t: Date.now(), p: dl.progress };
      let note = "Finding the best copy…";
      if (dl.state === "queued") note = dl.queuePosition > 1 ? `Waiting — #${dl.queuePosition} in the Add to Cinewave queue` : "Starting soon";
      else if (dl.state === "downloading") note = [`${dl.progress}%`, pipeEta(samples.dl, dl.progress)].filter(Boolean).join(" · ");
      setStep("download", "active", note, dl.state === "downloading" ? dl.progress : null);
      setStep("encode", "todo");
      setStep("ready", "todo");
      lead.textContent = "You can stream it once these steps finish. Feel free to close this — it shows up in your library when it is ready.";
      actions2.replaceChildren();
      return;
    }
    if (m.stage === "encode") {
      const { enc } = m;
      const queued = enc.status === "pending";
      if (!queued && !samples.enc) samples.enc = { t: Date.now(), p: enc.progress };
      let note = [`${enc.progress}%`, pipeEta(samples.enc, enc.progress)].filter(Boolean).join(" · ");
      if (queued) note = enc.queuePosition > 0 ? `Waiting — ${enc.queuePosition} ahead of it` : "Starting soon";
      setStep("download", "done", "Done");
      setStep("encode", "active", note, queued ? null : enc.progress);
      setStep("ready", "todo");
      lead.textContent = "Streaming opens when this finishes. Until then you can download it, or play it in VLC / MX Player.";
      if (!refreshedLibrary && !mediaItems.some((x) => x.id === m.itemId)) {
        refreshedLibrary = true;
        yield refreshLibraryItems();
      }
      const it = mediaItems.find((x) => x.id === m.itemId);
      if (it && actions2.dataset.mode !== `encode:${it.id}`) {
        actions2.dataset.mode = `encode:${it.id}`;
        actions2.replaceChildren();
        if (isDownloadable(it)) actions2.append(pipeButton("Download", "secondary", () => downloadItemFile(it)));
        actions2.append(pipeButton("Open in external player", "secondary", () => openExternalForItem(it)));
        if (isAdmin) {
          actions2.append(pipeButton("Play anyway (live)", "secondary pipe-admin", () => {
            dlg.close();
            if (ref.play) ref.play();
            else inlinePlayer(it, null, { skipEncodeGate: true });
          }));
        }
      }
      return;
    }
    if (m.stage === "ready" || m.stage === "failed") {
      stopPolling();
      const failed = m.stage === "failed";
      yield refreshLibraryItems();
      const it = mediaItems.find((x) => x.id === m.itemId);
      setStep("download", "done", "Done");
      setStep("encode", failed ? "failed" : "done", failed ? "Could not prepare it — it will stream directly instead" : "Done");
      setStep("ready", "done", failed ? "Plays with live streaming" : "");
      lead.textContent = failed ? "It may take a moment to start, and seeking is slower." : "All set.";
      actions2.dataset.mode = m.stage;
      actions2.replaceChildren();
      if (it) {
        actions2.append(pipeButton(failed ? "Play" : "Play now", "primary", () => {
          dlg.close();
          if (ref.play) ref.play();
          else playReadyItem(it);
        }));
      }
      return;
    }
    stopPolling();
    setStep("download", "failed", "This download stopped");
    setStep("encode", "todo");
    setStep("ready", "todo");
    lead.textContent = "The download was cancelled or failed. An admin can retry it from Downloads.";
    actions2.dataset.mode = "gone";
    actions2.replaceChildren();
  });
  stopPolling();
  const actions = dlg.querySelector(".pipe-actions");
  actions.dataset.mode = "";
  actions.replaceChildren();
  fetchPipeline().then(render);
  dlg._timer = setInterval(() => {
    if (!dlg.open) return stopPolling();
    fetchPipeline().then(render);
  }, PIPE_POLL_MS);
  if (!dlg.open) {
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
  }
}
function refreshLibraryItems() {
  return __async(this, null, function* () {
    try {
      const r = yield fetch("/api/media");
      if (!r.ok) return;
      mediaItems = yield r.json();
      renderLibrary();
    } catch (e) {
    }
  });
}
function pendingDownloadEntries() {
  const seen = /* @__PURE__ */ new Map();
  for (const dl of pipelineState.downloads || []) {
    const key = dl.mediaType === "webseries" ? `s:${dl.title.toLowerCase()}:${dl.season}` : `j:${dl.id}`;
    const prev = seen.get(key);
    if (prev) {
      prev.count += 1;
      continue;
    }
    seen.set(key, { type: "pending", dl, count: 1 });
  }
  return [...seen.values()];
}
function comingSoonShelf(list) {
  const pending = pendingDownloadEntries();
  const encoding = list.filter(stillEncoding).map((item) => ({ type: "item", item }));
  const entries = [...pending, ...encoding];
  if (!entries.length) return null;
  return { id: "coming", kind: "coming", title: "Coming Soon", sub: "Downloading and getting ready to stream", entries };
}
function encodingNote(itemId) {
  const enc = (pipelineState.encoding || []).find((e) => e.id === itemId);
  if (!enc || enc.status === "pending") return "Downloaded · preparing soon";
  return `Preparing to stream · ${enc.progress}%`;
}
function pendingNote(dl) {
  if (dl.state === "queued") return dl.queuePosition > 1 ? `In queue · #${dl.queuePosition}` : "Starting soon";
  if (dl.state === "downloading") return `Downloading · ${dl.progress}%`;
  return "Finding the best copy…";
}
function pendingDetail(entry) {
  return entry.count > 1 ? `${entry.count} episodes · ${pendingNote(entry.dl)}` : pendingNote(entry.dl);
}
function mountPendingTile(entry, index) {
  const { dl } = entry;
  const card = document.querySelector("#card").content.cloneNode(true);
  const tile = card.querySelector(".tile");
  tile.classList.add("tile--poster", "tile--pending");
  tile.dataset.jobId = dl.id;
  tile.dataset.count = String(entry.count);
  tile.style.animationDelay = `${Math.min(index, 12) * 40}ms`;
  tile.tabIndex = 0;
  const title = dl.mediaType === "webseries" ? `${dl.title}${dl.season != null ? ` · S${dl.season}` : ""}` : dl.title;
  const art = document.createElement("div");
  art.className = "pending-art";
  art.innerHTML = '<span class="pending-title"></span><span class="pending-bar"><i></i></span>';
  art.querySelector(".pending-title").textContent = title;
  art.querySelector(".pending-bar i").style.width = `${Math.max(2, dl.progress || 0)}%`;
  tile.querySelector(".preview").append(art);
  tile.querySelector(".name").textContent = title;
  tile.querySelector(".type-badge").hidden = true;
  tile.querySelector(".detail").textContent = pendingDetail(entry);
  const open = () => openPipelineDialog({ jobId: dl.id, title });
  tile.addEventListener("click", open);
  tile.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  });
  tile.setAttribute("role", "button");
  tile.setAttribute("aria-label", `${title}: ${pendingNote(dl)}`);
  return card;
}
function pipelineKeyOf(state) {
  return [
    ...(state.downloads || []).map((d) => `${d.id}:${d.state}`),
    ...(state.encoding || []).map((e) => `${e.id}:${e.status}`)
  ].join("|");
}
function startPipelineTicker() {
  pipelineKeys = pipelineKeyOf(pipelineState);
  if (pipelineTimer) return;
  pipelineTimer = setInterval(() => __async(null, null, function* () {
    if (document.hidden) return;
    yield fetchPipeline();
    const keys = pipelineKeyOf(pipelineState);
    if (keys !== pipelineKeys) {
      pipelineKeys = keys;
      yield refreshLibraryItems();
      return;
    }
    for (const dl of pipelineState.downloads || []) {
      const tile = document.querySelector(`.tile--pending[data-job-id="${dl.id}"]`);
      if (!tile) continue;
      tile.querySelector(".pending-bar i").style.width = `${Math.max(2, dl.progress || 0)}%`;
      tile.querySelector(".detail").textContent = pendingDetail({ dl, count: Number(tile.dataset.count) || 1 });
    }
    for (const enc of pipelineState.encoding || []) {
      const detail = document.querySelector(`.shelf-track[data-shelf="coming"] .tile[data-item-id="${enc.id}"] .detail`);
      if (detail) detail.textContent = encodingNote(enc.id);
    }
  }), PIPE_IDLE_POLL_MS);
}
function openWatchFromHash() {
  var _a2;
  const m = String(location.hash || "").match(/^#watch=([0-9a-f-]{32,36})$/i);
  if (!m) return;
  const item = mediaItems.find((x) => x.id === m[1]);
  if (!item || !String(item.mime || "").startsWith("video/")) return;
  if (document.querySelector(".nf-player")) return;
  if (typeof Theatre !== "undefined" && Theatre.active()) return;
  const group = ((_a2 = item.series) == null ? void 0 : _a2.key) ? seriesGroupFor(item.series.key) : null;
  if (group) playEpisode(group, item);
  else inlinePlayer(item);
}
let playerHandoverCssFs = false;
let mediaSessionOwner = null;
let playerHandover = false;
function inlinePlayer(item, onClose, opts = {}) {
  var _a2, _b2, _c2, _d2;
  const url = `/media/${item.id}`;
  const party = opts.party || null;
  if (!party && !opts.skipEncodeGate && stillEncoding(item)) {
    openPipelineDialog({
      itemId: item.id,
      title: displayTitle(item) || item.name,
      play: () => inlinePlayer(item, onClose, __spreadProps(__spreadValues({}, opts), { skipEncodeGate: true }))
    });
    return null;
  }
  const locked = Boolean(party == null ? void 0 : party.locked);
  const browserPlayable = isBrowserPlayable(item.mime);
  const title = (item.movieTitle || item.name || "Video") + (item.episodeLabel ? ` · ${item.episodeLabel}` : "");
  const shell = document.createElement("div");
  shell.className = "nf-player";
  shell.setAttribute("role", "dialog");
  shell.setAttribute("aria-label", `Playing ${title}`);
  const v = document.createElement("video");
  v.className = "nf-video";
  v.autoplay = !(party && party.holdPlayback && party.holdPlayback());
  v.playsInline = true;
  v.preload = "metadata";
  v.poster = `/thumb/${item.id}`;
  v.setAttribute("playsinline", "");
  v.setAttribute("webkit-playsinline", "");
  if (party) v.__cwHold = () => Boolean(party.holdPlayback && party.holdPlayback());
  const overlay = document.createElement("div");
  overlay.className = "nf-overlay";
  const top = document.createElement("div");
  top.className = "nf-top";
  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "nf-btn nf-back";
  backBtn.setAttribute("aria-label", "Back");
  backBtn.innerHTML = NF_ICONS.back;
  const titleEl = document.createElement("span");
  titleEl.className = "nf-title";
  titleEl.textContent = title;
  top.append(backBtn, titleEl);
  if (party == null ? void 0 : party.hud) {
    party.hud.classList.add("nf-hud-slot");
    top.append(party.hud);
  }
  const bottom = document.createElement("div");
  bottom.className = "nf-bottom";
  const progressWrap = document.createElement("div");
  progressWrap.className = "nf-progress-wrap";
  const progress = document.createElement("div");
  progress.className = "nf-progress";
  progress.setAttribute("role", "slider");
  progress.setAttribute("aria-label", "Seek");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", "100");
  progress.setAttribute("aria-valuenow", "0");
  progress.tabIndex = 0;
  const bufferedBar = document.createElement("div");
  bufferedBar.className = "nf-buffered";
  const playedBar = document.createElement("div");
  playedBar.className = "nf-played";
  const knob = document.createElement("div");
  knob.className = "nf-knob";
  const seekCursor = document.createElement("div");
  seekCursor.className = "nf-seek-cursor";
  seekCursor.hidden = true;
  const seekPreview = document.createElement("div");
  seekPreview.className = "nf-seek-preview";
  seekPreview.hidden = true;
  const seekThumb = document.createElement("div");
  seekThumb.className = "nf-seek-thumb";
  const seekTimeEl = document.createElement("div");
  seekTimeEl.className = "nf-seek-time";
  seekTimeEl.textContent = "0:00";
  seekPreview.append(seekThumb, seekTimeEl);
  progress.append(bufferedBar, playedBar, knob, seekCursor, seekPreview);
  const timeRow = document.createElement("div");
  timeRow.className = "nf-time-row";
  const currentEl = document.createElement("span");
  currentEl.className = "nf-time-current";
  currentEl.textContent = "0:00";
  const durationEl = document.createElement("span");
  durationEl.className = "nf-time-duration";
  durationEl.textContent = "0:00";
  timeRow.append(currentEl, durationEl);
  progressWrap.append(progress, timeRow);
  const controls = document.createElement("div");
  controls.className = "nf-controls";
  const leftControls = document.createElement("div");
  leftControls.className = "nf-controls-left";
  const playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.className = "nf-btn nf-play";
  playBtn.setAttribute("aria-label", "Pause");
  playBtn.innerHTML = NF_ICONS.pause;
  const rewindBtn = document.createElement("button");
  rewindBtn.type = "button";
  rewindBtn.className = "nf-btn";
  rewindBtn.setAttribute("aria-label", "Rewind 10 seconds");
  rewindBtn.innerHTML = NF_ICONS.rewind;
  const forwardBtn = document.createElement("button");
  forwardBtn.type = "button";
  forwardBtn.className = "nf-btn";
  forwardBtn.setAttribute("aria-label", "Forward 10 seconds");
  forwardBtn.innerHTML = NF_ICONS.forward;
  leftControls.append(playBtn, rewindBtn, forwardBtn);
  const volumeWrap = document.createElement("div");
  volumeWrap.className = "nf-volume";
  const muteBtn = document.createElement("button");
  muteBtn.type = "button";
  muteBtn.className = "nf-btn nf-mute";
  muteBtn.setAttribute("aria-label", "Mute");
  muteBtn.innerHTML = NF_ICONS.volumeHigh;
  const volumeSlider = document.createElement("input");
  volumeSlider.type = "range";
  volumeSlider.className = "nf-volume-slider";
  volumeSlider.min = "0";
  volumeSlider.max = "1";
  volumeSlider.step = "0.05";
  volumeSlider.setAttribute("aria-label", "Volume");
  volumeWrap.append(muteBtn, volumeSlider);
  leftControls.append(volumeWrap);
  const rightControls = document.createElement("div");
  rightControls.className = "nf-controls-right";
  const audioSubBtn = document.createElement("button");
  audioSubBtn.type = "button";
  audioSubBtn.className = "nf-btn nf-audio-sub-btn";
  audioSubBtn.setAttribute("aria-label", "Audio and subtitles");
  audioSubBtn.setAttribute("aria-expanded", "false");
  audioSubBtn.innerHTML = NF_ICONS.audioSub;
  audioSubBtn.hidden = true;
  const fsBtn = document.createElement("button");
  fsBtn.type = "button";
  fsBtn.className = "nf-btn";
  fsBtn.setAttribute("aria-label", "Full screen");
  fsBtn.innerHTML = NF_ICONS.fullscreen;
  if (isAppleTouchDevice()) fsBtn.hidden = true;
  const fitBtn = document.createElement("button");
  fitBtn.type = "button";
  fitBtn.className = "nf-btn nf-fit-btn";
  fitBtn.hidden = !(isAppleTouchDevice() || window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const syncFitBtn = () => {
    const fill = shell.classList.contains("nf-player--fill");
    fitBtn.innerHTML = fill ? NF_ICONS.fitScreen : NF_ICONS.fillScreen;
    fitBtn.setAttribute("aria-label", fill ? "Fit to screen" : "Fill screen");
    fitBtn.title = fill ? "Fit to screen" : "Fill screen";
  };
  try {
    shell.classList.toggle("nf-player--fill", localStorage.getItem("cw-player-fit") === "fill");
  } catch (e) {
  }
  syncFitBtn();
  const rotateBtn = document.createElement("button");
  rotateBtn.type = "button";
  rotateBtn.className = "nf-btn nf-rotate-btn";
  rotateBtn.setAttribute("aria-label", "Rotate to landscape");
  rotateBtn.title = "Rotate";
  rotateBtn.innerHTML = NF_ICONS.rotate;
  rotateBtn.hidden = true;
  const turnHint = document.createElement("div");
  turnHint.className = "nf-turn-hint";
  turnHint.hidden = true;
  turnHint.innerHTML = `${NF_ICONS.rotate}<span>Turn your phone sideways for full screen</span>`;
  let turnHintDone = false;
  setTimeout(() => {
    turnHintDone = true;
    turnHint.hidden = true;
  }, 5e3);
  const speedWrap = document.createElement("div");
  speedWrap.className = "nf-speed-wrap";
  const speedBtn = document.createElement("button");
  speedBtn.type = "button";
  speedBtn.className = "nf-btn nf-speed-btn";
  speedBtn.setAttribute("aria-label", "Playback speed");
  speedBtn.setAttribute("aria-haspopup", "menu");
  speedBtn.setAttribute("aria-expanded", "false");
  speedBtn.textContent = "1×";
  const speedMenu = document.createElement("div");
  speedMenu.className = "nf-speed-menu";
  speedMenu.hidden = true;
  speedMenu.setAttribute("role", "menu");
  speedMenu.setAttribute("aria-label", "Playback speed");
  speedWrap.append(speedBtn, speedMenu);
  const qualityWrap = document.createElement("div");
  qualityWrap.className = "nf-speed-wrap nf-quality-wrap";
  qualityWrap.hidden = true;
  const qualityBtn = document.createElement("button");
  qualityBtn.type = "button";
  qualityBtn.className = "nf-btn nf-speed-btn nf-quality-btn";
  qualityBtn.setAttribute("aria-label", "Video quality");
  qualityBtn.setAttribute("aria-haspopup", "menu");
  qualityBtn.setAttribute("aria-expanded", "false");
  qualityBtn.textContent = "Auto";
  const qualityMenu = document.createElement("div");
  qualityMenu.className = "nf-speed-menu nf-quality-menu";
  qualityMenu.hidden = true;
  qualityMenu.setAttribute("role", "menu");
  qualityMenu.setAttribute("aria-label", "Video quality");
  qualityWrap.append(qualityBtn, qualityMenu);
  const seriesNav = !party && ((_a2 = opts.series) == null ? void 0 : _a2.group) ? opts.series : null;
  const nextEpBtn = document.createElement("button");
  nextEpBtn.type = "button";
  nextEpBtn.className = "nf-btn nf-next-ep-btn";
  nextEpBtn.setAttribute("aria-label", "Next episode");
  nextEpBtn.innerHTML = NF_ICONS.nextEpisode;
  nextEpBtn.hidden = !seriesNav || !opts.upNext || typeof opts.onEnded !== "function";
  if (opts.upNext) nextEpBtn.title = `Next: ${opts.upNext.code}`;
  const epWrap = document.createElement("div");
  epWrap.className = "nf-speed-wrap nf-ep-wrap";
  epWrap.hidden = !seriesNav || seriesNav.group.episodes.length < 2;
  const epBtn = document.createElement("button");
  epBtn.type = "button";
  epBtn.className = "nf-btn nf-ep-btn";
  epBtn.setAttribute("aria-label", "Episodes");
  epBtn.setAttribute("aria-haspopup", "menu");
  epBtn.setAttribute("aria-expanded", "false");
  epBtn.innerHTML = NF_ICONS.episodes;
  const epMenu = document.createElement("div");
  epMenu.className = "nf-speed-menu nf-ep-menu";
  epMenu.hidden = true;
  epMenu.setAttribute("role", "dialog");
  epMenu.setAttribute("aria-label", "Episodes");
  epWrap.append(epBtn);
  rightControls.append(nextEpBtn, epWrap, qualityWrap, speedWrap, audioSubBtn, fitBtn, rotateBtn, fsBtn);
  shell.append(turnHint);
  if (locked) {
    playBtn.hidden = true;
    rewindBtn.hidden = true;
    forwardBtn.hidden = true;
    speedWrap.hidden = true;
    progress.classList.add("is-locked");
    progress.removeAttribute("role");
    progress.tabIndex = -1;
    progress.setAttribute("aria-label", "Progress (controlled by the host)");
  }
  controls.append(leftControls, rightControls);
  bottom.append(progressWrap, controls);
  const centerPlayBtn = document.createElement("button");
  centerPlayBtn.type = "button";
  centerPlayBtn.className = "nf-btn nf-center-play";
  centerPlayBtn.setAttribute("aria-label", "Pause");
  centerPlayBtn.innerHTML = NF_ICONS.pause;
  centerPlayBtn.hidden = locked;
  overlay.append(top, centerPlayBtn, bottom, epMenu);
  const centerFlash = document.createElement("div");
  centerFlash.className = "nf-center-flash";
  centerFlash.setAttribute("aria-hidden", "true");
  const tapLayer = document.createElement("div");
  tapLayer.className = "nf-tap-layer";
  tapLayer.setAttribute("aria-hidden", "true");
  const subLayer = document.createElement("div");
  subLayer.className = "nf-subs";
  subLayer.setAttribute("aria-hidden", "true");
  const subBox = document.createElement("div");
  subBox.className = "nf-subs-box";
  subLayer.append(subBox);
  const panel = document.createElement("div");
  panel.className = "nf-track-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Audio and Subtitles");
  const panelInner = document.createElement("div");
  panelInner.className = "nf-track-panel-inner";
  const audioCol = document.createElement("div");
  audioCol.className = "nf-track-col";
  const audioHeading = document.createElement("h3");
  audioHeading.textContent = "Audio";
  const audioList = document.createElement("ul");
  audioList.className = "nf-track-list";
  audioList.setAttribute("role", "listbox");
  audioList.setAttribute("aria-label", "Audio");
  audioCol.append(audioHeading, audioList);
  const subCol = document.createElement("div");
  subCol.className = "nf-track-col";
  const subHeading = document.createElement("h3");
  subHeading.textContent = "Subtitles";
  const subList = document.createElement("ul");
  subList.className = "nf-track-list";
  subList.setAttribute("role", "listbox");
  subList.setAttribute("aria-label", "Subtitles");
  subCol.append(subHeading, subList);
  panelInner.append(audioCol, subCol);
  panel.append(panelInner);
  const skipInd = document.createElement("div");
  skipInd.className = "nf-skip-ind";
  skipInd.setAttribute("aria-hidden", "true");
  skipInd.innerHTML = '<div class="nf-skip-ind-inner"><span class="nf-skip-chevrons"><i></i><i></i><i></i></span><span class="nf-skip-label"></span></div>';
  const skipLabel = skipInd.querySelector(".nf-skip-label");
  if (party) shell.classList.add("nf-player--party");
  if (locked) shell.classList.add("nf-player--locked");
  const volHud = document.createElement("div");
  volHud.className = "nf-vol-hud";
  volHud.setAttribute("aria-hidden", "true");
  volHud.innerHTML = '<span class="nf-vol-hud-icon"></span><span class="nf-vol-hud-track"><i class="nf-vol-hud-fill"></i><span class="nf-vol-hud-knob"><i></i></span></span>';
  const holdBadge = document.createElement("div");
  holdBadge.className = "nf-hold-badge";
  holdBadge.setAttribute("aria-hidden", "true");
  holdBadge.innerHTML = '<span>2×</span><span class="nf-skip-chevrons"><i></i><i></i></span>';
  shell.append(v, tapLayer, subLayer, overlay, centerFlash, skipInd, holdBadge, volHud, panel);
  playerFsHost().append(shell);
  if (playerHandoverCssFs) {
    playerHandoverCssFs = false;
    enterCssFullscreen(shell);
  }
  document.body.classList.add("nf-player-open");
  let backTrap = false;
  let popClosing = false;
  let suppressPop = false;
  const armBack = () => {
    try {
      history.pushState({ cwPlayer: 1 }, "", `#watch=${item.id}`);
      backTrap = true;
    } catch (e) {
    }
  };
  if (playerHandover) {
    playerHandover = false;
    try {
      history.replaceState({ cwPlayer: 1 }, "", `#watch=${item.id}`);
      backTrap = true;
    } catch (e) {
    }
  } else {
    try {
      armBack();
    } catch (e) {
    }
  }
  let hls = null;
  let shakaPlayer = null;
  let hideTimer = 0;
  const CONTROLS_HIDE_MS = 4e3;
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
  let packageReloads = [];
  let currentMasterUrl = "";
  let stallTimer = 0;
  let hlsAttachGen = 0;
  const viewerId = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  let lastGoodTime = 0;
  let positionGuardAt = 0;
  let skipAnchor = 0;
  let skipAnchorAt = 0;
  let lastPointerType = "mouse";
  let tapTimer = 0;
  let lastTapAt = 0;
  let skipChainUntil = 0;
  let skipChainSide = 0;
  let skipQuietUntil = 0;
  let subtitleRun = 0;
  let subtitleOffset = null;
  let canAddSubtitles = false;
  let addingSubtitle = false;
  let autoSyncing = false;
  let autoSyncNote = "";
  let progressTimer = 0;
  let resumeFrom = 0;
  let seekPreviewTimer = 0;
  let seekSprite = null;
  let seekSpritePoll = 0;
  const blobUrls = [];
  let lastVolume = 1;
  try {
    const savedVol = Number(localStorage.getItem("cinewave-volume"));
    if (Number.isFinite(savedVol) && savedVol > 0 && savedVol <= 1) lastVolume = savedVol;
  } catch (e) {
  }
  v.volume = lastVolume;
  volumeSlider.value = String(lastVolume);
  const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  let playbackSpeed = 1;
  try {
    const savedSpeed = Number(localStorage.getItem("cinewave-speed"));
    if (!party && SPEED_OPTIONS.includes(savedSpeed)) playbackSpeed = savedSpeed;
  } catch (e) {
  }
  const formatSpeed = (rate) => `${Number(rate).toString()}×`;
  const applyPlaybackSpeed = () => {
    try {
      v.defaultPlaybackRate = playbackSpeed;
    } catch (e) {
    }
    try {
      v.playbackRate = playbackSpeed;
    } catch (e) {
    }
    speedBtn.textContent = formatSpeed(playbackSpeed);
    speedBtn.setAttribute("aria-label", `Playback speed ${formatSpeed(playbackSpeed)}`);
    speedBtn.classList.toggle("is-active", playbackSpeed !== 1);
  };
  const renderSpeedMenu = () => {
    speedMenu.replaceChildren();
    const heading = document.createElement("h4");
    heading.textContent = "Speed";
    speedMenu.append(heading);
    for (const rate of SPEED_OPTIONS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "nf-speed-item" + (rate === playbackSpeed ? " is-active" : "");
      b.setAttribute("role", "menuitemradio");
      b.setAttribute("aria-checked", rate === playbackSpeed ? "true" : "false");
      b.textContent = rate === 1 ? "Normal" : formatSpeed(rate);
      b.addEventListener("click", (e) => {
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
    speedBtn.setAttribute("aria-expanded", "true");
    shell.classList.remove("nf-controls-hidden");
    clearTimeout(hideTimer);
    const active = speedMenu.querySelector(".nf-speed-item.is-active");
    if (active) active.focus({ preventScroll: true });
  };
  const closeSpeedMenu = () => {
    if (speedMenu.hidden) return;
    speedMenu.hidden = true;
    speedBtn.setAttribute("aria-expanded", "false");
    showControls();
  };
  let epSeason = (_b2 = item.series) == null ? void 0 : _b2.season;
  let epOpenId = item.id;
  let epSeasonList = false;
  const EP_CHEVRON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>';
  const playFromPanel = (ep) => {
    closeEpMenu();
    if (ep.id === item.id) return;
    destroy({ handover: true });
    showPlayerToast(`Now playing: ${episodeCode(ep)}`, { ms: 4e3 });
    seriesNav.play(ep);
  };
  const renderEpMenu = () => {
    var _a3, _b3, _c3;
    if (!seriesNav) return;
    const group = seriesNav.group;
    const show = seriesInfoCache.get(group.key);
    const seasonName = (n) => {
      var _a4, _b4;
      const nm = (_b4 = (_a4 = show == null ? void 0 : show.seasons) == null ? void 0 : _a4[String(n)]) == null ? void 0 : _b4.name;
      return nm && !/^season\s+\d+$/i.test(nm) ? `Season ${n}: ${nm}` : `Season ${n}`;
    };
    epMenu.innerHTML = "";
    const head = document.createElement(group.seasons.length > 1 && !epSeasonList ? "button" : "div");
    head.className = "nf-ep-head";
    if (head.tagName === "BUTTON") {
      head.type = "button";
      head.setAttribute("aria-label", "All seasons");
      head.innerHTML = EP_CHEVRON;
      head.addEventListener("click", (e) => {
        e.stopPropagation();
        epSeasonList = true;
        renderEpMenu();
      });
    }
    const headLabel = document.createElement("span");
    headLabel.textContent = epSeasonList ? group.title : seasonName(epSeason);
    head.append(headLabel);
    const list = document.createElement("div");
    list.className = "nf-ep-list";
    epMenu.append(head, list);
    if (epSeasonList) {
      for (const n of group.seasons) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "nf-ep-season" + (n === epSeason ? " is-active" : "");
        const count = group.episodes.filter((e) => e.series.season === n).length;
        b.innerHTML = `<span>${escapeHtml(seasonName(n))}</span><small>${count} episode${count === 1 ? "" : "s"}</small>`;
        b.addEventListener("click", (e) => {
          var _a4;
          e.stopPropagation();
          epSeason = n;
          epSeasonList = false;
          const eps = group.episodes.filter((x) => x.series.season === n);
          epOpenId = (_a4 = eps.find((x) => x.id === item.id) || eps[0]) == null ? void 0 : _a4.id;
          renderEpMenu();
        });
        list.append(b);
      }
      (_a3 = list.querySelector(".is-active")) == null ? void 0 : _a3.focus({ preventScroll: true });
      return;
    }
    const meta = (_b3 = show == null ? void 0 : show.seasons) == null ? void 0 : _b3[String(epSeason)];
    for (const ep of group.episodes.filter((e) => e.series.season === epSeason)) {
      const tm = (_c3 = meta == null ? void 0 : meta.episodes) == null ? void 0 : _c3.find((x) => x.number === ep.series.episode);
      const current = ep.id === item.id;
      const open = ep.id === epOpenId;
      const name = (tm == null ? void 0 : tm.name) || `Episode ${ep.series.episode}`;
      const fraction = current ? totalDuration() > 0 ? mediaTime() / totalDuration() : 0 : watchedFraction(ep.id);
      const row = document.createElement("button");
      row.type = "button";
      row.className = "nf-ep-row" + (open ? " is-open" : "") + (current ? " is-current" : "");
      row.dataset.id = ep.id;
      row.setAttribute("aria-expanded", open ? "true" : "false");
      row.setAttribute("aria-label", open ? `Play ${episodeCode(ep)} ${name}` : `${episodeCode(ep)} ${name}`);
      const line = document.createElement("span");
      line.className = "nf-ep-line";
      const num = document.createElement("span");
      num.className = "nf-ep-num";
      num.textContent = String(ep.series.episode);
      const label = document.createElement("span");
      label.className = "nf-ep-name";
      label.textContent = name;
      line.append(num, label);
      if (fraction > 0) {
        const bar = document.createElement("i");
        bar.className = "nf-ep-bar";
        bar.style.setProperty("--f", `${Math.max(3, Math.round(Math.min(1, fraction) * 100))}%`);
        line.append(bar);
      }
      row.append(line);
      if (open) {
        const detail = document.createElement("span");
        detail.className = "nf-ep-detail";
        const still = document.createElement("span");
        still.className = "nf-ep-still";
        const simg = document.createElement("img");
        simg.alt = "";
        simg.decoding = "async";
        simg.src = (tm == null ? void 0 : tm.still) || `/thumb/${ep.id}`;
        simg.addEventListener("error", () => {
          if (simg.src.includes("image.tmdb.org")) simg.src = `/thumb/${ep.id}`;
          else simg.remove();
        });
        still.append(simg);
        if (!current) still.insertAdjacentHTML("beforeend", '<span class="nf-ep-play"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg></span>');
        const text = document.createElement("span");
        text.className = "nf-ep-text";
        const bits = [current ? "Now playing" : "", (tm == null ? void 0 : tm.runtimeLabel) || ""];
        if (!current && fraction >= 0.97) bits.push("Watched");
        const sub = document.createElement("small");
        sub.textContent = bits.filter(Boolean).join(" · ");
        const ov = document.createElement("span");
        ov.textContent = (tm == null ? void 0 : tm.overview) || "";
        if (sub.textContent) text.append(sub);
        text.append(ov);
        detail.append(still, text);
        row.append(detail);
      }
      row.addEventListener("click", (e) => {
        e.stopPropagation();
        if (ep.id === epOpenId) {
          playFromPanel(ep);
          return;
        }
        epOpenId = ep.id;
        const top2 = list.scrollTop;
        renderEpMenu();
        const fresh = epMenu.querySelector(".nf-ep-list");
        fresh.scrollTop = top2;
        const opened = fresh.querySelector(".nf-ep-row.is-open");
        if (opened) {
          opened.focus({ preventScroll: true });
          const over = opened.offsetTop + opened.offsetHeight - (fresh.scrollTop + fresh.clientHeight);
          if (over > 0) fresh.scrollTop += over;
          else if (opened.offsetTop < fresh.scrollTop) fresh.scrollTop = opened.offsetTop;
        }
      });
      list.append(row);
    }
  };
  const openEpMenu = () => {
    var _a3;
    epSeason = (_a3 = item.series) == null ? void 0 : _a3.season;
    epOpenId = item.id;
    epSeasonList = false;
    const centreOpenRow = () => {
      const list = epMenu.querySelector(".nf-ep-list");
      const open = list == null ? void 0 : list.querySelector(".nf-ep-row.is-open");
      if (!open) return;
      list.scrollTop = open.offsetTop - list.offsetTop - Math.max(0, (list.clientHeight - open.offsetHeight) / 2);
      open.focus({ preventScroll: true });
    };
    renderEpMenu();
    epMenu.hidden = false;
    const clear = bottom.offsetHeight + 6;
    epMenu.style.bottom = `${clear}px`;
    epMenu.style.maxHeight = `${Math.max(180, Math.min(600, overlay.clientHeight - clear - 12))}px`;
    epBtn.setAttribute("aria-expanded", "true");
    shell.classList.remove("nf-controls-hidden");
    clearTimeout(hideTimer);
    centreOpenRow();
    if (!seriesInfoCache.has(seriesNav.group.key)) {
      fetchSeriesInfo(seriesNav.group).then(() => {
        if (destroyed || epMenu.hidden) return;
        renderEpMenu();
        centreOpenRow();
      }).catch(() => {
      });
    }
  };
  const closeEpMenu = () => {
    if (epMenu.hidden) return;
    epMenu.hidden = true;
    epBtn.setAttribute("aria-expanded", "false");
    showControls();
  };
  const setPlaybackSpeed = (rate, { toast = true, persist = true, silent = false } = {}) => {
    var _a3;
    const next = SPEED_OPTIONS.includes(rate) ? rate : 1;
    playbackSpeed = next;
    if (persist && !party) {
      try {
        localStorage.setItem("cinewave-speed", String(next));
      } catch (e) {
      }
    }
    applyPlaybackSpeed();
    if (!speedMenu.hidden) renderSpeedMenu();
    if (toast) showPlayerToast(next === 1 ? "Normal speed" : `Speed ${formatSpeed(next)}`, { ms: 1600 });
    if (!silent) (_a3 = party == null ? void 0 : party.onIntent) == null ? void 0 : _a3.call(party, { type: "rate", rate: next, position: mediaTime() });
  };
  const stepPlaybackSpeed = (dir) => {
    if (locked) {
      lockedHint();
      return;
    }
    const i = SPEED_OPTIONS.indexOf(playbackSpeed);
    const j = Math.max(0, Math.min(SPEED_OPTIONS.length - 1, (i < 0 ? SPEED_OPTIONS.indexOf(1) : i) + dir));
    setPlaybackSpeed(SPEED_OPTIONS[j]);
    showControls();
  };
  v.addEventListener("loadedmetadata", applyPlaybackSpeed);
  applyPlaybackSpeed();
  let qualityPref = "auto";
  const QUALITY_CHOICES = ["1080p", "720p"];
  const qualityLabel2 = (track) => {
    const w = Number(track == null ? void 0 : track.width) || 0;
    const h = Number(track == null ? void 0 : track.height) || 0;
    if (w >= 3e3) return "4K";
    if (w >= 1800) return "1080p";
    if (w >= 1200) return "720p";
    if (w >= 800) return "480p";
    return h ? `${h}p` : "—";
  };
  const packageRungs = () => {
    if (!shakaPlayer || !usingPackage) return [];
    let tracks = [];
    try {
      tracks = shakaPlayer.getVariantTracks() || [];
    } catch (e) {
      return [];
    }
    const byLabel = /* @__PURE__ */ new Map();
    for (const t of tracks) {
      const label = qualityLabel2(t);
      if (!QUALITY_CHOICES.includes(label)) continue;
      if (!byLabel.has(label)) byLabel.set(label, { label, width: Number(t.width) || 0, height: Number(t.height) || 0 });
    }
    return [...byLabel.values()].sort((a, b) => b.width - a.width);
  };
  const activeRungLabel = () => {
    try {
      const t = ((shakaPlayer == null ? void 0 : shakaPlayer.getVariantTracks()) || []).find((x) => x.active);
      return t ? qualityLabel2(t) : "";
    } catch (e) {
      return "";
    }
  };
  const refreshQualityUi = () => {
    const rungs = packageRungs();
    const show = rungs.length > 0;
    qualityWrap.hidden = !show;
    if (!show) {
      qualityMenu.hidden = true;
      return;
    }
    const manual = qualityPref !== "auto" && rungs.some((r) => r.label === qualityPref);
    qualityBtn.textContent = manual ? qualityPref : "Auto";
    qualityBtn.setAttribute("aria-label", `Video quality ${qualityBtn.textContent}`);
    qualityBtn.classList.toggle("is-active", manual);
    if (!qualityMenu.hidden) renderQualityMenu();
  };
  const applyQuality = () => {
    if (!shakaPlayer || !usingPackage) return;
    const rungs = packageRungs();
    try {
      if (qualityPref === "auto" || !rungs.some((r) => r.label === qualityPref)) {
        shakaPlayer.configure({ abr: { enabled: true } });
      } else {
        const tracks = shakaPlayer.getVariantTracks() || [];
        const active = tracks.find((t) => t.active) || null;
        const sameAudio = (t) => !active || t.language === active.language && (t.audioId == null || active.audioId == null || t.audioId === active.audioId);
        const pick = tracks.find((t) => qualityLabel2(t) === qualityPref && sameAudio(t)) || tracks.find((t) => qualityLabel2(t) === qualityPref);
        if (pick) {
          shakaPlayer.configure({ abr: { enabled: false } });
          shakaPlayer.selectVariantTrack(
            pick,
            /* clearBuffer= */
            true,
            /* safeMargin= */
            0
          );
        }
      }
    } catch (err) {
      console.warn("Quality switch failed", err);
    }
    refreshQualityUi();
  };
  const renderQualityMenu = () => {
    qualityMenu.replaceChildren();
    const heading = document.createElement("h4");
    heading.textContent = "Quality";
    qualityMenu.append(heading);
    const rungs = packageRungs();
    const options = ["auto", ...rungs.map((r) => r.label)];
    for (const opt of options) {
      const isActive = opt === qualityPref || opt === "auto" && !rungs.some((r) => r.label === qualityPref);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "nf-speed-item" + (isActive ? " is-active" : "");
      b.setAttribute("role", "menuitemradio");
      b.setAttribute("aria-checked", isActive ? "true" : "false");
      b.textContent = opt === "auto" ? "Auto" : opt;
      b.addEventListener("click", (e) => {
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
    qualityBtn.setAttribute("aria-expanded", "true");
    shell.classList.remove("nf-controls-hidden");
    clearTimeout(hideTimer);
  };
  const closeQualityMenu = () => {
    if (qualityMenu.hidden) return;
    qualityMenu.hidden = true;
    qualityBtn.setAttribute("aria-expanded", "false");
    showControls();
  };
  const setQuality = (opt) => {
    qualityPref = opt === "auto" ? "auto" : String(opt);
    applyQuality();
    showPlayerToast(qualityPref === "auto" ? "Quality: Auto" : `Quality: ${qualityPref}`, { ms: 1600 });
  };
  const requestHlsSession = (audioIndex = 0, startSec = 0) => __async(null, null, function* () {
    const a = Math.max(0, Number(audioIndex) || 0);
    const s = Math.max(0, Math.floor(Number(startSec) || 0));
    const r = yield fetch(`/hls/${item.id}/session?audio=${a}&start=${s}&v=${viewerId}`);
    const data = yield r.json().catch(() => ({}));
    if (!r.ok || !(data == null ? void 0 : data.playlist)) {
      const err = new Error((data == null ? void 0 : data.error) || `Stream unavailable (${r.status})`);
      err.busy = Boolean(data == null ? void 0 : data.busy);
      err.encoding = Boolean(data == null ? void 0 : data.encoding);
      err.status = r.status;
      throw err;
    }
    return data;
  });
  const subtitleUrl = (subIndex) => {
    const track = trackInfo.subtitles.find((t) => t.index === subIndex);
    if (track == null ? void 0 : track.url) return track.url;
    return legacySubtitleUrl(subIndex);
  };
  const legacySubtitleUrl = (subIndex) => usingPackage ? `/packages/${item.id}/sub${subIndex}.vtt` : `/hls/${item.id}/sub${subIndex}.vtt`;
  const mediaTime = () => streamOffset + (v.currentTime || 0);
  const autoPlay = () => {
    if ((party == null ? void 0 : party.holdPlayback) && party.holdPlayback()) {
      try {
        v.pause();
      } catch (e) {
      }
      return;
    }
    const p = v.play();
    if (p && typeof p.catch === "function") {
      p.catch((err) => {
        if (destroyed) return;
        if ((party == null ? void 0 : party.onAutoplayBlocked) && err && (err.name === "NotAllowedError" || /gesture|interact/i.test(String(err.message || "")))) {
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
      try {
        shakaPlayer.destroy();
      } catch (e) {
      }
      shakaPlayer = null;
    }
  };
  const stopHls = (notifyServer = true) => {
    stopShaka();
    if (hls) {
      try {
        hls.destroy();
      } catch (e) {
      }
      hls = null;
    }
    if (notifyServer && usingHls && !usingPackage) {
      fetch(`/hls/${item.id}/stop?v=${viewerId}`, { method: "POST", keepalive: true }).catch(() => {
      });
    }
  };
  const clearTextTracks = () => {
    subtitleOffset = null;
    Array.from(v.querySelectorAll("track")).forEach((el) => el.remove());
    while (blobUrls.length) {
      try {
        URL.revokeObjectURL(blobUrls.pop());
      } catch (e) {
      }
    }
    try {
      Array.from(v.textTracks || []).forEach((t) => {
        t.mode = "disabled";
      });
    } catch (e) {
    }
    detachCueTrack();
  };
  const SUB_SCALE_KEY = "cinewave.subScale";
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
    shell.style.setProperty("--nf-sub-scale", String(subScale));
  };
  applySubScale();
  const SUB_LIFT_KEY = "cinewave.subLift";
  const SUB_LIFT_MAX = 75;
  const SUB_LIFT_STEP = 5;
  const readSubLift = () => {
    const n = Number(localStorage.getItem(SUB_LIFT_KEY));
    if (!Number.isFinite(n)) return 0;
    return Math.min(SUB_LIFT_MAX, Math.max(0, n));
  };
  let subLift = readSubLift();
  const applySubLift = () => {
    shell.style.setProperty("--nf-sub-lift", `${subLift}vh`);
  };
  applySubLift();
  const setSubLift = (next, { save = true } = {}) => {
    subLift = Math.min(SUB_LIFT_MAX, Math.max(0, Math.round(next * 10) / 10));
    applySubLift();
    if (save) {
      try {
        localStorage.setItem(SUB_LIFT_KEY, String(subLift));
      } catch (e) {
      }
    }
  };
  let subDrag = null;
  subBox.addEventListener("pointerdown", (e) => {
    if (!subLayer.classList.contains("is-on")) return;
    subDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, lift: subLift };
    subLayer.classList.add("is-dragging");
    try {
      subBox.setPointerCapture(e.pointerId);
    } catch (e2) {
    }
    e.preventDefault();
    e.stopPropagation();
  });
  subBox.addEventListener("pointermove", (e) => {
    if (!subDrag || e.pointerId !== subDrag.id) return;
    const vh = (window.innerHeight || 1) / 100;
    const moved = shell.classList.contains("nf-player--rotated") ? e.clientX - subDrag.x : subDrag.y - e.clientY;
    setSubLift(subDrag.lift + moved / vh, { save: false });
  });
  const endSubDrag = (e) => {
    if (!subDrag || e.pointerId !== subDrag.id) return;
    subDrag = null;
    subLayer.classList.remove("is-dragging");
    setSubLift(subLift);
  };
  subBox.addEventListener("pointerup", endSubDrag);
  subBox.addEventListener("pointercancel", endSubDrag);
  let cueTrack = null;
  const paintCues = () => {
    subBox.textContent = "";
    const cues = cueTrack && cueTrack.mode !== "disabled" ? cueTrack.activeCues : null;
    if (!cues || !cues.length) {
      subLayer.classList.remove("is-on");
      return;
    }
    for (let i = 0; i < cues.length; i++) {
      const line = document.createElement("div");
      line.className = "nf-subs-line";
      try {
        line.append(cues[i].getCueAsHTML());
      } catch (e) {
        line.textContent = cues[i].text || "";
      }
      subBox.append(line);
    }
    subLayer.classList.add("is-on");
  };
  const detachCueTrack = () => {
    if (cueTrack) cueTrack.removeEventListener("cuechange", paintCues);
    cueTrack = null;
    paintCues();
  };
  const applySubtitleSelection = () => {
    detachCueTrack();
    Array.from(v.querySelectorAll("track")).forEach((el) => {
      const idx = Number(el.dataset.subIndex);
      const textTrack = el.track;
      if (!textTrack) return;
      textTrack.mode = "hidden";
      if (selectedSub >= 0 && idx === selectedSub) {
        cueTrack = textTrack;
        textTrack.addEventListener("cuechange", paintCues);
      }
    });
    paintCues();
  };
  const setSubScale = (delta) => {
    const next = Math.round((subScale + delta) * 100) / 100;
    subScale = Math.min(SUB_SCALE_MAX, Math.max(SUB_SCALE_MIN, next));
    applySubScale();
    try {
      localStorage.setItem(SUB_SCALE_KEY, String(subScale));
    } catch (e) {
    }
  };
  const shiftVttTimestamp = (stamp, offsetSec) => {
    const m = String(stamp).trim().match(/(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})/);
    if (!m) return stamp;
    const total = Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1e3 - offsetSec;
    const t = Math.max(0, total);
    const h = Math.floor(t / 3600);
    const min = Math.floor(t % 3600 / 60);
    const sec = Math.floor(t % 60);
    const ms = Math.round((t - Math.floor(t)) * 1e3);
    const pad = (n, w = 2) => String(n).padStart(w, "0");
    return `${pad(h)}:${pad(min)}:${pad(sec)}.${pad(ms, 3)}`;
  };
  const VTT_TIMING = /(\d{2}:\d{2}:\d{2}\.\d{3}|\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}\.\d{3}|\d{2}:\d{2}\.\d{3})(.*)/;
  const parseVttStamp = (stamp) => {
    const m = String(stamp).trim().match(/(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})/);
    if (!m) return null;
    return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1e3;
  };
  const shiftVttText = (text, offsetSec) => {
    if (!offsetSec) return text;
    const blocks = String(text).replace(/\r\n/g, "\n").split(/\n{2,}/);
    const out = [];
    blocks.forEach((block) => {
      if (!block.trim()) return;
      const lines = block.split("\n");
      const idx = lines.findIndex((line) => VTT_TIMING.test(line));
      if (idx < 0) {
        out.push(block);
        return;
      }
      const m = lines[idx].match(VTT_TIMING);
      const start = parseVttStamp(m[1]);
      const end = parseVttStamp(m[2]);
      if (start === null || end === null) return;
      if (end - offsetSec <= 0) return;
      lines[idx] = `${shiftVttTimestamp(m[1], offsetSec)} --> ${shiftVttTimestamp(m[2], offsetSec)}${m[3] || ""}`;
      out.push(lines.join("\n"));
    });
    return `${out.join("\n\n")}
`;
  };
  const ensureSubtitleTracks = () => __async(null, null, function* () {
    if (!trackInfo.subtitles.length) return;
    const offset = usingPackage ? 0 : streamOffset;
    const cacheKey = `${offset}|${trackInfo.subtitles.map((t) => `${t.index}:${t.offsetSec || 0}:${t.url || ""}`).join(",")}`;
    if (subtitleOffset === cacheKey && v.querySelectorAll("track").length === trackInfo.subtitles.length) {
      applySubtitleSelection();
      return;
    }
    const run = ++subtitleRun;
    const pending = [];
    const built = yield Promise.all(trackInfo.subtitles.map((sub) => __async(null, null, function* () {
      const track = document.createElement("track");
      track.kind = "subtitles";
      track.label = sub.label || `Subtitle ${sub.index + 1}`;
      track.srclang = (sub.language || "und").slice(0, 8);
      track.dataset.subIndex = String(sub.index);
      track.default = false;
      try {
        const res = yield fetch(subtitleUrl(sub.index));
        if (!res.ok) throw new Error("vtt missing");
        const raw = yield res.text();
        const tuned = offset - (Number(sub.offsetSec) || 0);
        const blobUrl = URL.createObjectURL(
          new Blob([shiftVttText(raw, tuned)], { type: "text/vtt" })
        );
        pending.push(blobUrl);
        track.src = blobUrl;
      } catch (e) {
        track.src = subtitleUrl(sub.index);
      }
      return track;
    })));
    if (run !== subtitleRun || destroyed) {
      pending.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch (e) {
        }
      });
      return;
    }
    clearTextTracks();
    pending.forEach((u) => blobUrls.push(u));
    built.forEach((track) => v.append(track));
    subtitleOffset = cacheKey;
    applySubtitleSelection();
  });
  const syncPlayIcon = () => {
    const paused = v.paused;
    playBtn.innerHTML = paused ? NF_ICONS.play : NF_ICONS.pause;
    playBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
    centerPlayBtn.innerHTML = playBtn.innerHTML;
    centerPlayBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
  };
  const syncMuteIcon = () => {
    const muted = v.muted || v.volume === 0;
    const vol = muted ? 0 : v.volume;
    muteBtn.innerHTML = muted || vol === 0 ? NF_ICONS.volumeMute : vol < 0.45 ? NF_ICONS.volumeLow : NF_ICONS.volumeHigh;
    muteBtn.setAttribute("aria-label", muted || vol === 0 ? "Unmute" : "Mute");
    volumeSlider.value = String(muted ? 0 : v.volume);
  };
  const persistVolume = () => {
    try {
      localStorage.setItem("cinewave-volume", String(lastVolume > 0 ? lastVolume : v.volume || 1));
    } catch (e) {
    }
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
  let volHudIcon = "";
  const flashVolume = () => {
    const vol = v.muted ? 0 : v.volume;
    const icon = vol === 0 ? "volumeMute" : vol < 0.45 ? "volumeLow" : "volumeHigh";
    if (icon !== volHudIcon) {
      volHudIcon = icon;
      volHud.firstElementChild.innerHTML = NF_ICONS[icon];
    }
    volHud.style.setProperty("--v", vol.toFixed(3));
    volHud.classList.add("is-on");
    clearTimeout(volHudTimer);
    volHudTimer = setTimeout(() => volHud.classList.remove("is-on"), 1400);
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
    if (!centerPlayBtn.hidden) return;
    centerFlash.innerHTML = pausedAfter ? NF_ICONS.pause : NF_ICONS.play;
    centerFlash.classList.remove("is-on");
    void centerFlash.offsetWidth;
    centerFlash.classList.add("is-on");
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => centerFlash.classList.remove("is-on"), 520);
  };
  let lockedHintAt = 0;
  const lockedHint = () => {
    if (Date.now() - lockedHintAt < 2500) return;
    lockedHintAt = Date.now();
    showPlayerToast("The host controls playback", { ms: 1800 });
  };
  const togglePlayPause = (withFlash = false) => {
    var _a3, _b3;
    if (locked) {
      lockedHint();
      showControls();
      return;
    }
    if (v.paused) {
      v.play().catch(() => {
      });
      if (withFlash) flashCenterIcon(false);
      (_a3 = party == null ? void 0 : party.onIntent) == null ? void 0 : _a3.call(party, { type: "play", position: mediaTime() });
    } else {
      v.pause();
      if (withFlash) flashCenterIcon(true);
      (_b3 = party == null ? void 0 : party.onIntent) == null ? void 0 : _b3.call(party, { type: "pause", position: mediaTime() });
    }
    showControls();
  };
  const mediaKey = (action) => {
    if (destroyed) return;
    if (action === "toggle") action = v.paused ? "play" : "pause";
    if (action === "play" || action === "pause") {
      if (action === "play" === !v.paused) return;
      togglePlayPause(true);
    } else if (action === "forward") skipBy(10);
    else if (action === "rewind") skipBy(-10);
  };
  const nativeMedia = window.CinewaveApp && typeof window.CinewaveApp.mediaState === "function" ? window.CinewaveApp : null;
  const syncMediaKeys = () => {
    if (destroyed) return;
    if (nativeMedia) {
      try {
        nativeMedia.mediaState(v.paused ? "paused" : "playing", title);
      } catch (e) {
      }
    }
    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.playbackState = v.paused ? "paused" : "playing";
      } catch (e) {
      }
    }
  };
  const MEDIA_ACTIONS = [
    ["play", () => mediaKey("play")],
    ["pause", () => mediaKey("pause")],
    ["stop", () => mediaKey("pause")],
    ["seekbackward", () => mediaKey("rewind")],
    ["seekforward", () => mediaKey("forward")]
  ];
  const setupMediaKeys = () => {
    window.__cinewaveMediaKey = mediaKey;
    if (!("mediaSession" in navigator)) return;
    mediaSessionOwner = mediaKey;
    try {
      if (typeof window.MediaMetadata === "function") {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title,
          artist: "Cinewave",
          artwork: [{ src: new URL(`/thumb/${item.id}`, location.href).href }]
        });
      }
    } catch (e) {
    }
    for (const [action, fn] of MEDIA_ACTIONS) {
      try {
        navigator.mediaSession.setActionHandler(action, fn);
      } catch (e) {
      }
    }
  };
  const teardownMediaKeys = () => {
    if (window.__cinewaveMediaKey === mediaKey) {
      delete window.__cinewaveMediaKey;
      if (nativeMedia) {
        try {
          nativeMedia.mediaState("none", "");
        } catch (e) {
        }
      }
    }
    if (!("mediaSession" in navigator) || mediaSessionOwner !== mediaKey) return;
    mediaSessionOwner = null;
    for (const [action] of MEDIA_ACTIONS) {
      try {
        navigator.mediaSession.setActionHandler(action, null);
      } catch (e) {
      }
    }
    try {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
    } catch (e) {
    }
  };
  const syncFsIcon = () => {
    const fs = isFsActive(shell, v);
    fsBtn.innerHTML = fs ? NF_ICONS.exitFs : NF_ICONS.fullscreen;
    fsBtn.setAttribute("aria-label", fs ? "Exit full screen" : "Full screen");
  };
  syncFsIcon();
  const touchDevice = isAppleTouchDevice() || Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  let videoShape = item.source === "folder" || item.series ? "landscape" : null;
  const viewportPortrait = () => {
    const vv = window.visualViewport;
    return (vv ? vv.height : window.innerHeight) > (vv ? vv.width : window.innerWidth);
  };
  const isRotated = () => shell.classList.contains("nf-player--rotated");
  const apple = isAppleTouchDevice();
  let manualTurn = false;
  const syncOrientation = () => {
    if (destroyed || !touchDevice) return;
    const landscapeFilm = videoShape === "landscape" && viewportPortrait() && !v.webkitDisplayingFullscreen;
    const want = landscapeFilm && (!apple || manualTurn);
    if (want !== isRotated()) shell.classList.toggle("nf-player--rotated", want);
    rotateBtn.hidden = !apple || !landscapeFilm;
    rotateBtn.setAttribute("aria-pressed", String(want));
    turnHint.hidden = !apple || !landscapeFilm || want || turnHintDone;
    syncMobileViewport(shell);
  };
  rotateBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    manualTurn = !manualTurn;
    turnHintDone = true;
    syncOrientation();
    showControls();
  });
  v.addEventListener("loadedmetadata", () => {
    if (!v.videoWidth || !v.videoHeight) return;
    videoShape = v.videoHeight > v.videoWidth ? "portrait" : "landscape";
    syncOrientation();
  });
  const ratioAlong = (el, p) => {
    const rect = el.getBoundingClientRect();
    if (p.clientX == null || rect.width <= 0 || rect.height <= 0) return 0.5;
    const r = isRotated() ? (p.clientY - rect.top) / rect.height : (p.clientX - rect.left) / rect.width;
    return Math.min(1, Math.max(0, r));
  };
  const phone = touchDevice && Math.min(screen.width || 0, screen.height || 0) > 0 && Math.min(screen.width, screen.height) <= 600;
  const realFs = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement || v.webkitDisplayingFullscreen);
  let autoFs = false;
  let wasRealFs = false;
  let fsByButton = false;
  const wantAutoFs = () => phone && !isAppleTouchDevice() && !destroyed && videoShape !== "portrait" && videoShape !== null;
  const tryAutoFullscreen = () => {
    if (!wantAutoFs() || realFs()) return;
    enterFullscreen(shell, v).then((mode) => {
      if (mode === "native" || mode === "ios-video") autoFs = true;
      syncFsIcon();
    }).catch(() => {
    });
  };
  const onFsChange = () => {
    syncFsIcon();
    const nowFs = realFs();
    if (isFsActive(shell, v)) {
      if (videoShape !== "portrait") lockLandscapeOrientation();
      ensurePlaying(v);
    } else {
      unlockOrientation();
    }
    if (wasRealFs && !nowFs && autoFs && !fsByButton && !destroyed && document.visibilityState === "visible") {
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
    var _a3;
    if (seeking) return;
    const dur = totalDuration();
    const cur = Math.min(mediaTime(), dur || mediaTime());
    const pct = dur > 0 ? Math.min(100, cur / dur * 100) : 0;
    playedBar.style.width = `${pct}%`;
    knob.style.left = `${pct}%`;
    progress.setAttribute("aria-valuenow", String(Math.round(pct)));
    currentEl.textContent = formatPlayerTime(cur);
    durationEl.textContent = formatPlayerTime(dur);
    if (((_a3 = v.buffered) == null ? void 0 : _a3.length) && dur > 0) {
      try {
        const end = streamOffset + v.buffered.end(v.buffered.length - 1);
        bufferedBar.style.width = `${Math.min(100, end / dur * 100)}%`;
      } catch (e) {
      }
    }
  };
  let controlsShownAt = 0;
  const showControls = () => {
    if (shell.classList.contains("nf-controls-hidden")) controlsShownAt = Date.now();
    shell.classList.remove("nf-controls-hidden");
    clearTimeout(hideTimer);
    if (!v.paused && panel.hidden && speedMenu.hidden && qualityMenu.hidden && epMenu.hidden && !hoveringProgress && !seeking) {
      hideTimer = setTimeout(() => {
        if (!panel.hidden || !speedMenu.hidden || !qualityMenu.hidden || !epMenu.hidden || hoveringProgress || seeking || v.paused) return;
        shell.classList.add("nf-controls-hidden");
      }, CONTROLS_HIDE_MS);
    }
  };
  const closePanel = () => {
    panel.hidden = true;
    audioSubBtn.setAttribute("aria-expanded", "false");
    showControls();
  };
  const MAX_BACKWARD_DRIFT = 10;
  const restorePosition = (target) => {
    const rel = target - streamOffset;
    if (rel >= 0 && Number.isFinite(v.duration) && rel <= v.duration + 1) {
      try {
        v.currentTime = rel;
        return;
      } catch (e) {
      }
    }
    seekToMediaTime(target, { silent: true });
  };
  const SKIP_CHAIN_MS = 900;
  let skipIndTimer = 0;
  let skipAccum = 0;
  let skipAccumDir = 0;
  let skipAccumAt = 0;
  const showSkipIndicator = (delta) => {
    const now = Date.now();
    const dir = delta > 0 ? 1 : -1;
    skipAccum = now - skipAccumAt < SKIP_CHAIN_MS && skipAccumDir === dir ? skipAccum + Math.abs(delta) : Math.abs(delta);
    skipAccumDir = dir;
    skipAccumAt = now;
    skipLabel.textContent = `${skipAccum} second${skipAccum === 1 ? "" : "s"}`;
    skipInd.classList.remove("is-on", "is-left", "is-right");
    void skipInd.offsetWidth;
    skipInd.classList.add(dir > 0 ? "is-right" : "is-left", "is-on");
    clearTimeout(skipIndTimer);
    skipIndTimer = setTimeout(() => skipInd.classList.remove("is-on"), 720);
  };
  const skipBy = (delta) => {
    if (locked) {
      lockedHint();
      return;
    }
    const now = Date.now();
    const base = now - skipAnchorAt < SKIP_CHAIN_MS ? skipAnchor : mediaTime();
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
    if (beacon && navigator.sendBeacon) {
      try {
        navigator.sendBeacon(progressUrl, new Blob([payload], { type: "application/json" }));
        return;
      } catch (e) {
      }
    }
    fetch(progressUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true
    }).catch(() => {
    });
  };
  const loadResumePoint = () => __async(null, null, function* () {
    const none = { position: 0, audio: null, subtitle: null };
    try {
      const res = yield fetch(progressUrl);
      if (!res.ok) return none;
      const data = yield res.json();
      return {
        position: Math.max(0, Number(data == null ? void 0 : data.position) || 0),
        audio: Number.isFinite(Number(data == null ? void 0 : data.audio)) && (data == null ? void 0 : data.audio) !== null ? Number(data.audio) : null,
        subtitle: Number.isFinite(Number(data == null ? void 0 : data.subtitle)) && (data == null ? void 0 : data.subtitle) !== null ? Number(data.subtitle) : null
      };
    } catch (e) {
      return none;
    }
  });
  const savePrefs = ({ audioLang = false, subLang = false } = {}) => {
    var _a3, _b3;
    const body = { audio: selectedAudio, subtitle: selectedSub };
    if (audioLang) {
      const lang = (_a3 = trackInfo.audio.find((t) => t.index === selectedAudio)) == null ? void 0 : _a3.language;
      if (lang) body.audioLang = lang;
    }
    if (subLang) {
      const lang = selectedSub < 0 ? "off" : (_b3 = trackInfo.subtitles.find((t) => t.index === selectedSub)) == null ? void 0 : _b3.language;
      if (lang) body.subLang = lang;
    }
    fetch(progressUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true
    }).catch(() => {
    });
  };
  const controlsVisible = () => !shell.classList.contains("nf-controls-hidden");
  const hideControlsNow = () => {
    clearTimeout(hideTimer);
    shell.classList.add("nf-controls-hidden");
  };
  const openPanel = () => {
    panel.hidden = false;
    audioSubBtn.setAttribute("aria-expanded", "true");
    shell.classList.remove("nf-controls-hidden");
    clearTimeout(hideTimer);
  };
  const makeTrackItem = (label, active, onPick) => {
    const li = document.createElement("li");
    li.className = "nf-track-item" + (active ? " is-active" : "");
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", active ? "true" : "false");
    li.tabIndex = 0;
    const check = document.createElement("span");
    check.className = "nf-track-check";
    check.setAttribute("aria-hidden", "true");
    check.textContent = "✓";
    const text = document.createElement("span");
    text.textContent = label;
    li.append(check, text);
    const activate = (e) => {
      e.preventDefault();
      e.stopPropagation();
      onPick();
    };
    li.addEventListener("click", activate);
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") activate(e);
    });
    return li;
  };
  const rebuildTrackLists = () => {
    audioList.innerHTML = "";
    subList.innerHTML = "";
    const audioOptions = trackInfo.audio.length ? trackInfo.audio.map((t) => ({ id: t.index, name: t.label })) : [{ id: 0, name: "Default" }];
    const subOptions = [{ id: -1, name: "Off" }].concat(
      trackInfo.subtitles.map((t) => ({ id: t.index, name: t.label }))
    );
    audioSubBtn.hidden = false;
    audioOptions.forEach((opt) => {
      const active = opt.id === selectedAudio;
      audioList.append(makeTrackItem(opt.name, active, () => {
        if (locked) {
          lockedHint();
          return;
        }
        if (opt.id === selectedAudio) return;
        switchAudioTrack(opt.id);
      }));
    });
    subOptions.forEach((opt) => {
      const active = opt.id === selectedSub;
      subList.append(makeTrackItem(opt.name, active, () => {
        if (locked) {
          lockedHint();
          return;
        }
        if (opt.id === selectedSub) return;
        applySubtitle(opt.id);
      }));
    });
    if (selectedSub >= 0) {
      const sizeRow = document.createElement("li");
      sizeRow.className = "nf-track-item nf-sub-sync";
      const sizeLabel = document.createElement("span");
      sizeLabel.className = "nf-sub-sync-label";
      sizeLabel.textContent = `Size ${Math.round(subScale * 100)}%`;
      const mkSize = (text, delta, title2) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "nf-sub-sync-btn";
        b.textContent = text;
        b.title = title2;
        b.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          setSubScale(delta);
          sizeLabel.textContent = `Size ${Math.round(subScale * 100)}%`;
        });
        return b;
      };
      sizeRow.append(
        mkSize("A−", -SUB_SCALE_STEP, "Smaller subtitles"),
        sizeLabel,
        mkSize("A+", SUB_SCALE_STEP, "Larger subtitles")
      );
      subList.append(sizeRow);
      const liftRow = document.createElement("li");
      liftRow.className = "nf-track-item nf-sub-sync";
      const liftLabel = document.createElement("span");
      liftLabel.className = "nf-sub-sync-label";
      const liftText = () => subLift <= 0 ? "Position: bottom" : `Position +${Math.round(subLift)}%`;
      liftLabel.textContent = liftText();
      liftLabel.title = "You can also drag the subtitles on screen";
      const mkLift = (text, delta, title2) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "nf-sub-sync-btn";
        b.textContent = text;
        b.title = title2;
        b.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          setSubLift(subLift + delta);
          liftLabel.textContent = liftText();
        });
        return b;
      };
      liftRow.append(
        mkLift("▼", -SUB_LIFT_STEP, "Move subtitles down"),
        liftLabel,
        mkLift("▲", SUB_LIFT_STEP, "Move subtitles up")
      );
      subList.append(liftRow);
    }
    const current = trackInfo.subtitles.find((t) => t.index === selectedSub);
    if (current == null ? void 0 : current.external) {
      const off = Number(current.offsetSec) || 0;
      const row = document.createElement("li");
      row.className = "nf-track-item nf-sub-sync";
      const label = document.createElement("span");
      label.className = "nf-sub-sync-label";
      label.textContent = `Sync ${off > 0 ? "+" : ""}${off.toFixed(1)}s`;
      const mk = (text, delta, title2) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "nf-sub-sync-btn";
        b.textContent = text;
        b.title = title2;
        b.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          nudgeSubtitle(current, delta);
        });
        return b;
      };
      row.append(
        mk("−0.5s", -0.5, "Show subtitles earlier"),
        label,
        mk("+0.5s", 0.5, "Show subtitles later")
      );
      subList.append(row);
    }
    if (current && selectedSub >= 0) {
      const auto = document.createElement("li");
      auto.className = "nf-track-item nf-sub-auto";
      const autoBtn = document.createElement("button");
      autoBtn.type = "button";
      autoBtn.className = "nf-sub-auto-btn";
      autoBtn.textContent = autoSyncing ? "Listening to the film…" : "Auto-sync";
      autoBtn.disabled = autoSyncing;
      autoBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!autoSyncing) autoSyncSubtitle(current);
      });
      auto.append(autoBtn);
      subList.append(auto);
      if (autoSyncNote) {
        const note = document.createElement("li");
        note.className = "nf-sub-note";
        note.textContent = autoSyncNote;
        subList.append(note);
      }
    }
    if (canAddSubtitles) {
      const anyAdded = trackInfo.subtitles.some((t) => t.external);
      const row = makeTrackItem(
        addingSubtitle ? "Getting and syncing English subtitle…" : anyAdded ? "+ Try a different subtitle" : "+ Add English subtitle",
        false,
        () => {
          if (!addingSubtitle) addEnglishSubtitle({ retry: anyAdded });
        }
      );
      row.classList.add("nf-track-add");
      if (addingSubtitle) row.classList.add("is-busy");
      subList.append(row);
    }
  };
  const autoSyncSubtitle = (track) => __async(null, null, function* () {
    autoSyncing = true;
    autoSyncNote = "";
    rebuildTrackLists();
    try {
      const res = yield fetch(`/api/media/${item.id}/subtitles/${track.index}/autosync`, { method: "POST" });
      const body = yield res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Auto-sync failed.");
      if (!body.ok) {
        autoSyncNote = body.reason || "Could not work out the timing for this subtitle.";
        showPlayerToast("Could not auto-sync this subtitle", { ms: 2200 });
        return;
      }
      if (body.track) {
        track.url = body.track.url;
        track.offsetSec = Number(body.track.offsetSec) || 0;
        track.synced = true;
      } else if (Number.isFinite(body.offsetSec)) {
        track.offsetSec = body.offsetSec;
      }
      subtitleOffset = null;
      yield ensureSubtitleTracks();
      applySubtitleSelection();
      autoSyncNote = "Every line re-timed to the film’s dialogue. Nudge if anything is still off.";
      showPlayerToast("Subtitles synced to the film", { ms: 1800 });
    } catch (err) {
      autoSyncNote = err.message || "Auto-sync failed.";
    } finally {
      autoSyncing = false;
      rebuildTrackLists();
    }
  });
  const nudgeSubtitle = (track, delta) => __async(null, null, function* () {
    const next = Math.round(((Number(track.offsetSec) || 0) + delta) * 10) / 10;
    track.offsetSec = next;
    rebuildTrackLists();
    subtitleOffset = null;
    yield ensureSubtitleTracks();
    applySubtitleSelection();
    showPlayerToast(`Subtitle sync ${next > 0 ? "+" : ""}${next.toFixed(1)}s`, { ms: 1200 });
    fetch(`/api/media/${item.id}/subtitles/${track.index}/offset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ offsetSec: next })
    }).catch(() => {
    });
  });
  const addEnglishSubtitle = (..._0) => __async(null, [..._0], function* ({ retry = false } = {}) {
    addingSubtitle = true;
    rebuildTrackLists();
    try {
      const res = yield fetch(
        `/api/media/${item.id}/subtitles/fetch${retry ? "?retry=1" : ""}`,
        { method: "POST" }
      );
      const body = yield res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Could not add a subtitle.");
      const track = body.track;
      if (track && body.replacedOthers) {
        trackInfo.subtitles = trackInfo.subtitles.filter((t) => !t.external || t.index === track.index);
      }
      if (track && !trackInfo.subtitles.some((t) => t.index === track.index)) {
        trackInfo.subtitles = [...trackInfo.subtitles, track];
      }
      addingSubtitle = false;
      if (track) applySubtitle(track.index, { silent: false });
      else savePrefs();
      subtitleOffset = null;
      yield ensureSubtitleTracks();
      applySubtitleSelection();
      rebuildTrackLists();
      showPlayerToast(body.aligned || body.replacedOthers ? "Subtitle added and synced to the film" : "Subtitle added", { ms: 3e3 });
    } catch (err) {
      addingSubtitle = false;
      rebuildTrackLists();
      showPlayerToast(err.message || "Could not add a subtitle.", { ms: 5e3 });
    }
  });
  const selectPackageAudio = (audioIndex) => {
    var _a3;
    if (!shakaPlayer || !usingPackage) return false;
    const tracks = ((_a3 = shakaPlayer.getVariantTracks) == null ? void 0 : _a3.call(shakaPlayer)) || [];
    const wanted = trackInfo.audio.find((a) => a.index === audioIndex);
    const lang = String((wanted == null ? void 0 : wanted.language) || "").toLowerCase();
    let match = null;
    if (lang && lang !== "und") {
      const short = lang.length === 3 ? lang.slice(0, 2) : lang;
      match = tracks.find((t) => String(t.language || "").toLowerCase().startsWith(short));
    }
    if (!match && Number.isFinite(audioIndex)) {
      const audioOnly = [];
      const seen = /* @__PURE__ */ new Set();
      for (const t of tracks) {
        const key = `${t.language}|${t.audioId || t.originalAudioId || t.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        audioOnly.push(t);
      }
      match = audioOnly[audioIndex] || audioOnly[0] || null;
    }
    try {
      if ((wanted == null ? void 0 : wanted.language) && shakaPlayer.selectAudioLanguage) {
        const code = String(wanted.language);
        shakaPlayer.selectAudioLanguage(code.length === 3 ? code.slice(0, 2) : code);
      } else if (match) {
        shakaPlayer.selectVariantTrack(
          match,
          /* clearBuffer= */
          true
        );
      }
      return true;
    } catch (e) {
      return false;
    }
  };
  const attachPackage = (masterUrl, audioIndex = 0, startAt = 0) => __async(null, null, function* () {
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
      yield shakaPlayer.attach(v);
      const netRetry = { maxAttempts: 8, baseDelay: 1e3, backoffFactor: 2, fuzzFactor: 0.5, timeout: 3e4, stallTimeout: 15e3, connectionTimeout: 15e3 };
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
          stallSkip: 0.1
        },
        manifest: { retryParameters: netRetry },
        abr: { enabled: true }
      });
      shakaPlayer.addEventListener("adaptation", refreshQualityUi);
      shakaPlayer.addEventListener("variantchanged", refreshQualityUi);
      shakaPlayer.addEventListener("trackschanged", refreshQualityUi);
      shakaPlayer.addEventListener("error", (event) => {
        const detail = event == null ? void 0 : event.detail;
        console.warn("Shaka error", detail);
        if (detail == null ? void 0 : detail.severity) {
          const now = Date.now();
          packageReloads = packageReloads.filter((t) => now - t < 3 * 60 * 1e3);
          if (detail.category === 1 && packageReloads.length < 3 && !destroyed) {
            packageReloads.push(now);
            const at = Math.max(lastGoodTime, mediaTime());
            lastGoodTime = at;
            seekRestarting = true;
            showPlayerToast("Connection hiccup — reconnecting…");
            setTimeout(() => {
              if (!destroyed && usingPackage) attachPackage(masterUrl, selectedAudio, at);
            }, 0);
            return;
          }
          showPlayerToast("Packaged stream error — falling back…");
          stopShaka();
          usingPackage = false;
          attachHls(selectedAudio, Math.max(lastGoodTime, mediaTime()));
        }
      });
      yield shakaPlayer.load(masterUrl, startAt > 0 ? startAt : null);
      selectPackageAudio(audioIndex);
      applyQuality();
      ensureSubtitleTracks();
      audioSwitching = false;
      seekRestarting = false;
      rebuildTrackLists();
      autoPlay();
      updateProgress();
    } catch (err) {
      console.warn("Package playback failed", err);
      stopShaka();
      usingPackage = false;
      attachHls(audioIndex, 0);
    }
  });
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
    requestHlsSession(audioIndex, wanted).then((sess) => {
      if (destroyed || gen !== hlsAttachGen) return;
      streamOffset = Math.max(0, Math.floor(Number(sess.start) || 0));
      startHlsPlayback(sess.playlist, Math.max(0, wanted - streamOffset));
    }).catch((err) => {
      if (destroyed || gen !== hlsAttachGen) return;
      audioSwitching = false;
      seekRestarting = false;
      if (err == null ? void 0 : err.encoding) {
        item.pkg = "processing";
        destroy();
        openPipelineDialog({ itemId: item.id, title: displayTitle(item) || item.name });
        return;
      }
      if (err == null ? void 0 : err.busy) {
        showPlayerToast(`${err.message} Retrying…`, { ms: 9500 });
        setTimeout(() => {
          if (!destroyed && gen === hlsAttachGen) attachHls(audioIndex, wanted);
        }, 1e4);
        return;
      }
      showPlayerToast((err == null ? void 0 : err.message) || "Streaming error — try reloading the page.");
    });
  };
  const startHlsPlayback = (playlistUrl, relStart = 0) => {
    if (!(window.Hls && window.Hls.isSupported())) {
      if (v.canPlayType("application/vnd.apple.mpegurl")) {
        v.src = playlistUrl;
        const onMeta = () => {
          if (relStart > 0) {
            try {
              v.currentTime = relStart;
            } catch (e) {
            }
          }
          ensureSubtitleTracks();
          autoPlay();
          audioSwitching = false;
          seekRestarting = false;
          updateProgress();
        };
        v.addEventListener("loadedmetadata", onMeta, { once: true });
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
      maxBufferSize: 120 * 1e3 * 1e3,
      startFragPrefetch: true,
      // The server holds a segment request up to ~4 s while the transcoder catches up.
      fragLoadingTimeOut: 3e4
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
      else v.addEventListener("loadedmetadata", ready, { once: true });
      rebuildTrackLists();
    });
    hls.on(window.Hls.Events.ERROR, (_event, data) => {
      var _a3;
      if (data == null ? void 0 : data.fatal) {
        if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
          const status2 = ((_a3 = data == null ? void 0 : data.response) == null ? void 0 : _a3.code) || 0;
          const sessionGone = status2 === 404 || status2 === 410;
          const now = Date.now();
          if (sessionGone && !seekRestarting && !audioSwitching && now - lastStreamRecoveryAt > 5e3) {
            lastStreamRecoveryAt = now;
            const resumeAt = Math.max(0, Math.floor(Math.max(lastGoodTime, mediaTime())));
            setTimeout(() => {
              if (!destroyed) attachHls(selectedAudio, resumeAt);
            }, 0);
            return;
          }
          hls.startLoad();
        } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
        } else {
          showPlayerToast("Streaming error — try reloading the page.");
          try {
            hls.destroy();
          } catch (e) {
          }
          hls = null;
          audioSwitching = false;
          seekRestarting = false;
        }
      }
    });
  };
  const switchAudioTrack = (audioIndex, { silent = false } = {}) => {
    var _a3;
    if (audioSwitching || seekRestarting) return;
    if (!silent) (_a3 = party == null ? void 0 : party.onIntent) == null ? void 0 : _a3.call(party, { type: "audio", audio: audioIndex });
    if (usingPackage && shakaPlayer) {
      selectedAudio = audioIndex;
      savePrefs({ audioLang: !silent });
      rebuildTrackLists();
      closePanel();
      if (selectPackageAudio(audioIndex)) {
        applyQuality();
        showPlayerToast("Audio track changed");
        return;
      }
    }
    audioSwitching = true;
    selectedAudio = audioIndex;
    savePrefs({ audioLang: !silent });
    const abs = mediaTime();
    rebuildTrackLists();
    closePanel();
    showPlayerToast("Switching audio…");
    attachHls(audioIndex, abs);
  };
  const applySubtitle = (subIndex, { silent = false } = {}) => {
    var _a3;
    selectedSub = subIndex;
    if (!silent) (_a3 = party == null ? void 0 : party.onIntent) == null ? void 0 : _a3.call(party, { type: "sub", sub: subIndex });
    savePrefs({ subLang: !silent });
    applySubtitleSelection();
    rebuildTrackLists();
    ensureSubtitleTracks();
  };
  const seekToMediaTime = (targetSec, { silent = false } = {}) => {
    var _a3, _b3;
    const dur = totalDuration();
    const target = Math.max(0, Math.min(dur > 0 ? dur - 0.25 : targetSec, targetSec));
    if (!silent) (_a3 = party == null ? void 0 : party.onIntent) == null ? void 0 : _a3.call(party, { type: "seek", position: target });
    lastGoodTime = target;
    positionGuardAt = Date.now();
    playedBar.style.width = `${dur > 0 ? target / dur * 100 : 0}%`;
    knob.style.left = `${dur > 0 ? target / dur * 100 : 0}%`;
    currentEl.textContent = formatPlayerTime(target);
    if (!usingHls || usingPackage) {
      v.currentTime = target;
      return;
    }
    let bufferedStart = 0;
    let bufferedEnd = 0;
    try {
      if ((_b3 = v.buffered) == null ? void 0 : _b3.length) {
        bufferedStart = streamOffset + v.buffered.start(0);
        bufferedEnd = streamOffset + v.buffered.end(v.buffered.length - 1);
      }
    } catch (e) {
    }
    if (target >= bufferedStart - 0.5 && target <= bufferedEnd - 0.75) {
      v.currentTime = Math.max(0, target - streamOffset);
      return;
    }
    const rel = target - streamOffset;
    if (rel >= 0 && target <= hlsTranscodedEnd() - 0.25) {
      v.currentTime = rel;
      return;
    }
    if (seekRestarting || audioSwitching) return;
    seekRestarting = true;
    showPlayerToast("Seeking…");
    attachHls(selectedAudio, target);
  };
  const hlsTranscodedEnd = () => {
    var _a3, _b3, _c3, _d3;
    try {
      if (!hls) return 0;
      const idx = hls.currentLevel >= 0 ? hls.currentLevel : 0;
      const frags = (_d3 = (_c3 = ((_a3 = hls.levels) == null ? void 0 : _a3[idx]) || ((_b3 = hls.levels) == null ? void 0 : _b3[0])) == null ? void 0 : _c3.details) == null ? void 0 : _d3.fragments;
      if (!(frags == null ? void 0 : frags.length)) return 0;
      const last = frags[frags.length - 1];
      return streamOffset + last.start + last.duration;
    } catch (e) {
      return 0;
    }
  };
  const onKey = (e) => {
    if (destroyed) return;
    const t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (!speedMenu.hidden) closeSpeedMenu();
      else if (!qualityMenu.hidden) closeQualityMenu();
      else if (!epMenu.hidden) closeEpMenu();
      else if (!panel.hidden) closePanel();
      else requestClose();
      return;
    }
    if (e.key === ">" || e.shiftKey && e.key === ".") {
      e.preventDefault();
      stepPlaybackSpeed(1);
      return;
    }
    if (e.key === "<" || e.shiftKey && e.key === ",") {
      e.preventDefault();
      stepPlaybackSpeed(-1);
      return;
    }
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      togglePlayPause(true);
    } else if (locked && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      lockedHint();
      showControls();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      skipBy(-10);
      showControls();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      skipBy(10);
      showControls();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setVolume(Math.min(1, (v.muted ? 0 : v.volume) + 0.05));
      flashVolume();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setVolume(Math.max(0, (v.muted ? 0 : v.volume) - 0.05));
      flashVolume();
    } else if (e.key === "m") {
      e.preventDefault();
      toggleMute();
      flashVolume();
    } else if (e.key === "f") {
      e.preventDefault();
      toggleFullscreen();
    }
  };
  const onBeforeUnload = () => {
    saveProgress({ beacon: true });
    stopHls(true);
  };
  const destroy = ({ handover = false } = {}) => {
    var _a3, _b3;
    if (destroyed) return;
    saveProgress({ beacon: true });
    try {
      if (handover && backTrap && !popClosing) {
        backTrap = false;
        playerHandover = true;
      } else if (backTrap && !popClosing) {
        backTrap = false;
        suppressPop = true;
        history.back();
        setTimeout(() => {
          try {
            if (!document.querySelector(".nf-player") && String(location.hash || "").startsWith("#watch=")) {
              history.replaceState(history.state, "", `${location.pathname}${location.search}`);
            }
          } catch (e) {
          }
        }, 200);
      } else if (String(location.hash || "").startsWith("#watch=")) {
        history.replaceState(history.state, "", `${location.pathname}${location.search}`);
      }
    } catch (e) {
    }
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
    window.removeEventListener("blur", endHold);
    window.__cwPlayerReport = null;
    clearTimeout(seekPreviewTimer);
    clearTimeout(seekSpritePoll);
    const fsHost = shell.parentElement;
    const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (handover && nativeFs && nativeFs === fsHost) {
      setTimeout(() => {
        if (!fsHost.querySelector(".nf-player")) exitFullscreen(shell, v);
      }, 1500);
    } else {
      if (handover && shell.classList.contains("nf-player--fs")) playerHandoverCssFs = true;
      exitFullscreen(shell, v);
    }
    disableMobilePlayerLayout(shell);
    document.body.classList.remove("nf-player-open");
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("fullscreenchange", onFsChange);
    document.removeEventListener("webkitfullscreenchange", onFsChange);
    v.removeEventListener("webkitbeginfullscreen", onFsChange);
    v.removeEventListener("webkitendfullscreen", onFsChange);
    (_a3 = window.visualViewport) == null ? void 0 : _a3.removeEventListener("resize", onVvChange);
    (_b3 = window.visualViewport) == null ? void 0 : _b3.removeEventListener("scroll", onVvChange);
    window.removeEventListener("orientationchange", onVvChange);
    window.removeEventListener("resize", onVvChange);
    window.removeEventListener("beforeunload", onBeforeUnload);
    window.removeEventListener("popstate", onPopState);
    stopHls(true);
    clearTextTracks();
    v.pause();
    v.removeAttribute("src");
    v.load();
    teardownMediaKeys();
    shell.remove();
    if (typeof onClose === "function") onClose();
  };
  const onPopState = () => {
    if (suppressPop) {
      suppressPop = false;
      return;
    }
    if (destroyed) return;
    backTrap = false;
    if (!speedMenu.hidden) {
      closeSpeedMenu();
      armBack();
      return;
    }
    if (!qualityMenu.hidden) {
      closeQualityMenu();
      armBack();
      return;
    }
    if (!epMenu.hidden) {
      closeEpMenu();
      armBack();
      return;
    }
    if (!panel.hidden) {
      closePanel();
      armBack();
      return;
    }
    popClosing = true;
    Promise.resolve(requestClose()).finally(() => {
      popClosing = false;
      if (!destroyed) armBack();
    });
  };
  const requestClose = () => __async(null, null, function* () {
    if (party == null ? void 0 : party.beforeClose) {
      let ok = true;
      try {
        ok = yield party.beforeClose();
      } catch (e) {
        ok = true;
      }
      if (ok === false || destroyed) return;
    }
    destroy();
  });
  backBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    requestClose();
  });
  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePlayPause(false);
  });
  centerPlayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePlayPause(false);
  });
  muteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMute();
    showControls();
  });
  volumeSlider.addEventListener("input", (e) => {
    e.stopPropagation();
    setVolume(volumeSlider.value);
    showControls();
  });
  volumeSlider.addEventListener("click", (e) => e.stopPropagation());
  volumeWrap.addEventListener("click", (e) => e.stopPropagation());
  rewindBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    skipBy(-10);
    showControls();
  });
  forwardBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    skipBy(10);
    showControls();
  });
  audioSubBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (panel.hidden) openPanel();
    else closePanel();
  });
  fsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFullscreen();
  });
  fitBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const fill = shell.classList.toggle("nf-player--fill");
    try {
      localStorage.setItem("cw-player-fit", fill ? "fill" : "fit");
    } catch (e2) {
    }
    syncFitBtn();
    showControls();
  });
  nextEpBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (destroyed || typeof opts.onEnded !== "function") return;
    destroy({ handover: true });
    opts.onEnded();
  });
  epBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeSpeedMenu();
    closeQualityMenu();
    if (epMenu.hidden) openEpMenu();
    else closeEpMenu();
  });
  epMenu.addEventListener("click", (e) => e.stopPropagation());
  speedBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeQualityMenu();
    closeEpMenu();
    if (speedMenu.hidden) openSpeedMenu();
    else closeSpeedMenu();
  });
  speedMenu.addEventListener("click", (e) => e.stopPropagation());
  qualityBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeSpeedMenu();
    closeEpMenu();
    if (qualityMenu.hidden) openQualityMenu();
    else closeQualityMenu();
  });
  qualityMenu.addEventListener("click", (e) => e.stopPropagation());
  shell.addEventListener("click", (e) => {
    if (!speedMenu.hidden && !e.target.closest(".nf-speed-wrap:not(.nf-quality-wrap)")) closeSpeedMenu();
    if (!qualityMenu.hidden && !e.target.closest(".nf-quality-wrap")) closeQualityMenu();
    if (!epMenu.hidden && !e.target.closest(".nf-ep-wrap, .nf-ep-menu")) closeEpMenu();
  }, true);
  panel.addEventListener("click", (e) => {
    if (e.target === panel) closePanel();
  });
  const DOUBLE_TAP_MS = 300;
  const handleSurfaceTap = (e) => {
    if (!panel.hidden) {
      closePanel();
      return;
    }
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches || isAppleTouchDevice();
    const touch = coarse || lastPointerType === "touch" || lastPointerType === "pen";
    const now = Date.now();
    const x = ratioAlong(shell, e);
    const third = 1 / 3;
    const side = x >= third * 2 ? 1 : x <= third ? -1 : 0;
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
      if (locked) {
        lockedHint();
        return;
      }
      if (side) {
        skipChainSide = side;
        skipChainUntil = now + 700;
        skipBy(10 * side);
      } else togglePlayPause(true);
      return;
    }
    lastTapAt = now;
    clearTimeout(tapTimer);
    if (touch && !fsByButton && wantAutoFs() && !realFs()) {
      lastTapAt = 0;
      tryAutoFullscreen();
      showControls();
      return;
    }
    tapTimer = setTimeout(() => {
      lastTapAt = 0;
      if (touch) {
        if (controlsVisible()) {
          if (Date.now() - controlsShownAt > 700) hideControlsNow();
          else showControls();
        } else showControls();
      } else if (locked) {
        showControls();
      } else {
        togglePlayPause(true);
      }
    }, DOUBLE_TAP_MS);
  };
  const notePointerType = (e) => {
    if (e.pointerType) lastPointerType = e.pointerType;
  };
  shell.addEventListener("pointerdown", notePointerType, { passive: true });
  const isControlTarget = (el) => Boolean(el && el.closest && el.closest(
    ".nf-btn, .nf-progress, .nf-volume, .nf-top, .nf-bottom, .nf-track-panel, .nf-speed-menu, .nf-quality-menu, .nf-subs-box, .th-panel, .th-strip, .th-chat, .th-dock, .th-hud, .th-tap, .th-confirm"
  ));
  let touchTap = null;
  let suppressClickUntil = 0;
  const HOLD_MS = 500;
  const HOLD_RATE = 2;
  let holdTimer = 0;
  let holdPointer = null;
  let holding = false;
  const startHold = () => {
    holdTimer = 0;
    if (destroyed || v.paused || v.ended || !panel.hidden) {
      holdPointer = null;
      return;
    }
    holding = true;
    touchTap = null;
    lastTapAt = 0;
    clearTimeout(tapTimer);
    try {
      v.playbackRate = Math.max(HOLD_RATE, playbackSpeed);
    } catch (e) {
    }
    holdBadge.classList.add("is-on");
    hideControlsNow();
  };
  const endHold = () => {
    clearTimeout(holdTimer);
    holdTimer = 0;
    holdPointer = null;
    if (!holding) return;
    holding = false;
    suppressClickUntil = Date.now() + 600;
    try {
      v.playbackRate = playbackSpeed;
    } catch (e) {
    }
    holdBadge.classList.remove("is-on");
  };
  const onHoldPointerDown = (e) => {
    if (party || holding || isControlTarget(e.target)) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    endHold();
    holdPointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    holdTimer = setTimeout(startHold, HOLD_MS);
  };
  const onHoldPointerMove = (e) => {
    if (!holdPointer || holding || e.pointerId !== holdPointer.id) return;
    if (Math.hypot(e.clientX - holdPointer.x, e.clientY - holdPointer.y) > 24) endHold();
  };
  const onHoldPointerEnd = (e) => {
    if (holdPointer && e.pointerId === holdPointer.id) endHold();
  };
  if (!party) {
    shell.addEventListener("pointerdown", onHoldPointerDown, { passive: true, capture: true });
    shell.addEventListener("pointermove", onHoldPointerMove, { passive: true, capture: true });
    shell.addEventListener("pointerup", onHoldPointerEnd, { passive: true, capture: true });
    shell.addEventListener("pointercancel", onHoldPointerEnd, { passive: true, capture: true });
    shell.addEventListener("contextmenu", (e) => {
      if ((holdPointer || holding) && !isControlTarget(e.target)) e.preventDefault();
    });
    window.addEventListener("blur", endHold);
    v.addEventListener("pause", endHold);
  }
  window.__cwPlayerReport = () => {
    var _a3, _b3, _c3, _d3;
    if (destroyed) return null;
    let bitrate = 0;
    try {
      if (usingPackage && shakaPlayer) bitrate = Number((_a3 = shakaPlayer.getStats()) == null ? void 0 : _a3.streamBandwidth) || 0;
      else if (hls && ((_b3 = hls.levels) == null ? void 0 : _b3[hls.currentLevel])) bitrate = Number(hls.levels[hls.currentLevel].bitrate) || 0;
    } catch (e) {
    }
    let buffer = 0;
    try {
      for (let i = 0; i < v.buffered.length; i += 1) {
        if (v.buffered.start(i) <= v.currentTime + 0.5 && v.buffered.end(i) >= v.currentTime) buffer = v.buffered.end(i) - v.currentTime;
      }
    } catch (e) {
    }
    let dropped = 0;
    try {
      dropped = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality().droppedVideoFrames : 0;
    } catch (e) {
    }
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
      audio: (audio == null ? void 0 : audio.label) || "",
      subtitle: selectedSub >= 0 ? (sub == null ? void 0 : sub.label) || "On" : "",
      mode: usingPackage ? "package" : usingHls ? "transcode" : "direct",
      fullscreen: realFs() || shell.classList.contains("nf-player--fs"),
      screen: `${((_c3 = window.screen) == null ? void 0 : _c3.width) || 0}x${((_d3 = window.screen) == null ? void 0 : _d3.height) || 0}`
    };
  };
  const onTouchPointerDown = (e) => {
    if (e.pointerType !== "touch" || isControlTarget(e.target)) {
      touchTap = null;
      return;
    }
    touchTap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onTouchPointerUp = (e) => {
    if (e.pointerType !== "touch" || !touchTap || e.pointerId !== touchTap.id) return;
    const tap = touchTap;
    touchTap = null;
    if (performance.now() - tap.t > 400) return;
    if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 24) return;
    if (isControlTarget(e.target)) return;
    suppressClickUntil = Date.now() + 600;
    handleSurfaceTap(e);
  };
  shell.addEventListener("pointerdown", onTouchPointerDown, { passive: true, capture: true });
  shell.addEventListener("pointerup", onTouchPointerUp, { passive: true, capture: true });
  shell.addEventListener("pointercancel", () => {
    touchTap = null;
  }, { passive: true, capture: true });
  const onSurfaceClick = (e) => {
    if (Date.now() < suppressClickUntil) return;
    handleSurfaceTap(e);
  };
  tapLayer.addEventListener("click", onSurfaceClick);
  overlay.addEventListener("click", (e) => {
    if (isControlTarget(e.target)) return;
    onSurfaceClick(e);
  });
  shell.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") showControls();
  });
  syncMuteIcon();
  v.addEventListener("volumechange", syncMuteIcon);
  const hideSeekPreview = () => {
    seekPreview.hidden = true;
    seekCursor.hidden = true;
  };
  const SEEK_FRAME_BUCKET = 2;
  let lastLivePreviewUrl = "";
  let livePreviewToken = 0;
  let lastSeekTarget = -1;
  const setSeekThumbAspect = (w, h) => {
    if (w > 0 && h > 0) seekThumb.style.aspectRatio = `${w} / ${h}`;
  };
  const loadSeekSheet = (n) => {
    const sheet = seekSprite == null ? void 0 : seekSprite.sheets[n];
    if (!sheet || sheet.image) return;
    const img = new Image();
    sheet.image = img;
    img.onload = () => {
      sheet.loaded = true;
      if (destroyed || seekPreview.hidden || lastSeekTarget < 0) return;
      applySpriteFrame(lastSeekTarget);
    };
    img.onerror = () => {
      sheet.image = null;
    };
    img.src = sheet.url;
  };
  const applySpriteFrame = (targetSec) => {
    if (!seekSprite) return false;
    const {
      interval,
      columns,
      rows,
      tileWidth,
      tileHeight,
      count,
      sheets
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
    seekPreview.classList.add("is-ready");
    return true;
  };
  const loadLiveFrame = (targetSec) => {
    const bucket = Math.floor(Math.max(0, targetSec) / SEEK_FRAME_BUCKET) * SEEK_FRAME_BUCKET;
    const url2 = `/seek-preview/${item.id}/frame.jpg?t=${bucket}`;
    if (url2 === lastLivePreviewUrl) return;
    lastLivePreviewUrl = url2;
    const token = ++livePreviewToken;
    const img = new Image();
    img.onload = () => {
      if (destroyed || token !== livePreviewToken) return;
      if (applySpriteFrame(lastSeekTarget)) return;
      setSeekThumbAspect(img.naturalWidth, img.naturalHeight);
      seekThumb.style.backgroundImage = `url("${url2}")`;
      seekThumb.style.backgroundSize = "cover";
      seekThumb.style.backgroundPosition = "center";
      seekPreview.classList.add("is-ready");
    };
    img.src = url2;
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
    if (!(meta == null ? void 0 : meta.ready) || !Array.isArray(meta.sheets) || !meta.sheets.length) return;
    const prev = seekSprite;
    seekSprite = {
      interval: Number(meta.interval) || 10,
      columns: Number(meta.columns) || 10,
      rows: Number(meta.rows) || 10,
      tileWidth: Number(meta.tileWidth) || 320,
      tileHeight: Number(meta.tileHeight) || 180,
      count: Number(meta.count) || 1,
      // Keep sheets already fetched when a poll adds newly built ones.
      sheets: meta.sheets.map((url2) => (prev == null ? void 0 : prev.sheets.find((s) => s.url === url2)) || { url: url2, image: null, loaded: false }),
      warmed: false
    };
    setSeekThumbAspect(seekSprite.tileWidth, seekSprite.tileHeight);
    const idx = Math.floor((v.currentTime || 0) / seekSprite.interval);
    loadSeekSheet(Math.min(seekSprite.sheets.length - 1, Math.floor(idx / (seekSprite.columns * seekSprite.rows))));
    if (prev == null ? void 0 : prev.warmed) {
      seekSprite.warmed = true;
      seekSprite.sheets.forEach((_, n) => loadSeekSheet(n));
    }
  };
  const warmSeekSprite = () => {
    const poll = () => {
      if (destroyed) return;
      fetch(`/seek-preview/${item.id}`).then((r) => r.ok ? r.json() : null).then((meta) => {
        if (destroyed || !meta) return;
        if (meta.ready) attachSeekSprite(meta);
        if (meta.generating) seekSpritePoll = setTimeout(poll, meta.ready ? 5e3 : 2500);
      }).catch(() => {
        if (!destroyed) seekSpritePoll = setTimeout(poll, 4e3);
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
  progress.addEventListener("pointerenter", (e) => {
    if (locked) {
      showControls();
      return;
    }
    hoveringProgress = true;
    showControls();
    if (!seeking) updateSeekPreview(e);
  });
  progress.addEventListener("pointerleave", () => {
    if (seeking) return;
    hoveringProgress = false;
    hideSeekPreview();
    showControls();
  });
  progress.addEventListener("pointermove", (e) => {
    if (locked) return;
    if (seeking) {
      pendingSeek = previewSeekRatio(e);
      return;
    }
    hoveringProgress = true;
    updateSeekPreview(e);
    showControls();
  });
  progress.addEventListener("pointerdown", (e) => {
    if (locked) {
      lockedHint();
      showControls();
      return;
    }
    seeking = true;
    hoveringProgress = true;
    progress.setPointerCapture(e.pointerId);
    pendingSeek = previewSeekRatio(e);
    showControls();
  });
  progress.addEventListener("pointerup", (e) => {
    if (!seeking) return;
    seeking = false;
    pendingSeek = previewSeekRatio(e);
    seekToMediaTime(pendingSeek);
    pendingSeek = null;
    const rect = progress.getBoundingClientRect();
    const over = e.pointerType !== "touch" && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top - 12 && e.clientY <= rect.bottom + 12;
    hoveringProgress = over;
    if (!hoveringProgress) hideSeekPreview();
    showControls();
  });
  progress.addEventListener("pointercancel", () => {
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
      if (Date.now() - positionGuardAt > 1e3) {
        positionGuardAt = Date.now();
        restorePosition(lastGoodTime);
      }
      return;
    }
    if (now > lastGoodTime || !settled) lastGoodTime = Math.max(0, now);
    updateProgress();
  };
  v.addEventListener("timeupdate", onTimeUpdate);
  progressTimer = setInterval(() => {
    if (!destroyed && !v.paused && !seekRestarting) saveProgress();
  }, 15e3);
  v.addEventListener("pause", () => {
    if (!destroyed) saveProgress();
  });
  let stallLastPos = -1;
  let stallSince = 0;
  let stallRecoveredAt = 0;
  let stallRecoverAt = -1;
  stallTimer = setInterval(() => {
    const now = Date.now();
    if (stallRecoverAt >= 0 && !destroyed && document.visibilityState === "visible") {
      if (mediaTime() > stallRecoverAt + 1 && !v.paused) {
        stallRecoverAt = -1;
      } else if (now - stallRecoveredAt > 3e4) {
        stallRecoveredAt = now;
        console.warn("Stall recovery did not take; retrying at", Math.round(stallRecoverAt), "s");
        lastGoodTime = stallRecoverAt;
        if (usingPackage && currentMasterUrl) {
          seekRestarting = true;
          attachPackage(currentMasterUrl, selectedAudio, stallRecoverAt);
        } else if (usingHls) {
          seekRestarting = true;
          attachHls(selectedAudio, stallRecoverAt);
        }
        return;
      }
    }
    if (destroyed || v.paused || v.ended || seeking || seekRestarting || audioSwitching || document.visibilityState !== "visible") {
      stallSince = 0;
      return;
    }
    const pos = mediaTime();
    if (Math.abs(pos - stallLastPos) > 0.25) {
      stallLastPos = pos;
      stallSince = now;
      return;
    }
    if (!stallSince) {
      stallSince = now;
      return;
    }
    if (now - stallSince < 2e4 || now - stallRecoveredAt < 3e4) return;
    stallRecoveredAt = now;
    stallSince = now;
    const at = Math.max(lastGoodTime, pos);
    console.warn("Playback stalled at", Math.round(at), "s - reloading stream");
    showPlayerToast("Playback stalled — reconnecting…");
    lastGoodTime = at;
    stallRecoverAt = at;
    if (usingPackage && currentMasterUrl) {
      seekRestarting = true;
      attachPackage(currentMasterUrl, selectedAudio, at);
    } else if (usingHls) {
      seekRestarting = true;
      attachHls(selectedAudio, at);
    } else {
      v.addEventListener("loadedmetadata", () => {
        try {
          v.currentTime = at;
        } catch (e) {
        }
        v.play().catch(() => {
        });
      }, { once: true });
      try {
        v.load();
      } catch (e) {
      }
    }
  }, 5e3);
  v.addEventListener("ended", () => {
    if (!destroyed) saveProgress();
  });
  v.addEventListener("ended", () => {
    if (destroyed || party || typeof opts.onEnded !== "function" || autoNextCancelled) return;
    destroy({ handover: true });
    opts.onEnded();
  });
  let viewSent = false;
  let watchedSecs = 0;
  let lastTickMs = 0;
  const applyStats = (stats) => {
    if (!stats || typeof stats.views !== "number") return;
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
    fetch(`/api/media/${item.id}/view`, { method: "POST", keepalive: true }).then((r) => r.ok ? r.json() : null).then(applyStats).catch(() => {
    });
  };
  v.addEventListener("timeupdate", () => {
    if (destroyed) return;
    const now = Date.now();
    if (!v.paused && lastTickMs && now - lastTickMs < 2e3) watchedSecs += (now - lastTickMs) / 1e3;
    lastTickMs = now;
    if (viewSent) return;
    const dur = totalDuration();
    if (watchedSecs >= 30 || dur > 0 && dur < 35 && watchedSecs >= dur * 0.8) sendView();
  });
  v.addEventListener("ended", () => {
    if (!destroyed && watchedSecs >= 5) sendView();
  });
  const isMovie = item.source === "folder" && String(item.mime || "").startsWith("video/");
  const nextEpisode = typeof opts.onEnded === "function" ? opts.upNext || null : null;
  const AUTO_NEXT_SECS = 10;
  let creditsShown = false;
  let suggestionsPromise = null;
  let autoNext = null;
  let autoNextCancelled = false;
  let expandCreditsPanel = null;
  const fetchSuggestions = () => {
    if (!suggestionsPromise) {
      suggestionsPromise = fetch(`/api/media/${item.id}/suggestions`).then((r) => r.ok ? r.json() : { suggestions: [] }).catch(() => ({ suggestions: [] }));
    }
    return suggestionsPromise;
  };
  const playSuggestion = (s) => {
    if (s.episode) {
      destroy({ handover: true });
      opts.onEnded();
      return;
    }
    const group = s.seriesKey ? seriesGroupFor(s.seriesKey) : null;
    const next = group ? nextUpEpisode(group) : mediaItems.find((x) => x.id === s.id);
    if (!next) return;
    destroy({ handover: true });
    showPlayerToast(`Now playing: ${s.movieTitle}`, { ms: 4e3 });
    if (group) playEpisode(group, next);
    else inlinePlayer(next);
  };
  const showCreditsPanel = () => __async(null, null, function* () {
    var _a3, _b3, _c3;
    if (creditsShown || destroyed || party || !isMovie) return;
    creditsShown = true;
    const picks = nextEpisode ? [{ episode: true, id: nextEpisode.item.id, movieTitle: nextEpisode.label }] : ((yield fetchSuggestions()).suggestions || []).filter((s) => mediaItems.some((x) => x.id === s.id)).slice(0, 4);
    let epInfo = null;
    if (nextEpisode) {
      const ser = nextEpisode.item.series || {};
      const show = yield Promise.race([
        fetchSeriesInfo({ key: ser.key }).catch(() => null),
        new Promise((resolve) => setTimeout(() => resolve(null), 1500))
      ]);
      epInfo = (((_b3 = (_a3 = show == null ? void 0 : show.seasons) == null ? void 0 : _a3[ser.season]) == null ? void 0 : _b3.episodes) || []).find((e) => e.number === ser.episode) || null;
    }
    if (destroyed || shell.querySelector(".nf-upnext")) return;
    const panel2 = document.createElement("div");
    panel2.className = "nf-upnext";
    panel2.setAttribute("role", "region");
    panel2.setAttribute("aria-label", "Up next");
    const rated = !!nextEpisode || item.myVote === "like" || item.myVote === "dislike";
    const facts = (s) => {
      var _a4, _b4;
      const m = (s.episode ? nextEpisode.item : mediaItems.find((x) => x.id === s.id)) || {};
      const backdrop = m.hasBackdrop ? `/backdrop/${m.id}${m.thumbVersion ? `?v=${encodeURIComponent(m.thumbVersion)}` : ""}` : m.seriesBackdrop && ((_a4 = m.series) == null ? void 0 : _a4.key) ? `/backdrop/series/${encodeURIComponent(m.series.key)}` : "";
      const meta = [];
      if (s.episode) {
        meta.push(nextEpisode.code || "");
        if (epInfo == null ? void 0 : epInfo.name) meta.push(nextEpisode.title || "");
        meta.push((epInfo == null ? void 0 : epInfo.runtimeLabel) || "");
      } else {
        if (s.year || m.year) meta.push(String(s.year || m.year));
        meta.push(s.seriesKey ? "Series" : m.runtimeLabel || "");
        if (!s.seriesKey && m.id) meta.push(languageLabel(m));
        if (certLabel(m.certification)) meta.push(certLabel(m.certification));
        meta.push(...(((_b4 = s.match) == null ? void 0 : _b4.length) ? s.match : m.genres || []).slice(0, 2));
      }
      return {
        backdrop: s.episode && (epInfo == null ? void 0 : epInfo.still) || backdrop,
        poster: `/thumb/${s.id}`,
        title: s.episode ? (epInfo == null ? void 0 : epInfo.name) || nextEpisode.title || s.movieTitle : s.movieTitle,
        meta: meta.filter(Boolean),
        rating: !s.episode && Number(m.rating) > 0 ? Number(m.rating).toFixed(1) : "",
        overview: s.episode ? (epInfo == null ? void 0 : epInfo.overview) || "" : m.overview || ""
      };
    };
    const lead = picks.length ? facts(picks[0]) : null;
    const eyebrow = nextEpisode ? "Next episode" : "Up next";
    const thumbIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>';
    const playIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg>';
    const playLabel = `${playIcon}<span class="nf-upnext-play-text">Play now</span>`;
    const more = picks.slice(1).map((s, i) => {
      const f = facts(s);
      return `
        <button type="button" class="nf-upnext-more-card" data-idx="${i + 1}" style="--i:${i}" aria-label="Play ${escapeHtml(f.title)}">
          <span class="nf-upnext-more-art"><img src="${f.backdrop || f.poster}" alt="">${playIcon}</span>
          <span class="nf-upnext-more-name">${escapeHtml(f.title)}</span>
          <span class="nf-upnext-more-meta">${escapeHtml(f.meta.slice(0, 2).join(" · "))}</span>
        </button>`;
    }).join("");
    panel2.innerHTML = `
      ${lead ? `<div class="nf-upnext-glow" style="background-image:url('${lead.backdrop || lead.poster}')"></div>` : ""}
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
        <div class="nf-upnext-hero${lead.backdrop ? " has-backdrop" : ""}">
          <img class="nf-upnext-art" src="${lead.backdrop || lead.poster}" alt="">
          ${lead.backdrop ? "" : `<img class="nf-upnext-poster" src="${lead.poster}" alt="">`}
          <div class="nf-upnext-info">
            <span class="nf-upnext-eyebrow"><i></i><span class="nf-upnext-count">${eyebrow}</span></span>
            <h3 class="nf-upnext-title">${escapeHtml(lead.title)}</h3>
            <p class="nf-upnext-meta">${lead.rating ? `<span class="nf-upnext-score">★ ${lead.rating}</span>` : ""}${lead.meta.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</p>
            ${lead.overview ? `<p class="nf-upnext-overview">${escapeHtml(lead.overview)}</p>` : ""}
            <div class="nf-upnext-actions">
              <button type="button" class="nf-upnext-play" data-idx="0">
                <span class="nf-upnext-play-label">${playLabel}</span>
                <span class="nf-upnext-play-label is-fill" aria-hidden="true">${playLabel}</span>
              </button>
              <button type="button" class="nf-upnext-cancel">Watch credits</button>
            </div>
          </div>
        </div>` : ""}
        ${more ? `<div class="nf-upnext-more"><span class="nf-upnext-more-head">More like this</span><div class="nf-upnext-more-row">${more}</div></div>` : ""}
        <div class="nf-upnext-rate" ${rated ? "hidden" : ""}>
          <span class="nf-upnext-question">Enjoyed ${escapeHtml(((_c3 = item.series) == null ? void 0 : _c3.title) || item.movieTitle || item.name)}?</span>
          <button type="button" class="nf-upnext-vote" data-vote="like" aria-label="Like">${thumbIcon}</button>
          <button type="button" class="nf-upnext-vote is-down" data-vote="dislike" aria-label="Dislike">${thumbIcon}</button>
        </div>
      </div>`;
    panel2.addEventListener("click", (e) => e.stopPropagation());
    let countdown = null;
    const playBtn2 = panel2.querySelector(".nf-upnext-play");
    const count = panel2.querySelector(".nf-upnext-count");
    const setFill = (p) => playBtn2 == null ? void 0 : playBtn2.style.setProperty("--p", `${(Math.min(1, Math.max(0, p)) * 100).toFixed(3)}%`);
    let fillRaf = 0;
    const stopCountdown = () => {
      clearInterval(countdown);
      cancelAnimationFrame(fillRaf);
      fillRaf = 0;
      countdown = null;
      autoNext = null;
      panel2.classList.remove("is-counting");
      if (count) count.textContent = eyebrow;
      setFill(0);
    };
    const minimise = () => {
      stopCountdown();
      panel2.classList.add("is-min");
    };
    expandCreditsPanel = () => panel2.classList.remove("is-min");
    if (lead) {
      let elapsed = 0;
      let lastTick = Date.now();
      panel2.classList.add("is-counting");
      autoNext = () => {
        stopCountdown();
        playSuggestion(picks[0]);
      };
      const paint = () => {
        const left = Math.max(1, Math.ceil(AUTO_NEXT_SECS - elapsed));
        count.textContent = `${eyebrow} in ${left}`;
      };
      const paintFill = () => {
        const running = !v.paused || v.ended;
        const live = elapsed + (running ? (Date.now() - lastTick) / 1e3 : 0);
        setFill(live / AUTO_NEXT_SECS);
        fillRaf = requestAnimationFrame(paintFill);
      };
      paint();
      paintFill();
      countdown = setInterval(() => {
        if (destroyed || !panel2.isConnected) {
          clearInterval(countdown);
          cancelAnimationFrame(fillRaf);
          autoNext = null;
          return;
        }
        const now = Date.now();
        if (!v.paused || v.ended) elapsed += (now - lastTick) / 1e3;
        lastTick = now;
        if (elapsed >= AUTO_NEXT_SECS) autoNext();
        else paint();
      }, 100);
      panel2.querySelector(".nf-upnext-cancel").addEventListener("click", () => {
        autoNextCancelled = true;
        minimise();
      });
      panel2.querySelector(".nf-upnext-mini").addEventListener("click", () => expandCreditsPanel());
    }
    panel2.querySelector(".nf-upnext-close").addEventListener("click", () => {
      autoNextCancelled = true;
      stopCountdown();
      expandCreditsPanel = null;
      panel2.classList.add("is-leaving");
      setTimeout(() => panel2.remove(), 260);
    });
    panel2.querySelectorAll(".nf-upnext-vote").forEach((btn) => {
      btn.addEventListener("click", () => __async(null, null, function* () {
        const rateRow = panel2.querySelector(".nf-upnext-rate");
        btn.classList.add("is-picked");
        rateRow == null ? void 0 : rateRow.classList.add("is-done");
        const q = rateRow == null ? void 0 : rateRow.querySelector(".nf-upnext-question");
        if (q) q.textContent = "Thanks for rating!";
        try {
          const r = yield fetch(`/api/media/${item.id}/vote`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ vote: btn.dataset.vote })
          });
          if (r.ok) applyStats(yield r.json());
        } catch (e) {
        }
      }));
    });
    panel2.querySelectorAll(".nf-upnext-play, .nf-upnext-more-card").forEach((cardBtn) => {
      cardBtn.addEventListener("click", () => {
        stopCountdown();
        playSuggestion(picks[Number(cardBtn.dataset.idx)]);
      });
    });
    shell.append(panel2);
  });
  const inCreditsWindow = () => {
    const dur = totalDuration();
    if (!dur || dur < 600) return false;
    const remaining = dur - mediaTime();
    return remaining > -30 && remaining <= Math.min(180, Math.max(40, dur * 0.05));
  };
  v.addEventListener("timeupdate", () => {
    if (creditsShown || destroyed || party || !isMovie) return;
    if (inCreditsWindow()) showCreditsPanel();
  });
  v.addEventListener("ended", () => {
    if (destroyed || !isMovie || party || !inCreditsWindow()) return;
    if (autoNext) autoNext();
    else if (expandCreditsPanel) expandCreditsPanel();
    else showCreditsPanel();
  });
  v.addEventListener("loadedmetadata", updateProgress);
  v.addEventListener("durationchange", updateProgress);
  v.addEventListener("progress", updateProgress);
  const showUnlessSkipping = () => {
    if (Date.now() >= skipQuietUntil) showControls();
  };
  v.addEventListener("play", () => {
    syncPlayIcon();
    showUnlessSkipping();
    syncMediaKeys();
  });
  v.addEventListener("pause", () => {
    syncPlayIcon();
    showUnlessSkipping();
    syncMediaKeys();
  });
  setupMediaKeys();
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
  v.addEventListener("webkitbeginfullscreen", onFsChange);
  v.addEventListener("webkitendfullscreen", onFsChange);
  document.addEventListener("keydown", onKey);
  window.addEventListener("beforeunload", onBeforeUnload);
  window.addEventListener("popstate", onPopState);
  (_c2 = window.visualViewport) == null ? void 0 : _c2.addEventListener("resize", onVvChange);
  (_d2 = window.visualViewport) == null ? void 0 : _d2.addEventListener("scroll", onVvChange);
  if (isAppleTouchDevice() || window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
    enableMobilePlayerLayout(shell);
  }
  syncOrientation();
  window.addEventListener("orientationchange", onVvChange);
  window.addEventListener("resize", onVvChange);
  if (realFs()) {
    wasRealFs = true;
    autoFs = phone;
  } else {
    tryAutoFullscreen();
  }
  const loadTrackInfo = () => fetch(`/hls/${item.id}/info`).then((r) => r.ok ? r.json() : null).then((data) => {
    if (!data) return null;
    trackInfo = {
      audio: Array.isArray(data.audio) ? data.audio : [],
      subtitles: Array.isArray(data.subtitles) ? data.subtitles : [],
      duration: Number(data.duration) || 0
    };
    packageReady = Boolean(data.packageReady);
    canAddSubtitles = data.canAddSubtitles !== false;
    if (trackInfo.duration > 0) knownDuration = trackInfo.duration;
    if (selectedAudio < 0 && trackInfo.audio.length) selectedAudio = trackInfo.audio[0].index;
    if (Number.isFinite(Number(data.defaultAudio)) && trackInfo.audio.some((a) => a.index === Number(data.defaultAudio))) {
      trackInfo.defaultAudio = Number(data.defaultAudio);
      trackInfo.defaultAudioAdmin = Boolean(data.defaultAudioAdmin);
      selectedAudio = trackInfo.defaultAudio;
    }
    if (trackInfo.audio.some((a) => a.index === data.preferredAudio)) trackInfo.preferredAudio = data.preferredAudio;
    const ds = data.defaultSubtitle;
    if (ds === -1 || trackInfo.subtitles.some((s) => s.index === ds)) trackInfo.preferredSub = ds;
    updateProgress();
    rebuildTrackLists();
    if (!packageReady && (data.packageStatus === "pending" || data.packageStatus === "processing")) {
      const pct = Number(data.packageProgress) || 0;
      showPlayerToast(
        pct > 0 ? `Optimizing playback… ${pct}%` : "Optimizing playback in background…",
        { ms: 4e3 }
      );
    }
    return data;
  }).catch(() => null);
  const setupPlayer = () => __async(null, null, function* () {
    var _a3, _b3;
    const [info, saved] = yield Promise.all([loadTrackInfo(), loadResumePoint()]);
    if (destroyed) return;
    resumeFrom = saved.position;
    if (party && typeof party.startAt === "function") {
      const at = Number(party.startAt());
      resumeFrom = Number.isFinite(at) && at > 0 ? at : 0;
      const pa = party.startAudio ? party.startAudio() : null;
      const ps = party.startSub ? party.startSub() : null;
      if (pa != null && trackInfo.audio.some((a) => a.index === pa)) selectedAudio = pa;
      if (ps != null && (ps === -1 || trackInfo.subtitles.some((su) => su.index === ps))) selectedSub = ps;
    }
    const nativeFirst = (_b3 = (_a3 = trackInfo.audio[0]) == null ? void 0 : _a3.index) != null ? _b3 : 0;
    const passiveSave = trackInfo.defaultAudioAdmin && saved.audio === nativeFirst;
    if (saved.audio !== null && !passiveSave && trackInfo.audio.some((a) => a.index === saved.audio)) {
      selectedAudio = saved.audio;
    }
    if (saved.subtitle !== null && (saved.subtitle === -1 || trackInfo.subtitles.some((s) => s.index === saved.subtitle))) {
      selectedSub = saved.subtitle;
    }
    if (!party && trackInfo.preferredAudio !== void 0) selectedAudio = trackInfo.preferredAudio;
    if (!party && trackInfo.preferredSub !== void 0) selectedSub = trackInfo.preferredSub;
    if (resumeFrom > 0) {
      lastGoodTime = resumeFrom;
      if (!party) showPlayerToast(`Resuming from ${formatPlayerTime(resumeFrom)}`, { ms: 3500 });
    }
    if ((info == null ? void 0 : info.packageReady) && info.masterUrl) {
      yield attachPackage(info.masterUrl, selectedAudio || 0, resumeFrom);
      return;
    }
    const needsTrackSwitching = trackInfo.audio.length > 1 || trackInfo.subtitles.length > 0;
    if (browserPlayable && !needsTrackSwitching) {
      usingHls = false;
      usingPackage = false;
      streamOffset = 0;
      v.src = url;
      v.addEventListener("loadedmetadata", () => {
        if (!knownDuration && Number.isFinite(v.duration)) knownDuration = v.duration;
        if (resumeFrom > 0 && resumeFrom < (v.duration || Infinity)) {
          try {
            v.currentTime = resumeFrom;
          } catch (e) {
          }
        }
        updateProgress();
      }, { once: true });
      autoPlay();
      rebuildTrackLists();
      return;
    }
    attachHls(selectedAudio || 0, resumeFrom);
  });
  if (party == null ? void 0 : party.onReady) {
    party.onReady({
      video: v,
      item,
      mediaTime,
      totalDuration,
      isTransient: () => seekRestarting || audioSwitching || seeking,
      isReady: () => v.readyState >= 2 && totalDuration() > 0,
      seekTo: (abs) => seekToMediaTime(abs, { silent: true }),
      play: () => v.play(),
      pause: () => {
        try {
          v.pause();
        } catch (e) {
        }
      },
      setRate: (rate) => setPlaybackSpeed(rate, { toast: false, persist: false, silent: true }),
      getRate: () => playbackSpeed,
      getAudio: () => selectedAudio,
      getSub: () => selectedSub,
      setAudio: (idx) => {
        if (idx != null && idx !== selectedAudio) switchAudioTrack(idx, { silent: true });
      },
      setSub: (idx) => {
        if (idx != null && idx !== selectedSub) applySubtitle(idx, { silent: true });
      },
      availableAudio: () => trackInfo.audio.map((t) => t.index),
      availableSubs: () => trackInfo.subtitles.map((t) => t.index),
      nudgeRate: (factor) => {
        try {
          v.playbackRate = playbackSpeed * factor;
        } catch (e) {
        }
      },
      showControls,
      destroy: () => destroy(),
      isDestroyed: () => destroyed
    });
  }
  v.addEventListener("ended", () => {
    var _a3;
    if (!destroyed) (_a3 = party == null ? void 0 : party.onIntent) == null ? void 0 : _a3.call(party, { type: "ended", position: mediaTime() });
  });
  setupPlayer();
  warmSeekSprite();
  showControls();
  backBtn.focus();
  return shell;
}
const infoCache = /* @__PURE__ */ new Map();
let infoSheet = null;
let infoRequestToken = 0;
function hasMovieInfo(item) {
  return String(item.mime || "").startsWith("video/") && (Boolean(item.movieTitle) || item.thumbStyle === "poster");
}
function fetchMovieInfo(_0) {
  return __async(this, arguments, function* (item, { refresh = false } = {}) {
    if (!refresh && infoCache.has(item.id)) return infoCache.get(item.id);
    const res = yield fetch(item.infoUrl || `/api/media/${item.id}/info`, refresh && !item.infoUrl ? { method: "POST" } : void 0);
    if (!res.ok) throw new Error("Could not load details.");
    const data = yield res.json();
    infoCache.set(item.id, data);
    return data;
  });
}
function infoChip(label, value, className = "") {
  const chip = document.createElement("div");
  chip.className = `info-chip ${className}`.trim();
  const l = document.createElement("span");
  l.className = "info-chip-label";
  l.textContent = label;
  const v = document.createElement("span");
  v.className = "info-chip-value";
  v.textContent = value;
  chip.append(l, v);
  return chip;
}
const RATING_CLASS = {
  IMDb: "is-imdb",
  "Rotten Tomatoes": "is-tomato",
  Metacritic: "is-metacritic",
  TMDB: "is-tmdb"
};
function releaseInfoSheetLock(dlg) {
  document.body.classList.remove("info-sheet-open");
  if (dlg) dlg.classList.remove("is-dragging");
}
function closeInfoSheet(dlg) {
  releaseInfoSheetLock(dlg);
  dlg.close();
}
function buildInfoSheet() {
  const dlg = document.createElement("dialog");
  dlg.className = "info-sheet";
  dlg.setAttribute("aria-label", "Film details");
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
  dlg.querySelector(".info-close").addEventListener("click", () => closeInfoSheet(dlg));
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) closeInfoSheet(dlg);
  });
  dlg.addEventListener("cancel", () => releaseInfoSheetLock(dlg));
  dlg.addEventListener("close", () => {
    releaseInfoSheetLock(dlg);
  });
  const sentinel = dlg.querySelector(".info-sentinel");
  new IntersectionObserver(([entry]) => {
    dlg.classList.toggle("is-stuck", !entry.isIntersecting);
  }, { root: dlg.querySelector(".info-scroll"), threshold: 0 }).observe(sentinel);
  attachSheetDrag(dlg);
  document.body.append(dlg);
  return dlg;
}
function attachSheetDrag(dlg, {
  phoneQuery = "(max-width: 640px)",
  scroll = dlg.querySelector(".info-scroll"),
  close = () => closeInfoSheet(dlg)
} = {}) {
  const isPhone = () => window.matchMedia(phoneQuery).matches;
  const HANDS_OFF = 'input, textarea, select, video, [contenteditable="true"]';
  let startY = 0;
  let startX = 0;
  let lastY = 0;
  let lastTime = 0;
  let velocity = 0;
  let dy = 0;
  let watching = false;
  let dragging = false;
  let moved = false;
  let scrollers = [];
  let sheetHeight = 1;
  const offset = (px) => {
    dlg.style.transform = px ? `translate3d(0, ${px}px, 0)` : "";
    dlg.style.setProperty("--drag-progress", String(Math.min(1, px / sheetHeight)));
  };
  const reset = () => {
    watching = false;
    dragging = false;
    dlg.classList.remove("is-dragging");
  };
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
  dlg.addEventListener("touchstart", (e) => {
    var _a2, _b2;
    if (!isPhone() || e.touches.length !== 1 || ((_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, HANDS_OFF))) {
      reset();
      return;
    }
    const t = e.touches[0];
    startY = lastY = t.clientY;
    startX = t.clientX;
    lastTime = e.timeStamp;
    velocity = 0;
    dy = 0;
    moved = false;
    scrollers = scrollersUnder(e.target);
    watching = atTop();
    dragging = false;
    sheetHeight = dlg.getBoundingClientRect().height || 1;
    dlg.classList.remove("is-settling");
  }, { passive: true });
  dlg.addEventListener("touchmove", (e) => {
    if (!watching || e.touches.length !== 1) return;
    const t = e.touches[0];
    const rawY = t.clientY - startY;
    const rawX = t.clientX - startX;
    if (!dragging) {
      if (Math.abs(rawY) < 6 && Math.abs(rawX) < 6) return;
      if (Math.abs(rawX) > Math.abs(rawY) || rawY < 0 || !atTop()) {
        watching = false;
        return;
      }
      dragging = true;
      dlg.classList.add("is-dragging", "was-dragged");
    }
    if (e.cancelable) e.preventDefault();
    moved = true;
    dy = Math.max(0, rawY);
    const dt = e.timeStamp - lastTime;
    if (dt > 0) {
      velocity = velocity * 0.4 + (t.clientY - lastY) / dt * 0.6;
      lastY = t.clientY;
      lastTime = e.timeStamp;
    }
    offset(dy);
  }, { passive: false });
  const settle = () => {
    if (!dragging) {
      reset();
      return;
    }
    reset();
    dlg.classList.add("is-settling");
    const flicked = velocity > 0.35;
    const farEnough = dy > Math.max(60, Math.min(110, sheetHeight * 0.18));
    if (flicked || farEnough) {
      offset(sheetHeight);
      setTimeout(close, 200);
    } else {
      offset(0);
      setTimeout(() => dlg.classList.remove("is-settling"), 280);
    }
  };
  dlg.addEventListener("touchend", settle);
  dlg.addEventListener("touchcancel", settle);
  dlg.addEventListener("click", (e) => {
    if (!moved || !e.isTrusted) return;
    moved = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);
}
function attachBottomSheetDrags() {
  document.querySelectorAll("dialog.sheet").forEach((dlg) => {
    const closeBtn = dlg.querySelector('.sheet-header [aria-label="Close"]');
    attachSheetDrag(dlg, {
      phoneQuery: "(max-width: 560px)",
      scroll: null,
      close: () => {
        if (closeBtn) closeBtn.click();
        else if (dlg.open) dlg.close();
        requestAnimationFrame(() => {
          if (dlg.open) {
            dlg.classList.add("is-settling");
            dlg.style.transform = "";
            dlg.style.removeProperty("--drag-progress");
            setTimeout(() => dlg.classList.remove("is-settling"), 280);
          }
        });
      }
    });
    dlg.addEventListener("close", () => {
      dlg.classList.remove("is-dragging", "is-settling", "was-dragged");
      dlg.style.removeProperty("transform");
      dlg.style.removeProperty("--drag-progress");
    });
  });
}
attachBottomSheetDrags();
function renderInfoSkeleton(dlg, item) {
  dlg.classList.remove("is-series");
  dlg.querySelector(".info-episodes-section").hidden = true;
  dlg.querySelector(".info-title").textContent = displayTitle(item);
  dlg.querySelector(".info-tagline").textContent = "";
  dlg.querySelector(".info-line").textContent = "Loading details…";
  dlg.querySelector(".info-backdrop").style.backgroundImage = "";
  dlg.classList.add("is-loading");
  dlg.classList.remove("has-backdrop");
  [".info-ratings", ".info-actions", ".info-overview", ".info-genres", ".info-facts", ".info-admin"].forEach((sel) => {
    dlg.querySelector(sel).innerHTML = "";
  });
  dlg.querySelector(".info-cast-section").hidden = true;
}
function renderInfo(dlg, item, data) {
  var _a2;
  dlg.classList.remove("is-loading");
  const title = data.title || displayTitle(item);
  dlg.querySelector(".info-title").textContent = title;
  dlg.querySelector(".info-topbar-title").textContent = title;
  dlg.querySelector(".info-tagline").textContent = data.tagline || "";
  const backdrop = dlg.querySelector(".info-backdrop");
  if (item.ott) {
    const url = data.backdropUrl || item.ott.poster;
    backdrop.style.backgroundImage = url ? `url("${encodeURI(url)}")` : "";
    dlg.classList.toggle("has-backdrop", Boolean(url));
    dlg.classList.toggle("is-poster-hero", !data.backdropUrl && Boolean(url));
  } else if (data.hasBackdrop) {
    backdrop.style.backgroundImage = `url("/backdrop/${item.id}${item.thumbVersion ? `?v=${encodeURIComponent(item.thumbVersion)}` : ""}")`;
    dlg.classList.add("has-backdrop");
  } else {
    backdrop.style.backgroundImage = `url("/thumb/${item.id}")`;
    dlg.classList.add("has-backdrop", "is-poster-hero");
  }
  const bits = [
    data.year || "",
    data.runtimeLabel || "",
    certLabel(data.certification),
    audioLanguagesOf(item).join(", ")
  ].filter(Boolean);
  dlg.querySelector(".info-line").textContent = bits.join("  ·  ");
  const ratings = dlg.querySelector(".info-ratings");
  ratings.innerHTML = "";
  const wanted = (data.ratings || []).filter((r) => r.source === "IMDb" || r.source === "Rotten Tomatoes");
  const shown = wanted.length ? wanted : (data.ratings || []).filter((r) => r.source === "TMDB");
  shown.forEach((r) => {
    const chip = infoChip(r.source, `${r.value}${r.scale || ""}`, RATING_CLASS[r.source] || "");
    chip.setAttribute("role", "listitem");
    if (r.votes) chip.title = `${fmtCount(r.votes)} votes`;
    ratings.append(chip);
  });
  if (!ratings.children.length && data.status === "ok") {
    const note = document.createElement("p");
    note.className = "info-note";
    note.textContent = "No ratings published for this title yet.";
    ratings.append(note);
  }
  if (data.omdbMissingKey) {
    const note = document.createElement("p");
    note.className = "info-note";
    if (data.canRefresh) {
      note.textContent = "Add an OMDb key in Settings to show IMDb and Rotten Tomatoes scores.";
      ratings.append(note);
    }
  }
  const actions = dlg.querySelector(".info-actions");
  actions.innerHTML = "";
  const entry = watchProgress[item.id];
  const resumeAt = Number(entry == null ? void 0 : entry.position) || 0;
  const fraction = watchedFraction(item.id);
  const canResume = resumeAt > 60 && fraction < 0.97;
  const play = document.createElement("button");
  play.type = "button";
  play.className = "info-play";
  play.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg><span>${canResume ? `Resume from ${formatPlayerTime(resumeAt)}` : "Play"}</span>`;
  play.addEventListener("click", () => {
    closeInfoSheet(dlg);
    if (!document.querySelector(".nf-player")) inlinePlayer(item);
  });
  if (item.ott) actions.append(item.ott.button());
  else actions.append(play);
  if (isLibraryVideo(item)) actions.append(myListButton(myListRefFor(item)));
  playSheetTrailer(dlg, data.trailer);
  if (canResume) {
    const restart = document.createElement("button");
    restart.type = "button";
    restart.className = "info-secondary";
    restart.textContent = "Start over";
    restart.addEventListener("click", () => __async(null, null, function* () {
      try {
        yield fetch(`/api/media/${item.id}/progress`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ position: 0, duration: Number(entry == null ? void 0 : entry.duration) || 0 })
        });
        watchProgress[item.id] = { position: 0, duration: Number(entry == null ? void 0 : entry.duration) || 0 };
      } catch (e) {
      }
      closeInfoSheet(dlg);
      if (!document.querySelector(".nf-player")) inlinePlayer(item);
    }));
    actions.append(restart);
  }
  if (canResume) {
    const bar = document.createElement("div");
    bar.className = "info-progress";
    bar.innerHTML = `<span style="width:${Math.round(fraction * 100)}%"></span>`;
    bar.title = `${Math.round(fraction * 100)}% watched`;
    actions.append(bar);
  }
  const overview = dlg.querySelector(".info-overview");
  overview.innerHTML = "";
  if (data.overview) {
    const p = document.createElement("p");
    p.className = "info-synopsis";
    p.textContent = data.overview;
    overview.append(p);
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight) || 25;
    if (p.scrollHeight > lineHeight * 4 + 1) {
      p.classList.add("is-clamped");
      const more = document.createElement("button");
      more.type = "button";
      more.className = "info-more";
      more.textContent = "More";
      more.setAttribute("aria-expanded", "false");
      more.addEventListener("click", () => {
        const clamped = p.classList.toggle("is-clamped");
        more.textContent = clamped ? "More" : "Less";
        more.setAttribute("aria-expanded", String(!clamped));
      });
      overview.append(more);
    }
  } else if (data.status !== "ok") {
    const p = document.createElement("p");
    p.className = "info-note";
    p.textContent = data.status === "no-key" ? "No TMDB key configured, so descriptions are unavailable." : "No match found for this title.";
    overview.append(p);
  }
  const genres = dlg.querySelector(".info-genres");
  genres.innerHTML = "";
  (data.genres || []).forEach((g) => {
    const pill = document.createElement("span");
    pill.className = "info-pill";
    pill.textContent = g;
    genres.append(pill);
  });
  const castSection = dlg.querySelector(".info-cast-section");
  const cast = dlg.querySelector(".info-cast");
  cast.innerHTML = "";
  const people = data.cast || [];
  castSection.hidden = !people.length;
  people.forEach((person) => {
    const card = document.createElement("div");
    card.className = "info-person";
    card.setAttribute("role", "listitem");
    const initials2 = person.name.split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("");
    const avatar = document.createElement("div");
    avatar.className = "info-avatar";
    avatar.textContent = initials2.toUpperCase();
    if (person.profile) {
      const img = document.createElement("img");
      img.src = person.profile;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => img.remove());
      avatar.append(img);
    }
    const name = document.createElement("span");
    name.className = "info-person-name";
    name.textContent = person.name;
    const role = document.createElement("span");
    role.className = "info-person-role";
    role.textContent = person.character || "";
    card.append(avatar, name, role);
    cast.append(card);
  });
  const facts = dlg.querySelector(".info-facts");
  facts.innerHTML = "";
  const addFact = (label, value) => {
    if (!value) return;
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    facts.append(dt, dd);
  };
  addFact("Directed by", (data.directors || []).join(", "));
  addFact("Written by", (data.writers || []).join(", "));
  addFact("Released", data.releaseDate || "");
  addFact("Country", (data.countries || []).join(", "));
  addFact("Awards", data.awards || "");
  addFact("Box office", data.boxOffice || "");
  if (!item.ott) {
    addFact("File", item.name);
    addFact("Size", fmt(item.size));
  }
  const admin = dlg.querySelector(".info-admin");
  admin.innerHTML = "";
  if (permissions.rename && !item.ott) {
    const renameBtn = document.createElement("button");
    renameBtn.type = "button";
    renameBtn.className = "info-secondary";
    renameBtn.textContent = "Rename title";
    renameBtn.addEventListener("click", () => {
      renameMediaItem(item, (title2) => {
        const shown2 = title2 || displayTitle(item);
        dlg.querySelector(".info-title").textContent = shown2;
        dlg.querySelector(".info-topbar-title").textContent = shown2;
      });
    });
    admin.append(renameBtn);
  }
  if (data.canRefresh) {
    const wrap = document.createElement("details");
    wrap.className = "info-rematch";
    wrap.innerHTML = `
      <summary>Wrong film?</summary>
      <p class="info-note">Search TMDB again with a title you type. This replaces the details for everyone.</p>`;
    const row = document.createElement("div");
    row.className = "info-rematch-row";
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = ((_a2 = data.query) == null ? void 0 : _a2.title) || "Film title";
    input.setAttribute("aria-label", "Film title to search");
    const go = document.createElement("button");
    go.type = "button";
    go.className = "info-secondary";
    go.textContent = "Re-match";
    go.addEventListener("click", () => __async(null, null, function* () {
      go.disabled = true;
      go.textContent = "Searching…";
      try {
        const res = yield fetch(`/api/media/${item.id}/info`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: input.value.trim() })
        });
        const next = yield res.json();
        if (!res.ok) throw new Error(next.error || "Re-match failed.");
        infoCache.set(item.id, next);
        renderInfo(dlg, item, next);
      } catch (err) {
        go.disabled = false;
        go.textContent = "Re-match";
        console.warn(err);
      }
    }));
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
  document.body.classList.add("info-sheet-open");
  const scroller = dlg.querySelector(".info-scroll");
  scroller.scrollTop = 0;
  dlg.classList.remove("is-stuck", "is-dragging", "is-settling");
  dlg.style.removeProperty("transform");
  dlg.style.removeProperty("--drag-progress");
  if (!dlg.open) dlg.showModal();
  scroller.focus({ preventScroll: true });
  const cached = infoCache.get(item.id);
  if (cached) renderInfo(dlg, item, cached);
  fetchMovieInfo(item).then((data) => {
    if (token !== infoRequestToken) return;
    renderInfo(dlg, item, data);
  }).catch(() => {
    if (token !== infoRequestToken) return;
    dlg.classList.remove("is-loading");
    dlg.querySelector(".info-line").textContent = "Details unavailable";
  });
}
const seriesInfoCache = /* @__PURE__ */ new Map();
function isEpisode(item) {
  var _a2;
  return Boolean((_a2 = item == null ? void 0 : item.series) == null ? void 0 : _a2.key);
}
function episodeOrder(a, b) {
  return a.series.season - b.series.season || a.series.episode - b.series.episode || String(a.name).localeCompare(String(b.name));
}
function episodeCode(item) {
  return item.episodeLabel || `S${item.series.season}:E${item.series.episode}`;
}
function groupSeries(list) {
  const entries = [];
  const groups = /* @__PURE__ */ new Map();
  for (const item of list) {
    if (!isEpisode(item)) {
      entries.push({ type: "item", item });
      continue;
    }
    let group = groups.get(item.series.key);
    if (!group) {
      group = { key: item.series.key, title: item.series.title, episodes: [], seasons: [] };
      groups.set(item.series.key, group);
      entries.push({ type: "series", group });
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
  var _a2;
  return ((_a2 = groupSeries(mediaItems.filter((item) => {
    var _a3;
    return ((_a3 = item.series) == null ? void 0 : _a3.key) === key;
  })).find((e) => e.type === "series")) == null ? void 0 : _a2.group) || null;
}
function nextUpEpisode(group) {
  const eps = group.episodes;
  if (!eps.length) return null;
  const inProgress2 = eps.filter((e) => {
    const f = watchedFraction(e.id);
    return f > 0 && f < 0.97;
  });
  if (inProgress2.length) return inProgress2[inProgress2.length - 1];
  let lastDone = -1;
  eps.forEach((e, i) => {
    if (watchedFraction(e.id) >= 0.97) lastDone = i;
  });
  return eps[lastDone + 1] || eps[0];
}
function playEpisode(group, item) {
  if (document.querySelector(".nf-player")) return;
  const idx = group.episodes.findIndex((e) => e.id === item.id);
  const next = idx >= 0 ? group.episodes[idx + 1] : null;
  inlinePlayer(item, () => {
    renderLibrary();
  }, {
    onEnded: next ? () => {
      showPlayerToast(`Next: ${episodeCode(next)}`, { ms: 4e3 });
      playEpisode(group, next);
    } : null,
    // Last episode: no successor, so the player falls back to genre suggestions.
    upNext: next ? { item: next, label: `${group.title} · ${episodeCode(next)}`, title: group.title, code: episodeCode(next) } : null,
    // In-player episode list: jump straight to any episode of the show.
    series: { group, play: (ep) => playEpisode(group, ep) }
  });
}
function fetchSeriesInfo(_0) {
  return __async(this, arguments, function* (group, { refresh = false } = {}) {
    if (!refresh && seriesInfoCache.has(group.key)) return seriesInfoCache.get(group.key);
    const res = yield fetch(`/api/series/${encodeURIComponent(group.key)}/info`, refresh ? { method: "POST" } : void 0);
    if (!res.ok) throw new Error("Could not load details.");
    const data = yield res.json();
    seriesInfoCache.set(group.key, data);
    return data;
  });
}
function mountSeriesTile(group, index) {
  const card = document.querySelector("#card").content.cloneNode(true);
  const tile = card.querySelector(".tile");
  tile.classList.add("tile--poster", "tile--series");
  tile.dataset.seriesKey = group.key;
  tile.style.animationDelay = `${Math.min(index, 12) * 40}ms`;
  const first = group.episodes[0];
  const nextUp = nextUpEpisode(group);
  const wrap = document.createElement("div");
  wrap.className = "video-thumb is-loading is-playable";
  const img = document.createElement("img");
  img.src = `/thumb/${first.id}?v=poster&w=300`;
  img.alt = group.title;
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("load", () => {
    wrap.classList.remove("is-loading");
    img.classList.add("is-ready");
  });
  img.addEventListener("error", () => {
    wrap.classList.remove("is-loading");
    wrap.classList.add("no-thumb");
    img.remove();
  });
  wrap.append(img);
  const tag = document.createElement("span");
  tag.className = "series-tag";
  tag.textContent = group.seasons.length > 1 ? `${group.seasons.length} seasons` : "Series";
  wrap.append(tag);
  wrap.tabIndex = 0;
  wrap.setAttribute("role", "button");
  wrap.setAttribute("aria-label", `Episodes of ${group.title}`);
  wrap.addEventListener("click", () => openSeriesSheet(group));
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openSeriesSheet(group);
    }
  });
  tile.querySelector(".preview").append(wrap);
  if (nextUp && watchedFraction(nextUp.id) > 0) applyWatchBar(tile, nextUp.id);
  tile.querySelector(".name").textContent = group.title;
  tile.querySelector(".name").title = group.title;
  tile.querySelector(".type-badge").hidden = true;
  const n = group.episodes.length;
  const detail = nextUp && (watchedFraction(nextUp.id) > 0 || nextUp !== first) ? `Continue ${episodeCode(nextUp)} · ${n} episode${n === 1 ? "" : "s"}` : `${n} episode${n === 1 ? "" : "s"} · ${group.seasons.length} season${group.seasons.length === 1 ? "" : "s"}`;
  tile.querySelector(".detail").textContent = detail;
  return card;
}
function renderSeriesSkeleton(dlg, group) {
  dlg.classList.add("is-series", "is-loading");
  dlg.classList.remove("has-backdrop", "is-poster-hero");
  dlg.querySelector(".info-title").textContent = group.title;
  dlg.querySelector(".info-topbar-title").textContent = group.title;
  dlg.querySelector(".info-tagline").textContent = "";
  dlg.querySelector(".info-line").textContent = "Loading details…";
  dlg.querySelector(".info-backdrop").style.backgroundImage = "";
  [".info-ratings", ".info-actions", ".info-overview", ".info-genres", ".info-facts", ".info-admin", ".info-episodes"].forEach((sel) => {
    dlg.querySelector(sel).innerHTML = "";
  });
  dlg.querySelector(".info-cast-section").hidden = true;
  dlg.querySelector(".info-episodes-section").hidden = false;
  dlg.querySelector(".info-season-select").hidden = true;
}
function renderSeries(dlg, group, data) {
  dlg.classList.remove("is-loading");
  const info = data || { status: "none", seasons: {} };
  const title = info.title || group.title;
  dlg.querySelector(".info-title").textContent = title;
  dlg.querySelector(".info-topbar-title").textContent = title;
  dlg.querySelector(".info-tagline").textContent = info.tagline || "";
  const backdrop = dlg.querySelector(".info-backdrop");
  dlg.classList.remove("is-poster-hero");
  if (info.hasBackdrop) {
    backdrop.style.backgroundImage = `url("/backdrop/series/${group.key}")`;
  } else {
    backdrop.style.backgroundImage = `url("/thumb/${group.episodes[0].id}")`;
    dlg.classList.add("is-poster-hero");
  }
  dlg.classList.add("has-backdrop");
  const years = info.year ? info.endYear && info.endYear !== info.year ? `${info.year}–${info.endYear}` : String(info.year) : "";
  const seasonsLabel = `${group.seasons.length} season${group.seasons.length === 1 ? "" : "s"}`;
  dlg.querySelector(".info-line").textContent = [years, seasonsLabel, certLabel(info.certification)].filter(Boolean).join("  ·  ");
  const ratings = dlg.querySelector(".info-ratings");
  ratings.innerHTML = "";
  (info.ratings || []).forEach((r) => {
    const chip = infoChip(r.source, `${r.value}${r.scale || ""}`, RATING_CLASS[r.source] || "");
    chip.setAttribute("role", "listitem");
    if (r.votes) chip.title = `${fmtCount(r.votes)} votes`;
    ratings.append(chip);
  });
  const actions = dlg.querySelector(".info-actions");
  actions.innerHTML = "";
  playSheetTrailer(dlg, info.trailer);
  const nextUp = nextUpEpisode(group);
  if (nextUp) {
    const entry = watchProgress[nextUp.id];
    const resumeAt = Number(entry == null ? void 0 : entry.position) || 0;
    const fraction = watchedFraction(nextUp.id);
    const canResume = resumeAt > 60 && fraction < 0.97;
    const play = document.createElement("button");
    play.type = "button";
    play.className = "info-play";
    play.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg><span>${canResume ? `Resume ${episodeCode(nextUp)}` : `Play ${episodeCode(nextUp)}`}</span>`;
    play.addEventListener("click", () => {
      closeInfoSheet(dlg);
      playEpisode(group, nextUp);
    });
    actions.append(play);
    if (canResume) {
      const bar = document.createElement("div");
      bar.className = "info-progress";
      bar.innerHTML = `<span style="width:${Math.round(fraction * 100)}%"></span>`;
      bar.title = `${Math.round(fraction * 100)}% of ${episodeCode(nextUp)} watched`;
      actions.append(bar);
    }
  }
  actions.append(myListButton(`s:${group.key}`));
  const overview = dlg.querySelector(".info-overview");
  overview.innerHTML = "";
  if (info.overview) {
    const p = document.createElement("p");
    p.className = "info-synopsis";
    p.textContent = info.overview;
    overview.append(p);
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight) || 25;
    if (p.scrollHeight > lineHeight * 4 + 1) {
      p.classList.add("is-clamped");
      const more = document.createElement("button");
      more.type = "button";
      more.className = "info-more";
      more.textContent = "More";
      more.setAttribute("aria-expanded", "false");
      more.addEventListener("click", () => {
        const clamped = p.classList.toggle("is-clamped");
        more.textContent = clamped ? "More" : "Less";
        more.setAttribute("aria-expanded", String(!clamped));
      });
      overview.append(more);
    }
  } else if (info.status && info.status !== "ok") {
    const p = document.createElement("p");
    p.className = "info-note";
    p.textContent = info.status === "no-key" ? "No TMDB key configured, so descriptions are unavailable." : "No match found for this show.";
    overview.append(p);
  }
  const genres = dlg.querySelector(".info-genres");
  genres.innerHTML = "";
  (info.genres || []).forEach((g) => {
    const pill = document.createElement("span");
    pill.className = "info-pill";
    pill.textContent = g;
    genres.append(pill);
  });
  const section = dlg.querySelector(".info-episodes-section");
  section.hidden = false;
  const select = dlg.querySelector(".info-season-select");
  const list = dlg.querySelector(".info-episodes");
  const seasonName = (n) => {
    var _a2, _b2;
    return ((_b2 = (_a2 = info.seasons) == null ? void 0 : _a2[String(n)]) == null ? void 0 : _b2.name) || `Season ${n}`;
  };
  select.innerHTML = "";
  group.seasons.forEach((n) => {
    const opt = document.createElement("option");
    opt.value = String(n);
    opt.textContent = seasonName(n);
    select.append(opt);
  });
  select.hidden = group.seasons.length < 2;
  const preferred = nextUp ? nextUp.series.season : group.seasons[0];
  select.value = String(preferred);
  const renderSeason = (n) => {
    var _a2;
    list.innerHTML = "";
    const meta = (_a2 = info.seasons) == null ? void 0 : _a2[String(n)];
    group.episodes.filter((e) => e.series.season === n).forEach((ep) => {
      var _a3;
      const tm = (_a3 = meta == null ? void 0 : meta.episodes) == null ? void 0 : _a3.find((x) => x.number === ep.series.episode);
      const row = document.createElement("div");
      row.className = "ep-row";
      row.setAttribute("role", "listitem");
      if (nextUp && nextUp.id === ep.id) row.classList.add("is-next");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ep-main";
      const fraction = watchedFraction(ep.id);
      const name = (tm == null ? void 0 : tm.name) || `Episode ${ep.series.episode}`;
      btn.setAttribute("aria-label", `Play ${episodeCode(ep)} ${name}`);
      const num = document.createElement("span");
      num.className = "ep-num";
      num.textContent = String(ep.series.episode);
      const still = document.createElement("span");
      still.className = "ep-still";
      const simg = document.createElement("img");
      simg.alt = "";
      simg.loading = "lazy";
      simg.decoding = "async";
      simg.src = (tm == null ? void 0 : tm.still) || `/thumb/${ep.id}`;
      simg.addEventListener("error", () => {
        if (simg.src.includes("image.tmdb.org")) simg.src = `/thumb/${ep.id}`;
        else simg.remove();
      });
      still.append(simg);
      still.insertAdjacentHTML("beforeend", '<span class="ep-play"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg></span>');
      if (fraction > 0) {
        const bar = document.createElement("span");
        bar.className = "ep-progress";
        bar.innerHTML = `<span style="width:${Math.max(2, Math.round(fraction * 100))}%"></span>`;
        still.append(bar);
      }
      const body = document.createElement("span");
      body.className = "ep-body";
      const t = document.createElement("span");
      t.className = "ep-title";
      t.textContent = name;
      const m = document.createElement("span");
      m.className = "ep-meta";
      const bits = [(tm == null ? void 0 : tm.runtimeLabel) || "", fmt(ep.size)];
      if (fraction >= 0.97) bits.push("Watched");
      else if (fraction > 0) bits.push(`${Math.round(fraction * 100)}% watched`);
      m.textContent = bits.filter(Boolean).join(" · ");
      body.append(t, m);
      if (tm == null ? void 0 : tm.overview) {
        const o = document.createElement("span");
        o.className = "ep-overview";
        o.textContent = tm.overview;
        body.append(o);
      }
      btn.append(num, still, body);
      btn.addEventListener("click", () => {
        closeInfoSheet(dlg);
        playEpisode(group, ep);
      });
      row.append(btn);
      if (permissions.rename) {
        const ren = document.createElement("button");
        ren.type = "button";
        ren.className = "ep-rename";
        ren.title = `Rename ${episodeCode(ep)}`;
        ren.setAttribute("aria-label", `Rename ${episodeCode(ep)}`);
        ren.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M4 13.5 12.6 4.9l2.5 2.5L6.5 16H4v-2.5Zm10.8-9.3 1 1a1.2 1.2 0 0 1 0 1.7l-1 1-2.5-2.5 1-1a1.2 1.2 0 0 1 1.5-.2Z"/></svg>';
        ren.addEventListener("click", (e) => {
          e.stopPropagation();
          renameMediaItem(ep, () => {
            t.textContent = displayTitle(ep);
          });
        });
        row.append(ren);
      }
      if (permissions.delete && (ep.source !== "folder" || isAdmin)) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "ep-delete";
        del.title = `Delete ${episodeCode(ep)}`;
        del.setAttribute("aria-label", `Delete ${episodeCode(ep)}`);
        del.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7.5 3h5l.5 1.5H16v1.5H4V4.5h3l.5-1.5ZM5.5 7h9l-.7 9.2A1.5 1.5 0 0 1 12.3 17.5H7.7a1.5 1.5 0 0 1-1.5-1.3L5.5 7Z"/></svg>';
        del.addEventListener("click", (e) => {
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
  const castSection = dlg.querySelector(".info-cast-section");
  const cast = dlg.querySelector(".info-cast");
  cast.innerHTML = "";
  const people = info.cast || [];
  castSection.hidden = !people.length;
  people.forEach((person) => {
    const card = document.createElement("div");
    card.className = "info-person";
    card.setAttribute("role", "listitem");
    const initials2 = person.name.split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("");
    const avatar = document.createElement("div");
    avatar.className = "info-avatar";
    avatar.textContent = initials2.toUpperCase();
    if (person.profile) {
      const img = document.createElement("img");
      img.src = person.profile;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => img.remove());
      avatar.append(img);
    }
    const pname = document.createElement("span");
    pname.className = "info-person-name";
    pname.textContent = person.name;
    const role = document.createElement("span");
    role.className = "info-person-role";
    role.textContent = person.character || "";
    card.append(avatar, pname, role);
    cast.append(card);
  });
  const facts = dlg.querySelector(".info-facts");
  facts.innerHTML = "";
  const addFact = (label, value) => {
    if (!value) return;
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    facts.append(dt, dd);
  };
  addFact("Created by", (info.creators || []).join(", "));
  addFact("Network", (info.networks || []).join(", "));
  addFact("Status", info.showStatus || "");
  const inLibrary = group.episodes.length;
  addFact("In library", info.episodeCount ? `${inLibrary} of ${info.episodeCount} episode${info.episodeCount === 1 ? "" : "s"}` : `${inLibrary} episode${inLibrary === 1 ? "" : "s"}`);
  addFact("Folder", group.episodes[0].name.split(/[\\/]/).slice(0, -1).join("/") || "—");
  addFact("Total size", fmt(group.episodes.reduce((sum, e) => sum + (Number(e.size) || 0), 0)));
  const admin = dlg.querySelector(".info-admin");
  admin.innerHTML = "";
  if (info.canRefresh) {
    const wrap = document.createElement("details");
    wrap.className = "info-rematch";
    wrap.innerHTML = `
      <summary>Details look wrong?</summary>
      <p class="info-note">Fetch the show and episode details from TMDB again. This replaces them for everyone.</p>`;
    const row = document.createElement("div");
    row.className = "info-rematch-row";
    const go = document.createElement("button");
    go.type = "button";
    go.className = "info-secondary";
    go.textContent = "Refresh details";
    go.addEventListener("click", () => __async(null, null, function* () {
      go.disabled = true;
      go.textContent = "Fetching…";
      try {
        const next = yield fetchSeriesInfo(group, { refresh: true });
        renderSeries(dlg, group, next);
      } catch (err) {
        go.disabled = false;
        go.textContent = "Refresh details";
        console.warn(err);
      }
    }));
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
  document.body.classList.add("info-sheet-open");
  const scroller = dlg.querySelector(".info-scroll");
  scroller.scrollTop = 0;
  dlg.classList.remove("is-stuck", "is-dragging", "is-settling");
  dlg.style.removeProperty("transform");
  dlg.style.removeProperty("--drag-progress");
  if (!dlg.open) dlg.showModal();
  scroller.focus({ preventScroll: true });
  const cached = seriesInfoCache.get(group.key);
  if (cached) renderSeries(dlg, group, cached);
  fetchSeriesInfo(group).then((data) => {
    if (token !== infoRequestToken) return;
    renderSeries(dlg, group, data);
  }).catch(() => {
    if (token !== infoRequestToken) return;
    renderSeries(dlg, group, null);
    dlg.querySelector(".info-line").textContent = "Details unavailable";
  });
}
function videoThumb(item) {
  const url = `/media/${item.id}`;
  const wrap = document.createElement("div");
  wrap.className = "video-thumb is-loading is-playable";
  wrap.dataset.external = "1";
  wrap.dataset.url = url;
  wrap.dataset.name = item.name || "video";
  wrap.dataset.mime = item.mime;
  const img = document.createElement("img");
  img.src = `/thumb/${item.id}?v=${encodeURIComponent((item.thumbStyle || "frame") + (item.thumbVersion ? `-${item.thumbVersion}` : ""))}&w=300`;
  img.alt = item.movieTitle || item.name || "Video";
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("load", () => {
    wrap.classList.remove("is-loading");
    img.classList.add("is-ready");
  });
  img.addEventListener("error", () => {
    if (!img.dataset.retried) {
      img.dataset.retried = "1";
      img.src = `/thumb/${item.id}?retry=${Date.now()}&w=300`;
      return;
    }
    wrap.classList.remove("is-loading");
    wrap.classList.add("no-thumb");
    img.remove();
  });
  wrap.append(img);
  const play = () => {
    if (document.querySelector(".nf-player")) return;
    inlinePlayer(item);
  };
  const title = item.movieTitle || item.name;
  if (hasMovieInfo(item)) {
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "button");
    wrap.setAttribute("aria-label", `Details for ${title}`);
    wrap.addEventListener("click", () => openInfoSheet(item));
    wrap.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openInfoSheet(item);
      }
    });
    return wrap;
  }
  wrap.append(playBadge());
  wrap.tabIndex = 0;
  wrap.setAttribute("role", "button");
  wrap.setAttribute("aria-label", `Play ${item.name}`);
  wrap.addEventListener("click", play);
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      play();
    }
  });
  return wrap;
}
function isHeic(mime) {
  return mime === "image/heic" || mime === "image/heif" || mime === "image/heic-sequence";
}
function openLightbox(item) {
  const mediaUrl = `/media/${item.id}`;
  const viewUrl = isHeic(item.mime) ? `/thumb/${item.id}?v=${encodeURIComponent(item.thumbStyle || "frame")}` : mediaUrl;
  lightboxImg.src = viewUrl;
  lightboxImg.alt = item.name || "Photo";
  lightboxCaption.textContent = item.name || "";
  lightboxDownload.href = `${mediaUrl}?download=1`;
  lightboxDownload.setAttribute("download", item.name || "photo");
  lightboxDownload.hidden = false;
  if (typeof lightbox.showModal === "function") lightbox.showModal();
  else lightbox.setAttribute("open", "");
}
function closeLightbox() {
  if (typeof lightbox.close === "function") lightbox.close();
  else lightbox.removeAttribute("open");
  lightboxImg.removeAttribute("src");
}
function imagePreview(item) {
  const url = `/media/${item.id}`;
  const wrap = document.createElement("button");
  wrap.type = "button";
  wrap.className = "image-thumb";
  wrap.setAttribute("aria-label", `Open ${item.name || "photo"}`);
  const img = document.createElement("img");
  img.src = isHeic(item.mime) ? `/thumb/${item.id}?v=${encodeURIComponent(item.thumbStyle || "frame")}` : url;
  img.alt = item.name || "";
  img.loading = "lazy";
  img.decoding = "async";
  img.draggable = false;
  wrap.append(img);
  wrap.addEventListener("click", () => openLightbox(item));
  return wrap;
}
function preview(item) {
  const url = `/media/${item.id}`;
  if (item.mime.startsWith("image/")) {
    return imagePreview(item);
  }
  if (item.mime.startsWith("video/")) {
    return videoThumb(item);
  }
  if (item.mime.startsWith("audio/")) {
    const a2 = document.createElement("audio");
    a2.src = url;
    a2.controls = true;
    a2.preload = "metadata";
    return a2;
  }
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.className = "doc-link";
  a.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M4 1.5A1.5 1.5 0 0 0 2.5 3v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V5.207L9.793 1.5H4Zm5.5.707L12.793 5H10a.5.5 0 0 1-.5-.5V2.207Z"/></svg> Open PDF';
  return a;
}
function isDownloadable(_item) {
  return true;
}
function isBulkDownloadable(item) {
  return item.source !== "folder";
}
function canBulkSelect() {
  return activeAlbum !== "all" && activeAlbum !== "movies";
}
function selectableItems(list = filteredItems()) {
  return list.filter(isBulkDownloadable);
}
function currentFolderLabel() {
  if (activeAlbum === "general") return "uploads";
  const album = albumItems.find((a) => a.id === activeAlbum);
  return (album == null ? void 0 : album.name) || "cinewave";
}
function clearSelection() {
  selectedIds.clear();
  updateSelectionBar();
  document.querySelectorAll(".tile.is-selected").forEach((tile) => {
    tile.classList.remove("is-selected");
    const cb = tile.querySelector(".tile-select");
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
  const a = document.createElement("a");
  a.href = `/media/${item.id}?download=1`;
  a.download = item.name || "download";
  a.rel = "noopener";
  document.body.append(a);
  a.click();
  a.remove();
}
function downloadIndividually(items) {
  return __async(this, null, function* () {
    for (let i = 0; i < items.length; i += 1) {
      triggerFileDownload(items[i]);
      if (i < items.length - 1) {
        yield new Promise((resolve) => {
          setTimeout(resolve, 350);
        });
      }
    }
  });
}
function downloadAsZip(items, zipName) {
  return __async(this, null, function* () {
    const r = yield fetch("/api/download/zip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ids: items.map((item) => item.id),
        name: zipName
      })
    });
    if (!r.ok) {
      const body = yield r.json().catch(() => ({}));
      throw new Error(body.error || "ZIP download failed.");
    }
    const blob = yield r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${zipName.replace(/\s+/g, "-")}.zip`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  });
}
function closeDownloadDialog() {
  if (typeof downloadSheet.close === "function") downloadSheet.close();
  else downloadSheet.removeAttribute("open");
  pendingDownloadItems = [];
}
function openDownloadDialog(items) {
  if (!items.length) return;
  pendingDownloadItems = items;
  downloadSheetCount.textContent = items.length === 1 ? items[0].name : `${items.length} files from ${currentFolderLabel()}`;
  if (typeof downloadSheet.showModal === "function") downloadSheet.showModal();
  else downloadSheet.setAttribute("open", "");
}
function addTileDownload(tile, item) {
  addTileOverflowMenu(tile, item);
}
function addTileSelect(tile, item) {
  if (!canBulkSelect() || !isBulkDownloadable(item)) return;
  const cb = document.createElement("input");
  cb.type = "checkbox";
  cb.className = "tile-select";
  cb.checked = selectedIds.has(item.id);
  cb.setAttribute("aria-label", `Select ${displayTitle(item) || item.name}`);
  tile.classList.toggle("is-selected", cb.checked);
  cb.addEventListener("click", (e) => e.stopPropagation());
  cb.addEventListener("change", () => {
    if (cb.checked) selectedIds.add(item.id);
    else selectedIds.delete(item.id);
    tile.classList.toggle("is-selected", cb.checked);
    updateSelectionBar();
  });
  tile.append(cb);
}
function displayTitle(item) {
  return item.movieTitle || item.name || "";
}
function sortKey(item) {
  return displayTitle(item).replace(/^(the|a|an)\s+/i, "").trim().toUpperCase();
}
function filteredItems() {
  let list = [...mediaItems];
  if (activeAlbum === "general") list = list.filter((item) => item.source === "upload" && !item.albumId);
  else if (activeAlbum === "movies") list = list.filter((item) => item.source === "folder");
  else if (activeAlbum !== "all") list = list.filter((item) => item.albumId === activeAlbum);
  if (activeLanguage !== "all" && (activeAlbum === "movies" || activeAlbum === "all")) {
    list = list.filter((item) => item.source !== "folder" || itemLanguages(item).includes(activeLanguage));
  }
  const q = searchQuery.trim().toLowerCase();
  if (q) {
    list = list.filter((item) => {
      const title = displayTitle(item).toLowerCase();
      const name = (item.name || "").toLowerCase();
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
  var _a2, _b2;
  const hasMovies = mediaItems.some((item) => item.source === "folder");
  const hasGeneral = mediaItems.some((item) => item.source === "upload" && !item.albumId);
  const chips = [
    { id: "all", label: "All", count: mediaItems.length }
  ];
  if (hasMovies) {
    chips.push({
      id: "movies",
      label: "Movies",
      count: mediaItems.filter((item) => item.source === "folder").length
    });
  }
  for (const album of albumItems) {
    chips.push({ id: album.id, label: album.name, count: album.count || 0, deletable: true, album });
  }
  if (hasGeneral) {
    chips.push({
      id: "general",
      label: "Uploads",
      count: mediaItems.filter((item) => item.source === "upload" && !item.albumId).length
    });
  }
  const onlyMovies = chips.every((chip) => chip.id === "all" || chip.id === "movies");
  if (onlyMovies && activeAlbum === "movies") {
    activeAlbum = "all";
    storageSet(ALBUM_KEY, "all");
  }
  albumRail.hidden = (chips.length <= 1 || onlyMovies) && !(permissions.delete && albumItems.length);
  albumRail.innerHTML = "";
  for (const chip of chips) {
    const wrap = document.createElement("div");
    wrap.className = "album-chip-wrap" + (chip.id === activeAlbum ? " is-active" : "");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "album-chip" + (chip.id === activeAlbum ? " is-active" : "");
    btn.setAttribute("aria-pressed", String(chip.id === activeAlbum));
    btn.innerHTML = `<span class="album-chip-name">${escapeHtml(chip.label)}</span><span class="album-chip-count">${chip.count}</span>`;
    btn.addEventListener("click", () => {
      if (activeAlbum !== chip.id) clearSelection();
      activeAlbum = chip.id;
      storageSet(ALBUM_KEY, chip.id);
      renderLibrary();
    });
    wrap.append(btn);
    if ((_a2 = chip.album) == null ? void 0 : _a2.canManage) {
      const share = document.createElement("button");
      share.type = "button";
      share.className = "album-chip-share";
      share.title = `Who can see “${chip.label}”`;
      share.setAttribute("aria-label", `Sharing settings for ${chip.label}`);
      share.innerHTML = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 9.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5Zm7 .5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM2 15.25C2 13 4.24 11.25 7 11.25S12 13 12 15.25c0 .69-.56 1.25-1.25 1.25h-7.5C2.56 16.5 2 15.94 2 15.25Zm11.1 1.25h3.65c.69 0 1.25-.56 1.25-1.25 0-1.8-1.79-3.25-4-3.25-.55 0-1.07.09-1.55.25.98.8 1.6 1.86 1.6 3 0 .45-.34.9-.95 1.25Z"/></svg>';
      share.addEventListener("click", (e) => {
        e.stopPropagation();
        openShareSheet(chip.album);
      });
      wrap.append(share);
    }
    const mayDeleteChip = permissions.delete || ((_b2 = chip.album) == null ? void 0 : _b2.owner) && chip.album.owner === myMemberKey();
    if (mayDeleteChip && chip.deletable) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "album-chip-delete";
      del.title = `Delete folder “${chip.label}”`;
      del.setAttribute("aria-label", `Delete folder ${chip.label}`);
      del.innerHTML = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7.5 3h5l.5 1.5H16v1.5H4V4.5h3l.5-1.5ZM5.5 7h9l-.7 9.2A1.5 1.5 0 0 1 12.3 17.5H7.7a1.5 1.5 0 0 1-1.5-1.3L5.5 7Z"/></svg>';
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteAlbum(chip.id, chip.label);
      });
      wrap.append(del);
    }
    albumRail.append(wrap);
  }
}
function deleteAlbum(albumId, albumName) {
  return __async(this, null, function* () {
    if (!permissions.delete) return;
    const ok = confirm(`Delete folder “${albumName}” and all media inside it? This cannot be undone.`);
    if (!ok) return;
    try {
      const r = yield fetch(`/api/albums/${albumId}`, { method: "DELETE" });
      const body = yield r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || "Delete failed");
      if (activeAlbum === albumId) {
        activeAlbum = "all";
        storageSet(ALBUM_KEY, "all");
      }
      showPlayerToast(`Deleted folder “${albumName}”.`);
      yield load();
    } catch (err) {
      showPlayerToast(err.message || "Could not delete folder.");
    }
  });
}
function renameMediaItem(item, onDone) {
  return __async(this, null, function* () {
    if (!permissions.rename) return;
    const current = displayTitle(item);
    const next = prompt(`Rename “${current}”

Type a new title, or clear the box to restore the original name.`, current);
    if (next === null) return;
    const title = next.trim();
    try {
      const r = yield fetch(`/api/media/${item.id}/title`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
      });
      const body = yield r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || "Rename failed");
      item.movieTitle = body.title || void 0;
      showPlayerToast(body.title ? `Renamed to “${body.title}”.` : "Restored original title.");
      try {
        const mediaRes = yield fetch("/api/media");
        if (mediaRes.ok) {
          mediaItems = yield mediaRes.json();
          renderLibrary();
        }
      } catch (e) {
      }
      if (typeof onDone === "function") onDone(body.title || null);
    } catch (err) {
      showPlayerToast(err.message || "Could not rename.");
    }
  });
}
function fetchViewers(ids) {
  return __async(this, null, function* () {
    try {
      const r = yield fetch("/api/manage/viewers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids })
      });
      return r.ok ? yield r.json() : null;
    } catch (e) {
      return null;
    }
  });
}
function viewerAgo(iso) {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 864e5);
  if (!(days >= 0)) return "";
  return days === 0 ? "Today" : days === 1 ? "Yesterday" : `${days} days ago`;
}
function viewerNode(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function viewerRow(v, kind, prefix) {
  const li = viewerNode("li", "viewer-row");
  const pc = !/@/.test(v.who);
  const avatar = viewerNode("span", `viewer-avatar${pc ? " is-pc" : ""}`);
  avatar.setAttribute("aria-hidden", "true");
  if (pc) {
    avatar.innerHTML = '<svg viewBox="0 0 20 20" width="15" height="15"><path fill="currentColor" d="M3 5.25A2.25 2.25 0 0 1 5.25 3h9.5A2.25 2.25 0 0 1 17 5.25v6.5A2.25 2.25 0 0 1 14.75 14H11v1.5h1.75a.75.75 0 0 1 0 1.5h-5.5a.75.75 0 0 1 0-1.5H9V14H5.25A2.25 2.25 0 0 1 3 11.75v-6.5Zm2.25-.75a.75.75 0 0 0-.75.75v6.5c0 .41.34.75.75.75h9.5a.75.75 0 0 0 .75-.75v-6.5a.75.75 0 0 0-.75-.75h-9.5Z"/></svg>';
  } else {
    avatar.textContent = v.who.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "?";
  }
  const text = viewerNode("span", "viewer-text");
  const name = viewerNode("span", "viewer-name", v.who);
  name.title = pc ? "The vault PC (superadmin), no email sign-in" : v.who;
  const sub = viewerNode("span", "viewer-sub");
  const at = formatPlayerTime(v.position);
  sub.textContent = kind === "now" ? [prefix, v.device, v.state === "paused" ? `Paused at ${at}` : `At ${at}`].filter(Boolean).join(" · ") : [prefix, `Stopped at ${at}`, viewerAgo(v.updatedAt)].filter(Boolean).join(" · ");
  text.append(name, sub);
  const pct = v.duration ? Math.min(100, Math.max(2, v.position / v.duration * 100)) : 0;
  const bar = viewerNode("span", "viewer-progress");
  bar.setAttribute("aria-label", `${Math.round(pct)}% watched`);
  const fill = viewerNode("span");
  fill.style.width = `${pct}%`;
  bar.append(fill);
  li.append(avatar, text, bar);
  return li;
}
function viewerGroupsNode(data, labelFor = () => "") {
  const wrap = viewerNode("div", "viewer-groups");
  const group = (kind, title, note) => {
    const rows = data.items.flatMap((r) => r[kind].map((v) => viewerRow(v, kind, labelFor(r.id))));
    if (!rows.length) return;
    const g = viewerNode("section", `viewer-group is-${kind}`);
    const head = viewerNode("div", "viewer-group-head");
    head.append(viewerNode("span", "viewer-dot"), viewerNode("span", "viewer-group-title", `${title} · ${rows.length}`));
    const list = viewerNode("ul", "viewer-list");
    list.setAttribute("role", "list");
    list.append(...rows);
    g.append(head, list, viewerNode("p", "viewer-note", note));
    wrap.append(g);
  };
  group("now", "Watching now", "Deleting stops their playback straight away.");
  group("partway", "Partway through", "They lose their place and can’t finish it.");
  if (!wrap.children.length) {
    const ok = viewerNode("p", "viewer-clear");
    ok.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm3.53 6.03-4 4a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06L9 10.44l3.47-3.47a.75.75 0 1 1 1.06 1.06Z"/></svg>';
    ok.append("Nobody is watching it or partway through.");
    wrap.append(ok);
  }
  return wrap;
}
function confirmDeleteDialog(item, { isMovie, label }) {
  const dlg = document.getElementById("delete-confirm");
  if (!dlg || typeof dlg.showModal !== "function") {
    return Promise.resolve(confirm(`Delete “${label}”? This cannot be undone.`));
  }
  const title = dlg.querySelector("#delete-confirm-title");
  const body = dlg.querySelector(".delete-confirm-body");
  const viewersBox = dlg.querySelector(".delete-confirm-viewers");
  const go = dlg.querySelector(".delete-confirm-go");
  title.textContent = `Delete “${label}”?`;
  body.textContent = isMovie ? "The movie file is removed from the PC for everyone. This can’t be undone." : "This file is removed for everyone. This can’t be undone.";
  go.textContent = isMovie ? "Delete movie" : "Delete";
  go.disabled = true;
  viewersBox.replaceChildren(viewerNode("p", "viewer-checking", "Checking who’s watching…"));
  const token = confirmDeleteDialog.token = (confirmDeleteDialog.token || 0) + 1;
  fetchViewers([item.id]).then((data) => {
    if (token !== confirmDeleteDialog.token || !dlg.open) return;
    viewersBox.replaceChildren(data ? viewerGroupsNode(data) : viewerNode("p", "viewer-checking", "Couldn’t check who’s watching."));
    if (data == null ? void 0 : data.watchingNow) go.textContent = "Delete anyway";
    go.disabled = false;
  });
  dlg.returnValue = "";
  dlg.showModal();
  dlg.querySelector(".delete-confirm-cancel").focus();
  return new Promise((resolve) => {
    dlg.addEventListener("close", () => resolve(dlg.returnValue === "delete"), { once: true });
  });
}
function deleteMediaItem(item) {
  return __async(this, null, function* () {
    const isMovie = item.source === "folder";
    if (!permissions.delete || isMovie && !isAdmin) return;
    const label = displayTitle(item) || item.name || "this item";
    if (!(yield confirmDeleteDialog(item, { isMovie, label }))) return;
    try {
      const r = yield fetch(`/api/media/${item.id}`, { method: "DELETE" });
      const body = yield r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || "Delete failed");
      showPlayerToast(`Deleted “${label}”.`);
      yield load();
    } catch (err) {
      showPlayerToast(err.message || "Could not delete.");
    }
  });
}
function itemLanguages(item) {
  return item.languages || (item.language ? [item.language] : []);
}
function audioLanguagesOf(item) {
  var _a2;
  return ((_a2 = item.audioLanguages) == null ? void 0 : _a2.length) ? item.audioLanguages : itemLanguages(item);
}
function languageLabel(item) {
  const langs = audioLanguagesOf(item);
  if (!langs.length) return "";
  if (langs.length <= 2) return langs.join(" · ");
  return `${langs[0]} +${langs.length - 1}`;
}
function isDubbedForLanguage(item, lang) {
  if (!itemLanguages(item).includes(lang)) return false;
  if (item.language && item.language !== lang) return true;
  return Boolean(item.originalLanguage && item.originalLanguage !== lang);
}
function buildLanguageRail() {
  if (!langRail) return;
  const inMoviesView = activeAlbum === "movies" || activeAlbum === "all";
  const counts = /* @__PURE__ */ new Map();
  for (const item of mediaItems) {
    if (item.source !== "folder") continue;
    for (const lang of itemLanguages(item)) {
      counts.set(lang, (counts.get(lang) || 0) + 1);
    }
  }
  const langs = [...counts.keys()].sort((a, b) => a.localeCompare(b));
  if (!inMoviesView || !langs.length) {
    langRail.hidden = true;
    return;
  }
  if (activeLanguage !== "all" && !counts.has(activeLanguage)) {
    activeLanguage = "all";
    storageRemove(LANG_KEY);
  }
  langRail.hidden = false;
  langRail.innerHTML = "";
  const label = document.createElement("label");
  label.className = "lang-rail-label";
  label.setAttribute("for", "lang-select");
  label.textContent = "Browse by language";
  const select = document.createElement("select");
  select.id = "lang-select";
  select.className = "lang-select";
  const optAll = document.createElement("option");
  optAll.value = "all";
  optAll.textContent = "All languages";
  select.append(optAll);
  for (const lang of langs) {
    const opt = document.createElement("option");
    opt.value = lang;
    opt.textContent = `${lang} (${counts.get(lang)})`;
    select.append(opt);
  }
  select.value = activeLanguage;
  select.addEventListener("change", () => {
    activeLanguage = select.value;
    if (activeLanguage === "all") storageRemove(LANG_KEY);
    else storageSet(LANG_KEY, activeLanguage);
    renderLibrary();
  });
  langRail.append(label, select);
}
let gridHead = null;
function renderGridHead(list, entries, override = null) {
  if (!gridHead) {
    gridHead = document.createElement("div");
    gridHead.className = "shelf-head shelf-head--grid";
    gridHead.innerHTML = '<h3 id="all-titles-heading"></h3><p class="shelf-sub"></p>';
    gallery.before(gridHead);
    if (langRail) gridHead.append(langRail);
  }
  gridHead.hidden = !mediaItems.length || Boolean(override == null ? void 0 : override.hidden);
  if (override) {
    gridHead.querySelector("h3").textContent = override.heading || "";
    gridHead.querySelector(".shelf-sub").textContent = override.sub || "";
    return;
  }
  const titles = entries.length;
  let heading = "Titles";
  if (searchQuery.trim()) heading = "Results";
  else if (activeLanguage !== "all" && !(langRail == null ? void 0 : langRail.hidden)) heading = `${activeLanguage} Movies`;
  else if (activeAlbum === "movies" || activeAlbum === "all" && list.every(isLibraryVideo)) heading = "All Movies";
  else if (activeAlbum === "all") heading = "All Titles";
  gridHead.querySelector("h3").textContent = heading;
  gridHead.querySelector(".shelf-sub").textContent = titles ? `${titles} title${titles === 1 ? "" : "s"}${isBrowseHome() ? " · A to Z" : ""}` : "";
}
function renderLibrary() {
  syncPrimaryNav();
  if (onTabPage()) {
    renderTabPage();
    return;
  }
  buildAlbumRail();
  buildLanguageRail();
  const list = filteredItems();
  gallery.innerHTML = "";
  syncLibrarySearch();
  updateSelectionBar();
  const total = mediaItems.length;
  if (!total) {
    clearBrowseHome();
    renderGridHead([], []);
    libraryCount.textContent = "Empty";
    emptyState();
    return;
  }
  if (!list.length) {
    clearBrowseHome();
    renderGridHead([], []);
    const q = searchQuery.trim();
    libraryCount.textContent = q ? `No matches · ${total} total` : `No items here · ${total} total`;
    gallery.innerHTML = q ? `
      <div class="empty-state">
        <h3>No matches</h3>
        <p>Try a different search, or clear the search box.</p>
      </div>` : `
      <div class="empty-state">
        <h3>Nothing in this view</h3>
        <p>Try another folder, or upload media into a new one.</p>
      </div>`;
    return;
  }
  const entries = groupSeries(list);
  const shown = entries.length;
  const shows = entries.filter((e) => e.type === "series").length;
  libraryCount.textContent = activeAlbum === "all" ? shows ? `${shown - shows} movie${shown - shows === 1 ? "" : "s"} · ${shows} series` : `${shown} item${shown === 1 ? "" : "s"}` : `${shown} item${shown === 1 ? "" : "s"} · ${total} total`;
  if (isBrowseHome()) renderBrowseHome(list, entries);
  else clearBrowseHome();
  renderGridHead(list, entries);
  const posterGrid = list.some((item) => item.thumbStyle === "poster" || item.movieTitle);
  gallery.classList.toggle("gallery--posters", posterGrid);
  entries.forEach((entry, i) => {
    gallery.append(entry.type === "series" ? mountSeriesTile(entry.group, i) : mountItem(entry.item, i, { posterGrid }));
  });
}
function fmtCount(n) {
  const v = Number(n) || 0;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return String(v);
}
function updateEngagementUI(root, stats) {
  const views = root.querySelector("[data-views]");
  const likeBtn = root.querySelector('[data-vote="like"]');
  const dislikeBtn = root.querySelector('[data-vote="dislike"]');
  if (views) views.textContent = fmtCount(stats.views);
  if (likeBtn) {
    likeBtn.querySelector(".count").textContent = fmtCount(stats.likes);
    likeBtn.classList.toggle("is-active", stats.myVote === "like");
    likeBtn.setAttribute("aria-pressed", String(stats.myVote === "like"));
  }
  if (dislikeBtn) {
    dislikeBtn.querySelector(".count").textContent = fmtCount(stats.dislikes);
    dislikeBtn.classList.toggle("is-active", stats.myVote === "dislike");
    dislikeBtn.setAttribute("aria-pressed", String(stats.myVote === "dislike"));
  }
}
function engagementBar(item) {
  const bar = document.createElement("div");
  bar.className = "engagement";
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
  bar.querySelectorAll("[data-vote]").forEach((btn) => {
    btn.addEventListener("click", () => __async(null, null, function* () {
      const next = item.myVote === btn.dataset.vote ? "none" : btn.dataset.vote;
      btn.disabled = true;
      try {
        const r = yield fetch(`/api/media/${item.id}/vote`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vote: next })
        });
        const body = yield r.json();
        if (!r.ok) throw new Error(body.error || "Vote failed");
        Object.assign(item, body);
        const idx = mediaItems.findIndex((x) => x.id === item.id);
        if (idx >= 0) Object.assign(mediaItems[idx], body);
        updateEngagementUI(bar, item);
      } catch (err) {
        console.warn(err);
      } finally {
        btn.disabled = false;
      }
    }));
  });
  return bar;
}
function mountItem(item, index, { posterGrid = false, shelf = false, resume = false } = {}) {
  var _a2, _b2;
  const card = document.querySelector("#card").content.cloneNode(true);
  const tile = card.querySelector(".tile");
  tile.dataset.itemId = item.id;
  tile.style.animationDelay = `${Math.min(index, 12) * 40}ms`;
  const isPosterItem = item.thumbStyle === "poster" || Boolean(item.movieTitle);
  if (isPosterItem || posterGrid) tile.classList.add("tile--poster");
  const previewEl = preview(item);
  tile.querySelector(".preview").append(previewEl);
  applyWatchBar(tile, item.id);
  if (((_a2 = previewEl.dataset) == null ? void 0 : _a2.external) === "1") {
    tile.classList.add("tile--external");
    addTileOverflowMenu(tile, item, {
      url: previewEl.dataset.url,
      name: previewEl.dataset.name,
      mime: previewEl.dataset.mime,
      allowDownload: isDownloadable(item)
    });
  } else {
    addTileOverflowMenu(tile, item);
  }
  addTileSelect(tile, item);
  tile.querySelector(".name").textContent = displayTitle(item);
  tile.querySelector(".name").title = item.name;
  const badge = tile.querySelector(".type-badge");
  if (isPosterItem || posterGrid) {
    badge.hidden = true;
  } else {
    badge.hidden = false;
    badge.textContent = typeLabel(item.mime);
  }
  const source = item.source === "folder" ? "Movies" : item.albumName || (item.albumId ? "Album" : "Uploads");
  const when = new Date(item.createdAt).toLocaleString();
  const addedBy = item.addedBy ? ` · Added by ${item.addedBy}` : "";
  const dubbed = activeLanguage !== "all" && isDubbedForLanguage(item, activeLanguage);
  const dubTag = dubbed ? " · Dubbed" : "";
  const langLabel = ((_b2 = item.mime) == null ? void 0 : _b2.startsWith("video/")) ? languageLabel(item) : "";
  tile.querySelector(".detail").textContent = posterGrid || isPosterItem ? `${fmt(item.size)} · ${source}${dubTag}${addedBy}` : `${fmt(item.size)} · ${source} · ${when}${dubTag}${addedBy}`;
  if (shelf) tile.querySelector(".detail").textContent = shelfDetail(item, { resume });
  if (dubbed) {
    const dubBadge = document.createElement("span");
    dubBadge.className = "dub-badge";
    dubBadge.textContent = `${activeLanguage} Dub`;
    tile.querySelector(".preview").append(dubBadge);
  }
  if (langLabel && !item.series) {
    const langPill = document.createElement("span");
    langPill.className = "card-lang";
    langPill.textContent = langLabel;
    tile.querySelector(".meta-row").after(langPill);
  }
  tile.querySelector(".meta").append(engagementBar(item));
  if (permissions.delete && (item.source !== "folder" || isAdmin)) {
    const del = document.createElement("button");
    del.type = "button";
    del.className = "tile-delete";
    del.title = "Delete";
    del.setAttribute("aria-label", `Delete ${displayTitle(item) || item.name}`);
    del.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7.5 3h5l.5 1.5H16v1.5H4V4.5h3l.5-1.5ZM5.5 7h9l-.7 9.2A1.5 1.5 0 0 1 12.3 17.5H7.7a1.5 1.5 0 0 1-1.5-1.3L5.5 7Z"/></svg>';
    del.addEventListener("click", (e) => {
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
  gallery.innerHTML = "";
  libraryCount.textContent = "Loading…";
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div");
    s.className = "skeleton-card";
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
function loadAlbums() {
  return __async(this, null, function* () {
    const r = yield fetch("/api/albums");
    if (!r.ok) throw new Error((yield r.json()).error || "Could not load folders.");
    albumItems = yield r.json();
  });
}
let membersDirectory = null;
let createShareState = null;
let shareSheetAlbum = null;
let shareSheetState = null;
function myMemberKey() {
  return String(myEmail || myIp || "").toLowerCase();
}
function getMembersDirectory() {
  return __async(this, null, function* () {
    if (membersDirectory) return membersDirectory;
    try {
      const r = yield fetch("/api/members");
      if (r.ok) membersDirectory = yield r.json();
    } catch (e) {
    }
    return membersDirectory;
  });
}
function newShareState(album) {
  return {
    visibility: (album == null ? void 0 : album.visibility) === "members" ? "members" : "all",
    members: new Set((album == null ? void 0 : album.members) || []),
    invites: new Set((album == null ? void 0 : album.invites) || [])
  };
}
function shareStatePayload(state) {
  return { visibility: state.visibility, members: [...state.members], invites: [...state.invites] };
}
function renderShareControls(container, state) {
  return __async(this, null, function* () {
    var _a2;
    if (!container) return;
    const dir = (yield getMembersDirectory()) || { me: myMemberKey(), members: [], admins: [], failed: true };
    container.hidden = false;
    container.innerHTML = `
    <div class="share-mode" role="radiogroup" aria-label="Folder visibility">
      <label class="share-mode-opt">
        <input type="radio" name="share-mode-${container.id}" value="all" ${state.visibility !== "members" ? "checked" : ""}>
        <span class="share-mode-copy"><strong>Everyone in the vault</strong><small>All current and future members</small></span>
      </label>
      <label class="share-mode-opt">
        <input type="radio" name="share-mode-${container.id}" value="members" ${state.visibility === "members" ? "checked" : ""}>
        <span class="share-mode-copy"><strong>Only people I choose</strong><small>Pick members below or invite by email</small></span>
      </label>
    </div>
    <div class="share-pickers" ${state.visibility === "members" ? "" : "hidden"}>
      <div class="share-member-list"></div>
      <div class="share-invite-row">
        <input type="email" class="share-invite-input" placeholder="Invite by email" maxlength="120" autocomplete="off">
        <button type="button" class="secondary share-invite-add">Invite</button>
      </div>
      <p class="share-invite-hint">Invited people still sign up with Request access; once an admin approves them, they see this folder.</p>
      <div class="share-invite-chips"></div>
    </div>`;
    const pickers = container.querySelector(".share-pickers");
    container.querySelectorAll(`input[name="share-mode-${container.id}"]`).forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        state.visibility = radio.value === "members" ? "members" : "all";
        pickers.hidden = state.visibility !== "members";
      });
    });
    const listEl = container.querySelector(".share-member-list");
    const others = (dir.members || []).filter((m) => m !== (dir.me || myMemberKey()));
    if (dir.failed) {
      listEl.innerHTML = '<p class="access-empty">Couldn’t load the member list. <button type="button" class="ghost share-members-retry">Retry</button></p>';
      (_a2 = listEl.querySelector(".share-members-retry")) == null ? void 0 : _a2.addEventListener("click", () => {
        renderShareControls(container, state).catch(() => {
        });
      });
    } else {
      listEl.innerHTML = others.length ? others.map((m) => `
          <label class="share-member">
            <input type="checkbox" value="${escapeHtml(m)}" ${state.members.has(m) ? "checked" : ""}>
            <span>${escapeHtml(m)}${(dir.admins || []).includes(m) ? ' <em class="share-member-role">admin</em>' : ""}</span>
          </label>`).join("") : '<p class="access-empty">No other members yet — invite someone below.</p>';
    }
    listEl.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        if (cb.checked) state.members.add(cb.value);
        else state.members.delete(cb.value);
      });
    });
    const chipsEl = container.querySelector(".share-invite-chips");
    const renderInviteChips = () => {
      chipsEl.innerHTML = [...state.invites].map((e) => `
      <span class="share-chip">${escapeHtml(e)}
        <button type="button" class="share-chip-x" data-email="${escapeHtml(e)}" aria-label="Remove ${escapeHtml(e)}">×</button>
      </span>`).join("");
      chipsEl.querySelectorAll(".share-chip-x").forEach((b) => {
        b.addEventListener("click", () => {
          state.invites.delete(b.dataset.email);
          renderInviteChips();
        });
      });
    };
    renderInviteChips();
    const inviteInput = container.querySelector(".share-invite-input");
    const addInvite = () => {
      const email = inviteInput.value.trim().toLowerCase();
      if (!email || !email.includes("@")) return;
      state.invites.add(email);
      inviteInput.value = "";
      renderInviteChips();
    };
    container.querySelector(".share-invite-add").addEventListener("click", addInvite);
    inviteInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addInvite();
      }
    });
  });
}
function openShareSheet(album) {
  return __async(this, null, function* () {
    const sheet = document.querySelector("#share-sheet");
    if (!sheet) return;
    shareSheetAlbum = album;
    shareSheetState = newShareState(album);
    const sub = document.querySelector("#share-sheet-sub");
    if (sub) sub.textContent = `“${album.name}” — changes apply as soon as you save.`;
    setStatus(document.querySelector("#share-status"), "");
    yield renderShareControls(document.querySelector("#share-sheet-controls"), shareSheetState);
    if (typeof sheet.showModal === "function" && !sheet.open) sheet.showModal();
    else sheet.setAttribute("open", "");
  });
}
function closeShareSheet() {
  const sheet = document.querySelector("#share-sheet");
  if (sheet == null ? void 0 : sheet.open) sheet.close();
}
(_a = document.querySelector("#close-share")) == null ? void 0 : _a.addEventListener("click", closeShareSheet);
(_b = document.querySelector("#share-sheet")) == null ? void 0 : _b.addEventListener("click", (e) => {
  if (e.target === document.querySelector("#share-sheet")) closeShareSheet();
});
(_c = document.querySelector("#share-save")) == null ? void 0 : _c.addEventListener("click", () => __async(null, null, function* () {
  if (!shareSheetAlbum || !shareSheetState) return;
  const statusEl = document.querySelector("#share-status");
  setStatus(statusEl, "Saving…");
  try {
    const r = yield fetch(`/api/albums/${shareSheetAlbum.id}/sharing`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(shareStatePayload(shareSheetState))
    });
    const body = yield r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || "Could not save sharing.");
    const idx = albumItems.findIndex((a) => a.id === shareSheetAlbum.id);
    if (idx >= 0 && body.album) albumItems[idx] = __spreadValues(__spreadValues({}, albumItems[idx]), body.album);
    closeShareSheet();
    renderLibrary();
    showPlayerToast(`Sharing updated for “${shareSheetAlbum.name}”.`);
  } catch (err) {
    setStatus(statusEl, err.message || "Could not save sharing.", "error");
  }
}));
function renderAlbumPicker() {
  albumPicker.innerHTML = "";
  const options = albumItems.map((album) => ({
    id: album.id,
    name: album.name,
    hint: `${album.count || 0} item${(album.count || 0) === 1 ? "" : "s"}`
  }));
  if (!options.length) {
    albumPicker.innerHTML = '<p class="album-picker-empty">No folders yet — create one below to upload.</p>';
    return;
  }
  for (const opt of options) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "album-option" + (opt.id === selectedAlbumId ? " is-selected" : "");
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(opt.id === selectedAlbumId));
    btn.innerHTML = `<span class="album-option-name">${escapeHtml(opt.name)}</span><span class="album-option-hint">${escapeHtml(opt.hint)}</span>`;
    btn.addEventListener("click", () => {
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
    fileList.innerHTML = "";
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
  `).join("");
  fileList.querySelectorAll(".file-list-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      pendingFiles.splice(Number(btn.dataset.i), 1);
      renderPendingFiles();
      syncUploadReady();
    });
  });
}
function syncUploadReady() {
  uploadBtn.disabled = !pendingFiles.length || !selectedAlbumId;
  if (pendingFiles.length && !selectedAlbumId) {
    setStatus(status, "Choose or create a folder first — every upload lives in a folder.", "error");
  } else if (pendingFiles.length) {
    const total = pendingFiles.reduce((sum, f) => sum + f.size, 0);
    setStatus(status, `${pendingFiles.length} file${pendingFiles.length === 1 ? "" : "s"} · ${fmt(total)}`);
  } else if (!status.classList.contains("is-ok") && !status.classList.contains("is-error")) {
    setStatus(status, "");
  }
}
function openUploadSheet() {
  selectedAlbumId = activeAlbum !== "all" && activeAlbum !== "movies" && activeAlbum !== "general" ? activeAlbum : "";
  pendingFiles = [];
  fileInput.value = "";
  newAlbumName.value = "";
  setStatus(status, "");
  createShareState = newShareState(null);
  renderShareControls(document.querySelector("#create-share-controls"), createShareState).catch(() => {
  });
  renderAlbumPicker();
  renderPendingFiles();
  syncUploadReady();
  if (typeof uploadSheet.showModal === "function") uploadSheet.showModal();
  else uploadSheet.setAttribute("open", "");
}
function closeUploadSheet() {
  if (typeof uploadSheet.close === "function") uploadSheet.close();
  else uploadSheet.removeAttribute("open");
}
function createAlbumFromInput() {
  return __async(this, null, function* () {
    const name = newAlbumName.value.trim();
    if (!name) {
      setStatus(status, "Enter a folder name, e.g. Birthday yesterday.", "error");
      newAlbumName.focus();
      return;
    }
    createAlbumBtn.disabled = true;
    try {
      const r = yield fetch("/api/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(__spreadValues({ name }, shareStatePayload(createShareState || newShareState(null))))
      });
      const body = yield r.json();
      if (!r.ok) throw new Error(body.error || "Could not create folder.");
      albumItems.unshift(body);
      selectedAlbumId = body.id;
      newAlbumName.value = "";
      renderAlbumPicker();
      setStatus(status, `Folder “${body.name}” ready — choose files to upload.`, "ok");
    } catch (err) {
      setStatus(status, err.message || "Could not create folder.", "error");
    } finally {
      createAlbumBtn.disabled = false;
    }
  });
}
const UPLOAD_MAX_RETRIES = 40;
const uploadSleep = (ms) => new Promise((r) => setTimeout(r, ms));
class UploadHttpError extends Error {
  constructor(message, statusCode, body) {
    super(message);
    this.statusCode = statusCode;
    this.body = body || {};
  }
}
function uploadJson(url, opts) {
  return __async(this, null, function* () {
    const r = yield fetch(url, opts);
    const body = yield r.json().catch(() => ({}));
    if (!r.ok) throw new UploadHttpError(body.error || `Upload failed (${r.status})`, r.status, body);
    return body;
  });
}
function waitForUploadNetwork() {
  if (document.visibilityState === "visible" && navigator.onLine !== false) return Promise.resolve();
  return new Promise((resolve) => {
    const check = () => {
      if (document.visibilityState === "visible" && navigator.onLine !== false) {
        document.removeEventListener("visibilitychange", check);
        window.removeEventListener("online", check);
        resolve();
      }
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
  });
}
const retryableUpload = (err) => !(err instanceof UploadHttpError) || err.statusCode === 409 || err.statusCode >= 500 && err.statusCode !== 507;
function uploadOne(file, albumId, onProgress = () => {
}) {
  return __async(this, null, function* () {
    const fingerprint = `${file.name}|${file.size}|${file.lastModified || 0}`;
    let session = null;
    let offset = 0;
    let failures = 0;
    for (; ; ) {
      try {
        yield waitForUploadNetwork();
        if (!session) {
          session = yield uploadJson("/api/uploads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: file.name, size: file.size, type: file.type, albumId, fingerprint })
          });
          offset = session.received || 0;
        }
        onProgress(offset / file.size);
        while (offset < file.size) {
          const end = Math.min(file.size, offset + (session.chunkSize || 8 * 1024 * 1024));
          const chunk = yield file.slice(offset, end).arrayBuffer();
          const res = yield uploadJson(`/api/uploads/${session.uploadId}?offset=${offset}`, {
            method: "PUT",
            headers: { "Content-Type": "application/octet-stream" },
            body: chunk
          });
          offset = res.received;
          failures = 0;
          onProgress(offset / file.size);
        }
        return yield uploadJson(`/api/uploads/${session.uploadId}/complete`, { method: "POST" });
      } catch (err) {
        if (err instanceof UploadHttpError && err.statusCode === 404 && session) session = null;
        else if (!retryableUpload(err)) throw err;
        failures += 1;
        if (failures > UPLOAD_MAX_RETRIES) throw new Error(`${file.name}: connection kept failing. Tap Upload to resume.`);
        if (err instanceof UploadHttpError && typeof err.body.received === "number") offset = err.body.received;
        else if (session) {
          try {
            offset = (yield uploadJson(`/api/uploads/${session.uploadId}`)).received;
          } catch (e) {
          }
        }
        yield uploadSleep(Math.min(3e4, 1e3 * __pow(2, Math.min(failures - 1, 5))));
      }
    }
  });
}
let uploadWakeLock = null;
function holdUploadWakeLock(on) {
  return __async(this, null, function* () {
    try {
      if (on && !uploadWakeLock && navigator.wakeLock) {
        uploadWakeLock = yield navigator.wakeLock.request("screen");
        uploadWakeLock.addEventListener("release", () => {
          uploadWakeLock = null;
        });
      } else if (!on && uploadWakeLock) {
        yield uploadWakeLock.release();
        uploadWakeLock = null;
      }
    } catch (e) {
    }
  });
}
let uploadsRunning = false;
window.addEventListener("beforeunload", (e) => {
  if (!uploadsRunning) return;
  e.preventDefault();
  e.returnValue = "";
});
document.addEventListener("visibilitychange", () => {
  if (uploadsRunning && document.visibilityState === "visible") holdUploadWakeLock(true);
});
function setFileProgress(index, fraction, state) {
  const li = fileList.querySelector(`li[data-i="${index}"]`);
  if (!li) return;
  const bar = li.querySelector(".file-list-bar");
  if (bar) bar.style.width = `${Math.round(Math.max(0, Math.min(1, fraction)) * 100)}%`;
  const size = li.querySelector(".file-list-size");
  if (size && state) size.textContent = state;
  li.classList.toggle("is-done", state === "Done");
  li.classList.toggle("is-failed", state === "Failed");
}
function runUploads() {
  return __async(this, null, function* () {
    if (!pendingFiles.length) {
      setStatus(status, "Choose files to upload.", "error");
      return;
    }
    const albumId = selectedAlbumId;
    if (!albumId) {
      setStatus(status, "Choose or create a folder first — every upload lives in a folder.", "error");
      return;
    }
    const files = [...pendingFiles];
    uploadBtn.disabled = true;
    browseFile.disabled = true;
    createAlbumBtn.disabled = true;
    uploadsRunning = true;
    holdUploadWakeLock(true);
    fileList.querySelectorAll(".file-list-remove").forEach((b) => {
      b.hidden = true;
    });
    const totalBytes = files.reduce((sum, f) => sum + f.size, 0) || 1;
    let doneBytes = 0;
    let done = 0;
    let failed = 0;
    const failedFiles = [];
    try {
      for (const [i, file] of files.entries()) {
        done += 1;
        uploadBtn.textContent = `Uploading ${done}/${files.length}…`;
        setFileProgress(i, 0, "0%");
        try {
          yield uploadOne(file, albumId, (f) => {
            const pct = Math.round((doneBytes + f * file.size) / totalBytes * 100);
            setFileProgress(i, f, `${Math.round(f * 100)}%`);
            setStatus(status, `Uploading ${done}/${files.length} · ${pct}% — keep this screen open`);
          });
          setFileProgress(i, 1, "Done");
        } catch (err) {
          failed += 1;
          failedFiles.push(file);
          setFileProgress(i, 0, "Failed");
          setStatus(status, err.message || `Failed: ${file.name}`, "error");
        }
        doneBytes += file.size;
      }
      pendingFiles = failedFiles;
      fileInput.value = "";
      if (!failed) renderPendingFiles();
      yield loadAlbums().catch(() => {
      });
      yield load().catch(() => {
      });
      if (albumId) {
        activeAlbum = albumId;
        storageSet(ALBUM_KEY, albumId);
        renderLibrary();
      }
      if (failed === 0) {
        setStatus(status, `Uploaded ${files.length} file${files.length === 1 ? "" : "s"}.`, "ok");
        markUpdatesSeen();
        suppressUpdateUntil = Date.now() + 15e3;
        setTimeout(closeUploadSheet, 700);
      } else {
        renderPendingFiles();
        setStatus(status, `${failed} file${failed === 1 ? "" : "s"} didn't finish — tap Upload to resume.`, "error");
      }
    } finally {
      uploadsRunning = false;
      holdUploadWakeLock(false);
      uploadBtn.textContent = "Upload";
      browseFile.disabled = false;
      createAlbumBtn.disabled = false;
      uploadBtn.disabled = !pendingFiles.length || !selectedAlbumId;
    }
  });
}
function bindUploadSheet() {
  openUpload.addEventListener("click", () => __async(null, null, function* () {
    try {
      yield loadAlbums();
    } catch (e) {
    }
    openUploadSheet();
  }));
  closeUpload.addEventListener("click", closeUploadSheet);
  uploadSheet.addEventListener("click", (e) => {
    if (e.target === uploadSheet) closeUploadSheet();
  });
  browseFile.addEventListener("click", () => {
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) {
      setStatus(status, "After tapping ✓, iPhone needs a moment to prepare videos — keep this screen open.");
    }
    fileInput.click();
  });
  fileInput.addEventListener("change", () => {
    const next = Array.from(fileInput.files || []);
    if (!next.length) return;
    pendingFiles = pendingFiles.concat(next);
    fileInput.value = "";
    renderPendingFiles();
    syncUploadReady();
  });
  createAlbumBtn.addEventListener("click", createAlbumFromInput);
  newAlbumName.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      createAlbumFromInput();
    }
  });
  uploadBtn.addEventListener("click", runUploads);
}
function load() {
  return __async(this, null, function* () {
    skeletons();
    if (librarySearch) librarySearch.hidden = true;
    if (albumRail) albumRail.hidden = true;
    const [mediaRes] = yield Promise.all([
      fetch("/api/media"),
      loadAlbums().catch(() => {
        albumItems = [];
      }),
      loadWatchProgress(),
      loadMyList(),
      fetchPipeline()
    ]);
    if (!mediaRes.ok) throw new Error((yield mediaRes.json()).error);
    mediaItems = yield mediaRes.json();
    startPipelineTicker();
    const theatreReady = typeof Theatre !== "undefined" && Theatre.ready ? Theatre.ready : Promise.resolve();
    theatreReady.then(() => {
      if (typeof Theatre !== "undefined" && Theatre.active()) {
        Theatre.refreshStage();
        return;
      }
      openWatchFromHash();
    });
    if (activeAlbum !== "all" && activeAlbum !== "movies" && activeAlbum !== "general" && !albumItems.some((a) => a.id === activeAlbum) && !mediaItems.some((item) => item.albumId === activeAlbum)) {
      activeAlbum = "all";
      storageSet(ALBUM_KEY, "all");
    }
    renderLibrary();
    startUpdateWatcher();
    if (typeof Theatre !== "undefined") Theatre.refreshStage();
  });
}
function alertsSupported() {
  return typeof Notification !== "undefined";
}
function canUseSystemNotifications() {
  return alertsSupported() && window.isSecureContext && Notification.permission === "granted";
}
function syncNotifyButton() {
  if (!notifyBtn) return;
  notifyBtn.setAttribute("aria-pressed", String(alertsEnabled));
  notifyBtn.classList.toggle("is-on", alertsEnabled);
  notifyBtn.title = alertsEnabled ? "Alerts on — toast when new media is added (keep this page open)" : "Turn on alerts for new media";
}
function enableAlerts() {
  return __async(this, null, function* () {
    alertsEnabled = true;
    storageSet(ALERTS_KEY, "1");
    if (alertsSupported() && window.isSecureContext && Notification.permission === "default") {
      try {
        yield Notification.requestPermission();
      } catch (e) {
      }
    }
    syncNotifyButton();
    showPlayerToast(
      canUseSystemNotifications() ? "Alerts on." : "Alerts on. Keep this page open to see new media.",
      { ms: 4e3 }
    );
  });
}
function disableAlerts() {
  alertsEnabled = false;
  storageSet(ALERTS_KEY, "0");
  syncNotifyButton();
  showPlayerToast("Alerts off.", { ms: 2500 });
}
function markUpdatesSeen(latestAt) {
  if (latestAt) storageSet(SEEN_KEY, latestAt);
  else {
    fetch("/api/updates").then((r) => r.json()).then((body) => {
      if (body.latestAt) storageSet(SEEN_KEY, body.latestAt);
    }).catch(() => {
    });
  }
}
function notifyNewMedia(items) {
  const count = items.length;
  const first = items[0];
  const label = (first == null ? void 0 : first.albumName) ? `${first.name} in ${first.albumName}` : (first == null ? void 0 : first.name) || "New media";
  const message = count === 1 ? `New on Cinewave: ${label}` : `${count} new items on Cinewave (latest: ${label})`;
  showPlayerToast(message, { ms: 1e4 });
  if (alertsEnabled && canUseSystemNotifications() && document.hidden) {
    try {
      const n = new Notification("Cinewave", {
        body: message,
        tag: "cinewave-new"
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch (e) {
    }
  }
}
function checkForUpdates() {
  return __async(this, arguments, function* ({ initial = false } = {}) {
    if (Date.now() < suppressUpdateUntil) return;
    try {
      const r = yield fetch("/api/updates");
      if (!r.ok) return;
      const body = yield r.json();
      if (body.pendingAccess) {
        updateAccessAttention(body.pendingAccess.count, body.pendingAccess.latestAt);
      }
      if (body.movieRequests) {
        updateRequestsAttention(body.movieRequests.count);
        if (isAdmin && body.movieRequests.count !== adminPendingRequestCount()) {
          loadAdminRequests().catch(() => {
          });
        }
      }
      if (body.myRequests) {
        updateMyRequestsAttention(body.myRequests.replied);
      }
      const seen = storageGet(SEEN_KEY) || "";
      if (initial || !seen) {
        if (body.latestAt) storageSet(SEEN_KEY, body.latestAt);
        return;
      }
      if (!body.latestAt || body.latestAt <= seen) return;
      const fresh = (body.newest || []).filter((item) => item.createdAt > seen);
      storageSet(SEEN_KEY, body.latestAt);
      if (!fresh.length) return;
      if (alertsEnabled) notifyNewMedia(fresh);
      yield loadAlbums().catch(() => {
      });
      const mediaRes = yield fetch("/api/media");
      if (mediaRes.ok) {
        mediaItems = yield mediaRes.json();
        yield loadWatchProgress();
        renderLibrary();
      }
    } catch (e) {
    }
  });
}
let accessBannerEl = null;
function setAttnCount(el, count) {
  if (!el) return;
  el.hidden = count <= 0;
  el.textContent = count > 99 ? "99+" : String(count);
}
function markAccessRequestsSeen() {
  const latest = document.body.dataset.pendingAccessAt || "";
  if (latest) storageSet(ACCESS_SEEN_KEY, latest);
  hideAccessBanner();
}
function hideAccessBanner() {
  if (!accessBannerEl) return;
  accessBannerEl.classList.remove("is-open");
  const el = accessBannerEl;
  setTimeout(() => {
    el.remove();
  }, 250);
  accessBannerEl = null;
}
function showAccessBanner(count) {
  var _a2, _b2;
  const main = document.querySelector("main");
  if (!main) return;
  if (!accessBannerEl) {
    accessBannerEl = document.createElement("div");
    accessBannerEl.className = "access-banner";
    accessBannerEl.setAttribute("role", "status");
    main.insertBefore(accessBannerEl, main.firstChild);
    requestAnimationFrame(() => accessBannerEl == null ? void 0 : accessBannerEl.classList.add("is-open"));
  }
  const noun = count === 1 ? "1 person is" : `${count} people are`;
  accessBannerEl.innerHTML = `
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" class="access-banner-icon"><path fill="currentColor" d="M10 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM4 15.25C4 12.9 6.69 11 10 11s6 1.9 6 4.25c0 .97-.78 1.75-1.75 1.75h-8.5C4.78 17 4 16.22 4 15.25Z"/></svg>
    <span class="access-banner-text"><strong>${noun} waiting for access</strong> to your vault. Approve or reject them in Settings.</span>
    <span class="access-banner-actions">
      <button type="button" class="primary access-banner-review">Review</button>
      <button type="button" class="ghost access-banner-later">Later</button>
    </span>`;
  (_a2 = accessBannerEl.querySelector(".access-banner-review")) == null ? void 0 : _a2.addEventListener("click", () => {
    markAccessRequestsSeen();
    document.dispatchEvent(new CustomEvent("cinewave:open-settings", { detail: { panel: "access-panel" } }));
  });
  (_b2 = accessBannerEl.querySelector(".access-banner-later")) == null ? void 0 : _b2.addEventListener("click", markAccessRequestsSeen);
}
function syncSettingsAttention() {
  const access = Number(document.body.dataset.pendingAccess || 0);
  const movies = Number(document.body.dataset.pendingRequests || 0);
  const total = access + movies;
  setAttnCount(document.querySelector("#settings-attn-topbar"), total);
  setAttnCount(document.querySelector("#account-attn"), total);
  const accountBtn = document.querySelector("#app-menu-btn");
  if (accountBtn) {
    if (total) {
      accountBtn.dataset.waiting = "1";
      accountBtn.setAttribute("aria-label", `Account and settings — ${total} waiting in Settings`);
    } else {
      delete accountBtn.dataset.waiting;
      accountBtn.setAttribute("aria-label", accountBtn.title || "Account and settings");
    }
  }
  const topbarBtn = document.querySelector("#open-settings-topbar");
  if (topbarBtn) {
    const parts = [];
    if (access) parts.push(`${access} access request${access === 1 ? "" : "s"}`);
    if (movies) parts.push(`${movies} movie request${movies === 1 ? "" : "s"}`);
    topbarBtn.setAttribute("aria-label", total ? `Settings — ${parts.join(", ")} waiting` : "Settings");
    topbarBtn.title = total ? `Settings · ${parts.join(" · ")} waiting` : "Settings";
  }
}
function syncNavBadge(panelId, n) {
  const navItem = document.querySelector(`.settings-nav-item[data-target="${panelId}"]`);
  if (!navItem) return;
  let badge = navItem.querySelector(".attn-count");
  if (n > 0) {
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "attn-count attn-count-inline";
      badge.setAttribute("aria-hidden", "true");
      navItem.append(badge);
    }
    setAttnCount(badge, n);
  } else if (badge) {
    badge.remove();
  }
}
function updateAccessAttention(count, latestAt) {
  var _a2;
  if (!canManageAccess || authMode !== "password") return;
  const n = Math.max(0, Number(count) || 0);
  document.body.dataset.pendingAccess = String(n);
  document.body.dataset.pendingAccessAt = latestAt || "";
  setAttnCount(document.querySelector("#access-pending-count"), n);
  syncSettingsAttention();
  syncNavBadge("access-panel", n);
  const seen = storageGet(ACCESS_SEEN_KEY) || "";
  const settingsOpen = (_a2 = document.querySelector("#settings-sheet")) == null ? void 0 : _a2.open;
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
  syncNavBadge("requests-panel", n);
}
document.addEventListener("cinewave:access-viewed", markAccessRequestsSeen);
const requestBtn = document.querySelector("#request-btn");
const requestSheet = document.querySelector("#request-sheet");
const requestForm = document.querySelector("#request-form");
const requestStatus = document.querySelector("#request-status");
const requestMineList = document.querySelector("#request-mine-list");
const requestMineTitle = document.querySelector("#request-mine-title");
const requestsAdminList = document.querySelector("#requests-admin-list");
const requestsAdminStatus = document.querySelector("#requests-admin-status");
let myMovieRequests = [];
let adminMovieRequests = [];
let adminCanQueueRequests = false;
const REQUEST_STATUS_META = {
  pending: { label: "Waiting for admin", chip: "is-pending" },
  added: { label: "Added", chip: "is-added" },
  declined: { label: "Not possible", chip: "is-declined" }
};
const REQUEST_QUICK_REPLIES = [
  { label: "Already there", status: "added", text: "It's already in Cinewave — search for it in the library." },
  { label: "Not out yet", status: "pending", text: "No good copy is out yet — I'll add it once there is." },
  { label: "Not possible", status: "declined", text: "Not possible right now." }
];
function requestFacts(r) {
  return [r.year, r.language].filter(Boolean).join(" · ");
}
function latestRequestReply(list) {
  let latest = "";
  for (const r of list) {
    if (r.status !== "pending" && r.updatedAt > latest) latest = r.updatedAt;
  }
  return latest;
}
function updateMyRequestsAttention(repliedAts) {
  if (!requestBtn || requestBtn.hidden) return;
  const seen = storageGet(REQUEST_SEEN_KEY) || "";
  const fresh = (repliedAts || []).filter((at) => at > seen);
  setAttnCount(document.querySelector("#request-attn"), fresh.length);
  requestBtn.title = fresh.length ? `${fresh.length} of your requests ${fresh.length === 1 ? "has" : "have"} an answer` : "Ask the admins to add a movie";
}
function renderMyRequests() {
  if (!requestMineList) return;
  const rows = [...myMovieRequests].sort((a, b) => String(b.requestedAt).localeCompare(String(a.requestedAt)));
  if (requestMineTitle) requestMineTitle.hidden = !rows.length;
  if (!rows.length) {
    requestMineList.innerHTML = "";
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
            ${facts ? `<span class="req-facts">${escapeHtml(facts)}</span>` : ""}
            <span class="req-chip ${meta.chip}">${meta.label}</span>
          </div>
          ${r.note ? `<small class="req-note">“${escapeHtml(r.note)}”</small>` : ""}
          ${r.comment ? `<small class="req-reply"><strong>Admin:</strong> ${escapeHtml(r.comment)}</small>` : ""}
          <small class="req-by">Requested ${escapeHtml(formatPendingRequestedAt(r.requestedAt))}</small>
        </div>
        ${r.status === "pending" ? `<div class="req-actions"><button type="button" class="ghost req-withdraw" data-id="${r.id}">Withdraw</button></div>` : ""}
      </div>`;
  }).join("");
  requestMineList.querySelectorAll(".req-withdraw").forEach((btn) => {
    btn.addEventListener("click", () => __async(null, null, function* () {
      try {
        const r = yield fetch(`/api/requests/${btn.dataset.id}`, { method: "DELETE" });
        if (!r.ok) throw new Error((yield r.json().catch(() => ({}))).error || "Could not withdraw.");
        myMovieRequests = myMovieRequests.filter((q) => q.id !== btn.dataset.id);
        renderMyRequests();
      } catch (err) {
        setStatus(requestStatus, err.message, "error");
      }
    }));
  });
}
function loadMyRequests() {
  return __async(this, null, function* () {
    const r = yield fetch("/api/requests");
    if (!r.ok) return;
    const data = yield r.json();
    myMovieRequests = Array.isArray(data.requests) ? data.requests : [];
    renderMyRequests();
    const latest = latestRequestReply(myMovieRequests);
    if (latest) storageSet(REQUEST_SEEN_KEY, latest);
    setAttnCount(document.querySelector("#request-attn"), 0);
    if (requestBtn) requestBtn.title = "Ask the admins to add a movie";
  });
}
function openRequestSheet() {
  if (!requestSheet) return;
  setStatus(requestStatus, "");
  if (typeof requestSheet.showModal === "function" && !requestSheet.open) requestSheet.showModal();
  else requestSheet.setAttribute("open", "");
  document.body.classList.add("sheet-open");
  loadMyRequests().catch(() => {
  });
}
function closeRequestSheet() {
  if (!requestSheet) return;
  if (requestSheet.open) requestSheet.close();
  document.body.classList.remove("sheet-open");
}
requestBtn == null ? void 0 : requestBtn.addEventListener("click", openRequestSheet);
(_d = document.querySelector("#close-request")) == null ? void 0 : _d.addEventListener("click", closeRequestSheet);
const PRESENCE_PING_MS = 3e4;
const PRESENCE_INTERACTION_WINDOW_MS = 6e4;
let presenceLastInteraction = 0;
let presenceLastPing = 0;
function presenceIsWatching() {
  for (const v of document.querySelectorAll("video")) {
    if (!v.paused && !v.ended && v.readyState >= 2) return true;
  }
  return false;
}
function presencePing(force = false) {
  if (document.hidden) return;
  const now = Date.now();
  const every = typeof window.__cwPlayerReport === "function" ? PRESENCE_PING_MS / 2 : PRESENCE_PING_MS;
  if (!force && now - presenceLastPing < every - 500) return;
  const engaged = now - presenceLastInteraction < PRESENCE_INTERACTION_WINDOW_MS;
  const watching = presenceIsWatching();
  let player = null;
  try {
    player = typeof window.__cwPlayerReport === "function" ? window.__cwPlayerReport() : null;
  } catch (e) {
    player = null;
  }
  if (!engaged && !watching && !player) return;
  presenceLastPing = now;
  fetch("/api/presence/ping", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ engaged, watching, player }),
    keepalive: true
  }).catch(() => {
  });
}
function presenceLeave() {
  try {
    navigator.sendBeacon("/api/presence/ping", new Blob([JSON.stringify({ leaving: true })], { type: "application/json" }));
  } catch (e) {
  }
}
(function startPresenceHeartbeat() {
  const mark = () => {
    const now = Date.now();
    const quiet = now - presenceLastInteraction > PRESENCE_PING_MS;
    presenceLastInteraction = now;
    if (quiet) presencePing(true);
  };
  for (const ev of ["pointerdown", "keydown", "wheel", "touchstart", "scroll"]) {
    document.addEventListener(ev, mark, { passive: true, capture: true });
  }
  let moveTick = 0;
  document.addEventListener("pointermove", () => {
    const now = Date.now();
    if (now - moveTick < 1e3) return;
    moveTick = now;
    mark();
  }, { passive: true, capture: true });
  document.addEventListener("play", mark, true);
  setInterval(() => presencePing(), PRESENCE_PING_MS / 2);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) presenceLeave();
    else presencePing(true);
  });
  window.addEventListener("pagehide", presenceLeave);
})();
const insightsSheet = document.querySelector("#insights-sheet");
const insightsBtn = document.querySelector("#insights-btn");
const insightsPanel = document.querySelector("#insights-panel");
const insightsList = document.querySelector("#insights-list");
const insightsEmpty = document.querySelector("#insights-empty");
const insightsStatus = document.querySelector("#insights-status");
const insightsUpdated = document.querySelector("#insights-updated");
const INSIGHTS_REFRESH_MS = 5e3;
let insightsRefreshTimer = null;
let insightsLoading = false;
let insightsView = "now";
let insightsData = null;
const insightsOpenPeople = /* @__PURE__ */ new Set();
function formatDuration(ms) {
  const totalSec = Math.max(0, Math.round((Number(ms) || 0) / 1e3));
  const minutes = Math.floor(totalSec / 60);
  if (minutes < 1) return totalSec >= 30 ? "<1m" : "0m";
  const hours = Math.floor(minutes / 60);
  if (hours < 1) return `${minutes}m`;
  const days = Math.floor(hours / 24);
  if (days < 1) return minutes % 60 ? `${hours}h ${String(minutes % 60).padStart(2, "0")}m` : `${hours}h`;
  return `${days}d ${hours % 24}h`;
}
function formatClock(ms) {
  try {
    return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch (e) {
    return "";
  }
}
function formatRelative(ms, now) {
  const at = Number(ms);
  if (!Number.isFinite(at) || at <= 0) return "never";
  const diff = Math.max(0, now - at);
  const sec = Math.round(diff / 1e3);
  if (sec < 45) return "just now";
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 6) return `${hr}h ago`;
  const then = new Date(at);
  const today = new Date(now);
  if (then.toDateString() === today.toDateString()) return `today at ${formatClock(at)}`;
  const yesterday = new Date(now - 864e5);
  if (then.toDateString() === yesterday.toDateString()) return `yesterday at ${formatClock(at)}`;
  try {
    const opts = then.getFullYear() === today.getFullYear() ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" };
    return `${then.toLocaleDateString([], opts)} at ${formatClock(at)}`;
  } catch (e) {
    return then.toLocaleString();
  }
}
const INSIGHTS_ROLE_LABEL = { superadmin: "Superadmin", admin: "Admin", guest: "Guest" };
const INSIGHTS_MODE_LABEL = { package: "Packaged stream", transcode: "Live transcode", direct: "Direct play", download: "Download" };
const INSIGHTS_MODE_HINT = {
  package: "Pre-encoded adaptive stream: lightest on the PC",
  transcode: "Encoded live on the GPU while watching",
  direct: "Original file sent as is",
  download: "Saving the file to a device"
};
const INSIGHTS_FORM_LABEL = { phone: "Phone", tablet: "Tablet", desktop: "Computer", tv: "TV" };
const INSIGHTS_FORM_ICON = {
  phone: '<path fill="currentColor" d="M6.75 2A1.75 1.75 0 0 0 5 3.75v12.5c0 .97.78 1.75 1.75 1.75h6.5A1.75 1.75 0 0 0 15 16.25V3.75A1.75 1.75 0 0 0 13.25 2h-6.5Zm-.25 1.75a.25.25 0 0 1 .25-.25h6.5a.25.25 0 0 1 .25.25v12.5a.25.25 0 0 1-.25.25h-6.5a.25.25 0 0 1-.25-.25V3.75ZM8.75 14a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5h-2.5Z"/>',
  tablet: '<path fill="currentColor" d="M4.75 2A1.75 1.75 0 0 0 3 3.75v12.5c0 .97.78 1.75 1.75 1.75h10.5A1.75 1.75 0 0 0 17 16.25V3.75A1.75 1.75 0 0 0 15.25 2H4.75ZM4.5 3.75a.25.25 0 0 1 .25-.25h10.5a.25.25 0 0 1 .25.25v12.5a.25.25 0 0 1-.25.25H4.75a.25.25 0 0 1-.25-.25V3.75ZM8.75 14a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5h-2.5Z"/>',
  desktop: '<path fill="currentColor" d="M3.75 3A1.75 1.75 0 0 0 2 4.75v8.5c0 .97.78 1.75 1.75 1.75h4.5v1.5H6.5a.75.75 0 0 0 0 1.5h7a.75.75 0 0 0 0-1.5h-1.75V15h4.5A1.75 1.75 0 0 0 18 13.25v-8.5A1.75 1.75 0 0 0 16.25 3H3.75Zm-.25 1.75a.25.25 0 0 1 .25-.25h12.5a.25.25 0 0 1 .25.25v8.5a.25.25 0 0 1-.25.25H3.75a.25.25 0 0 1-.25-.25v-8.5Z"/>',
  tv: '<path fill="currentColor" d="M6.47 2.22a.75.75 0 0 1 1.06 0L10 4.69l2.47-2.47a.75.75 0 1 1 1.06 1.06L11.81 5h4.44c.97 0 1.75.78 1.75 1.75v8.5A1.75 1.75 0 0 1 16.25 17H3.75A1.75 1.75 0 0 1 2 15.25v-8.5C2 5.78 2.78 5 3.75 5h4.44L6.47 3.28a.75.75 0 0 1 0-1.06ZM3.75 6.5a.25.25 0 0 0-.25.25v8.5c0 .14.11.25.25.25h12.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25H3.75Z"/>'
};
function insightsIcon(form) {
  return `<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">${INSIGHTS_FORM_ICON[form] || INSIGHTS_FORM_ICON.desktop}</svg>`;
}
function formatMbps(bps) {
  const n = Number(bps) || 0;
  if (n <= 0) return "0 Mbps";
  if (n < 1e6) return `${Math.max(1, Math.round(n / 1e3))} kbps`;
  return `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} Mbps`;
}
function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(v < 10 ? 1 : 0)} ${units[i]}`;
}
function formatMediaTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor(s % 3600 / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
function formatUptime(sec) {
  return formatDuration((Number(sec) || 0) * 1e3);
}
let countryNames = null;
function countryName(code) {
  const c = String(code || "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(c) || c === "XX" || c === "T1") return "";
  try {
    countryNames = countryNames || new Intl.DisplayNames([], { type: "region" });
    return countryNames.of(c) || c;
  } catch (e) {
    return c;
  }
}
function qualityLabel(height) {
  const h = Number(height) || 0;
  if (!h) return "";
  if (h >= 2e3) return "4K";
  if (h >= 1300) return "1440p";
  if (h >= 1e3) return "1080p";
  if (h >= 700) return "720p";
  return `${h}p`;
}
function personName(u) {
  return (u == null ? void 0 : u.email) || (u == null ? void 0 : u.ip) || "Unknown";
}
function whereLabel(d, { skipIp = "" } = {}) {
  if (!d) return "";
  const net = d.lan ? "Home network" : countryName(d.country) || "Internet";
  return [net, d.ip && d.ip !== skipIp ? d.ip : ""].filter(Boolean).join(" · ");
}
function insightsUserLine(u, now) {
  const parts = [];
  if (u.status === "active") {
    parts.push(u.currentRunMs >= 6e4 ? `Using now for ${formatDuration(u.currentRunMs)}` : "Using now");
  } else if (u.status === "idle") {
    parts.push("Tab open, not using");
    parts.push(`last used ${formatRelative(u.lastActive || u.lastSeen, now)}`);
  } else {
    parts.push(`Last used ${formatRelative(u.lastActive || u.lastSeen, now)}`);
  }
  return parts.join(" · ");
}
function insightsBars(rows, { valueOf, labelOf, tipOf, tickEvery = 1, compact = false, floor = 1 }) {
  const max = Math.max(floor, ...rows.map(valueOf));
  const bars = rows.map((r, i) => {
    const v = valueOf(r);
    const pct = v > 0 ? Math.max(3, v / max * 100) : 0;
    const tick = i % tickEvery === 0 || i === rows.length - 1 ? escapeHtml(labelOf(r)) : "";
    return `<div class="ins-bar" tabindex="0" data-tip="${escapeHtml(tipOf(r))}" aria-label="${escapeHtml(tipOf(r))}">
        <span class="ins-bar-track"><span class="ins-bar-fill${v > 0 ? "" : " is-zero"}" style="height:${pct.toFixed(1)}%"></span></span>
        <small>${tick}</small>
      </div>`;
  }).join("");
  return `<div class="ins-bars${compact ? " is-compact" : ""}" role="img">${bars}</div>`;
}
function insightsRank(rows, { total }) {
  if (!rows.length) return '<p class="insights-empty">No plays in the last 7 days.</p>';
  const max = Math.max(1, ...rows.map((r) => r.value));
  return `<ul class="ins-rank" role="list">${rows.map((r) => `
      <li>
        <span class="ins-rank-label">${r.icon || ""}${escapeHtml(r.label)}</span>
        <span class="ins-rank-bar"><i style="width:${Math.max(2, r.value / max * 100).toFixed(1)}%"></i></span>
        <span class="ins-rank-value">${escapeHtml(r.text)}${total ? ` <small>${Math.round(r.value / total * 100)}%</small>` : ""}</span>
      </li>`).join("")}</ul>`;
}
function dayLabel(dk, { short = false } = {}) {
  const [y, m, d] = String(dk).split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  try {
    return short ? date.toLocaleDateString([], { day: "numeric" }) : date.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
  } catch (e) {
    return dk;
  }
}
function renderInsightsSummary(data) {
  var _a2;
  const box = document.querySelector("#insights-summary");
  if (!box) return;
  const c = data.counts || {};
  const sv = data.server || {};
  const today = (((_a2 = data.stats) == null ? void 0 : _a2.daily) || []).slice(-1)[0] || {};
  const tiles = [
    { value: c.streams || 0, label: c.downloads ? `Streaming · ${c.downloads} downloading` : "Streaming now", live: (c.streams || 0) > 0 },
    { value: c.active || 0, label: `Using now · ${(c.active || 0) + (c.idle || 0)} online` },
    { value: formatMbps(sv.bandwidth), label: "Upload now" },
    { value: formatDuration(today.watchMs || 0), label: `Watched today · ${today.plays || 0} plays` }
  ];
  box.innerHTML = tiles.map((t) => `
    <div class="insights-stat${t.live ? " is-active" : ""}"><strong>${escapeHtml(String(t.value))}</strong><span>${escapeHtml(t.label)}</span></div>`).join("");
}
function renderInsightsStreams(data) {
  const box = document.querySelector("#insights-streams");
  const note = document.querySelector("#insights-stream-note");
  if (!box) return;
  const streams = Array.isArray(data.streams) ? data.streams : [];
  if (note) note.textContent = streams.length ? `${streams.length} active` : "";
  if (!streams.length) {
    box.innerHTML = '<p class="insights-empty insights-empty-card">Nothing is playing right now.</p>';
    return;
  }
  box.innerHTML = streams.map((st) => {
    const pct = st.duration > 0 ? Math.min(100, st.position / st.duration * 100) : 0;
    const d = st.device || {};
    const q = qualityLabel(st.height);
    const stateLabel = { playing: "Playing", paused: "Paused", buffering: "Buffering", downloading: "Downloading" }[st.state] || st.state;
    const who = st.email || d.ip || "Someone";
    const chips = [
      [INSIGHTS_MODE_LABEL[st.mode] || st.mode, INSIGHTS_MODE_HINT[st.mode] || "", `is-${st.mode}`],
      q ? [q + (st.width ? ` · ${st.width}×${st.height}` : ""), "Picture being shown", ""] : null,
      st.bitrate ? [formatMbps(st.bitrate), "Stream bitrate", ""] : null,
      [`↑ ${formatMbps(st.bandwidth)}`, "Upload to this device right now", ""],
      st.speed && st.speed !== 1 ? [`${st.speed}×`, "Playback speed", ""] : null,
      st.audio ? [`🔊 ${st.audio}`, "Audio track", ""] : null,
      st.subtitle ? [`CC ${st.subtitle}`, "Subtitles", ""] : null,
      st.buffer ? [`${st.buffer}s buffered`, "Seconds loaded ahead", ""] : null,
      st.dropped > 50 ? [`${st.dropped} dropped frames`, "Frames the device could not show in time", "is-warn"] : null
    ].filter(Boolean);
    const thumb = `/thumb/${encodeURIComponent(st.itemId)}${st.thumbVersion ? `?v=${encodeURIComponent(st.thumbVersion)}` : ""}`;
    return `
      <article class="ins-stream is-${escapeHtml(st.state)}">
        <img class="ins-stream-thumb" src="${thumb}" alt="">
        <div class="ins-stream-main">
          <div class="ins-stream-top">
            <div class="ins-stream-title">
              <strong>${escapeHtml(st.title)}</strong>
              <small>${escapeHtml([st.episode, st.year].filter(Boolean).join(" · "))}</small>
            </div>
            <span class="ins-state is-${escapeHtml(st.state)}">${escapeHtml(stateLabel)}</span>
          </div>
          <div class="ins-stream-who">
            <span class="ins-who-name">${escapeHtml(who)}${st.me ? ' <em class="insights-user-you">you</em>' : ""}</span>
            <span class="ins-who-device">${insightsIcon(d.form)} ${escapeHtml(d.label || "")}</span>
            <span class="ins-who-where">${escapeHtml(whereLabel(d, { skipIp: who }))}</span>
          </div>
          ${st.mode === "download" ? `<div class="ins-progress-row"><span>${escapeHtml(formatBytes(st.bytes))} sent</span><span>started ${escapeHtml(formatRelative(st.startedAt, data.now))}</span></div>` : `<div class="ins-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><i style="width:${pct.toFixed(2)}%"></i></div>
               <div class="ins-progress-row"><span>${escapeHtml(formatMediaTime(st.position))} / ${escapeHtml(formatMediaTime(st.duration))}</span><span>${Math.round(pct)}% · watched ${escapeHtml(formatDuration(st.watchMs))}</span></div>`}
          <div class="ins-chips">${chips.map(([t, tip, cls]) => `<span class="ins-chip ${cls}" title="${escapeHtml(tip)}">${escapeHtml(t)}</span>`).join("")}</div>
        </div>
      </article>`;
  }).join("");
}
function renderInsightsServer(data) {
  const box = document.querySelector("#insights-server");
  if (!box) return;
  const sv = data.server || {};
  const c = data.counts || {};
  const memPct = sv.memTotal ? Math.round(sv.memUsed / sv.memTotal * 100) : 0;
  const meter = (pct) => `<span class="ins-meter${pct >= 85 ? " is-hot" : ""}"><i style="width:${Math.min(100, Math.max(0, pct))}%"></i></span>`;
  const p = sv.pipeline;
  const rows = [
    { label: "CPU", value: sv.cpu == null ? "…" : `${sv.cpu}%`, extra: sv.cpu == null ? "" : meter(sv.cpu) },
    { label: "Memory", value: `${formatBytes(sv.memUsed)} of ${formatBytes(sv.memTotal)}`, extra: meter(memPct) },
    sv.disk ? {
      label: "Library disk",
      value: `${formatBytes(sv.disk.free)} free of ${formatBytes(sv.disk.total)}`,
      extra: meter(sv.disk.total ? (sv.disk.total - sv.disk.free) / sv.disk.total * 100 : 0)
    } : null,
    { label: "Live transcodes", value: `${c.transcodes || 0} of ${sv.transcodeSlots || 0} slots`, extra: meter(sv.transcodeSlots ? (c.transcodes || 0) / sv.transcodeSlots * 100 : 0) },
    { label: "Upload now", value: formatMbps(sv.bandwidth) },
    p ? {
      label: "Encode queue",
      value: p.encoding.length ? p.encoding.map((j) => `${j.name} ${Math.round(j.progress)}%`).join(", ") + (p.queued ? ` · ${p.queued} waiting` : "") : p.queued ? `${p.queued} waiting` : "Idle"
    } : null,
    p ? { label: "Library streams", value: `${p.ready} ready${p.failed ? ` · ${p.failed} failed` : ""}` } : null,
    { label: "Cinewave up for", value: `${formatUptime(sv.uptime)} · PC up ${formatUptime(sv.hostUptime)}` }
  ].filter(Boolean);
  box.innerHTML = rows.map((r) => `
    <div class="ins-server-row"><span>${escapeHtml(r.label)}</span><strong>${escapeHtml(r.value)}</strong>${r.extra || ""}</div>`).join("");
}
function renderInsightsPeople(data) {
  if (!insightsList) return;
  const now = Number(data.now) || Date.now();
  const users = Array.isArray(data.users) ? data.users : [];
  insightsList.innerHTML = users.map((u) => {
    var _a2;
    const name = personName(u);
    const role = INSIGHTS_ROLE_LABEL[u.role] || (u.role ? "Member" : "No longer allowed");
    const statusLabel = u.status === "active" ? "Using now" : u.status === "idle" ? "Tab open, not using" : "Offline";
    const open = insightsOpenPeople.has(u.key);
    const avg = u.runs ? u.totalMs / u.runs : 0;
    const facts = [
      ["Watched this week", formatDuration(u.weekWatchMs)],
      ["Watched in total", formatDuration(u.watchMs)],
      ["Time in Cinewave", `${formatDuration(u.totalMs)} · ${u.runs || 0} visits`],
      ["Average visit", formatDuration(avg)],
      ["Titles watched", String(u.titles || 0)],
      ["Data today", formatBytes(u.bytesToday)],
      ["Data this week", formatBytes(u.bytesWeek)],
      ["Data in total", formatBytes(u.bytesTotal)],
      ["First seen", formatRelative(u.firstSeen, now)],
      ["Last address", u.ip || "—"]
    ];
    const devices = (u.devices || []).map((d) => `
      <li>${insightsIcon(d.form)}<span><strong>${escapeHtml(d.label)}</strong><small>${escapeHtml([whereLabel(d), formatRelative(d.lastSeen, now)].filter(Boolean).join(" · "))}</small></span></li>`).join("");
    const recent = (u.recent || []).map((r) => {
      const pct = r.duration > 0 ? Math.round(r.position / r.duration * 100) : 0;
      return `<li><span><strong>${escapeHtml(r.title)}${r.episode ? ` · ${escapeHtml(r.episode)}` : ""}</strong><small>${escapeHtml([formatRelative(r.end, now), r.device, INSIGHTS_MODE_LABEL[r.mode]].filter(Boolean).join(" · "))}</small></span><em>${escapeHtml(r.mode === "download" ? "Download" : `${formatDuration(r.watchMs)}${pct ? ` · ${pct}%` : ""}`)}</em></li>`;
    }).join("");
    const spark = insightsBars(u.daily || [], {
      valueOf: (r) => r.watchMs,
      labelOf: (r) => dayLabel(r.day, { short: true }),
      tipOf: (r) => `${dayLabel(r.day)}: ${formatDuration(r.watchMs)} watched`,
      tickEvery: 13,
      compact: true,
      floor: 30 * 6e4
    });
    return `
      <li class="insights-user is-${escapeHtml(u.status)}${open ? " is-open" : ""}" data-key="${escapeHtml(u.key)}">
        <button type="button" class="insights-user-row" aria-expanded="${open}">
          <span class="insights-dot" role="img" aria-label="${statusLabel}"></span>
          <span class="insights-user-main">
            <strong class="insights-user-name">
              <span class="insights-user-email">${escapeHtml(name)}</span>
              ${u.me ? '<em class="insights-user-you">you</em>' : ""}
            </strong>
            <small class="insights-user-meta">${escapeHtml(role)} · ${escapeHtml(insightsUserLine(u, now))}${((_a2 = u.devices) == null ? void 0 : _a2[0]) ? ` · ${escapeHtml(u.devices[0].label)}` : ""}</small>
          </span>
          <span class="insights-user-time">
            <strong>${escapeHtml(formatDuration(u.todayMs))} today</strong>
            <small>${escapeHtml(formatDuration(u.totalMs))} in total</small>
          </span>
          <svg class="insights-chevron" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M5.22 7.72a.75.75 0 0 1 1.06 0L10 11.44l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.78a.75.75 0 0 1 0-1.06Z"/></svg>
        </button>
        <div class="insights-user-detail"${open ? "" : " hidden"}>
          <dl class="ins-facts">${facts.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join("")}</dl>
          <div class="ins-detail-cols">
            <section><h4>Watching, last 14 days</h4>${spark}</section>
            <section><h4>Devices</h4>${devices ? `<ul class="ins-devices" role="list">${devices}</ul>` : '<p class="insights-empty">No devices yet.</p>'}</section>
          </div>
          <section><h4>Recently watched</h4>${recent ? `<ul class="ins-recent" role="list">${recent}</ul>` : '<p class="insights-empty">Nothing watched since tracking began.</p>'}</section>
        </div>
      </li>`;
  }).join("");
  if (insightsEmpty) insightsEmpty.hidden = users.length > 0;
}
function renderInsightsStats(data) {
  const box = document.querySelector("#insights-stats");
  if (!box) return;
  const st = data.stats || {};
  const daily = st.daily || [];
  const today = daily[daily.length - 1] || {};
  const tiles = [
    [formatDuration(st.weekWatchMs), "Watched, last 7 days"],
    [String(st.weekPlays || 0), "Plays, last 7 days"],
    [String(today.peak || 0), "Most streams at once today"],
    [formatBytes(today.bytes), "Data sent today"]
  ];
  const watchTotal = (st.forms || []).reduce((s, r) => s + r.watchMs, 0);
  const modeTotal = (st.modes || []).reduce((s, r) => s + r.watchMs, 0);
  const top = (st.topTitles || []).map((t, i) => `
    <li><span class="ins-top-rank">${i + 1}</span><img src="/thumb/${encodeURIComponent(t.itemId)}${t.thumbVersion ? `?v=${encodeURIComponent(t.thumbVersion)}` : ""}" alt="" loading="lazy" decoding="async">
      <span><strong>${escapeHtml(t.title)}${t.episode ? ` · ${escapeHtml(t.episode)}` : ""}</strong><small>${t.viewers} ${t.viewers === 1 ? "person" : "people"} · ${t.plays} ${t.plays === 1 ? "play" : "plays"}</small></span>
      <em>${escapeHtml(formatDuration(t.watchMs))}</em></li>`).join("");
  const hours = (st.hours || []).map((ms, h) => ({ h, ms }));
  const hourName = (h) => {
    try {
      return new Date(2e3, 0, 1, h).toLocaleTimeString([], { hour: "numeric" });
    } catch (e) {
      return `${h}:00`;
    }
  };
  box.innerHTML = `
    <div class="insights-summary ins-stat-tiles">${tiles.map(([v, l]) => `<div class="insights-stat"><strong>${escapeHtml(v)}</strong><span>${escapeHtml(l)}</span></div>`).join("")}</div>
    <section class="ins-card">
      <div class="insights-section-head"><h3>Watch time, last 14 days</h3></div>
      ${insightsBars(daily, {
    valueOf: (r) => r.watchMs,
    labelOf: (r) => dayLabel(r.day, { short: true }),
    tipOf: (r) => `${dayLabel(r.day)}: ${formatDuration(r.watchMs)} watched · ${r.plays} plays · ${r.viewers} ${r.viewers === 1 ? "person" : "people"} · peak ${r.peak} at once · ${formatBytes(r.bytes)} sent`,
    tickEvery: 1,
    floor: 60 * 6e4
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
    floor: 30 * 6e4
  })}
    </section>
    <p class="insights-foot">Watch time comes from the streams themselves, so the TV and Android apps count too. History began when this dashboard was added.</p>`;
}
function renderInsightsAudience(data) {
  const box = document.querySelector("#insights-audience");
  if (!box) return;
  const a = data.audience || {};
  if (a.error || !a.daily) {
    box.innerHTML = `<p class="insights-empty">Audience numbers are not available${a.error ? `: ${escapeHtml(a.error)}` : ""}.</p>`;
    return;
  }
  const st = data.stats || {};
  const pct = (x) => x == null ? "—" : `${Math.round(x * 100)}%`;
  const acc = a.accounts || {};
  const f = a.funnel || {};
  const ret = a.retention || {};
  const comp = st.completion || {};
  const since = (ms) => {
    try {
      return new Date(ms).toLocaleDateString([], { day: "numeric", month: "short" });
    } catch (e) {
      return "";
    }
  };
  const stickNote = a.stickiness >= 0.5 ? "Great" : a.stickiness >= 0.2 ? "Healthy" : "Low";
  const tile = (value, label, hint, cls = "") => `
    <div class="insights-stat${cls ? ` ${cls}` : ""}" title="${escapeHtml(hint)}"><strong>${escapeHtml(String(value))}</strong><span>${escapeHtml(label)}</span></div>`;
  const tiles = [
    tile(acc.total || 0, `Accounts · ${acc.admins || 0} admins${acc.pending ? ` · ${acc.pending} waiting` : ""}`, "Approved email logins. Waiting = access requests not yet approved."),
    tile(a.dau, "Active today (DAU)", "Distinct people who used Cinewave today."),
    tile(a.wau, "Active, 7 days (WAU)", "Distinct people active in the last 7 days."),
    tile(a.mau, `Active, 30 days (MAU)${acc.total ? ` · ${pct(a.mau / acc.total)} of accounts` : ""}`, "Distinct people active in the last 30 days."),
    tile(pct(a.stickiness), `Stickiness · ${stickNote}`, `Average daily actives (${a.avgDau}) ÷ monthly actives. Consumer apps: 20% is healthy, 50% is great.`, a.stickiness >= 0.2 ? "is-good" : "is-warn"),
    tile(ret.rate == null ? "—" : pct(ret.rate), `Came back this week · ${ret.returned || 0} of ${ret.previous || 0}`, "Week-over-week retention: of the people active 8–14 days ago, how many were active again in the last 7 days."),
    tile(a.newWeek, `New this week · ${a.newMonth} in 30 days`, "People seen for the first time."),
    tile(comp.rate == null ? "—" : pct(comp.rate), `Finished what they started · ${comp.finished || 0} of ${comp.started || 0}`, "Completion rate: titles a person watched to at least 90%, out of titles they started.")
  ];
  const funnelRows = [
    ["Approved", f.approved],
    ["Set password", f.signedUp],
    ["Visited", f.visited],
    ["Watched", f.watched],
    ["Watched, 30 days", f.watched30]
  ].map(([label, value]) => ({ label, value: value || 0, text: String(value || 0) }));
  const now = data.now || Date.now();
  const dormant = (a.dormant || []).map((d) => `
      <li>
        <span class="aud-who"><strong>${escapeHtml(d.email)}</strong><small>${escapeHtml(d.role === "admin" ? "Admin" : "Guest")}${d.signedUp ? "" : " · never set a password"}</small></span>
        <span class="aud-when">${d.lastSeen ? `Last seen ${escapeHtml(formatRelative(d.lastSeen, now))}` : "Never signed in"}</span>
      </li>`).join("");
  const top = (a.top || []).map((u, i) => `
      <li>
        <span class="ins-top-rank">${i + 1}</span>
        <span class="aud-who"><strong>${escapeHtml(u.email || u.ip || "Unknown")}</strong><small>${u.titles} ${u.titles === 1 ? "title" : "titles"} watched</small></span>
        <span class="aud-when">${u.days} ${u.days === 1 ? "day" : "days"} · ${escapeHtml(formatDuration(u.activeMs))}</span>
      </li>`).join("");
  const perViewer = st.weekViewers ? st.weekWatchMs / st.weekViewers : 0;
  box.innerHTML = `
    <div class="insights-summary ins-stat-tiles aud-tiles">${tiles.join("")}</div>
    <section class="ins-card">
      <div class="insights-section-head"><h3>Active people per day, last 30 days</h3><span>avg ${escapeHtml(String(a.avgDau))} a day</span></div>
      ${insightsBars(a.daily, {
    valueOf: (r) => r.active,
    labelOf: (r) => dayLabel(r.day, { short: true }),
    tipOf: (r) => `${dayLabel(r.day)}: ${r.active} ${r.active === 1 ? "person" : "people"} active${r.new ? ` · ${r.new} new` : ""}`,
    tickEvery: 5,
    floor: 3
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
          <li><span>Plays per viewer</span><strong>${st.weekViewers ? (st.weekPlays / st.weekViewers).toFixed(1) : "0"}</strong></li>
        </ul>
      </section>
    </div>
    <section class="ins-card">
      <div class="insights-section-head"><h3>Not seen in 30 days</h3><span>${(a.dormant || []).length} of ${acc.total || 0} accounts</span></div>
      ${dormant ? `<ul class="aud-list aud-dormant" role="list">${dormant}</ul>` : '<p class="insights-empty">Every account has been active in the last 30 days.</p>'}
      <p class="insights-foot">Worth a reminder, or removing from Access in Settings if they no longer need it.</p>
    </section>
    <p class="insights-foot">People are counted once each, by login. Visits are tracked since ${escapeHtml(since(a.trackingSince))}${a.trackedDays < 30 ? `, so 30-day figures cover ${a.trackedDays} days so far` : ""}. Completion counts plays since ${st.historySince ? escapeHtml(since(st.historySince)) : "history began"}.</p>`;
}
function renderInsights(data) {
  if (!data) return;
  insightsData = data;
  renderInsightsSummary(data);
  if (insightsView === "now") {
    renderInsightsStreams(data);
    renderInsightsServer(data);
  } else if (insightsView === "people") {
    renderInsightsPeople(data);
  } else if (insightsView === "audience") {
    renderInsightsAudience(data);
  } else {
    renderInsightsStats(data);
  }
  if (insightsUpdated) insightsUpdated.textContent = `Live · updated ${(/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })}`;
}
function setInsightsView(view) {
  insightsView = view;
  document.querySelectorAll(".insights-tab").forEach((b) => {
    const on = b.dataset.view === view;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-selected", String(on));
  });
  document.querySelectorAll(".insights-view").forEach((v) => {
    v.hidden = v.dataset.view !== view;
  });
  if (insightsData) renderInsights(insightsData);
}
function loadInsights() {
  return __async(this, arguments, function* ({ quiet = false } = {}) {
    if (insightsLoading) return;
    insightsLoading = true;
    try {
      const r = yield fetch("/api/activity", { cache: "no-store" });
      if (r.status === 403) {
        const body = yield r.json().catch(() => ({}));
        if (insightsStatus) setStatus(insightsStatus, body.error || "Activity is not available.", "error");
        if (body.disabled && insightsBtn) insightsBtn.hidden = true;
        stopInsightsRefresh();
        return;
      }
      if (!r.ok) throw new Error(`Request failed (${r.status})`);
      renderInsights(yield r.json());
      if (insightsStatus) setStatus(insightsStatus, "");
    } catch (e) {
      if (!quiet && insightsStatus) setStatus(insightsStatus, "Could not refresh. Check your connection.", "error");
    } finally {
      insightsLoading = false;
    }
  });
}
function startInsightsRefresh() {
  stopInsightsRefresh();
  insightsRefreshTimer = setInterval(() => {
    if (document.hidden || !(insightsSheet == null ? void 0 : insightsSheet.open)) return;
    loadInsights({ quiet: true }).catch(() => {
    });
  }, INSIGHTS_REFRESH_MS);
}
function stopInsightsRefresh() {
  if (insightsRefreshTimer) clearInterval(insightsRefreshTimer);
  insightsRefreshTimer = null;
}
function openInsightsSheet() {
  if (!insightsSheet) return;
  if (typeof insightsSheet.showModal === "function" && !insightsSheet.open) insightsSheet.showModal();
  else insightsSheet.setAttribute("open", "");
  document.body.classList.add("sheet-open");
  if (insightsStatus) setStatus(insightsStatus, "");
  loadInsights().catch(() => {
  });
  startInsightsRefresh();
}
function closeInsightsSheet() {
  if (!insightsSheet) return;
  stopInsightsRefresh();
  if (insightsSheet.open) insightsSheet.close();
  document.body.classList.remove("sheet-open");
}
if (insightsSheet) {
  insightsBtn == null ? void 0 : insightsBtn.addEventListener("click", openInsightsSheet);
  (_e = document.querySelector("#close-insights")) == null ? void 0 : _e.addEventListener("click", closeInsightsSheet);
  insightsSheet.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeInsightsSheet();
  });
  insightsSheet.addEventListener("click", (e) => {
    if (e.target === insightsSheet) closeInsightsSheet();
  });
  document.querySelectorAll(".insights-tab").forEach((b) => b.addEventListener("click", () => setInsightsView(b.dataset.view)));
  insightsList == null ? void 0 : insightsList.addEventListener("click", (e) => {
    const row = e.target.closest(".insights-user-row");
    if (!row) return;
    const li = row.closest(".insights-user");
    const key = li == null ? void 0 : li.dataset.key;
    if (!key) return;
    const open = !insightsOpenPeople.has(key);
    if (open) insightsOpenPeople.add(key);
    else insightsOpenPeople.delete(key);
    li.classList.toggle("is-open", open);
    row.setAttribute("aria-expanded", String(open));
    const detail = li.querySelector(".insights-user-detail");
    if (detail) detail.hidden = !open;
  });
  (_f = document.querySelector("#insights-refresh")) == null ? void 0 : _f.addEventListener("click", () => loadInsights().catch(() => {
  }));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && insightsSheet.open) loadInsights({ quiet: true }).catch(() => {
    });
  });
}
const activityPanel = document.querySelector("#activity-panel");
const activityToggle = document.querySelector("#activity-enabled");
activityToggle == null ? void 0 : activityToggle.addEventListener("change", () => __async(null, null, function* () {
  const status2 = document.querySelector("#activity-settings-status");
  const enabled = activityToggle.checked;
  activityToggle.disabled = true;
  try {
    const r = yield fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activity: { enabled } })
    });
    const body = yield r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || "Could not save.");
    if (insightsBtn) insightsBtn.hidden = !enabled;
    if (!enabled) closeInsightsSheet();
    setStatus(status2, enabled ? "On. Activity is in the account menu." : "Off. Activity is hidden for everyone.", "ok");
  } catch (err) {
    activityToggle.checked = !enabled;
    setStatus(status2, err.message || "Could not save.", "error");
  } finally {
    activityToggle.disabled = false;
  }
}));
requestSheet == null ? void 0 : requestSheet.addEventListener("close", () => document.body.classList.remove("sheet-open"));
requestSheet == null ? void 0 : requestSheet.addEventListener("click", (e) => {
  if (e.target === requestSheet) closeRequestSheet();
});
requestForm == null ? void 0 : requestForm.addEventListener("submit", (e) => __async(null, null, function* () {
  var _a2, _b2, _c2, _d2;
  e.preventDefault();
  const title = (_a2 = document.querySelector("#request-title")) == null ? void 0 : _a2.value.trim();
  if (!title) {
    setStatus(requestStatus, "Enter a movie title.", "error");
    return;
  }
  const payload = {
    title,
    year: ((_b2 = document.querySelector("#request-year")) == null ? void 0 : _b2.value.trim()) || "",
    language: ((_c2 = document.querySelector("#request-language")) == null ? void 0 : _c2.value.trim()) || "",
    note: ((_d2 = document.querySelector("#request-note")) == null ? void 0 : _d2.value.trim()) || ""
  };
  setStatus(requestStatus, "Sending…");
  try {
    const r = yield fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const body = yield r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || "Could not send the request.");
    ["#request-title", "#request-year", "#request-language", "#request-note"].forEach((sel) => {
      const el = document.querySelector(sel);
      if (el) el.value = "";
    });
    if (body.request) myMovieRequests.push(body.request);
    renderMyRequests();
    setStatus(requestStatus, "Request sent — the admins have been flagged.", "ok");
  } catch (err) {
    setStatus(requestStatus, err.message || "Could not send the request.", "error");
  }
}));
function adminPendingRequestCount() {
  return adminMovieRequests.filter((r) => r.status === "pending").length;
}
function mutateMovieRequest(id, body, method = "PUT") {
  return __async(this, null, function* () {
    setStatus(requestsAdminStatus, "Saving…");
    try {
      const r = yield fetch(`/api/requests/${id}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "DELETE" ? void 0 : JSON.stringify(body)
      });
      const data = yield r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Could not update the request.");
      setStatus(requestsAdminStatus, "Saved.", "ok");
      yield loadAdminRequests();
      return true;
    } catch (err) {
      setStatus(requestsAdminStatus, err.message || "Update failed.", "error");
      return false;
    }
  });
}
function renderAdminRequests() {
  if (!requestsAdminList) return;
  const pending = adminMovieRequests.filter((r) => r.status === "pending").sort((a, b) => String(b.requestedAt).localeCompare(String(a.requestedAt)));
  const resolved = adminMovieRequests.filter((r) => r.status !== "pending").sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  if (!pending.length && !resolved.length) {
    requestsAdminList.innerHTML = '<p class="access-empty">No movie requests yet. Guests can send one from the Request button in the top bar.</p>';
    return;
  }
  const row = (r) => {
    const meta = REQUEST_STATUS_META[r.status] || REQUEST_STATUS_META.pending;
    const facts = requestFacts(r);
    const isPending = r.status === "pending";
    return `
      <div class="req-row ${isPending ? "is-open" : "is-done"}" data-id="${r.id}">
        <div class="req-copy">
          <div class="req-title">
            <strong>${escapeHtml(r.title)}</strong>
            ${facts ? `<span class="req-facts">${escapeHtml(facts)}</span>` : ""}
            ${!isPending ? `<span class="req-chip ${meta.chip}">${meta.label}</span>` : ""}
          </div>
          ${r.note ? `<small class="req-note">“${escapeHtml(r.note)}”</small>` : ""}
          <small class="req-by">${escapeHtml(r.requestedBy)} · ${escapeHtml(formatPendingRequestedAt(r.requestedAt))}</small>
          ${r.comment ? `<small class="req-reply"><strong>Reply:</strong> ${escapeHtml(r.comment)}</small>` : ""}
        </div>
        <div class="req-actions">
          ${isPending && adminCanQueueRequests ? `<button type="button" class="primary req-add">Add to downloads</button>` : ""}
          <button type="button" class="ghost req-edit">${r.comment ? "Edit reply" : "Reply"}</button>
          ${!isPending ? `<button type="button" class="ghost req-delete">Delete</button>` : ""}
        </div>
        <div class="req-editor" hidden>
          <div class="req-quick">
            ${REQUEST_QUICK_REPLIES.map((q, i) => `<button type="button" class="req-quick-btn" data-i="${i}">${escapeHtml(q.label)}</button>`).join("")}
          </div>
          <select class="req-status" aria-label="Mark request as">
            <option value="pending"${r.status === "pending" ? " selected" : ""}>Keep waiting</option>
            <option value="added"${r.status === "added" ? " selected" : ""}>Added</option>
            <option value="declined"${r.status === "declined" ? " selected" : ""}>Not possible</option>
          </select>
          <input type="text" class="req-comment" maxlength="300"
            placeholder="Reply to the requester"
            value="${escapeHtml(r.comment || "")}">
          <button type="button" class="primary req-editor-save">Send reply</button>
          <button type="button" class="ghost req-editor-cancel">Cancel</button>
        </div>
      </div>`;
  };
  requestsAdminList.innerHTML = [
    pending.length ? `<h3 class="settings-label">Waiting (${pending.length})</h3>` : "",
    ...pending.map(row),
    resolved.length ? `<h3 class="settings-label req-resolved-label">Answered</h3>` : "",
    ...resolved.map(row)
  ].join("");
  requestsAdminList.querySelectorAll(".req-row").forEach((rowEl) => {
    var _a2, _b2, _c2, _d2, _e2;
    const id = rowEl.dataset.id;
    const editor = rowEl.querySelector(".req-editor");
    const request = adminMovieRequests.find((q) => q.id === id);
    (_a2 = rowEl.querySelector(".req-add")) == null ? void 0 : _a2.addEventListener("click", (e) => __async(null, null, function* () {
      e.target.disabled = true;
      e.target.textContent = "Queueing…";
      const ok = yield mutateMovieRequest(id, { action: "add" });
      if (ok && permissions.telegram) loadTelegramJobs().catch(() => {
      });
      if (!ok) {
        e.target.disabled = false;
        e.target.textContent = "Add to downloads";
      }
    }));
    const showEditor = () => {
      var _a3;
      if (!editor) return;
      editor.hidden = false;
      (_a3 = editor.querySelector(".req-comment")) == null ? void 0 : _a3.focus();
    };
    (_b2 = rowEl.querySelector(".req-edit")) == null ? void 0 : _b2.addEventListener("click", showEditor);
    (_c2 = rowEl.querySelector(".req-editor-cancel")) == null ? void 0 : _c2.addEventListener("click", () => {
      if (editor) editor.hidden = true;
    });
    editor == null ? void 0 : editor.querySelectorAll(".req-quick-btn").forEach((btn) => btn.addEventListener("click", () => {
      const q = REQUEST_QUICK_REPLIES[Number(btn.dataset.i)];
      editor.querySelector(".req-status").value = q.status;
      editor.querySelector(".req-comment").value = q.text;
    }));
    (_d2 = rowEl.querySelector(".req-editor-save")) == null ? void 0 : _d2.addEventListener("click", () => {
      var _a3, _b3;
      const status2 = ((_a3 = editor == null ? void 0 : editor.querySelector(".req-status")) == null ? void 0 : _a3.value) || (request == null ? void 0 : request.status);
      const comment = ((_b3 = editor == null ? void 0 : editor.querySelector(".req-comment")) == null ? void 0 : _b3.value.trim()) || "";
      mutateMovieRequest(id, {
        status: status2,
        comment: comment || (status2 === "declined" ? "Not possible right now." : "")
      });
    });
    (_e2 = rowEl.querySelector(".req-delete")) == null ? void 0 : _e2.addEventListener("click", () => {
      mutateMovieRequest(id, null, "DELETE");
    });
  });
}
function loadAdminRequests() {
  return __async(this, null, function* () {
    if (!isAdmin) return;
    const r = yield fetch("/api/requests");
    if (!r.ok) return;
    const data = yield r.json();
    adminMovieRequests = Array.isArray(data.requests) ? data.requests : [];
    adminCanQueueRequests = Boolean(data.canQueue);
    renderAdminRequests();
    updateRequestsAttention(adminPendingRequestCount());
  });
}
function startUpdateWatcher() {
  if (updateTimer) return;
  checkForUpdates({ initial: true });
  updateTimer = setInterval(() => checkForUpdates(), 2e4);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkForUpdates();
  });
}
function formatExpiry(until) {
  if (!until) return "";
  const ms = Date.parse(until) - Date.now();
  if (!Number.isFinite(ms) || ms <= 0) return "expired";
  const hrs = Math.floor(ms / 36e5);
  const mins = Math.floor(ms % 36e5 / 6e4);
  if (hrs >= 1) return `${hrs}h ${mins}m left`;
  return `${Math.max(1, mins)}m left`;
}
function setAccessStatus(message, kind = "") {
  if (!accessStatus) return;
  accessStatus.textContent = message || "";
  accessStatus.classList.toggle("is-error", kind === "error");
  accessStatus.classList.toggle("is-ok", kind === "ok");
}
function renderIpChips(container, entries, selectedId, onSelect, onRemove) {
  if (!container) return;
  container.innerHTML = "";
  if (!entries.length) {
    container.innerHTML = `<p class="access-empty">No ${accessSubjectLabel()}s yet.</p>`;
    return;
  }
  for (const entry of entries) {
    const id = subjectId(entry);
    const chip = document.createElement("div");
    chip.className = `access-ip-chip${selectedId === id ? " is-selected" : ""}`;
    chip.innerHTML = `
      <button type="button" class="access-ip-select">${escapeHtml(id)}</button>
      <button type="button" class="access-ip-remove" title="Remove" aria-label="Remove ${escapeHtml(id)}"><svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L8.94 10l-4.72 4.72a.75.75 0 1 0 1.06 1.06L10 11.06l4.72 4.72a.75.75 0 1 0 1.06-1.06L11.06 10l4.72-4.72a.75.75 0 0 0-1.06-1.06L10 8.94 5.28 4.22Z"/></svg></button>`;
    chip.querySelector(".access-ip-select").addEventListener("click", () => onSelect(id));
    chip.querySelector(".access-ip-remove").addEventListener("click", (e) => {
      e.stopPropagation();
      onRemove(id);
    });
    container.append(chip);
  }
}
function formatPendingRequestedAt(value) {
  const ms = Date.parse(value || "");
  if (!Number.isFinite(ms)) return "";
  try {
    return new Date(ms).toLocaleString();
  } catch (e) {
    return "";
  }
}
function renderPendingRequests(container, pending) {
  var _a2, _b2;
  if (!container) return;
  const rows = Array.isArray(pending) ? pending : [];
  const pendingTitle = document.querySelector("#access-pending-title");
  const showPending = isEmailAuthMode() && authMode === "password";
  container.hidden = !showPending;
  if (pendingTitle) pendingTitle.hidden = !showPending;
  if (!showPending) {
    container.innerHTML = "";
    return;
  }
  container.innerHTML = "";
  if (!rows.length) {
    container.innerHTML = '<p class="access-empty">No pending access requests.</p>';
    return;
  }
  for (const entry of rows) {
    const email = String(entry.email || entry.id || "").trim();
    if (!email) continue;
    const row = document.createElement("div");
    row.className = "access-pending-row";
    const when = formatPendingRequestedAt(entry.requestedAt);
    row.innerHTML = `
      <div class="access-pending-copy">
        <strong>${escapeHtml(email)}</strong>
        ${when ? `<small>Requested ${escapeHtml(when)}</small>` : "<small>Awaiting approval</small>"}
      </div>
      <div class="access-pending-actions">
        <button type="button" class="primary access-pending-approve">Approve</button>
        <button type="button" class="ghost access-pending-reject">Reject</button>
      </div>`;
    (_a2 = row.querySelector(".access-pending-approve")) == null ? void 0 : _a2.addEventListener("click", () => {
      selectedGuestIp = email;
      mutateAccess("/api/access/guests", { action: "approve", email });
    });
    (_b2 = row.querySelector(".access-pending-reject")) == null ? void 0 : _b2.addEventListener("click", () => {
      mutateAccess("/api/access/guests", { action: "reject", email });
    });
    container.append(row);
  }
}
function renderGrantControls(container, entry, kind) {
  var _a2;
  if (!container) return;
  container.innerHTML = "";
  if (!entry) {
    container.innerHTML = `<p class="access-empty">Select an ${accessSubjectLabel()} to edit features.</p>`;
    return;
  }
  const id = subjectId(entry);
  const title = document.createElement("h4");
  title.className = "access-grants-title";
  title.textContent = `Features for ${id}`;
  container.append(title);
  for (const [feature, label] of Object.entries(ACCESS_FEATURE_LABELS)) {
    const g = ((_a2 = entry.grants) == null ? void 0 : _a2[feature]) || { enabled: false, until: null };
    const row = document.createElement("div");
    row.className = "access-grant-row";
    const left = document.createElement("div");
    left.className = "access-grant-copy";
    left.innerHTML = `<strong>${escapeHtml(label)}</strong>`;
    if (kind === "guest" && g.enabled && g.until) {
      const hint = document.createElement("small");
      hint.textContent = `Expires ${new Date(g.until).toLocaleString()} · ${formatExpiry(g.until)}`;
      left.append(hint);
    }
    const right = document.createElement("div");
    right.className = "access-grant-actions";
    if (kind === "guest" && !g.enabled) {
      const hours = document.createElement("select");
      hours.className = "access-hours";
      hours.setAttribute("aria-label", "Duration hours");
      for (let h = 1; h <= 24; h++) {
        const opt = document.createElement("option");
        opt.value = String(h);
        opt.textContent = `${h}h`;
        if (h === 2) opt.selected = true;
        hours.append(opt);
      }
      right.append(hours);
      const enableBtn = document.createElement("button");
      enableBtn.type = "button";
      enableBtn.className = "secondary";
      enableBtn.textContent = "Enable";
      enableBtn.addEventListener("click", () => {
        setGrant(id, feature, true, Number(hours.value));
      });
      right.append(enableBtn);
    } else if (kind === "guest" && g.enabled) {
      const off = document.createElement("button");
      off.type = "button";
      off.className = "ghost";
      off.textContent = "Revoke";
      off.addEventListener("click", () => setGrant(id, feature, false));
      right.append(off);
    } else {
      const toggle = document.createElement("input");
      toggle.type = "checkbox";
      toggle.className = "settings-switch";
      toggle.checked = Boolean(g.enabled);
      toggle.addEventListener("change", () => {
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
      selectedAdminIp = subjectId(admins[0]) || "";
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
        if (!confirm(`Remove ${id} from Admins?

They lose admin rights straight away.`)) return;
        mutateAccess("/api/access/admins", __spreadValues({ action: "remove" }, accessPayloadKey(id)));
      }
    );
    const selected = admins.find((a) => subjectId(a) === selectedAdminIp);
    renderGrantControls(accessAdminGrants, selected, "admin");
  }
  if (showGuest) {
    renderPendingRequests(accessPendingList, accessState.pending || []);
    const guests = accessState.guests || [];
    if (!selectedGuestIp || !guests.some((g) => subjectId(g) === selectedGuestIp)) {
      selectedGuestIp = subjectId(guests[0]) || "";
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
        if (!confirm(`Remove ${id} from Guests?

They can no longer open Cinewave.`)) return;
        mutateAccess("/api/access/guests", __spreadValues({ action: "remove" }, accessPayloadKey(id)));
      }
    );
    const selected = guests.find((g) => subjectId(g) === selectedGuestIp);
    renderGrantControls(accessGuestGrants, selected, "guest");
  }
  if (authMode === "password") {
    const pending = Array.isArray(accessState.pending) ? accessState.pending : [];
    let latest = "";
    for (const p of pending) {
      const at = String(p.requestedAt || "");
      if (at > latest) latest = at;
    }
    updateAccessAttention(pending.length, latest);
  }
}
function mutateAccess(url, body) {
  return __async(this, null, function* () {
    setAccessStatus("Saving…");
    try {
      const r = yield fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = yield r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Could not update access.");
      accessState = data;
      renderAccessUi();
      setAccessStatus("Saved.", "ok");
    } catch (err) {
      setAccessStatus(err.message || "Update failed.", "error");
    }
  });
}
function setGrant(id, feature, enabled, hours) {
  return __async(this, null, function* () {
    const body = __spreadProps(__spreadValues({}, accessPayloadKey(id)), { feature, enabled });
    if (enabled && hours != null) body.hours = hours;
    yield mutateAccess("/api/access/grants", body);
  });
}
function loadAccess() {
  return __async(this, null, function* () {
    if (!canManageAccess) return;
    const r = yield fetch("/api/access");
    if (!r.ok) return;
    accessState = yield r.json();
    renderAccessUi();
  });
}
function renderAccountIdentity() {
  const roleLabel = userRole === "superadmin" ? "Superadmin" : userRole === "admin" ? "Admin" : "Guest";
  const idLabel = myEmail || myIp || "";
  const initial = myEmail ? myEmail.trim().charAt(0).toUpperCase() : userRole === "superadmin" ? "SA" : roleLabel.charAt(0);
  for (const id of ["#account-avatar", "#account-avatar-lg"]) {
    const el = document.querySelector(id);
    if (el) {
      el.textContent = initial || "·";
      el.dataset.role = userRole;
    }
  }
  const role = document.querySelector("#account-role");
  if (role) role.textContent = roleLabel;
  const who = document.querySelector("#account-id");
  if (who) {
    who.textContent = idLabel;
    who.hidden = !idLabel;
  }
  const btn = document.querySelector("#app-menu-btn");
  if (btn) {
    const label = idLabel ? `Account and settings · ${roleLabel} · ${idLabel}` : `Account and settings · ${roleLabel}`;
    btn.title = label;
    if (!btn.dataset.waiting) btn.setAttribute("aria-label", label);
  }
}
function applyPanelVisibility() {
  const anyPanel = isAdmin || canManageAccess || permissions.folder || permissions.email || permissions.telegram;
  if (folderSection) folderSection.hidden = !anyPanel;
  if (accessPanel) accessPanel.hidden = !canManageAccess;
  const requestsPanelEl = document.querySelector("#requests-panel");
  if (requestsPanelEl) requestsPanelEl.hidden = !isAdmin;
  if (folderPanel) folderPanel.hidden = !permissions.folder;
  if (emailPanel) emailPanel.hidden = !permissions.email;
  if (telegramPanel) telegramPanel.hidden = !permissions.telegram;
  if (downloadsPanel) downloadsPanel.hidden = !permissions.telegram;
  if (openDownloads) openDownloads.hidden = !permissions.telegram;
  if (metadataPanel) metadataPanel.hidden = !permissions.folder;
}
function loadSettings() {
  return __async(this, null, function* () {
    var _a2, _b2, _c2, _d2;
    const w = yield fetch("/api/whoami");
    if (w.status === 401) {
      const body = yield w.json().catch(() => ({}));
      if (body.needLogin || body.authMode === "password") {
        window.location.href = "/login";
        return;
      }
    }
    if (!w.ok) return;
    const me = yield w.json();
    userRole = me.role || (me.admin ? "admin" : "guest");
    isAdmin = Boolean(me.admin) || userRole === "superadmin";
    isHost = Boolean(me.host);
    myIp = me.ip || "";
    myEmail = me.email || "";
    authMode = me.authMode === "password" || me.authMode === "cloudflare" || me.authMode === "ip" ? me.authMode : "ip";
    canManageAccess = Boolean(me.canManageAccess);
    canManageAdmins = Boolean(me.canManageAdmins);
    permissions = {
      delete: Boolean((_a2 = me.permissions) == null ? void 0 : _a2.delete),
      folder: Boolean((_b2 = me.permissions) == null ? void 0 : _b2.folder),
      email: Boolean((_c2 = me.permissions) == null ? void 0 : _c2.email),
      telegram: Boolean((_d2 = me.permissions) == null ? void 0 : _d2.telegram)
    };
    document.body.classList.toggle("is-admin", isAdmin);
    if (packagingPanel) packagingPanel.hidden = !isAdmin;
    if (activityPanel) activityPanel.hidden = userRole !== "superadmin";
    if (activityToggle) activityToggle.checked = Boolean(me.activityEnabled);
    if (insightsBtn) insightsBtn.hidden = !me.activity;
    document.body.classList.toggle("is-superadmin", userRole === "superadmin");
    document.body.classList.toggle("is-host", isHost);
    document.body.dataset.role = userRole;
    document.body.dataset.authMode = authMode;
    syncAccessLabels();
    if (logoutBtn) {
      logoutBtn.hidden = authMode !== "password" || isHost;
      const sep = document.querySelector("#app-menu-logout-sep");
      if (sep) sep.hidden = logoutBtn.hidden;
    }
    renderAccountIdentity();
    applyPanelVisibility();
    if (permissions.folder || permissions.email) {
      const browseBtn = document.querySelector("#browse-folder");
      const pathHint = document.querySelector("#folder-path-hint");
      if (browseBtn) browseBtn.hidden = !isHost;
      if (pathHint && permissions.folder) {
        pathHint.hidden = false;
        pathHint.textContent = isHost ? "Browse opens a folder picker on this PC, or type a path below." : "On phones and other devices, type the vault PC path (e.g. D:\\Movies). Browse is only on the vault PC.";
      }
      const r = yield fetch("/api/settings");
      if (r.ok) {
        const settings = yield r.json();
        if (folderPath) folderPath.value = settings.sharedFolder || "";
        fillNotifyForm(settings);
        fillMetadataForm(settings);
      }
    }
    if (requestBtn) requestBtn.hidden = isAdmin;
    if (isAdmin) yield loadAdminRequests().catch(() => {
    });
    if (canManageAccess) yield loadAccess();
    if (permissions.telegram) {
      yield loadTelegramConfig();
      startTelegramJobsWatcher();
    }
    if (isAdmin) startPackagingWatcher();
  });
}
function startPackagingWatcher() {
  if (packagingTimer || !packagingList) return;
  loadPackagingJobs();
  packagingTimer = setInterval(() => {
    if (!document.hidden) loadPackagingJobs();
  }, 5e3);
}
function loadPackagingJobs() {
  return __async(this, null, function* () {
    if (!packagingList) return;
    try {
      const r = yield fetch("/api/packages");
      if (!r.ok) return;
      renderPackagingJobs(yield r.json());
    } catch (e) {
    }
  });
}
function renderPackagingJobs(data) {
  const esc = (s) => String(s != null ? s : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const jobs = Array.isArray(data == null ? void 0 : data.jobs) ? data.jobs : [];
  const order = { processing: 0, pending: 1, failed: 2, ready: 3 };
  jobs.sort((a, b) => {
    var _a2, _b2;
    const d = ((_a2 = order[a.status]) != null ? _a2 : 9) - ((_b2 = order[b.status]) != null ? _b2 : 9);
    if (d) return d;
    if (a.status === "pending") {
      const qa = a.queuePosition < 0 ? 1e9 : a.queuePosition;
      const qb = b.queuePosition < 0 ? 1e9 : b.queuePosition;
      if (qa !== qb) return qa - qb;
    }
    const t = String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
    return t || String(a.name).localeCompare(String(b.name));
  });
  const count = (st) => jobs.filter((j) => j.status === st).length;
  const parts = [];
  if (count("processing")) parts.push(`${count("processing")} building`);
  if (count("pending")) parts.push(`${count("pending")} queued`);
  if (count("failed")) parts.push(`${count("failed")} failed`);
  parts.push(`${count("ready")} ready`);
  const paused = (data == null ? void 0 : data.liveNow) >= (data == null ? void 0 : data.deferAtLive);
  if (packagingSummary) {
    packagingSummary.textContent = `${parts.join(" · ")}${paused ? ` — paused while ${data.liveNow} live streams run` : ""}`;
  }
  if (!jobs.length) {
    packagingList.innerHTML = '<p class="telegram-jobs-empty">No packages yet.</p>';
    return;
  }
  packagingList.innerHTML = jobs.map((j) => {
    const st = j.status;
    const cls = st === "processing" ? "is-active" : st === "pending" ? "is-queued" : st === "failed" ? "is-failed" : "is-completed";
    const label = st === "processing" ? `${j.progress}%` : st === "pending" ? j.queuePosition >= 0 ? `Queued #${j.queuePosition + 1}` : "Queued" : st === "failed" ? "Failed" : "Ready";
    const detail = st === "processing" ? j.stage : st === "ready" ? [j.ladder ? j.ladder.join(" + ") : "", j.encoder].filter(Boolean).join(" · ") : st === "failed" ? j.error || "Build failed" : "";
    const removeBtn = st !== "processing" ? `<button type="button" class="ghost pkg-action" data-id="${j.id}" data-act="remove" title="Drop this job and delete its package files">Remove</button>` : "";
    const actions = (st === "pending" && j.queuePosition > 0 ? `<button type="button" class="ghost pkg-action" data-id="${j.id}" data-act="next">Build next</button>` : st === "failed" ? `<button type="button" class="ghost pkg-action" data-id="${j.id}" data-act="retry">Retry</button>` : st === "ready" ? `<button type="button" class="ghost pkg-action" data-id="${j.id}" data-act="retry" title="Delete and rebuild this package">Rebuild</button>` : "") + removeBtn;
    return `
      <div class="telegram-job ${cls}" data-id="${j.id}">
        <div class="telegram-job-head">
          <strong>${esc(j.name)}</strong>
          <span class="telegram-job-state">${esc(label)}</span>
        </div>
        ${detail ? `<div class="telegram-job-status">${esc(detail)}</div>` : ""}
        ${st === "processing" ? `<div class="telegram-job-progress"><div class="telegram-job-progress-bar" style="width:${j.progress}%"></div></div>` : ""}
        ${actions ? `<div class="telegram-job-actions">${actions}</div>` : ""}
      </div>`;
  }).join("");
  packagingList.querySelectorAll(".pkg-action").forEach((btn) => {
    btn.addEventListener("click", () => __async(null, null, function* () {
      btn.disabled = true;
      try {
        yield fetch(`/api/packages/${btn.dataset.id}/${btn.dataset.act}`, { method: "POST" });
      } catch (e) {
      }
      yield loadPackagingJobs();
    }));
  });
}
function fillNotifyForm(settings) {
  const n = settings.notifyEmail || {};
  const smtp = n.smtp || {};
  notifyEnabled.checked = Boolean(n.enabled);
  notifyTo.value = Array.isArray(n.to) ? n.to.join("\n") : String(n.to || "");
  loadNotifyMembers().catch(() => {
  });
  notifyFrom.value = n.from || "";
  notifyVaultUrl.value = n.vaultUrl || "";
  notifySmtpHost.value = smtp.host || "";
  notifySmtpPort.value = smtp.port != null && smtp.port !== "" ? smtp.port : "";
  notifySmtpSecure.checked = Boolean(smtp.secure);
  notifySmtpUser.value = smtp.user || "";
  notifySmtpPass.value = "";
  notifySmtpPass.placeholder = smtp.hasPass ? "Saved — leave blank to keep" : "App password";
  if (notifyPassHint) {
    notifyPassHint.hidden = !smtp.hasPass;
    notifyPassHint.textContent = smtp.hasPass ? "Password on file. Leave blank to keep it." : "";
  }
}
function fillMetadataForm(settings) {
  if (!omdbKeyInput) return;
  omdbKeyInput.value = "";
  omdbKeyInput.placeholder = settings.hasOmdbApiKey ? "Saved — leave blank to keep" : "Paste your OMDb key";
  if (omdbKeyHint) {
    if (settings.hasOmdbApiKey) {
      omdbKeyHint.textContent = "Key on file. IMDb and Rotten Tomatoes scores are shown.";
    } else if (settings.hasTmdbApiKey) {
      omdbKeyHint.textContent = "Without a key, titles still show descriptions, cast and a TMDB score.";
    } else {
      omdbKeyHint.textContent = "No TMDB key either — film details are unavailable until one is set.";
    }
  }
}
metadataForm == null ? void 0 : metadataForm.addEventListener("submit", (e) => __async(null, null, function* () {
  e.preventDefault();
  const key = omdbKeyInput.value.trim();
  if (!key) {
    setStatus(metadataStatus, "Enter a key, or leave the field alone to keep the saved one.", "error");
    return;
  }
  setStatus(metadataStatus, "Checking the key with OMDb…");
  try {
    const test = yield fetch(`https://www.omdbapi.com/?apikey=${encodeURIComponent(key)}&t=Inception`);
    const verdict = yield test.json();
    if ((verdict == null ? void 0 : verdict.Response) === "False" && /api key/i.test(verdict.Error || "")) {
      setStatus(metadataStatus, "OMDb rejected this key. If it is new, click the activation link OMDb emailed you, then save again.", "error");
      return;
    }
  } catch (e2) {
  }
  setStatus(metadataStatus, "Saving…");
  const r = yield fetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ metadata: { omdbApiKey: key } })
  });
  const body = yield r.json();
  if (!r.ok) {
    setStatus(metadataStatus, body.error || "Could not save the key.", "error");
    return;
  }
  fillMetadataForm(body);
  infoCache.clear();
  setStatus(metadataStatus, "Saved. IMDb and Rotten Tomatoes scores will appear on next open.", "ok");
}));
folderForm == null ? void 0 : folderForm.addEventListener("submit", (e) => __async(null, null, function* () {
  e.preventDefault();
  setStatus(folderStatus, "Saving…");
  const r = yield fetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sharedFolder: folderPath.value })
  });
  const body = yield r.json();
  if (!r.ok) {
    setStatus(folderStatus, body.error, "error");
    return;
  }
  setStatus(
    folderStatus,
    body.sharedFolder ? "Folder is now shared." : "Folder sharing cleared.",
    "ok"
  );
  load();
}));
notifyForm == null ? void 0 : notifyForm.addEventListener("submit", (e) => __async(null, null, function* () {
  e.preventDefault();
  setStatus(notifyStatus, "Saving…");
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
        pass: notifySmtpPass.value
      }
    }
  };
  const r = yield fetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const body = yield r.json();
  if (!r.ok) {
    setStatus(notifyStatus, body.error || "Could not save.", "error");
    return;
  }
  fillNotifyForm(body);
  setStatus(notifyStatus, "Email settings saved.", "ok");
}));
if (accessAddAdmin) {
  accessAddAdmin.addEventListener("click", () => {
    if (!accessAdminPicker || !accessState) return;
    const remaining = accessState.remainingForAdmin || [];
    if (!remaining.length) {
      setAccessStatus(
        isEmailAuthMode() ? "No remaining guest emails to promote. Add a guest first." : "No remaining allowlisted IPs to promote. Add a guest first.",
        "error"
      );
      accessAdminPicker.hidden = true;
      return;
    }
    accessAdminPicker.hidden = false;
    accessAdminPicker.innerHTML = remaining.map((id) => `
      <button type="button" class="secondary access-pick-ip" data-id="${escapeHtml(id)}">${escapeHtml(id)}</button>
    `).join("");
    accessAdminPicker.querySelectorAll(".access-pick-ip").forEach((btn) => {
      btn.addEventListener("click", () => {
        accessAdminPicker.hidden = true;
        selectedAdminIp = btn.dataset.id;
        mutateAccess("/api/access/admins", __spreadValues({ action: "add" }, accessPayloadKey(btn.dataset.id)));
      });
    });
  });
}
if (accessAddGuest) {
  accessAddGuest.addEventListener("click", () => {
    if (!accessGuestAddForm) return;
    accessGuestAddForm.hidden = false;
    accessGuestIpInput == null ? void 0 : accessGuestIpInput.focus();
  });
}
if (accessGuestIpCancel) {
  accessGuestIpCancel.addEventListener("click", () => {
    if (accessGuestAddForm) accessGuestAddForm.hidden = true;
  });
}
if (accessGuestIpSave) {
  accessGuestIpSave.addEventListener("click", () => {
    const id = ((accessGuestIpInput == null ? void 0 : accessGuestIpInput.value) || "").trim();
    if (!id) {
      setAccessStatus(`Enter a guest ${accessSubjectLabel()}.`, "error");
      return;
    }
    const payload = __spreadValues({ action: "add" }, accessPayloadKey(id));
    selectedGuestIp = id;
    mutateAccess("/api/access/guests", payload).then(() => {
      if (accessGuestAddForm) accessGuestAddForm.hidden = true;
      if (accessGuestIpInput) accessGuestIpInput.value = "";
    });
  });
}
logoutBtn == null ? void 0 : logoutBtn.addEventListener("click", () => __async(null, null, function* () {
  try {
    yield fetch("/api/logout", { method: "POST" });
  } catch (e) {
  }
  window.location.href = "/login";
}));
(_g = document.querySelector("#browse-folder")) == null ? void 0 : _g.addEventListener("click", () => __async(null, null, function* () {
  if (!isHost) {
    setStatus(
      folderStatus,
      "Browse is only on the vault PC. Type the path here (e.g. D:\\Movies) and tap Use this folder.",
      "error"
    );
    return;
  }
  setStatus(folderStatus, "Opening folder picker…");
  const browseBtn = document.querySelector("#browse-folder");
  browseBtn.disabled = true;
  try {
    const r = yield fetch("/api/choose-folder", { method: "POST" });
    const body = yield r.json();
    if (!r.ok) {
      setStatus(folderStatus, body.error, "error");
      return;
    }
    if (body.sharedFolder) folderPath.value = body.sharedFolder;
    setStatus(
      folderStatus,
      body.sharedFolder ? "Folder selected. Click “Use this folder” to share it." : "No folder selected."
    );
  } catch (err) {
    setStatus(folderStatus, err.message || "Browse failed. You can type the path instead.", "error");
  } finally {
    browseBtn.disabled = false;
  }
}));
playerSheet.addEventListener("click", (e) => {
  if (e.target === playerSheet) playerSheet.close();
});
closeLightboxBtn.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
lightbox.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeLightbox();
});
copyLinkBtn.addEventListener("click", () => __async(null, null, function* () {
  const url = copyLinkInput.value;
  let ok = false;
  try {
    yield navigator.clipboard.writeText(url);
    ok = true;
  } catch (e) {
    copyLinkInput.focus();
    copyLinkInput.select();
    ok = copyViaExecCommand(url) || Boolean(document.execCommand && (() => {
      try {
        return document.execCommand("copy");
      } catch (e2) {
        return false;
      }
    })());
  }
  if (ok) {
    copyLinkBtn.textContent = "Copied";
    copyLinkBtn.classList.add("is-copied");
    showPlayerToast(
      isWindows() ? "Copied. In VLC: Media → Open Network Stream (Ctrl+N) → Paste → Play." : "Stream link copied."
    );
    setTimeout(closeCopyLinkDialog, 650);
  } else {
    copyLinkInput.focus();
    copyLinkInput.select();
    showPlayerToast("Select the URL and press Ctrl+C to copy.");
  }
}));
closeCopySheet.addEventListener("click", closeCopyLinkDialog);
copySheet.addEventListener("click", (e) => {
  if (e.target === copySheet) closeCopyLinkDialog();
});
if (selectAllCheckbox) {
  selectAllCheckbox.addEventListener("change", () => {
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
  clearSelectionBtn.addEventListener("click", () => {
    clearSelection();
    renderLibrary();
  });
}
if (downloadSelectedBtn) {
  downloadSelectedBtn.addEventListener("click", () => {
    const items = mediaItems.filter((item) => selectedIds.has(item.id) && isBulkDownloadable(item));
    if (!items.length) return;
    openDownloadDialog(items);
  });
}
if (closeDownloadSheet) {
  closeDownloadSheet.addEventListener("click", closeDownloadDialog);
}
if (downloadSheet) {
  downloadSheet.addEventListener("click", (e) => {
    if (e.target === downloadSheet) closeDownloadDialog();
  });
}
if (downloadAsZipBtn) {
  downloadAsZipBtn.addEventListener("click", () => __async(null, null, function* () {
    const items = [...pendingDownloadItems];
    if (!items.length) return;
    downloadAsZipBtn.disabled = true;
    downloadIndividualBtn.disabled = true;
    try {
      yield downloadAsZip(items, currentFolderLabel());
      closeDownloadDialog();
      showPlayerToast(`Downloading ${items.length} file${items.length === 1 ? "" : "s"} as ZIP.`);
    } catch (err) {
      showPlayerToast(err.message || "ZIP download failed.");
    } finally {
      downloadAsZipBtn.disabled = false;
      downloadIndividualBtn.disabled = false;
    }
  }));
}
if (downloadIndividualBtn) {
  downloadIndividualBtn.addEventListener("click", () => __async(null, null, function* () {
    const items = [...pendingDownloadItems];
    if (!items.length) return;
    downloadAsZipBtn.disabled = true;
    downloadIndividualBtn.disabled = true;
    try {
      yield downloadIndividually(items);
      closeDownloadDialog();
      showPlayerToast(`Downloading ${items.length} file${items.length === 1 ? "" : "s"}…`);
    } catch (err) {
      showPlayerToast(err.message || "Download failed.");
    } finally {
      downloadAsZipBtn.disabled = false;
      downloadIndividualBtn.disabled = false;
    }
  }));
}
function fillTelegramForm(config) {
  if (!telegramForm) return;
  telegramEnabled.checked = Boolean(config.enabled);
  telegramApiId.value = config.apiId || "";
  telegramApiHash.value = "";
  telegramApiHash.placeholder = config.hasApiHash ? "Saved — leave blank to keep" : "Your API hash from my.telegram.org";
  telegramSession.value = "";
  telegramSession.placeholder = config.hasSession ? "Saved — leave blank to keep" : "Paste your session string";
  telegramChannels.value = Array.isArray(config.movieChannels) ? config.movieChannels.join("\n") : "";
  telegramDownloadFolder.value = config.downloadFolder || "D:\\Movies";
}
function loadTelegramConfig() {
  return __async(this, null, function* () {
    if (!telegramForm) return;
    try {
      const r = yield fetch("/api/telegram/config");
      if (!r.ok) return;
      fillTelegramForm(yield r.json());
    } catch (e) {
    }
  });
}
function loadTelegramJobs() {
  return __async(this, null, function* () {
    if (!telegramJobsList) return;
    try {
      const r = yield fetch("/api/telegram/jobs");
      if (!r.ok) return;
      const body = yield r.json();
      telegramJobs = body.jobs || [];
      renderTelegramJobs();
    } catch (e) {
    }
  });
}
function jobStateLabel(state, job) {
  const labels = {
    queued: (job == null ? void 0 : job.queuePosition) ? `Queued #${job.queuePosition}` : "Queued",
    searching: "Searching",
    found_links: "Found links",
    opening_link: "Opening link",
    joining_channel: "Joining channel",
    downloading: "Downloading",
    completed: "Done",
    failed: "Failed",
    cancelled: "Cancelled"
  };
  return labels[state] || state || "Unknown";
}
function renderTelegramJobs() {
  if (!telegramJobsList) return;
  if (!telegramJobs.length) {
    telegramJobsList.innerHTML = '<p class="telegram-jobs-empty">No movie downloads yet. Add a movie above to start.</p>';
    return;
  }
  const queuedJobs = telegramJobs.filter((j) => j.state === "queued");
  const canReorder = queuedJobs.length > 1;
  telegramJobsList.innerHTML = telegramJobs.map((job) => {
    const state = job.state || "queued";
    const isDone = state === "completed" || state === "failed" || state === "cancelled";
    const isQueued = state === "queued";
    const isActive = !isDone && !isQueued;
    const progress = job.progress || 0;
    const time = job.createdAt ? new Date(job.createdAt).toLocaleString() : "";
    const statusText = String(job.status || "");
    const result = job.filePath && !statusText.includes(job.filePath) ? `<div class="telegram-job-result">${escapeHtml(job.filePath)}</div>` : "";
    const picked = job.selectedResult && state !== "queued" && state !== "cancelled" ? String(job.selectedResult.buttonText || job.selectedResult.text || "").split("\n").map((l) => l.trim()).find(Boolean) || "" : "";
    const source = picked && !statusText.includes(picked.slice(0, 40)) ? `<div class="telegram-job-source" title="${escapeHtml(picked)}">Telegram file: ${escapeHtml(picked.slice(0, 160))}</div>` : "";
    const errorText = String(job.error || "");
    const errorAlreadyInStatus = errorText && statusText.includes(errorText);
    const error = errorText && !errorAlreadyInStatus ? `<div class="telegram-job-error">${escapeHtml(errorText)}</div>` : "";
    const queueIdx = isQueued ? queuedJobs.findIndex((j) => j.id === job.id) : -1;
    const queueControls = isQueued && canReorder ? `<div class="telegram-job-queue-controls">
          <button type="button" class="ghost telegram-job-move" data-id="${job.id}" data-dir="up" ${queueIdx <= 0 ? "disabled" : ""} title="Move up" aria-label="Move up in queue">↑</button>
          <button type="button" class="ghost telegram-job-move" data-id="${job.id}" data-dir="down" ${queueIdx >= queuedJobs.length - 1 ? "disabled" : ""} title="Move down" aria-label="Move down in queue">↓</button>
        </div>` : "";
    return `
      <div class="telegram-job ${isDone ? `is-${state}` : isActive ? "is-active" : "is-queued"}" data-id="${job.id}">
        <div class="telegram-job-head">
          <strong>${escapeHtml(job.movieName)}${job.year && job.mediaType !== "webseries" ? ` <span class="telegram-job-year">(${job.year})</span>` : ""}</strong>
          <span class="telegram-job-state">${jobStateLabel(state, job)}</span>
        </div>
        ${job.mediaType === "webseries" ? `<div class="telegram-job-kind">${job.jobKind === "discover" ? "Webseries · find episodes" : "Webseries"}</div>` : job.quality && job.quality !== "Best" ? `<div class="telegram-job-kind">Movie · ${escapeHtml(job.quality)}</div>` : ""}
        <div class="telegram-job-status">${escapeHtml(job.status || "")}</div>
        ${isActive || isQueued ? `<div class="telegram-job-progress"><div class="telegram-job-progress-bar" style="width:${isQueued ? 0 : progress}%"></div></div>` : ""}
        ${source}
        ${result}
        ${error}
        <div class="telegram-job-meta">
          <small>${time}${job.addedBy ? ` · Added by ${escapeHtml(job.addedBy)}` : ""}</small>
          <div class="telegram-job-actions">
            ${queueControls}
            ${isActive ? `<button type="button" class="secondary telegram-job-cancel" data-id="${job.id}">Cancel download</button>` : ""}
            ${state === "failed" ? `<button type="button" class="secondary telegram-job-retry" data-id="${job.id}">Retry</button>` : ""}
            ${isActive ? "" : `<button type="button" class="ghost telegram-job-delete" data-id="${job.id}">Delete</button>`}
          </div>
        </div>
      </div>`;
  }).join("");
  telegramJobsList.querySelectorAll(".telegram-job-cancel").forEach((btn) => {
    btn.addEventListener("click", () => __async(null, null, function* () {
      const job = telegramJobs.find((j) => j.id === btn.dataset.id);
      const label = (job == null ? void 0 : job.movieName) || "this download";
      const ok = confirm(`Cancel the download of "${label}"?

Any partial file in the download folder will be removed.`);
      if (!ok) return;
      try {
        const r = yield fetch(`/api/telegram/jobs/${btn.dataset.id}/cancel`, { method: "POST" });
        if (!r.ok) throw new Error((yield r.json()).error || "Cancel failed");
        showPlayerToast(`Cancelled download of "${label}".`);
        yield loadTelegramJobs();
      } catch (err) {
        showPlayerToast(err.message || "Cancel failed.");
      }
    }));
  });
  telegramJobsList.querySelectorAll(".telegram-job-retry").forEach((btn) => {
    btn.addEventListener("click", () => __async(null, null, function* () {
      try {
        const r = yield fetch(`/api/telegram/jobs/${btn.dataset.id}/retry`, { method: "POST" });
        if (!r.ok) throw new Error((yield r.json()).error || "Retry failed");
        yield loadTelegramJobs();
      } catch (err) {
        showPlayerToast(err.message || "Retry failed.");
      }
    }));
  });
  telegramJobsList.querySelectorAll(".telegram-job-delete").forEach((btn) => {
    btn.addEventListener("click", () => __async(null, null, function* () {
      try {
        const r = yield fetch(`/api/telegram/jobs/${btn.dataset.id}`, { method: "DELETE" });
        if (!r.ok) throw new Error((yield r.json()).error || "Delete failed");
        yield loadTelegramJobs();
      } catch (err) {
        showPlayerToast(err.message || "Delete failed.");
      }
    }));
  });
  telegramJobsList.querySelectorAll(".telegram-job-move").forEach((btn) => {
    btn.addEventListener("click", () => __async(null, null, function* () {
      try {
        const r = yield fetch(`/api/telegram/jobs/${btn.dataset.id}/move`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ direction: btn.dataset.dir })
        });
        if (!r.ok) throw new Error((yield r.json()).error || "Could not reorder");
        const body = yield r.json();
        if (body.jobs) {
          telegramJobs = body.jobs;
          renderTelegramJobs();
        } else {
          yield loadTelegramJobs();
        }
      } catch (err) {
        showPlayerToast(err.message || "Could not reorder queue.");
      }
    }));
  });
}
function telegramJobsVisible() {
  return !document.hidden && document.body.classList.contains("sheet-open");
}
function startTelegramJobsWatcher() {
  if (telegramJobsTimer) return;
  telegramJobsTimer = setInterval(() => {
    if (telegramJobsVisible()) loadTelegramJobs();
  }, 5e3);
}
if (telegramForm) {
  telegramForm.addEventListener("submit", (e) => __async(null, null, function* () {
    e.preventDefault();
    setStatus(telegramStatus, "Saving…");
    const payload = {
      enabled: telegramEnabled.checked,
      apiId: Number(telegramApiId.value || 0),
      apiHash: telegramApiHash.value,
      session: telegramSession.value,
      movieChannels: telegramChannels.value.split("\n").map((s) => s.trim()).filter(Boolean),
      downloadFolder: telegramDownloadFolder.value.trim()
    };
    try {
      const r = yield fetch("/api/telegram/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const body = yield r.json();
      if (!r.ok) throw new Error(body.error || "Could not save.");
      fillTelegramForm(body);
      setStatus(telegramStatus, "Telegram settings saved.", "ok");
    } catch (err) {
      setStatus(telegramStatus, err.message || "Could not save.", "error");
    }
  }));
}
if (telegramTestBtn) {
  telegramTestBtn.addEventListener("click", () => __async(null, null, function* () {
    setStatus(telegramStatus, "Testing connection…");
    telegramTestBtn.disabled = true;
    try {
      const r = yield fetch("/api/telegram/test", { method: "POST" });
      const body = yield r.json();
      if (!r.ok) throw new Error(body.error || "Test failed");
      if (body.ok) {
        setStatus(telegramStatus, body.message || "Connected.", "ok");
      } else {
        setStatus(telegramStatus, body.message || "Connection failed.", "error");
      }
    } catch (err) {
      setStatus(telegramStatus, err.message || "Test failed.", "error");
    } finally {
      telegramTestBtn.disabled = false;
    }
  }));
}
if (telegramListDialogsBtn) {
  telegramListDialogsBtn.addEventListener("click", () => __async(null, null, function* () {
    setStatus(telegramStatus, "Loading your channels…");
    telegramListDialogsBtn.disabled = true;
    try {
      const r = yield fetch("/api/telegram/dialogs");
      const body = yield r.json();
      if (!r.ok) throw new Error(body.error || "Could not list channels.");
      const channels = body.channels || [];
      if (!channels.length) {
        telegramDialogs.hidden = false;
        telegramDialogs.innerHTML = '<p class="telegram-jobs-empty">No channels found. Join some movie channels in Telegram first, then try again.</p>';
        setStatus(telegramStatus, "No channels found.", "error");
        return;
      }
      telegramDialogs.hidden = false;
      telegramDialogs.innerHTML = channels.map((ch) => {
        const ref = ch.username || ch.id;
        const idBadge = ch.id ? `<code class="tg-dialog-id">${escapeHtml(ch.id)}</code>` : "";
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
      }).join("");
      setStatus(telegramStatus, `Found ${channels.length} channel(s). Click "Add" to copy one into the list above.`, "ok");
      telegramDialogs.querySelectorAll(".tg-dialog-add").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ref = btn.dataset.ref;
          const current = telegramChannels.value.split("\n").map((s) => s.trim()).filter(Boolean);
          if (current.includes(ref)) {
            setStatus(telegramStatus, `"${ref}" is already in the list.`, "error");
            return;
          }
          current.push(ref);
          telegramChannels.value = current.join("\n");
          setStatus(telegramStatus, `Added "${ref}". Click "Save settings" to apply.`, "ok");
        });
      });
    } catch (err) {
      setStatus(telegramStatus, err.message || "Could not list channels.", "error");
    } finally {
      telegramListDialogsBtn.disabled = false;
    }
  }));
}
if (telegramMovieForm) {
  let getTelegramMediaType2 = function() {
    const checked = telegramMovieForm.querySelector('input[name="telegram-media-type"]:checked');
    return checked ? checked.value : "movie";
  }, getTelegramEpisodeMode2 = function() {
    const checked = telegramMovieForm.querySelector('input[name="telegram-episode-mode"]:checked');
    return checked ? checked.value : "one";
  }, syncTelegramAddForm2 = function() {
    const mediaType = getTelegramMediaType2();
    const isSeries = mediaType === "webseries";
    if (telegramWebseriesOptions) telegramWebseriesOptions.hidden = !isSeries;
    const episodeMode = getTelegramEpisodeMode2();
    if (telegramEpisodeField) telegramEpisodeField.hidden = !isSeries || episodeMode === "all";
    if (telegramAddBtn) {
      if (!isSeries) telegramAddBtn.textContent = "Add movie";
      else if (episodeMode === "all") telegramAddBtn.textContent = "Add season";
      else telegramAddBtn.textContent = "Add episode";
    }
  }, telegramTitleLabel2 = function(r) {
    const type = r.mediaType === "webseries" ? "Series" : "Movie";
    const bits = [r.year, type];
    if (r.language) bits.push(r.language.toUpperCase());
    return bits.filter(Boolean).join(" · ");
  }, hideTelegramTitleResults2 = function() {
    if (!telegramTitleResults) return;
    telegramTitleResults.hidden = true;
    telegramTitleResults.innerHTML = "";
  }, clearTelegramPick2 = function() {
    telegramPicked = null;
    telegramPickedLanguage = null;
    if (telegramTitlePicked) {
      telegramTitlePicked.hidden = true;
      telegramTitlePicked.innerHTML = "";
    }
  }, showTelegramPick2 = function(r) {
    telegramPicked = r;
    telegramMovieName.value = r.title;
    const radio = telegramMovieForm.querySelector(`input[name="telegram-media-type"][value="${r.mediaType}"]`);
    if (radio && !radio.checked) {
      radio.checked = true;
      syncTelegramAddForm2();
    }
    if (telegramTitlePicked) {
      telegramTitlePicked.innerHTML = `
        ${r.poster ? `<img src="${escapeHtml(r.poster)}" alt="">` : ""}
        <div class="telegram-title-picked-text">
          <strong>${escapeHtml(r.title)}</strong>
          <small>${escapeHtml(telegramTitleLabel2(r))}${r.originalTitle ? ` · ${escapeHtml(r.originalTitle)}` : ""}</small>
        </div>
        <button type="button" class="ghost" id="telegram-title-unpick" aria-label="Clear selection">Change</button>
        <div class="telegram-lang-row" role="group" aria-label="Audio language">
          <span class="telegram-lang-label">Which audio?</span>
          ${TELEGRAM_LANGUAGES.map((l) => `<button type="button" class="telegram-lang-chip" data-lang="${l}">${l}${TMDB_LANG_NAMES[r.language] === l ? " <small>original</small>" : ""}</button>`).join("")}
          <button type="button" class="telegram-lang-chip" data-lang="">Any</button>
        </div>`;
      telegramTitlePicked.hidden = false;
    }
    hideTelegramTitleResults2();
    telegramPickedLanguage = null;
    const firstChip = telegramTitlePicked == null ? void 0 : telegramTitlePicked.querySelector(".telegram-lang-chip");
    if (firstChip) firstChip.focus();
  }, pickTelegramLanguage2 = function(lang) {
    telegramPickedLanguage = lang;
    telegramTitlePicked == null ? void 0 : telegramTitlePicked.querySelectorAll(".telegram-lang-chip").forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.lang === lang);
    });
    setStatus(telegramMovieStatus, "");
    if ((telegramPicked == null ? void 0 : telegramPicked.mediaType) === "webseries" && telegramSeason && !telegramSeason.value) telegramSeason.focus();
    else if (telegramAddBtn) telegramAddBtn.focus();
  }, renderTelegramTitleResults2 = function(results, query) {
    if (!telegramTitleResults) return;
    if (!results.length) {
      telegramTitleResults.innerHTML = `<div class="telegram-title-empty">No titles found for "${escapeHtml(query)}". Check the spelling, or press Add to search Telegram with this text anyway.</div>`;
      telegramTitleResults.hidden = false;
      return;
    }
    const approxNote = results.some((r) => r.approx) ? `<div class="telegram-title-empty">Nothing matches "${escapeHtml(query)}" exactly — closest titles:</div>` : "";
    telegramTitleResults.innerHTML = approxNote + results.map((r, i) => `
      <button type="button" class="telegram-title-card" role="option" data-idx="${i}" title="${escapeHtml(r.overview || r.title)}">
        ${r.poster ? `<img src="${escapeHtml(r.poster)}" alt="" loading="lazy">` : '<div class="telegram-title-noposter">No poster</div>'}
        <span>
          <strong>${escapeHtml(r.title)}</strong>
          <small>${escapeHtml(telegramTitleLabel2(r))}</small>
          ${r.overview ? `<small class="telegram-title-overview">${escapeHtml(r.overview)}</small>` : ""}
        </span>
      </button>`).join("");
    telegramTitleResults.hidden = false;
    telegramTitleResults.querySelectorAll(".telegram-title-card").forEach((btn) => {
      btn.addEventListener("click", () => showTelegramPick2(results[Number(btn.dataset.idx)]));
    });
  }, ottCard2 = function(it) {
    let btn;
    if (it.inLibrary) btn = '<button type="button" class="ott-btn is-done" disabled>In library</button>';
    else if (it.jobState === "completed") btn = '<button type="button" class="ott-btn is-done" disabled>Downloaded</button>';
    else if (it.jobState && it.jobState !== "failed") btn = '<button type="button" class="ott-btn is-done" disabled>In queue</button>';
    else btn = `<button type="button" class="ott-btn primary" data-add="${it.tmdbId}">${it.jobState === "failed" ? "Try again" : "Add"}</button>`;
    return `
      <div class="ott-card${it.inLibrary ? " is-owned" : ""}">
        <button type="button" class="ott-open" data-info="${it.tmdbId}" aria-label="Details for ${escapeHtml(it.title)}">
          <span class="ott-poster">
            ${it.poster ? `<img src="${escapeHtml(it.poster)}" alt="" loading="lazy">` : `<span class="ott-noposter">${escapeHtml(it.title)}</span>`}
            ${it.ott ? `<span class="ott-service">${escapeHtml(it.ott)}</span>` : ""}
            ${it.rating ? `<span class="ott-rating">★ ${escapeHtml(it.rating)}</span>` : ""}
          </span>
          <strong class="ott-title">${escapeHtml(it.title)}</strong>
        </button>
        <small class="ott-when">${escapeHtml(ottDay(it.date))}${it.year ? ` · ${escapeHtml(it.year)}` : ""}</small>
        ${btn}
      </div>`;
  }, renderOtt2 = function() {
    if (!ottData) return;
    const items = ottData.items || [];
    const count = (k) => items.filter((it) => ottGroup(it.language) === k).length;
    ottLangs.innerHTML = `<button type="button" data-lang="" class="${ottSel.length ? "" : "is-on"}" aria-pressed="${!ottSel.length}">All <small>${items.length}</small></button>` + OTT_GROUPS.filter(([k]) => count(k) || ottSel.includes(k)).map(([k, n]) => `<button type="button" data-lang="${k}" class="${ottSel.includes(k) ? "is-on" : ""}" aria-pressed="${ottSel.includes(k)}">${n} <small>${count(k)}</small></button>`).join("");
    const shelves = OTT_GROUPS.filter(([k]) => !ottSel.length || ottSel.includes(k)).map(([k, n]) => {
      const list = items.filter((it) => ottGroup(it.language) === k).sort((a, b) => b.date.localeCompare(a.date));
      return list.length ? `<section class="ott-shelf"><h4>${n} <small>${list.length}</small></h4><div class="ott-cards">${list.map(ottCard2).join("")}</div></section>` : "";
    }).join("");
    ottList.innerHTML = shelves || '<p class="access-empty">Nothing released on OTT in these languages this week.</p>';
  }, openOttInfo2 = function(it) {
    openInfoSheet({
      id: `ott-${it.tmdbId}`,
      name: it.title,
      movieTitle: it.title,
      mime: "video/ott",
      audioLanguages: TMDB_LANG_NAMES[it.language] ? [TMDB_LANG_NAMES[it.language]] : [],
      infoUrl: `/api/telegram/ott-info/${it.tmdbId}`,
      ott: {
        poster: it.poster,
        button() {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "info-play";
          const label = (text, icon = true) => {
            b.innerHTML = `${icon ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>' : ""}<span>${escapeHtml(text)}</span>`;
          };
          const state = ottState(it);
          label(state || (it.jobState === "failed" ? "Try again" : "Add"), !state);
          b.disabled = Boolean(state);
          b.addEventListener("click", () => __async(null, null, function* () {
            b.disabled = true;
            label("Adding…");
            try {
              yield ottAdd(it);
              label("In queue", false);
            } catch (err) {
              b.disabled = false;
              label(err.message || "Could not add download.", false);
            }
          }));
          return b;
        }
      }
    });
  };
  var getTelegramMediaType = getTelegramMediaType2, getTelegramEpisodeMode = getTelegramEpisodeMode2, syncTelegramAddForm = syncTelegramAddForm2, telegramTitleLabel = telegramTitleLabel2, hideTelegramTitleResults = hideTelegramTitleResults2, clearTelegramPick = clearTelegramPick2, showTelegramPick = showTelegramPick2, pickTelegramLanguage = pickTelegramLanguage2, renderTelegramTitleResults = renderTelegramTitleResults2, ottCard = ottCard2, renderOtt = renderOtt2, openOttInfo = openOttInfo2;
  telegramMovieForm.querySelectorAll('input[name="telegram-media-type"]').forEach((el) => {
    el.addEventListener("change", syncTelegramAddForm2);
  });
  telegramMovieForm.querySelectorAll('input[name="telegram-episode-mode"]').forEach((el) => {
    el.addEventListener("change", syncTelegramAddForm2);
  });
  syncTelegramAddForm2();
  const telegramTitleResults = document.querySelector("#telegram-title-results");
  const telegramTitlePicked = document.querySelector("#telegram-title-picked");
  let telegramPicked = null;
  let telegramPickedLanguage = null;
  const TELEGRAM_LANGUAGES = ["Telugu", "Tamil", "Hindi", "Malayalam", "Kannada", "English"];
  const TMDB_LANG_NAMES = { te: "Telugu", ta: "Tamil", hi: "Hindi", ml: "Malayalam", kn: "Kannada", en: "English", bn: "Bengali", mr: "Marathi", ko: "Korean", ja: "Japanese" };
  let telegramLookupTimer = null;
  let telegramLookupSeq = 0;
  function lookupTelegramTitles() {
    return __async(this, null, function* () {
      const q = telegramMovieName.value.trim();
      if (q.length < 2) {
        hideTelegramTitleResults2();
        return;
      }
      const seq = ++telegramLookupSeq;
      try {
        const params = new URLSearchParams({ q, type: getTelegramMediaType2() });
        const r = yield fetch(`/api/telegram/title-search?${params}`);
        const body = yield r.json().catch(() => ({}));
        if (seq !== telegramLookupSeq) return;
        if (telegramMovieName.value.trim() !== q) return;
        const results = (Array.isArray(body.results) ? body.results : []).filter((r2) => r2.poster || r2.year);
        renderTelegramTitleResults2(results, q);
      } catch (e) {
        if (seq === telegramLookupSeq) hideTelegramTitleResults2();
      }
    });
  }
  telegramMovieName.addEventListener("input", () => {
    if (telegramPicked && telegramMovieName.value.trim() !== telegramPicked.title) clearTelegramPick2();
    clearTimeout(telegramLookupTimer);
    telegramLookupTimer = setTimeout(lookupTelegramTitles, 350);
  });
  telegramMovieName.addEventListener("focus", () => {
    if (!telegramPicked && telegramMovieName.value.trim().length >= 2 && (telegramTitleResults == null ? void 0 : telegramTitleResults.hidden)) {
      lookupTelegramTitles();
    }
  });
  const telegramTouchKeyboard = () => {
    var _a2;
    return (_a2 = window.matchMedia) == null ? void 0 : _a2.call(window, "(hover: none) and (pointer: coarse)").matches;
  };
  telegramMovieName.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && telegramTitleResults && !telegramTitleResults.hidden) {
      e.preventDefault();
      hideTelegramTitleResults2();
      return;
    }
    if (e.key === "Enter" && telegramTouchKeyboard()) {
      e.preventDefault();
      telegramMovieName.blur();
      if (telegramMovieName.value.trim().length >= 2 && (telegramTitleResults == null ? void 0 : telegramTitleResults.hidden) && !telegramPicked) lookupTelegramTitles();
    }
  });
  telegramMovieForm.querySelectorAll('input[name="telegram-media-type"]').forEach((el) => {
    el.addEventListener("change", () => {
      if (telegramPicked && telegramPicked.mediaType !== getTelegramMediaType2()) clearTelegramPick2();
      if (telegramMovieName.value.trim().length >= 2) lookupTelegramTitles();
    });
  });
  if (telegramTitlePicked) {
    telegramTitlePicked.addEventListener("click", (e) => {
      if (e.target.closest("#telegram-title-unpick")) {
        clearTelegramPick2();
        telegramMovieName.focus();
        lookupTelegramTitles();
        return;
      }
      const chip = e.target.closest(".telegram-lang-chip");
      if (chip) pickTelegramLanguage2(chip.dataset.lang);
    });
  }
  document.addEventListener("click", (e) => {
    if (!telegramTitleResults || telegramTitleResults.hidden) return;
    if (e.target.closest("#telegram-title-results") || e.target === telegramMovieName) return;
    hideTelegramTitleResults2();
  });
  telegramMovieForm.addEventListener("submit", (e) => __async(null, null, function* () {
    var _a2, _b2;
    e.preventDefault();
    const title = telegramMovieName.value.trim();
    if (!title) {
      setStatus(telegramMovieStatus, "Enter a title.", "error");
      return;
    }
    const mediaType = getTelegramMediaType2();
    const payload = { title, movieName: title, mediaType };
    if (telegramPicked && telegramPicked.title === title && telegramPicked.mediaType === mediaType) {
      if (telegramPickedLanguage == null) {
        setStatus(telegramMovieStatus, 'Choose the audio language first (or "Any").', "error");
        (_a2 = telegramTitlePicked == null ? void 0 : telegramTitlePicked.querySelector(".telegram-lang-chip")) == null ? void 0 : _a2.focus();
        return;
      }
      if (telegramPicked.year) payload.year = telegramPicked.year;
      if (telegramPicked.tmdbId) payload.tmdbId = telegramPicked.tmdbId;
      if (telegramPickedLanguage) payload.language = telegramPickedLanguage;
    }
    hideTelegramTitleResults2();
    if (mediaType === "movie") {
      payload.quality = "Best";
    } else {
      const season = Number(telegramSeason == null ? void 0 : telegramSeason.value);
      if (!Number.isInteger(season) || season < 1) {
        setStatus(telegramMovieStatus, "Enter a valid season number.", "error");
        return;
      }
      payload.season = season;
      const episodeMode = getTelegramEpisodeMode2();
      if (episodeMode === "all") {
        payload.downloadAllEpisodes = true;
      } else {
        const episode = Number(telegramEpisode == null ? void 0 : telegramEpisode.value);
        if (!Number.isInteger(episode) || episode < 1) {
          setStatus(telegramMovieStatus, "Enter a valid episode number.", "error");
          return;
        }
        payload.episode = episode;
        payload.downloadAllEpisodes = false;
      }
    }
    setStatus(telegramMovieStatus, "Adding to queue…");
    try {
      const r = yield fetch("/api/telegram/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const body = yield r.json();
      if (!r.ok) throw new Error(body.error || "Could not add download.");
      const label = ((_b2 = body.job) == null ? void 0 : _b2.movieName) || title;
      telegramMovieName.value = "";
      clearTelegramPick2();
      if (telegramSeason) telegramSeason.value = "";
      if (telegramEpisode) telegramEpisode.value = "";
      setStatus(telegramMovieStatus, `Added "${label}" to the Add to Cinewave queue.`, "ok");
      yield loadTelegramJobs();
    } catch (err) {
      setStatus(telegramMovieStatus, err.message || "Could not add download.", "error");
    }
  }));
  const ottView = document.querySelector("#ott-view");
  const ottList = document.querySelector("#ott-list");
  const ottLangs = document.querySelector("#ott-langs");
  const OTT_GROUPS = [["te", "Telugu"], ["ta", "Tamil"], ["kn", "Kannada"], ["ml", "Malayalam"], ["hi", "Hindi"], ["en", "English"], ["other", "Others"]];
  let ottWeek = 0;
  let ottData = null;
  let ottSeq = 0;
  let ottSel = [];
  try {
    ottSel = JSON.parse(localStorage.getItem("cw-ott-langs") || "[]");
  } catch (e) {
    ottSel = [];
  }
  const ottGroup = (lang) => OTT_GROUPS.some(([k]) => k === lang) ? lang : "other";
  const ottDay = (ymd) => {
    const [y, m, d] = ymd.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(void 0, { weekday: "short", day: "numeric", month: "short" });
  };
  function loadOtt() {
    return __async(this, null, function* () {
      const seq = ++ottSeq;
      document.querySelector("#ott-week").textContent = ottWeek === 0 ? "This week" : ottWeek === -1 ? "Last week" : `${-ottWeek} weeks ago`;
      document.querySelector("#ott-range").textContent = "";
      document.querySelector("#ott-next").disabled = ottWeek >= 0;
      document.querySelector("#ott-prev").disabled = ottWeek <= -8;
      ottList.innerHTML = '<p class="access-empty">Loading releases…</p>';
      try {
        const r = yield fetch(`/api/telegram/ott-releases?week=${ottWeek}`);
        const body = yield r.json().catch(() => ({}));
        if (seq !== ottSeq) return;
        if (!r.ok) throw new Error(body.error || "Could not load OTT releases.");
        ottData = body;
        document.querySelector("#ott-range").textContent = `${ottDay(body.from)} – ${ottDay(body.to)}`;
        renderOtt2();
      } catch (err) {
        if (seq === ottSeq) ottList.innerHTML = `<p class="access-empty">${escapeHtml(err.message)}</p>`;
      }
    });
  }
  document.querySelectorAll(".add-mode [data-mode]").forEach((tab) => tab.addEventListener("click", () => {
    const ott = tab.dataset.mode === "ott";
    document.querySelectorAll(".add-mode [data-mode]").forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
    if (ottView) ottView.hidden = !ott;
    telegramMovieForm.hidden = ott;
    if (ott && !ottData) loadOtt();
  }));
  (_h = document.querySelector("#ott-prev")) == null ? void 0 : _h.addEventListener("click", () => {
    ottWeek -= 1;
    loadOtt();
  });
  (_i = document.querySelector("#ott-next")) == null ? void 0 : _i.addEventListener("click", () => {
    ottWeek += 1;
    loadOtt();
  });
  ottLangs == null ? void 0 : ottLangs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-lang]");
    if (!b) return;
    const k = b.dataset.lang;
    ottSel = !k ? [] : ottSel.includes(k) ? ottSel.filter((x) => x !== k) : [...ottSel, k];
    try {
      localStorage.setItem("cw-ott-langs", JSON.stringify(ottSel));
    } catch (e2) {
    }
    renderOtt2();
  });
  function ottAdd(it) {
    return __async(this, null, function* () {
      const payload = { title: it.title, movieName: it.title, mediaType: "movie", quality: "Best", tmdbId: it.tmdbId };
      if (it.year) payload.year = it.year;
      if (TMDB_LANG_NAMES[it.language]) payload.language = TMDB_LANG_NAMES[it.language];
      const r = yield fetch("/api/telegram/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const body = yield r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || "Could not add download.");
      it.jobState = "queued";
      renderOtt2();
      loadTelegramJobs().catch(() => {
      });
    });
  }
  const ottState = (it) => it.inLibrary ? "In library" : it.jobState === "completed" ? "Downloaded" : it.jobState && it.jobState !== "failed" ? "In queue" : "";
  ottList == null ? void 0 : ottList.addEventListener("click", (e) => __async(null, null, function* () {
    const open = e.target.closest("button[data-info]");
    const it0 = open && (ottData == null ? void 0 : ottData.items.find((x) => String(x.tmdbId) === open.dataset.info));
    if (it0) {
      openOttInfo2(it0);
      return;
    }
    const b = e.target.closest("button[data-add]");
    if (!b) return;
    const it = ottData == null ? void 0 : ottData.items.find((x) => String(x.tmdbId) === b.dataset.add);
    if (!it) return;
    b.disabled = true;
    b.textContent = "Adding…";
    try {
      yield ottAdd(it);
    } catch (err) {
      b.disabled = false;
      b.textContent = "Try again";
      b.insertAdjacentHTML("afterend", `<small class="ott-error">${escapeHtml(err.message || "Could not add download.")}</small>`);
    }
  }));
}
function bindLibrarySearch() {
  if (!librarySearchInput) return;
  librarySearchInput.addEventListener("input", () => {
    setSearchQuery(librarySearchInput.value);
  });
  librarySearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && librarySearchInput.value) {
      e.preventDefault();
      setSearchQuery("");
    }
  });
  if (librarySearchClear) {
    librarySearchClear.addEventListener("click", () => {
      setSearchQuery("");
      librarySearchInput.focus();
    });
  }
}
initTheme();
bindUploadSheet();
bindLibrarySearch();
syncNotifyButton();
(function bindBackToTop() {
  const btn = document.querySelector("#back-to-top");
  if (!btn) return;
  const threshold = 420;
  let ticking = false;
  const sync = () => {
    ticking = false;
    const show = window.scrollY > threshold;
    btn.hidden = false;
    btn.classList.toggle("is-visible", show);
    btn.setAttribute("aria-hidden", show ? "false" : "true");
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(sync);
  };
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  sync();
})();
document.addEventListener("click", (e) => {
  if (!e.target.closest(".tile-menu, .tile-menu-panel")) closeAllTileMenus();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllTileMenus();
});
if (notifyBtn) {
  notifyBtn.addEventListener("click", () => {
    if (alertsEnabled) disableAlerts();
    else enableAlerts();
  });
}
loadSettings().then(() => {
  if (typeof Theatre !== "undefined") Theatre.init().catch(() => {
  });
  return load();
}).catch((e) => {
  gallery.innerHTML = `<p class="loading-msg">${e.message}</p>`;
  libraryCount.textContent = "";
});
(function() {
  "use strict";
  var _a2;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  (function stickyToolbar() {
    const bar = $("#topbar");
    if (!bar) return;
    let ticking = false;
    const sync = () => {
      ticking = false;
      bar.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(sync);
    }, { passive: true });
    sync();
  })();
  const menuBtn = $("#app-menu-btn");
  const menu = $("#app-menu");
  function closeMenu(focusBtn) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    menu.classList.remove("is-open");
    menuBtn == null ? void 0 : menuBtn.setAttribute("aria-expanded", "false");
    if (focusBtn) menuBtn == null ? void 0 : menuBtn.focus();
  }
  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add("is-open"));
    menuBtn == null ? void 0 : menuBtn.setAttribute("aria-expanded", "true");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      menu.hidden ? openMenu() : closeMenu(false);
    });
    menu.addEventListener("click", (e) => {
      if (e.target.closest("[data-theme-set]")) return;
      if (e.target.closest("button")) closeMenu(false);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".app-menu-wrap")) closeMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) closeMenu(true);
    });
  }
  initDeviceDownloads();
  const sheet = $("#settings-sheet");
  const panes = $("#settings-panes");
  const nav = $("#settings-nav");
  const topbarSettingsBtn = $("#open-settings-topbar");
  const folderSection2 = $("#folder-section");
  const visiblePanels = () => $$("#folder-section > details").filter((d) => !d.hidden);
  const SETTINGS_GROUPS = [
    { label: "Manage", ids: ["requests-panel", "downloads-panel", "access-panel", "activity-panel"] },
    { label: "Set up", ids: ["folder-panel", "telegram-panel", "email-panel", "metadata-panel", "packaging-panel"] }
  ];
  const SETTINGS_ICONS = {
    "requests-panel": '<path fill="currentColor" fill-rule="evenodd" d="M3 6.75A1.75 1.75 0 0 1 4.75 5h10.5A1.75 1.75 0 0 1 17 6.75v1.4a.6.6 0 0 1-.44.58 1.3 1.3 0 0 0 0 2.54.6.6 0 0 1 .44.58v1.4A1.75 1.75 0 0 1 15.25 15H4.75A1.75 1.75 0 0 1 3 13.25v-1.4a.6.6 0 0 1 .44-.58 1.3 1.3 0 0 0 0-2.54.6.6 0 0 1-.44-.58v-1.4Zm1.75-.25a.25.25 0 0 0-.25.25v.96a2.8 2.8 0 0 1 0 4.58v.96c0 .14.11.25.25.25h10.5a.25.25 0 0 0 .25-.25v-.96a2.8 2.8 0 0 1 0-4.58v-.96a.25.25 0 0 0-.25-.25H4.75Z"/>',
    "downloads-panel": '<path fill="currentColor" d="M10 3.25a.75.75 0 0 1 .75.75v5.25H16a.75.75 0 0 1 0 1.5h-5.25V16a.75.75 0 0 1-1.5 0v-5.25H4a.75.75 0 0 1 0-1.5h5.25V4a.75.75 0 0 1 .75-.75Z"/>',
    "access-panel": '<path fill="currentColor" d="M7.5 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6 6a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm7.5-1a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm-1 2.5a1 1 0 1 1 2 0 1 1 0 0 1-2 0ZM2 15c0-2.48 2.47-4.25 5.5-4.25S13 12.52 13 15a.75.75 0 0 1-1.5 0c0-1.42-1.6-2.75-4-2.75S3.5 13.58 3.5 15A.75.75 0 0 1 2 15Zm11.5-3.5c2.32 0 4.5 1.3 4.5 3.5a.75.75 0 0 1-1.5 0c0-1.12-1.27-2-3-2a.75.75 0 0 1 0-1.5Z"/>',
    "folder-panel": '<path fill="currentColor" d="M2.75 5.25A1.75 1.75 0 0 1 4.5 3.5h3.13c.46 0 .9.18 1.24.51l1.12 1.12c.05.05.11.07.18.07h5.33a1.75 1.75 0 0 1 1.75 1.75v7.3a1.75 1.75 0 0 1-1.75 1.75H4.5a1.75 1.75 0 0 1-1.75-1.75v-9Zm1.75-.25a.25.25 0 0 0-.25.25v9c0 .14.11.25.25.25h11a.25.25 0 0 0 .25-.25v-7.3a.25.25 0 0 0-.25-.25h-5.33c-.46 0-.9-.18-1.24-.51L7.81 5.07A.25.25 0 0 0 7.63 5H4.5Z"/>',
    "telegram-panel": '<path fill="currentColor" d="M17.2 3.3a.9.9 0 0 0-.94-.14L2.9 8.5a.9.9 0 0 0 .05 1.69l3.3 1.08 1.27 4.06a.9.9 0 0 0 1.49.37l1.86-1.84 3.3 2.43a.9.9 0 0 0 1.42-.53l2.06-11.43a.9.9 0 0 0-.46-1.03ZM8.3 11.1l5.55-4.2-4.38 5.1-.33 2.07-.84-2.97Z"/>',
    "email-panel": '<path fill="currentColor" d="M3.75 4.5A1.75 1.75 0 0 0 2 6.25v7.5c0 .97.78 1.75 1.75 1.75h12.5c.97 0 1.75-.78 1.75-1.75v-7.5A1.75 1.75 0 0 0 16.25 4.5H3.75Zm-.25 2.1 6.1 4.06c.24.16.56.16.8 0L16.5 6.6v7.15a.25.25 0 0 1-.25.25H3.75a.25.25 0 0 1-.25-.25V6.6Zm12-.6L10 9.66 4.5 6h11Z"/>',
    "metadata-panel": '<path fill="currentColor" d="M10 2.75a.75.75 0 0 1 .67.42l1.83 3.7 4.09.6a.75.75 0 0 1 .41 1.28l-2.96 2.88.7 4.07a.75.75 0 0 1-1.09.79L10 14.57l-3.65 1.92a.75.75 0 0 1-1.09-.79l.7-4.07L3 8.75a.75.75 0 0 1 .42-1.28l4.08-.6 1.83-3.7A.75.75 0 0 1 10 2.75Zm0 2.44L8.67 7.88a.75.75 0 0 1-.56.41l-2.97.43 2.15 2.1c.18.17.26.42.22.66l-.51 2.96 2.65-1.4a.75.75 0 0 1 .7 0l2.65 1.4-.5-2.96a.75.75 0 0 1 .21-.66l2.15-2.1-2.97-.43a.75.75 0 0 1-.56-.41L10 5.19Z"/>',
    "activity-panel": '<path fill="currentColor" d="M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM4 10a6 6 0 1 1 12 0 6 6 0 0 1-12 0Zm6-3.25a.875.875 0 1 1 0 1.75.875.875 0 0 1 0-1.75ZM9.25 9.5a.75.75 0 0 1 1.5 0v4a.75.75 0 0 1-1.5 0v-4Z"/>',
    "packaging-panel": '<path fill="currentColor" d="M11.36 2.31a.75.75 0 0 1 .4.85L10.69 8h4.56a.75.75 0 0 1 .58 1.22l-6.5 8a.75.75 0 0 1-1.31-.64L9.08 12H4.75a.75.75 0 0 1-.58-1.22l6.25-8.25a.75.75 0 0 1 .94-.22ZM6.29 10.5h3.71a.75.75 0 0 1 .73.92l-.6 2.63 3.54-4.55h-3.92a.75.75 0 0 1-.73-.91l.65-2.94-3.38 4.85Z"/>'
  };
  const shell = $(".settings-shell");
  const isPhoneSettings = () => window.matchMedia("(max-width: 640px)").matches;
  const orderedPanels = () => {
    const panels = visiblePanels();
    const known = SETTINGS_GROUPS.flatMap((g) => g.ids);
    return [
      ...known.map((id) => panels.find((p) => p.id === id)).filter(Boolean),
      ...panels.filter((p) => !known.includes(p.id))
    ];
  };
  const paneHead = document.createElement("div");
  paneHead.className = "settings-pane-head";
  paneHead.innerHTML = `
    <button type="button" class="settings-back" aria-label="Back to all settings">
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12.78 4.97a.75.75 0 0 1 0 1.06L8.81 10l3.97 3.97a.75.75 0 1 1-1.06 1.06l-4.5-4.5a.75.75 0 0 1 0-1.06l4.5-4.5a.75.75 0 0 1 1.06 0Z"/></svg>
      <span>Settings</span>
    </button>
    <h3 class="settings-pane-title"></h3>
    <p class="settings-pane-lead"></p>`;
  panes == null ? void 0 : panes.prepend(paneHead);
  paneHead.querySelector(".settings-back").addEventListener("click", () => showSettingsList());
  function showSettingsList() {
    var _a3;
    shell == null ? void 0 : shell.classList.add("is-list");
    (_a3 = nav == null ? void 0 : nav.querySelector(".settings-nav-item.is-active")) == null ? void 0 : _a3.focus({ preventScroll: true });
    if (nav) nav.scrollTop = 0;
  }
  function selectPanel(panel, { fromList = false } = {}) {
    var _a3, _b2, _c2, _d2, _e2;
    const summary = panel.querySelector(".folder-summary");
    paneHead.querySelector(".settings-pane-title").textContent = ((_b2 = (_a3 = summary == null ? void 0 : summary.querySelector("span")) == null ? void 0 : _a3.textContent) == null ? void 0 : _b2.trim()) || "";
    paneHead.querySelector(".settings-pane-lead").textContent = ((_d2 = (_c2 = summary == null ? void 0 : summary.querySelector("small")) == null ? void 0 : _c2.textContent) == null ? void 0 : _d2.trim()) || "";
    shell == null ? void 0 : shell.classList.remove("is-list");
    if (fromList) (_e2 = paneHead.querySelector(".settings-back")) == null ? void 0 : _e2.focus({ preventScroll: true });
    visiblePanels().forEach((d) => {
      const on = d === panel;
      d.open = on;
      d.classList.toggle("is-active", on);
    });
    $$(".settings-nav-item", nav).forEach((b) => {
      const on = b.dataset.target === panel.id;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    if (panes) panes.scrollTop = 0;
    const activeTab2 = nav == null ? void 0 : nav.querySelector(".settings-nav-item.is-active");
    activeTab2 == null ? void 0 : activeTab2.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (panel.id === "access-panel") {
      document.dispatchEvent(new CustomEvent("cinewave:access-viewed"));
    }
  }
  function buildNav() {
    var _a3, _b2;
    if (!nav) return;
    const previousId = ((_a3 = nav.querySelector(".settings-nav-item.is-active")) == null ? void 0 : _a3.dataset.target) || ((_b2 = visiblePanels().find((d) => d.open)) == null ? void 0 : _b2.id) || null;
    nav.innerHTML = "";
    const panels = orderedPanels();
    const addItem = (panel) => {
      var _a4, _b3;
      const summary = panel.querySelector(".folder-summary");
      const title = ((_b3 = (_a4 = summary == null ? void 0 : summary.querySelector("span")) == null ? void 0 : _a4.textContent) == null ? void 0 : _b3.trim()) || panel.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "settings-nav-item";
      btn.dataset.target = panel.id;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", "false");
      btn.tabIndex = -1;
      btn.innerHTML = `<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">${SETTINGS_ICONS[panel.id] || ""}</svg><span class="settings-nav-label"></span>`;
      btn.querySelector(".settings-nav-label").textContent = title;
      const attnDataset = { "access-panel": "pendingAccess", "requests-panel": "pendingRequests" }[panel.id];
      if (attnDataset) {
        const pending = Number(document.body.dataset[attnDataset] || 0);
        if (pending > 0) {
          const badge = document.createElement("span");
          badge.className = "attn-count attn-count-inline";
          badge.setAttribute("aria-hidden", "true");
          badge.textContent = pending > 99 ? "99+" : String(pending);
          btn.append(badge);
        }
      }
      btn.addEventListener("click", () => selectPanel(panel, { fromList: isPhoneSettings() }));
      return btn;
    };
    const placed = /* @__PURE__ */ new Set();
    for (const group of SETTINGS_GROUPS) {
      const inGroup = group.ids.map((id) => panels.find((p) => p.id === id)).filter(Boolean);
      if (!inGroup.length) continue;
      const head = document.createElement("div");
      head.className = "settings-nav-group";
      head.setAttribute("role", "presentation");
      head.textContent = group.label;
      nav.append(head);
      const box = document.createElement("div");
      box.className = "settings-nav-box";
      box.setAttribute("role", "presentation");
      inGroup.forEach((p) => {
        box.append(addItem(p));
        placed.add(p.id);
      });
      nav.append(box);
    }
    const rest = panels.filter((p) => !placed.has(p.id));
    if (rest.length) {
      const box = document.createElement("div");
      box.className = "settings-nav-box";
      box.setAttribute("role", "presentation");
      rest.forEach((p) => box.append(addItem(p)));
      nav.append(box);
    }
    nav.setAttribute("role", "tablist");
    nav.setAttribute("aria-orientation", "vertical");
    nav.hidden = panels.length < 2;
    shell == null ? void 0 : shell.classList.toggle("is-single", panels.length < 2);
    if (!panels.length) return;
    selectPanel(panels.find((p) => p.id === previousId) || panels[0]);
  }
  function openSettings({ panel = null } = {}) {
    var _a3;
    if (!sheet) return;
    buildNav();
    if (panel) selectPanel(panel);
    if (isPhoneSettings() && !panel && orderedPanels().length > 1) showSettingsList();
    if (typeof sheet.showModal === "function" && !sheet.open) sheet.showModal();
    else sheet.setAttribute("open", "");
    (_a3 = $("#settings-sheet-title")) == null ? void 0 : _a3.focus({ preventScroll: true });
    document.body.classList.add("sheet-open");
    if (telegramJobsTimer) loadTelegramJobs();
  }
  function closeSettings() {
    if (!sheet) return;
    if (sheet.open) sheet.close();
    document.body.classList.remove("sheet-open");
  }
  topbarSettingsBtn == null ? void 0 : topbarSettingsBtn.addEventListener("click", () => openSettings());
  document.addEventListener("cinewave:open-settings", (e) => {
    var _a3;
    const target = ((_a3 = e.detail) == null ? void 0 : _a3.panel) && document.getElementById(e.detail.panel);
    openSettings({ panel: target && !target.hidden ? target : null });
  });
  (_a2 = $("#close-settings")) == null ? void 0 : _a2.addEventListener("click", closeSettings);
  sheet == null ? void 0 : sheet.addEventListener("close", () => document.body.classList.remove("sheet-open"));
  sheet == null ? void 0 : sheet.addEventListener("click", (e) => {
    if (e.target === sheet) closeSettings();
  });
  function syncSettingsEntry() {
    if (!folderSection2) return;
    if (topbarSettingsBtn) topbarSettingsBtn.hidden = folderSection2.hidden;
  }
  if (folderSection2) {
    syncSettingsEntry();
    new MutationObserver(syncSettingsEntry).observe(folderSection2, { attributes: true, attributeFilter: ["hidden"] });
    new MutationObserver((records) => {
      if (!(sheet == null ? void 0 : sheet.open)) return;
      const panelChanged = records.some(({ target }) => target === folderSection2 || target.parentElement === folderSection2 && target.tagName === "DETAILS");
      if (panelChanged) buildNav();
    }).observe(folderSection2, { attributes: true, attributeFilter: ["hidden"], subtree: true });
  }
  const searchInput = $("#library-search-input");
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.key === "/" || e.key === "f" && (e.metaKey || e.ctrlKey)) && !typing) {
      const field = $("#library-search");
      if (field && !field.hidden && searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
      return;
    }
    if (e.key === "Escape" && e.target === searchInput) {
      if (searchInput.value) {
        searchInput.value = "";
        searchInput.dispatchEvent(new Event("input", { bubbles: true }));
      } else {
        searchInput.blur();
      }
    }
  });
})();
const browseRoot = document.querySelector("#browse");
const shelfScroll = /* @__PURE__ */ new Map();
const DAY_MS = 864e5;
const NEW_WINDOW_MS = 7 * DAY_MS;
function isBrowseHome() {
  return Boolean(browseRoot) && activeTab === "home" && activeAlbum === "all" && activeLanguage === "all" && !searchQuery.trim();
}
function addedAt(item) {
  return Date.parse(item.createdAt) || 0;
}
function isLibraryVideo(item) {
  return item.source === "folder" && String(item.mime || "").startsWith("video/");
}
function isFilm(item) {
  return isLibraryVideo(item) && !isEpisode(item);
}
function inProgress(id) {
  const f = watchedFraction(id);
  return f > 0 && f < 0.97;
}
function progressStamp(id) {
  var _a2;
  return Date.parse(((_a2 = watchProgress[id]) == null ? void 0 : _a2.updatedAt) || "") || 0;
}
function ratingOf(item) {
  return Number(item.rating) || 0;
}
function heatOf(item) {
  return (Number(item.views) || 0) + (Number(item.likes) || 0) * 3 - (Number(item.dislikes) || 0);
}
function isNewTitle(item) {
  return Date.now() - addedAt(item) < NEW_WINDOW_MS;
}
function newestEpisode(group) {
  return group.episodes.reduce((best, e) => addedAt(e) > addedAt(best) ? e : best, group.episodes[0]);
}
function entryFacts(entry) {
  if (entry.type === "series") {
    const src = entry.group.episodes.find((e) => {
      var _a2;
      return ((_a2 = e.genres) == null ? void 0 : _a2.length) || e.rating || e.year;
    }) || entry.group.episodes[0];
    return src || {};
  }
  return entry.item;
}
function collapseSeries(items, groupIndex) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of items) {
    if (isEpisode(item)) {
      const key = item.series.key;
      if (seen.has(key)) continue;
      seen.add(key);
      const group = groupIndex.get(key);
      if (group) out.push({ type: "series", group, item });
      continue;
    }
    out.push({ type: "item", item });
  }
  return out;
}
function shelfDetail(item, { resume = false } = {}) {
  var _a2;
  const bits = [];
  if (resume) {
    const entry = watchProgress[item.id] || {};
    const left = Math.max(0, (Number(entry.duration) || 0) - (Number(entry.position) || 0));
    if (item.episodeLabel) bits.push(item.episodeLabel);
    if (left > 0) {
      bits.push(left >= 3600 ? `${Math.floor(left / 3600)}h ${Math.round(left % 3600 / 60)}m left` : `${Math.max(1, Math.round(left / 60))} min left`);
    }
    if (bits.length) return bits.join(" · ");
  }
  if (item.episodeLabel) bits.push(item.episodeLabel);
  else if (item.year) bits.push(String(item.year));
  if (item.runtimeLabel) bits.push(item.runtimeLabel);
  else if ((_a2 = item.genres) == null ? void 0 : _a2[0]) bits.push(item.genres[0]);
  if (!bits.length) bits.push(item.source === "folder" ? "Movies" : item.albumName || "Uploads");
  return bits.join(" · ");
}
function compareQuality(a, b) {
  return ratingOf(entryFacts(b)) - ratingOf(entryFacts(a)) || addedAt(entryFacts(b)) - addedAt(entryFacts(a));
}
function entryKey(entry) {
  return entry.type === "series" ? `s:${entry.group.key}` : `i:${entry.item.id}`;
}
function seriesIndexOf(entries) {
  return new Map(entries.filter((e) => e.type === "series").map((e) => [e.group.key, e.group]));
}
function continueShelf(list, id = "continue") {
  const seenShow = /* @__PURE__ */ new Set();
  const resumable = list.filter((item) => inProgress(item.id)).sort((a, b) => progressStamp(b.id) - progressStamp(a.id) || addedAt(b) - addedAt(a)).filter((item) => {
    if (!isEpisode(item)) return true;
    if (seenShow.has(item.series.key)) return false;
    seenShow.add(item.series.key);
    return true;
  });
  if (!resumable.length) return null;
  return {
    id,
    title: "Continue Watching",
    sub: "Pick up where you left off",
    entries: resumable.map((item) => ({ type: "item", item, resume: true }))
  };
}
function recentShelf(list, groupIndex, { id, kind, title, sub, since = 0, min = 2, limit = 24 }) {
  const newest = list.filter((item) => addedAt(item) >= since).sort((a, b) => addedAt(b) - addedAt(a));
  const entries = collapseSeries(newest, groupIndex).slice(0, limit);
  return entries.length >= min ? { id, kind, title, sub, entries } : null;
}
function topShelf(list, groupIndex, { id, title, sub, min = 3 }) {
  const heat = /* @__PURE__ */ new Map();
  for (const item of list) {
    const score = heatOf(item);
    if (score <= 0) continue;
    const key = isEpisode(item) ? `s:${item.series.key}` : `i:${item.id}`;
    heat.set(key, (heat.get(key) || 0) + score);
  }
  const ranked = collapseSeries(list, groupIndex).filter((entry) => heat.has(entryKey(entry))).sort((a, b) => heat.get(entryKey(b)) - heat.get(entryKey(a)) || compareQuality(a, b)).slice(0, 10);
  return ranked.length >= min ? { id, kind: "top", title, sub, entries: ranked } : null;
}
function groupShelves(titles, keysOf, {
  idPrefix,
  title,
  sub = (n) => `${n} titles`,
  min = 4,
  limit = 6,
  minGroups = 1
}) {
  const byKey = /* @__PURE__ */ new Map();
  for (const entry of titles) {
    for (const key of new Set(keysOf(entry))) {
      if (!key) continue;
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(entry);
    }
  }
  const groups = [...byKey.entries()].filter(([, arr]) => arr.length >= min);
  if (groups.length < minGroups) return [];
  return groups.sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).slice(0, limit).map(([key, arr]) => ({ id: `${idPrefix}:${key}`, title: title(key), sub: sub(arr.length), entries: [...arr].sort(compareQuality) }));
}
function buildShelves(list, entries) {
  const groupIndex = seriesIndexOf(entries);
  const newest = [...list].sort((a, b) => addedAt(b) - addedAt(a));
  const shelves = [
    comingSoonShelf(list),
    continueShelf(list)
  ].filter(Boolean);
  const cont = shelves.find((x) => x.id === "continue");
  shelves.push(...[
    becauseShelf(list, groupIndex, cont),
    recentShelf(list, groupIndex, {
      id: "added",
      kind: "added",
      title: "Just added",
      sub: "New on Cinewave",
      since: Date.now() - 14 * DAY_MS,
      min: 1,
      limit: 16
    }),
    topShelf(list, groupIndex, { id: "top", title: "Top 10 on Cinewave", sub: "Most watched right now" })
  ].filter(Boolean));
  const series = entries.filter((e) => e.type === "series").map((e) => ({ type: "series", group: e.group, item: newestEpisode(e.group) })).sort((a, b) => addedAt(b.item) - addedAt(a.item));
  if (series.length) {
    shelves.push({ id: "series", title: "Web Series", sub: `${series.length} show${series.length === 1 ? "" : "s"}`, entries: series });
  }
  const titles = collapseSeries(list.filter(isLibraryVideo), groupIndex);
  if (activeLanguage === "all") {
    shelves.push(...groupShelves(titles, (entry) => itemLanguages(entryFacts(entry)), {
      idPrefix: "lang",
      title: (lang) => `${lang} movies & series`,
      limit: 3,
      minGroups: 2
    }));
  }
  shelves.push(...groupShelves(titles, (entry) => entryFacts(entry).genres || [], {
    idPrefix: "genre",
    title: (genre) => genre,
    limit: 4
  }));
  for (const album of albumItems) {
    const inAlbum = newest.filter((item) => item.albumId === album.id);
    if (!inAlbum.length) continue;
    shelves.push({
      id: `album:${album.id}`,
      title: album.name,
      sub: `${inAlbum.length} item${inAlbum.length === 1 ? "" : "s"} · Shared folder`,
      entries: inAlbum.map((item) => ({ type: "item", item }))
    });
  }
  const loose = newest.filter((item) => item.source !== "folder" && !item.albumId);
  if (loose.length) {
    shelves.push({
      id: "uploads",
      title: "Uploads",
      sub: `${loose.length} item${loose.length === 1 ? "" : "s"}`,
      entries: loose.map((item) => ({ type: "item", item }))
    });
  }
  return shelves;
}
function pickHeroEntries(list, entries) {
  const groupIndex = new Map(entries.filter((e) => e.type === "series").map((e) => [e.group.key, e.group]));
  const newest = list.filter(isLibraryVideo).sort((a, b) => addedAt(b) - addedAt(a));
  const withArt = collapseSeries(newest, groupIndex).filter((entry) => entry.type === "series" ? entry.group.episodes.some((e) => e.seriesBackdrop) : entry.item.hasBackdrop);
  const thisWeek = withArt.filter((entry) => isNewTitle(entry.type === "series" ? newestEpisode(entry.group) : entry.item));
  const slides = (thisWeek.length ? thisWeek : withArt.slice(0, 6)).slice(0, 8);
  return { slides, fresh: thisWeek.length > 0 };
}
function buildHeroSlide(entry, { fresh, index, total }) {
  const isSeries = entry.type === "series";
  const group = isSeries ? entry.group : null;
  const facts = entryFacts(entry);
  const item = isSeries ? nextUpEpisode(group) || group.episodes[0] : entry.item;
  const title = isSeries ? group.title : displayTitle(item);
  const resume = inProgress(item.id);
  const slide = document.createElement("article");
  slide.className = "hero-slide";
  if (facts.trailer) slide.dataset.trailer = facts.trailer;
  slide.dataset.index = String(index);
  slide.setAttribute("role", "group");
  slide.setAttribute("aria-roledescription", "slide");
  slide.setAttribute("aria-label", `${index + 1} of ${total}: ${title}`);
  const art = document.createElement("div");
  art.className = "hero-art";
  const img = document.createElement("img");
  img.alt = "";
  img.decoding = "async";
  if (index === 0) img.fetchPriority = "high";
  else img.loading = "lazy";
  img.src = isSeries ? `/backdrop/series/${encodeURIComponent(group.key)}` : `/backdrop/${item.id}${item.thumbVersion ? `?v=${encodeURIComponent(item.thumbVersion)}` : ""}`;
  img.addEventListener("load", () => img.classList.add("is-ready"));
  img.addEventListener("error", () => slide.classList.add("no-art"));
  const picture = document.createElement("picture");
  const tall = document.createElement("source");
  tall.media = "(max-width: 760px)";
  tall.srcset = `/thumb/${(isSeries ? group.episodes[0] : item).id}?v=poster&w=600`;
  picture.append(tall, img);
  art.append(picture);
  const scrim = document.createElement("div");
  scrim.className = "hero-scrim";
  scrim.setAttribute("aria-hidden", "true");
  const meta = [];
  if (facts.year) meta.push(`<span>${escapeHtml(String(facts.year))}</span>`);
  if (isSeries) {
    const n = group.seasons.length;
    meta.push(`<span>${n} season${n === 1 ? "" : "s"}</span>`);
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
  if (fresh) kicker = isSeries ? "New episodes this week" : "New this week";
  else kicker = isSeries ? "Series · Recently added" : "Film · Recently added";
  const overview = facts.overview || facts.tagline || "";
  let playLabel = "Play";
  if (resume) playLabel = isSeries ? `Resume ${episodeCode(item)}` : "Resume";
  else if (isSeries && item !== group.episodes[0]) playLabel = `Play ${episodeCode(item)}`;
  const body = document.createElement("div");
  body.className = "hero-body";
  body.innerHTML = `
    <p class="hero-kicker">${escapeHtml(kicker)}</p>
    <h2 class="hero-title">${escapeHtml(title)}</h2>
    ${meta.length ? `<p class="hero-meta">${meta.join("")}</p>` : ""}
    ${overview ? `<p class="hero-overview">${escapeHtml(overview)}</p>` : ""}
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
  body.querySelector(".hero-play").addEventListener("click", () => {
    if (document.querySelector(".nf-player")) return;
    if (isSeries) playEpisode(group, item);
    else inlinePlayer(item);
  });
  const listBtn = myListButton(myListRefFor(item));
  listBtn.classList.add("hero-mylist");
  body.querySelector(".hero-mylist-slot").replaceWith(listBtn);
  body.querySelector(".hero-more").addEventListener("click", () => {
    if (isSeries) openSeriesSheet(group);
    else openInfoSheet(item);
  });
  slide.append(art, scrim, body);
  return slide;
}
let trailerMuted = true;
const TRAILER_DELAY_MS = 2200;
const reloadLooping = (() => {
  try {
    const now = Date.now();
    const loads = JSON.parse(sessionStorage.getItem("cinewave-loads") || "[]").filter((t) => now - t < 45e3);
    loads.push(now);
    sessionStorage.setItem("cinewave-loads", JSON.stringify(loads));
    return loads.length >= 3;
  } catch (e) {
    return false;
  }
})();
function trailersAllowed() {
  var _a2;
  if (reloadLooping) return false;
  if ((_a2 = navigator.connection) == null ? void 0 : _a2.saveData) return false;
  if (isIOS()) return false;
  return document.documentElement.dataset.tv !== "1";
}
function mountTrailer(host, key, { before = null, onState = () => {
} } = {}) {
  const id = String(key || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!id || !host || !trailersAllowed()) return null;
  const wrap = document.createElement("div");
  wrap.className = "trailer-bg";
  wrap.setAttribute("aria-hidden", "true");
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
    iv_load_policy: "3",
    disablekb: "1",
    fs: "0",
    cc_load_policy: "0",
    enablejsapi: "1",
    origin: location.origin
  });
  const frame = document.createElement("iframe");
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;
  frame.allow = "autoplay; encrypted-media";
  frame.tabIndex = -1;
  frame.setAttribute("frameborder", "0");
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  wrap.append(frame);
  let dead = false;
  const send = (msg) => {
    var _a2;
    try {
      (_a2 = frame.contentWindow) == null ? void 0 : _a2.postMessage(JSON.stringify(msg), "*");
    } catch (e) {
    }
  };
  const command = (func, args = []) => send({ event: "command", func, args });
  const applyMute = () => command(trailerMuted ? "mute" : "unMute");
  const stop = () => {
    if (dead) return;
    dead = true;
    window.removeEventListener("message", onMessage);
    clearInterval(handshake);
    clearTimeout(giveUp);
    wrap.classList.remove("is-playing");
    command("pauseVideo");
    setTimeout(() => wrap.remove(), 450);
  };
  const onMessage = (e) => {
    var _a2;
    if (dead || e.source !== frame.contentWindow) return;
    let data = e.data;
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e2) {
        return;
      }
    }
    clearInterval(handshake);
    if ((data == null ? void 0 : data.event) === "onError") {
      stop();
      onState("error");
      return;
    }
    const state = (_a2 = data == null ? void 0 : data.info) == null ? void 0 : _a2.playerState;
    if (state === 1 && !wrap.classList.contains("is-playing")) {
      clearTimeout(giveUp);
      applyMute();
      wrap.classList.add("is-playing");
      onState("playing");
    } else if (state === 0) {
      stop();
      onState("ended");
    }
  };
  window.addEventListener("message", onMessage);
  const giveUp = setTimeout(() => {
    stop();
    onState("error");
  }, 15e3);
  const hello = () => {
    send({ event: "listening", id: 1, channel: "widget" });
    command("addEventListener", ["onError"]);
  };
  let handshake = 0;
  frame.addEventListener("load", () => {
    hello();
    handshake = setInterval(hello, 500);
  });
  host.insertBefore(wrap, before);
  return { stop, applyMute };
}
function trailerMuteButton(getTrailer) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "trailer-mute";
  btn.hidden = true;
  const paint = () => {
    btn.setAttribute("aria-label", trailerMuted ? "Unmute trailer" : "Mute trailer");
    btn.innerHTML = trailerMuted ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 9.5h3.5L12 6v12l-4.5-3.5H4zM16 9.5l5 5M21 9.5l-5 5"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 9.5h3.5L12 6v12l-4.5-3.5H4zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>';
  };
  btn.addEventListener("click", (e) => {
    var _a2;
    e.stopPropagation();
    trailerMuted = !trailerMuted;
    paint();
    (_a2 = getTrailer()) == null ? void 0 : _a2.applyMute();
  });
  paint();
  return btn;
}
let sheetTrailer = null;
function stopSheetTrailer() {
  var _a2;
  if (!sheetTrailer) return;
  clearTimeout(sheetTrailer.timer);
  (_a2 = sheetTrailer.ctl) == null ? void 0 : _a2.stop();
  sheetTrailer.mute.remove();
  sheetTrailer = null;
}
function playSheetTrailer(dlg, trailer) {
  stopSheetTrailer();
  const hero = dlg.querySelector(".info-hero");
  if (!(trailer == null ? void 0 : trailer.key) || !hero || !trailersAllowed()) return;
  const mine = { ctl: null, timer: 0, mute: trailerMuteButton(() => mine.ctl) };
  sheetTrailer = mine;
  hero.append(mine.mute);
  mine.timer = setTimeout(() => {
    if (sheetTrailer !== mine || !dlg.open) return;
    mine.ctl = mountTrailer(hero, trailer.key, {
      before: hero.querySelector(".info-hero-fade"),
      onState: (s) => {
        mine.mute.hidden = s !== "playing";
      }
    });
  }, 1200);
  dlg.addEventListener("close", () => {
    if (sheetTrailer === mine) stopSheetTrailer();
  }, { once: true });
}
let heroTrailerStop = () => {
};
function heroTrailers(hero, track, { current, onEnded }) {
  let ctl = null;
  let timer = 0;
  let watch = 0;
  const mute = trailerMuteButton(() => ctl);
  mute.classList.add("hero-mute");
  hero.append(mute);
  const blocked = () => document.hidden || !hero.isConnected || Boolean(document.querySelector(".nf-player") || document.querySelector("dialog[open]"));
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
  const stop = () => {
    halt();
    clearInterval(watch);
    watch = 0;
  };
  let played = -1;
  const start = () => {
    timer = 0;
    const at = current();
    const slide = track.children[at];
    if (!(slide == null ? void 0 : slide.dataset.trailer) || blocked() || !inView()) return;
    ctl = mountTrailer(slide, slide.dataset.trailer, {
      before: slide.querySelector(".hero-scrim"),
      onState: (s) => {
        if (s === "playing") {
          mute.hidden = false;
          return;
        }
        played = at;
        halt();
        if (s === "ended") onEnded();
      }
    });
  };
  const schedule = () => {
    halt();
    played = -1;
    if (!trailersAllowed()) return;
    timer = setTimeout(start, TRAILER_DELAY_MS);
    if (!watch) {
      watch = setInterval(() => {
        if (!hero.isConnected) {
          stop();
          return;
        }
        const away = blocked() || !inView();
        if (away) {
          if (ctl || timer) halt();
          return;
        }
        if (!ctl && !timer && played !== current()) timer = setTimeout(start, TRAILER_DELAY_MS);
      }, 700);
    }
  };
  heroTrailerStop = stop;
  return { schedule, stop, get playing() {
    return Boolean(ctl);
  } };
}
let heroAutoTimer = 0;
const HERO_AUTO_MS = 8e3;
function stopHeroAuto() {
  clearInterval(heroAutoTimer);
  heroAutoTimer = 0;
}
function buildHero(slides, { fresh }) {
  const hero = document.createElement("section");
  hero.className = "hero";
  hero.setAttribute("aria-roledescription", "carousel");
  hero.setAttribute("aria-label", fresh ? "New this week" : "Featured");
  if (slides.length > 1) hero.classList.add("has-many");
  const track = document.createElement("div");
  track.className = "hero-track";
  slides.forEach((entry, index2) => track.append(buildHeroSlide(entry, { fresh, index: index2, total: slides.length })));
  hero.append(track);
  if (slides.length === 1) {
    const solo = heroTrailers(hero, track, { current: () => 0, onEnded: () => {
    } });
    setTimeout(solo.schedule, 0);
    return hero;
  }
  const chevron = (dir) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hero-nav hero-nav--${dir}`;
    btn.setAttribute("aria-label", dir === "prev" ? "Previous title" : "Next title");
    btn.innerHTML = dir === "prev" ? '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12.5 4.5 7 10l5.5 5.5"/></svg>' : '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m7.5 4.5 5.5 5.5-5.5 5.5"/></svg>';
    return btn;
  };
  const prev = chevron("prev");
  const next = chevron("next");
  const dots = document.createElement("div");
  dots.className = "hero-dots";
  dots.setAttribute("role", "tablist");
  dots.setAttribute("aria-label", "Choose title");
  const dotEls = slides.map((entry, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "hero-dot";
    d.setAttribute("role", "tab");
    d.setAttribute("aria-label", `Show ${entry.type === "series" ? entry.group.title : displayTitle(entry.item)}`);
    d.addEventListener("click", () => goTo(i, { user: true }));
    dots.append(d);
    return d;
  });
  const count = slides.length;
  let index = 0;
  let animating = false;
  let touching = false;
  const slideLeft = (i) => {
    var _a2, _b2;
    return (_b2 = (_a2 = track.children[i]) == null ? void 0 : _a2.offsetLeft) != null ? _b2 : i * track.clientWidth;
  };
  const fromScroll = () => {
    let best = 0;
    for (let i = 1; i < count; i++) {
      if (Math.abs(slideLeft(i) - track.scrollLeft) < Math.abs(slideLeft(best) - track.scrollLeft)) best = i;
    }
    return best;
  };
  const current = () => animating ? index : fromScroll();
  let glideFrame = 0;
  const glideTo = (target) => {
    cancelAnimationFrame(glideFrame);
    const from = track.scrollLeft;
    const dist = target - from;
    if (Math.abs(dist) < 1) return;
    const started = performance.now();
    const ms = 620;
    const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = (now) => {
      if (touching) return;
      const t = Math.min(1, (now - started) / ms);
      track.scrollLeft = from + dist * ease(t);
      if (t < 1) glideFrame = requestAnimationFrame(step);
    };
    glideFrame = requestAnimationFrame(step);
  };
  const goTo = (i, { user = false } = {}) => {
    index = (i % count + count) % count;
    animating = true;
    trailers.stop();
    track.style.scrollSnapType = "none";
    glideTo(slideLeft(index));
    syncDots();
    settle();
    if (user) restartAuto();
  };
  const syncDots = () => {
    const idx = current();
    dotEls.forEach((d, i) => {
      d.classList.toggle("is-active", i === idx);
      d.setAttribute("aria-selected", i === idx ? "true" : "false");
    });
  };
  let settleTimer = 0;
  const settle = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      cancelAnimationFrame(glideFrame);
      if (animating && Math.abs(track.scrollLeft - slideLeft(index)) > 2) track.scrollLeft = slideLeft(index);
      track.style.scrollSnapType = "";
      animating = false;
      syncDots();
      if (current() !== trailerIndex) {
        trailerIndex = current();
        trailers.schedule();
      }
    }, 150);
  };
  let trailerIndex = 0;
  const trailers = heroTrailers(hero, track, { current, onEnded: () => goTo(current() + 1) });
  track.addEventListener("scroll", () => {
    if (touching) animating = false;
    syncDots();
    settle();
  }, { passive: true });
  prev.addEventListener("click", () => goTo(current() - 1, { user: true }));
  next.addEventListener("click", () => goTo(current() + 1, { user: true }));
  hero.addEventListener("keydown", (e) => {
    if (e.target.closest(".hero-play, .hero-info") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(current() - 1, { user: true });
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(current() + 1, { user: true });
    }
  });
  let paused = false;
  const restartAuto = () => {
    stopHeroAuto();
    if (reducedMotion()) return;
    heroAutoTimer = setInterval(() => {
      if (trailers.playing) return;
      if (paused || document.hidden || !hero.isConnected) return;
      if (document.querySelector(".nf-player") || document.querySelector("dialog[open]")) return;
      goTo(current() + 1);
    }, HERO_AUTO_MS);
  };
  const pause = () => {
    paused = true;
  };
  const resume = () => {
    paused = false;
  };
  hero.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "touch") pause();
  });
  hero.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") resume();
  });
  hero.addEventListener("focusin", pause);
  hero.addEventListener("focusout", (e) => {
    if (!hero.contains(e.relatedTarget)) resume();
  });
  track.addEventListener("touchstart", () => {
    touching = true;
    animating = false;
    track.style.scrollSnapType = "";
    stopHeroAuto();
    trailers.stop();
    trailerIndex = -1;
  }, { passive: true });
  const touchDone = () => {
    touching = false;
    paused = false;
    restartAuto();
  };
  track.addEventListener("touchend", touchDone, { passive: true });
  track.addEventListener("touchcancel", touchDone, { passive: true });
  hero.append(prev, next, dots);
  setTimeout(() => {
    syncDots();
    restartAuto();
    trailers.schedule();
  }, 0);
  return hero;
}
function shelfCell(entry, index, shelf) {
  var _a2;
  const cell = document.createElement("div");
  cell.className = "shelf-cell";
  if (shelf.kind === "top") {
    const rank = document.createElement("span");
    rank.className = "shelf-rank";
    rank.setAttribute("aria-hidden", "true");
    rank.textContent = String(index + 1);
    cell.append(rank);
  }
  if (entry.type === "pending") {
    cell.append(mountPendingTile(entry, index));
    return cell;
  }
  const card = entry.type === "series" ? mountSeriesTile(entry.group, index) : mountItem(entry.item, index, { posterGrid: true, shelf: true, resume: Boolean(entry.resume) });
  const tile = card.querySelector(".tile");
  if (shelf.id === "coming" && entry.type === "item") {
    tile.querySelector(".detail").textContent = encodingNote(entry.item.id);
  }
  if (shelf.kind === "top") {
    tile.setAttribute("aria-label", `Number ${index + 1}: ${entry.type === "series" ? entry.group.title : displayTitle(entry.item)}`);
  }
  const fresh = entry.type === "series" ? isNewTitle(newestEpisode(entry.group)) : isNewTitle(entry.item);
  if (fresh && !entry.resume && (entry.type === "series" || isLibraryVideo(entry.item))) {
    const flag = document.createElement("span");
    flag.className = "tile-flag";
    flag.textContent = entry.type === "series" ? "New episode" : "New";
    (_a2 = tile.querySelector(".preview")) == null ? void 0 : _a2.append(flag);
  }
  cell.append(card);
  return cell;
}
function buildShelf(shelf) {
  const section = document.createElement("section");
  section.className = `shelf${shelf.kind ? ` shelf--${shelf.kind}` : ""}`;
  const headingId = `shelf-${shelf.id.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
  section.setAttribute("aria-labelledby", headingId);
  const head = document.createElement("div");
  head.className = "shelf-head";
  head.innerHTML = `<h3 id="${headingId}">${escapeHtml(shelf.title)}</h3>${shelf.sub ? `<p class="shelf-sub">${escapeHtml(shelf.sub)}</p>` : ""}`;
  const rail = document.createElement("div");
  rail.className = "shelf-rail";
  const track = document.createElement("div");
  track.className = "shelf-track";
  track.setAttribute("role", "list");
  track.dataset.shelf = shelf.id;
  shelf.entries.forEach((entry, i) => track.append(shelfCell(entry, i, shelf)));
  const paddle = (dir) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `shelf-paddle shelf-paddle--${dir}`;
    btn.tabIndex = -1;
    btn.setAttribute("aria-label", dir === "prev" ? `Scroll ${shelf.title} back` : `Scroll ${shelf.title} forward`);
    btn.innerHTML = dir === "prev" ? '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12.5 4.5 7 10l5.5 5.5"/></svg>' : '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m7.5 4.5 5.5 5.5-5.5 5.5"/></svg>';
    btn.addEventListener("click", () => {
      const step = Math.max(160, Math.floor(track.clientWidth * 0.9));
      track.scrollBy({ left: dir === "prev" ? -step : step, behavior: reducedMotion() ? "auto" : "smooth" });
    });
    return btn;
  };
  const prev = paddle("prev");
  const next = paddle("next");
  const syncPaddles = () => {
    const max = track.scrollWidth - track.clientWidth;
    prev.hidden = track.scrollLeft <= 8;
    next.hidden = max <= 8 || track.scrollLeft >= max - 8;
  };
  track.addEventListener("scroll", () => {
    closeAllTileMenus();
    syncPaddles();
  }, { passive: true });
  if (typeof ResizeObserver === "function") new ResizeObserver(() => syncPaddles()).observe(track);
  rail.append(prev, track, next);
  section.append(head, rail);
  setTimeout(() => {
    const saved = shelfScroll.get(shelf.id);
    if (saved) track.scrollLeft = saved;
    syncPaddles();
  }, 0);
  return section;
}
function reducedMotion() {
  var _a2;
  if (document.documentElement.classList.contains("lite")) return true;
  return ((_a2 = window.matchMedia) == null ? void 0 : _a2.call(window, "(prefers-reduced-motion: reduce)").matches) || false;
}
function rememberShelfScroll() {
  browseRoot == null ? void 0 : browseRoot.querySelectorAll(".shelf-track[data-shelf]").forEach((track) => {
    if (track.scrollLeft > 0) shelfScroll.set(track.dataset.shelf, track.scrollLeft);
    else shelfScroll.delete(track.dataset.shelf);
  });
}
function clearBrowseHome() {
  if (!browseRoot) return;
  stopHeroAuto();
  heroTrailerStop();
  rememberShelfScroll();
  browseRoot.innerHTML = "";
  browseRoot.hidden = true;
  document.body.classList.remove("is-browsing", "home-hero");
}
function buildContinueWide(shelf, groupIndex) {
  const section = document.createElement("section");
  section.className = "cw";
  section.setAttribute("aria-labelledby", "shelf-continue");
  section.innerHTML = '<div class="home-head"><h3 id="shelf-continue">Continue watching</h3></div>';
  const grid = document.createElement("div");
  grid.className = "cw-grid";
  grid.setAttribute("role", "list");
  shelf.entries.forEach(({ item }) => {
    const group = isEpisode(item) ? groupIndex.get(item.series.key) : null;
    const title = group ? group.title : displayTitle(item);
    const art = group && item.series && group.episodes.some((e) => e.seriesBackdrop) ? `/backdrop/series/${encodeURIComponent(group.key)}` : item.hasBackdrop ? `/backdrop/${item.id}${item.thumbVersion ? `?v=${encodeURIComponent(item.thumbVersion)}` : ""}` : `/thumb/${item.id}`;
    const pct = Math.round(Math.min(1, Math.max(0, watchedFraction(item.id))) * 100);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "cw-card";
    card.setAttribute("role", "listitem");
    card.setAttribute("aria-label", `Resume ${title}, ${shelfDetail(item, { resume: true })}`);
    card.innerHTML = `
      <img src="${escapeHtml(art)}" alt="" loading="lazy" decoding="async">
      <span class="cw-shade" aria-hidden="true"></span>
      <span class="cw-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5Z"/></svg></span>
      <span class="cw-text"><b>${escapeHtml(title)}</b><small>${escapeHtml(shelfDetail(item, { resume: true }))}</small></span>
      <span class="cw-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>`;
    card.addEventListener("click", () => {
      if (document.querySelector(".nf-player")) return;
      if (group) playEpisode(group, item);
      else inlinePlayer(item);
    });
    grid.append(card);
  });
  section.append(grid);
  return section;
}
function requestTile() {
  const request = document.querySelector("#request-btn");
  const add = document.querySelector("#open-downloads");
  const target = request && !request.hidden && request || add && !add.hidden && add;
  if (!target) return null;
  const cell = document.createElement("div");
  cell.className = "shelf-cell";
  cell.setAttribute("role", "listitem");
  const b = document.createElement("button");
  b.type = "button";
  b.className = "request-tile";
  b.innerHTML = '<span class="request-tile-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg></span><b>Can’t find a movie?</b><small>Request it and we’ll add it</small>';
  b.addEventListener("click", () => target.click());
  cell.append(b);
  return cell;
}
function buildJustAdded(shelf) {
  const section = buildShelf(shelf);
  const now = Date.now();
  section.querySelectorAll(".shelf-track > .shelf-cell").forEach((cell, i) => {
    var _a2;
    const entry = shelf.entries[i];
    if (!entry) return;
    const when = entry.type === "series" ? addedAt(newestEpisode(entry.group)) : addedAt(entry.item);
    const badge = HomeLogic.addedBadge(when, now);
    if (!badge) return;
    let flag = cell.querySelector(".tile-flag");
    if (!flag) {
      flag = document.createElement("span");
      flag.className = "tile-flag";
      (_a2 = cell.querySelector(".preview")) == null ? void 0 : _a2.append(flag);
    }
    flag.textContent = badge === "TODAY" ? "Today" : "New";
    flag.classList.toggle("is-today", badge === "TODAY");
  });
  const tile = requestTile();
  if (tile) section.querySelector(".shelf-track").append(tile);
  return section;
}
const HOME_MOODS = [
  { id: "feel", name: "Feel-good", genres: ["Comedy", "Family", "Music", "Animation"], icon: '<circle cx="12" cy="12" r="9"/><path d="M8 14.5a5 5 0 0 0 8 0M9 9.5h.01M15 9.5h.01"/>' },
  { id: "edge", name: "Edge of your seat", genres: ["Thriller", "Action", "Crime", "Mystery"], icon: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>' },
  { id: "date", name: "Date night", genres: ["Romance"], icon: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>' },
  { id: "laugh", name: "Laugh out loud", genres: ["Comedy"], icon: '<circle cx="12" cy="12" r="9"/><path d="M7.5 13h9a4.5 4.5 0 0 1-9 0zM8.5 9l1.5-1 1.5 1M12.5 9l1.5-1 1.5 1"/>' },
  { id: "epic", name: "Epic stories", genres: ["Adventure", "Fantasy", "History", "War"], icon: '<path d="m2 20 7-12 4 6 3-4 6 10z"/><circle cx="17" cy="6" r="2"/>' },
  { id: "mind", name: "Mind-bending", genres: ["Science Fiction", "Mystery"], icon: '<path d="M12 12a1.5 1.5 0 1 1 1.5-1.5A3 3 0 0 1 10.5 14 4.5 4.5 0 0 1 6 9.5 6 6 0 0 1 12 3.5a7.5 7.5 0 0 1 7.5 7.5A9 9 0 0 1 10.5 20"/>' }
];
let openMoodId = "";
function buildMoodTiles(titles) {
  const moods = HOME_MOODS.map((m) => __spreadProps(__spreadValues({}, m), { entries: titles.filter((e) => (entryFacts(e).genres || []).some((g) => m.genres.includes(g))).sort(compareQuality) })).filter((m) => m.entries.length >= 3);
  if (moods.length < 2) return null;
  const section = document.createElement("section");
  section.className = "moods-sec";
  section.setAttribute("aria-labelledby", "moods-title");
  section.innerHTML = '<div class="home-head"><h3 id="moods-title">What are you in the mood for?</h3></div>';
  const grid = document.createElement("div");
  grid.className = "moods";
  const slot = document.createElement("div");
  slot.className = "moods-open";
  const open = (m, btn) => {
    const same = openMoodId === m.id;
    openMoodId = same ? "" : m.id;
    grid.querySelectorAll(".mood").forEach((b) => b.setAttribute("aria-expanded", String(b === btn && !same)));
    slot.replaceChildren();
    if (!same) slot.append(buildShelf({ id: `mood:${m.id}`, title: m.name, sub: `${m.entries.length} titles`, entries: m.entries }));
  };
  moods.forEach((m) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `mood mood--${m.id}`;
    b.setAttribute("aria-expanded", "false");
    b.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">${m.icon}</svg><span>${escapeHtml(m.name)}</span>`;
    b.addEventListener("click", () => open(m, b));
    grid.append(b);
    if (openMoodId === m.id) {
      openMoodId = "";
      open(m, b);
    }
  });
  section.append(grid, slot);
  return section;
}
function buildHomeChips(titles) {
  const wrap = document.createElement("div");
  wrap.className = "home-chips";
  const chip = (label, onClick, cls = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `home-chip ${cls}`.trim();
    b.innerHTML = label;
    b.addEventListener("click", onClick);
    wrap.append(b);
  };
  if (titles.length) {
    chip('<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/></svg><span>Surprise me</span>', () => {
      const e = titles[Math.floor(Math.random() * titles.length)];
      if (e.type === "series") openSeriesSheet(e.group);
      else openInfoSheet(e.item);
    }, "is-hot");
  }
  const tabs = [...document.querySelectorAll("#primary-nav .primary-nav-link[data-tab]")].filter((b) => b.dataset.tab !== "home" && !b.hidden);
  tabs.forEach((t) => chip(escapeHtml(t.dataset.tab === "languages" ? "Languages" : t.textContent.trim()), () => t.click()));
  return wrap.children.length ? wrap : null;
}
function becauseShelf(list, groupIndex, cont) {
  var _a2;
  const seed = cont && cont.entries[0];
  if (!seed) return null;
  const seedFacts = entryFacts(seed);
  const genres = seedFacts.genres || [];
  if (!genres.length) return null;
  const watching = new Set(cont.entries.map((e) => entryKey(e)));
  const titles = collapseSeries(list.filter(isLibraryVideo), groupIndex).filter((e) => !watching.has(entryKey(e)) && (entryFacts(e).genres || []).some((g) => genres.includes(g))).sort(compareQuality).slice(0, 16);
  if (titles.length < 3) return null;
  const name = seed.type === "series" ? seed.group.title : isEpisode(seed.item) ? ((_a2 = groupIndex.get(seed.item.series.key)) == null ? void 0 : _a2.title) || displayTitle(seed.item) : displayTitle(seed.item);
  return { id: "because", title: `Because you watched ${name}`, sub: "", entries: titles };
}
function renderBrowseHome(list, entries) {
  if (!browseRoot) return;
  rememberShelfScroll();
  const frag = document.createDocumentFragment();
  stopHeroAuto();
  heroTrailerStop();
  const { slides, fresh } = pickHeroEntries(list, entries);
  if (slides.length) frag.append(buildHero(slides, { fresh }));
  document.body.classList.toggle("home-hero", slides.length > 0);
  const groupIndex = seriesIndexOf(entries);
  const titles = collapseSeries(list.filter((i) => isLibraryVideo(i) && !stillEncoding(i)), groupIndex);
  const chips = buildHomeChips(titles);
  if (chips) frag.append(chips);
  for (const shelf of buildShelves(list, entries)) {
    if (shelf.id === "continue") frag.append(buildContinueWide(shelf, groupIndex));
    else if (shelf.kind === "added") frag.append(buildJustAdded(shelf));
    else frag.append(buildShelf(shelf));
    if (shelf.id === "top") {
      const moods = buildMoodTiles(titles);
      if (moods) frag.append(moods);
    }
  }
  if (!frag.querySelector(".moods-sec")) {
    const moods = buildMoodTiles(titles);
    if (moods) frag.append(moods);
  }
  browseRoot.replaceChildren(frag);
  browseRoot.hidden = false;
  document.body.classList.add("is-browsing");
}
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
const tabGenre = { series: "", movies: "" };
const LANG_BROWSE_KEY = "cinewave-browse-language";
const langBrowse = { mode: "original", lang: storageGet(LANG_BROWSE_KEY) || "", sort: "suggested" };
const MONTH_MS = 30 * DAY_MS;
function onTabPage() {
  return Boolean(browseRoot) && activeTab !== "home" && !searchQuery.trim() && mediaItems.some(isLibraryVideo);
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
    languages: videos.some((item) => itemLanguages(item).length > 0)
  };
  if (activeTab !== "home" && (!videos.length || !available[activeTab])) {
    activeTab = "home";
    storageSet(TAB_KEY, "home");
  }
  primaryNav.hidden = !videos.length;
  const searching = Boolean(searchQuery.trim());
  primaryNav.querySelectorAll("[data-tab]").forEach((link) => {
    link.hidden = !available[link.dataset.tab];
    const current = link.dataset.tab === activeTab && !searching;
    link.classList.toggle("is-active", current);
    if (current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.body.dataset.tab = activeTab;
  syncTabbar(videos.length > 0, searching);
}
function syncTabbar(show, searching) {
  if (!tabbar) return;
  tabbar.hidden = !show;
  document.body.classList.toggle("has-tabbar", show);
  const searchOpen = searching || document.body.classList.contains("m-search");
  tabbar.querySelectorAll("[data-tabbar]").forEach((b) => {
    const k = b.dataset.tabbar;
    if (k === "theatre") b.hidden = !document.querySelector("#theatre-btn") || document.querySelector("#theatre-btn").hidden;
    const on = k === "search" ? searchOpen : !searchOpen && k === activeTab;
    b.classList.toggle("is-active", on);
    if (on) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
}
tabbar == null ? void 0 : tabbar.addEventListener("click", (e) => {
  var _a2, _b2;
  const b = e.target.closest("[data-tabbar]");
  if (!b) return;
  const k = b.dataset.tabbar;
  if (k === "theatre") {
    (_a2 = document.querySelector("#theatre-btn")) == null ? void 0 : _a2.click();
    return;
  }
  if (k === "search") {
    document.body.classList.add("m-search");
    const input = document.querySelector("#library-search-input");
    input == null ? void 0 : input.focus();
    window.scrollTo({ top: 0 });
    syncTabbar(true, Boolean(searchQuery.trim()));
    return;
  }
  document.body.classList.remove("m-search");
  (_b2 = primaryNav == null ? void 0 : primaryNav.querySelector(`[data-tab="${k}"]`)) == null ? void 0 : _b2.click();
  syncTabbar(true, Boolean(searchQuery.trim()));
});
(_j = document.querySelector("#library-search-input")) == null ? void 0 : _j.addEventListener("blur", () => {
  if (searchQuery.trim()) return;
  setTimeout(() => {
    document.body.classList.remove("m-search");
    syncTabbar(!(tabbar == null ? void 0 : tabbar.hidden), false);
  }, 150);
});
primaryNav == null ? void 0 : primaryNav.addEventListener("click", (e) => {
  const link = e.target.closest("[data-tab]");
  if (!link) return;
  const tab = link.dataset.tab;
  const searching = Boolean(searchQuery.trim());
  if (tab === activeTab && !searching) {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    return;
  }
  closeAllTileMenus();
  activeTab = tab;
  storageSet(TAB_KEY, tab);
  if (searching) setSearchQuery("");
  else renderLibrary();
  window.scrollTo(0, 0);
});
(_k = document.querySelector(".topbar .brand")) == null ? void 0 : _k.addEventListener("click", () => storageSet(TAB_KEY, "home"));
function loadMyList() {
  return __async(this, null, function* () {
    try {
      const r = yield fetch("/api/mylist");
      const body = r.ok ? yield r.json() : {};
      myList = new Map((body.items || []).map((e) => [e.ref, e.addedAt]));
    } catch (e) {
      myList = /* @__PURE__ */ new Map();
    }
  });
}
function myListRefFor(item) {
  return isEpisode(item) ? `s:${item.series.key}` : `i:${item.id}`;
}
function inMyList(ref) {
  return myList.has(ref);
}
function paintMyListButton(btn) {
  const on = inMyList(btn.dataset.mylistRef);
  btn.classList.toggle("is-on", on);
  btn.setAttribute("aria-pressed", String(on));
  btn.title = on ? "Remove from My List" : "Add to My List";
  btn.innerHTML = on ? '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m4.5 10.5 3.5 3.5 7.5-8"/></svg><span>My List</span>' : '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10 4v12M4 10h12"/></svg><span>My List</span>';
}
function myListButton(ref) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "info-secondary mylist-btn";
  btn.dataset.mylistRef = ref;
  paintMyListButton(btn);
  btn.addEventListener("click", () => setMyList(ref, !inMyList(ref)));
  return btn;
}
function syncMyListButtons(ref) {
  document.querySelectorAll("[data-mylist-ref]").forEach((btn) => {
    if (btn.dataset.mylistRef === ref) paintMyListButton(btn);
  });
}
function setMyList(ref, on) {
  return __async(this, null, function* () {
    const before = new Map(myList);
    if (on) myList = new Map([[ref, (/* @__PURE__ */ new Date()).toISOString()], ...[...myList].filter(([r]) => r !== ref)]);
    else myList.delete(ref);
    syncMyListButtons(ref);
    const refreshPage = () => {
      if (activeTab === "mylist" && onTabPage()) renderTabPage();
    };
    refreshPage();
    try {
      const r = yield fetch("/api/mylist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref, on })
      });
      const body = yield r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || "My List update failed");
      myList = new Map((body.items || []).map((e) => [e.ref, e.addedAt]));
      showPlayerToast(on ? "Added to My List." : "Removed from My List.", { ms: 2500 });
    } catch (e) {
      myList = before;
      syncMyListButtons(ref);
      refreshPage();
      showPlayerToast("Could not update My List. Try again.", { ms: 4e3 });
    }
  });
}
function tabHead(title, { sub = "", controls = [] } = {}) {
  const head = document.createElement("div");
  head.className = "tab-head";
  const text = document.createElement("div");
  text.className = "tab-head-text";
  const h = document.createElement("h2");
  h.className = "tab-title";
  h.textContent = title;
  text.append(h);
  if (sub) {
    const p = document.createElement("p");
    p.className = "tab-sub";
    p.textContent = sub;
    text.append(p);
  }
  head.append(text);
  if (controls.length) {
    const box = document.createElement("div");
    box.className = "tab-controls";
    box.append(...controls);
    head.append(box);
  }
  return head;
}
function tabSelect(label, options, value, onChange) {
  const wrap = document.createElement("label");
  wrap.className = "tab-select";
  const text = document.createElement("span");
  text.className = "tab-select-label";
  text.textContent = label;
  const select = document.createElement("select");
  select.className = "lang-select";
  for (const opt of options) {
    const el = document.createElement("option");
    el.value = opt.value;
    el.textContent = opt.label;
    select.append(el);
  }
  select.value = value;
  select.addEventListener("change", () => onChange(select.value));
  wrap.append(text, select);
  return wrap;
}
function tabEmpty(title, text) {
  const box = document.createElement("div");
  box.className = "empty-state tab-empty";
  box.innerHTML = `<h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p>`;
  return box;
}
function entryItems(entry) {
  return entry.type === "series" ? entry.group.episodes : [entry.item];
}
function entryTitleKey(entry) {
  return entry.type === "series" ? String(entry.group.title || "").replace(/^(the|a|an)\s+/i, "").trim().toUpperCase() : sortKey(entry.item);
}
function appendShelves(frag, shelves) {
  shelves.filter(Boolean).forEach((shelf) => frag.append(buildShelf(shelf)));
}
function appendHero(frag, list, entries) {
  const { slides, fresh } = pickHeroEntries(list, entries);
  if (slides.length) frag.append(buildHero(slides, { fresh }));
}
function renderKindPage(frag, pool, kind) {
  const shows = kind === "series";
  const label = shows ? "Series" : "Movies";
  const all = groupSeries(pool.filter((item) => isLibraryVideo(item) && isEpisode(item) === shows));
  const genreCounts = /* @__PURE__ */ new Map();
  for (const entry of all) {
    for (const genre2 of entryFacts(entry).genres || []) genreCounts.set(genre2, (genreCounts.get(genre2) || 0) + 1);
  }
  if (tabGenre[kind] && !genreCounts.has(tabGenre[kind])) tabGenre[kind] = "";
  const genre = tabGenre[kind];
  const controls = [];
  if (genreCounts.size) {
    const options = [{ value: "", label: "All genres" }, ...[...genreCounts.keys()].sort((a, b) => a.localeCompare(b)).map((g) => ({ value: g, label: `${g} (${genreCounts.get(g)})` }))];
    controls.push(tabSelect("Genres", options, genre, (value) => {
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
      title: shows ? "New Episodes" : "Recently Added",
      sub: shows ? "Shows with fresh episodes" : `New ${label.toLowerCase()} on Cinewave`
    }),
    topShelf(scoped, groupIndex, { id: `${kind}:top`, title: `Top 10 ${label}`, sub: "Most watched on Cinewave" }),
    acclaimed.length >= 3 ? { id: `${kind}:acclaimed`, title: "Critically Acclaimed", sub: "Highest rated first", entries: acclaimed } : null,
    ...genre ? [] : groupShelves(titles, (e) => entryFacts(e).genres || [], {
      idPrefix: `${kind}:genre`,
      title: (g) => g,
      min: 3,
      limit: 8
    }),
    ...groupShelves(titles, (e) => itemLanguages(entryFacts(e)), {
      idPrefix: `${kind}:lang`,
      title: (lang) => `${lang} ${label}`,
      min: 3,
      limit: 4,
      minGroups: 2
    })
  ]);
  const n = titles.length;
  return {
    heading: genre ? `All ${genre} ${label}` : `All ${label}`,
    sub: `${n} title${n === 1 ? "" : "s"} · A to Z`,
    entries: titles
  };
}
function renderMyListPage(frag, pool) {
  const byRef = new Map(groupSeries(pool.filter(isLibraryVideo)).map((e) => [entryKey(e), e]));
  const entries = [...myList.keys()].map((ref) => byRef.get(ref)).filter(Boolean);
  const n = entries.length;
  frag.append(tabHead("My List", { sub: n ? `${n} title${n === 1 ? "" : "s"} · Most recently added first` : "" }));
  if (!n) {
    frag.append(tabEmpty("Your list is empty", "Add movies and shows with the “My List” button on their info page, or “Add to My List” in a poster’s menu."));
  }
  return { hidden: true, entries };
}
const LANG_MODES = [
  { value: "original", label: "Original Language" },
  { value: "dubbed", label: "Dubbing" },
  { value: "audio", label: "Any Audio" }
];
const LANG_SORTS = [
  { value: "suggested", label: "Suggestions For You" },
  { value: "year", label: "Year Released" },
  { value: "az", label: "A–Z" },
  { value: "za", label: "Z–A" }
];
function languagesOf(item, mode) {
  if (mode === "original") {
    const original = item.originalLanguage || item.language;
    if (!original || !audioLanguagesOf(item).includes(original)) return [];
    return [original];
  }
  if (mode === "dubbed") return itemLanguages(item).filter((lang) => isDubbedForLanguage(item, lang));
  return itemLanguages(item);
}
function renderLanguagesPage(frag, pool) {
  var _a2, _b2;
  const all = groupSeries(pool.filter(isLibraryVideo));
  const countsFor = (mode2) => {
    const counts2 = /* @__PURE__ */ new Map();
    for (const entry of all) {
      const langs = new Set(entryItems(entry).flatMap((item) => languagesOf(item, mode2)));
      for (const lang2 of langs) counts2.set(lang2, (counts2.get(lang2) || 0) + 1);
    }
    return counts2;
  };
  const modes = LANG_MODES.filter((m) => countsFor(m.value).size > 0);
  if (!modes.some((m) => m.value === langBrowse.mode)) langBrowse.mode = ((_a2 = modes[0]) == null ? void 0 : _a2.value) || "audio";
  const counts = countsFor(langBrowse.mode);
  if (!counts.has(langBrowse.lang)) {
    langBrowse.lang = counts.has(activeLanguage) ? activeLanguage : ((_b2 = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]) == null ? void 0 : _b2[0]) || "";
  }
  const { mode, lang, sort } = langBrowse;
  const heat = (entry) => entryItems(entry).reduce((sum, item) => sum + heatOf(item), 0);
  const compare = {
    suggested: (a, b) => heat(b) - heat(a) || compareQuality(a, b),
    year: (a, b) => (Number(entryFacts(b).year) || 0) - (Number(entryFacts(a).year) || 0) || entryTitleKey(a).localeCompare(entryTitleKey(b)),
    az: (a, b) => entryTitleKey(a).localeCompare(entryTitleKey(b)),
    za: (a, b) => entryTitleKey(b).localeCompare(entryTitleKey(a))
  }[sort] || compareQuality;
  const titles = all.filter((entry) => entryItems(entry).some((item) => languagesOf(item, mode).includes(lang))).sort(compare);
  const controls = [
    tabSelect("Preference", modes, mode, (value) => {
      langBrowse.mode = value;
      renderTabPage();
    }),
    tabSelect("Language", [...counts.keys()].sort((a, b) => a.localeCompare(b)).map((l) => ({ value: l, label: `${l} (${counts.get(l)})` })), lang, (value) => {
      langBrowse.lang = value;
      storageSet(LANG_BROWSE_KEY, value);
      renderTabPage();
    }),
    tabSelect("Sort by", LANG_SORTS, sort, (value) => {
      langBrowse.sort = value;
      renderTabPage();
    })
  ];
  const n = titles.length;
  frag.append(tabHead("Browse by Languages", {
    sub: lang ? `${n} title${n === 1 ? "" : "s"} in ${lang}` : "",
    controls
  }));
  if (!n) frag.append(tabEmpty("No titles", "Try another language or preference."));
  return { hidden: true, entries: titles };
}
function renderTabPage() {
  if (!browseRoot) return;
  document.body.classList.remove("home-hero");
  closeAllTileMenus();
  rememberShelfScroll();
  stopHeroAuto();
  heroTrailerStop();
  if (albumRail) albumRail.hidden = true;
  if (langRail) langRail.hidden = true;
  if (selectionBar) selectionBar.hidden = true;
  syncLibrarySearch();
  gallery.innerHTML = "";
  const pool = [...mediaItems].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const frag = document.createDocumentFragment();
  let grid;
  if (activeTab === "series" || activeTab === "movies") grid = renderKindPage(frag, pool, activeTab);
  else if (activeTab === "mylist") grid = renderMyListPage(frag, pool);
  else grid = renderLanguagesPage(frag, pool);
  browseRoot.replaceChildren(frag);
  browseRoot.hidden = false;
  document.body.classList.add("is-browsing");
  const entries = grid.entries || [];
  renderGridHead([], entries, { heading: grid.heading, sub: grid.sub, hidden: grid.hidden || !entries.length });
  gallery.classList.add("gallery--posters");
  entries.forEach((entry, i) => {
    gallery.append(entry.type === "series" ? mountSeriesTile(entry.group, i) : mountItem(entry.item, i, { posterGrid: true }));
  });
}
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
    if (!Number.isFinite(inset) || inset < 120) inset = 0;
    const prev = Number(root.style.getPropertyValue("--kb-inset").replace("px", "")) || 0;
    if (prev === inset) return;
    root.style.setProperty("--kb-inset", `${inset}px`);
    root.classList.toggle("kb-open", inset > 0);
  }
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(measure);
  }
  if (vv) {
    vv.addEventListener("resize", schedule);
    vv.addEventListener("scroll", schedule);
  }
  window.addEventListener("resize", schedule);
  window.addEventListener("orientationchange", schedule);
  function isTextControl(el) {
    if (!el || !(el instanceof Element)) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag !== "INPUT") return false;
    const type = String(el.type || "text").toLowerCase();
    return !["button", "submit", "reset", "checkbox", "radio", "range", "file", "color", "hidden", "image"].includes(type);
  }
  function reveal(el) {
    if (!el || !el.isConnected || document.activeElement !== el) return;
    const rect = el.getBoundingClientRect();
    const top = vv ? vv.offsetTop : 0;
    const bottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const margin = 16;
    if (rect.top >= top + margin && rect.bottom <= bottom - margin) return;
    try {
      el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
    } catch (e) {
      el.scrollIntoView(true);
    }
  }
  document.addEventListener("focusin", (e) => {
    const el = e.target;
    if (!isTextControl(el)) return;
    setTimeout(() => {
      measure();
      reveal(el);
    }, 350);
    setTimeout(() => reveal(el), 700);
  });
  document.addEventListener("focusout", () => setTimeout(schedule, 100));
  schedule();
})();
const notifyMembers = document.querySelector("#notify-members");
const notifyMembersList = document.querySelector("#notify-members-list");
const notifyMembersAll = document.querySelector("#notify-members-all");
let notifyMemberRows = [];
function notifyRecipientSet() {
  return new Set(String((notifyTo == null ? void 0 : notifyTo.value) || "").split(/[\n,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean));
}
function setNotifyRecipients(set) {
  if (!notifyTo) return;
  notifyTo.value = [...set].join("\n");
  notifyTo.dispatchEvent(new Event("input", { bubbles: true }));
  renderNotifyMembers();
}
function renderNotifyMembers() {
  if (!notifyMembers || !notifyMembersList) return;
  const chosen = notifyRecipientSet();
  const roleLabel = { admin: "Admin", guest: "Member", visitor: "Visitor" };
  const known = new Set(notifyMemberRows.map((m) => m.email));
  const rows = [
    ...notifyMemberRows.map((m) => ({ email: m.email, role: roleLabel[m.role] || "", member: true })),
    ...[...chosen].filter((e) => !known.has(e)).map((email) => ({ email, role: "Other", member: false }))
  ];
  notifyMembersList.replaceChildren(...rows.map((m) => {
    const on = chosen.has(m.email);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `notify-member${on ? " is-on" : ""}`;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.title = on ? "Remove from recipients" : "Add to recipients";
    btn.innerHTML = '<span class="notify-member-mark" aria-hidden="true"></span><span class="notify-member-email"></span><span class="notify-member-role"></span>';
    btn.querySelector(".notify-member-email").textContent = m.email;
    btn.querySelector(".notify-member-role").textContent = m.role;
    btn.addEventListener("click", () => {
      const next = notifyRecipientSet();
      if (next.has(m.email)) next.delete(m.email);
      else next.add(m.email);
      setNotifyRecipients(next);
    });
    return btn;
  }));
  if (!rows.length) {
    const empty = document.createElement("p");
    empty.className = "field-hint";
    empty.textContent = "Nobody yet. Add an address below.";
    notifyMembersList.replaceChildren(empty);
  }
  const allIn = notifyMemberRows.length > 0 && notifyMemberRows.every((m) => chosen.has(m.email));
  if (notifyMembersAll) notifyMembersAll.hidden = allIn || !notifyMemberRows.length;
  notifyMembers.hidden = false;
}
function loadNotifyMembers() {
  return __async(this, null, function* () {
    if (!notifyMembers) return;
    const r = yield fetch("/api/notify/members");
    const data = r.ok ? yield r.json().catch(() => ({})) : {};
    notifyMemberRows = Array.isArray(data.members) ? data.members : [];
    renderNotifyMembers();
  });
}
if (notifyMembersAll) {
  notifyMembersAll.addEventListener("click", () => {
    const next = notifyRecipientSet();
    for (const m of notifyMemberRows) next.add(m.email);
    setNotifyRecipients(next);
  });
}
notifyTo == null ? void 0 : notifyTo.addEventListener("input", () => renderNotifyMembers());
const notifyAddInput = document.querySelector("#notify-add-input");
const notifyAddBtn = document.querySelector("#notify-add-btn");
function addNotifyRecipient() {
  const raw = String((notifyAddInput == null ? void 0 : notifyAddInput.value) || "").trim().toLowerCase();
  if (!raw) return;
  const fresh = raw.split(/[\s,;]+/).filter(Boolean);
  const bad = fresh.find((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
  if (bad) {
    setStatus(notifyStatus, `“${bad}” isn't an email address.`, "error");
    return;
  }
  const next = notifyRecipientSet();
  fresh.forEach((e) => next.add(e));
  setNotifyRecipients(next);
  notifyAddInput.value = "";
  setStatus(notifyStatus, "Added. Save to keep it.", "");
}
notifyAddBtn == null ? void 0 : notifyAddBtn.addEventListener("click", addNotifyRecipient);
notifyAddInput == null ? void 0 : notifyAddInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addNotifyRecipient();
  }
});
(function initAppBuilds() {
  const btn = document.querySelector("#apps-btn");
  const sheet = document.querySelector("#apps-sheet");
  const list = document.querySelector("#apps-list");
  const dot = document.querySelector("#apps-new-dot");
  const bar = document.querySelector("#app-update-bar");
  const barText = document.querySelector("#app-update-text");
  const barGo = document.querySelector("#app-update-go");
  if (!btn || !sheet || !bar) return;
  if (document.documentElement.dataset.tv === "1") {
    btn.hidden = true;
    return;
  }
  if (/CinewaveIOS\//.test(navigator.userAgent)) {
    btn.hidden = true;
    return;
  }
  const SEEN_KEY2 = "cinewave-apps-seen";
  const shell = (navigator.userAgent.match(/CinewaveAndroid\/([\d.]+)/) || [])[1] || null;
  const isAndroid2 = /Android/i.test(navigator.userAgent);
  let builds = null;
  const cmpVersion = (a, b) => {
    const x = String(a).split(".").map(Number);
    const y = String(b).split(".").map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
      const d = (x[i] || 0) - (y[i] || 0);
      if (d) return d < 0 ? -1 : 1;
    }
    return 0;
  };
  const readSeen = () => {
    try {
      return JSON.parse(localStorage.getItem(SEEN_KEY2) || "null");
    } catch (e) {
      return null;
    }
  };
  const markSeen = () => {
    if (!builds) return;
    const seen = {};
    Object.keys(builds).forEach((k) => {
      seen[k] = builds[k].versionCode;
    });
    try {
      localStorage.setItem(SEEN_KEY2, JSON.stringify(seen));
    } catch (e) {
    }
    if (dot) dot.hidden = true;
  };
  const absolute = (p) => new URL(p, location.origin).href;
  const updateShell = () => {
    const url = absolute(builds.android.url);
    if (window.CinewaveApp && typeof window.CinewaveApp.update === "function") {
      window.CinewaveApp.update(url);
      return;
    }
    location.href = `googlechrome://navigate?url=${encodeURIComponent(url)}`;
    setTimeout(() => {
      if (document.hidden) return;
      const shown = url.replace(/^https?:\/\//, "");
      showBar(`Open ${shown} in your browser to update.`, "Copy link", () => {
        const done = () => {
          barGo.textContent = "Copied";
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, () => {
          });
        } else {
          const ta = document.createElement("textarea");
          ta.value = url;
          document.body.append(ta);
          ta.select();
          try {
            document.execCommand("copy");
            done();
          } catch (e) {
          }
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
    requestAnimationFrame(() => bar.classList.add("is-on"));
  };
  const hideBar = () => {
    bar.classList.remove("is-on");
    setTimeout(() => {
      bar.hidden = true;
    }, 320);
  };
  document.querySelector("#app-update-x").addEventListener("click", () => {
    hideBar();
    markSeen();
  });
  const CARDS = [
    { key: "android", title: "Android phone & tablet", blurb: "Cinewave as an app: full screen, no browser bars, opens shared links." },
    { key: "tv", title: "Android TV", blurb: "Built for the remote, with smooth hardware-decoded playback. Open this page in the TV browser, or send the file to the TV, and install it." }
  ];
  const renderSheet = () => {
    list.innerHTML = "";
    CARDS.filter((c) => builds && builds[c.key]).forEach((c) => {
      const b = builds[c.key];
      const mine = c.key === "android" && shell;
      const stale = mine && cmpVersion(shell, b.versionName) < 0;
      const status2 = mine ? stale ? `You have v${escapeHtml(shell)}` : "You have the latest version" : `${(b.size / 1048576).toFixed(1)} MB · updated ${new Date(b.updatedAt).toLocaleDateString()}`;
      const el = document.createElement("div");
      el.className = "apps-card";
      el.innerHTML = `
        <div class="apps-card-head">
          <strong>${escapeHtml(c.title)}</strong>
          <span class="apps-card-version">v${escapeHtml(b.versionName)}</span>
        </div>
        <p>${escapeHtml(c.blurb)}</p>
        ${b.notes ? `<p class="apps-card-notes"><b>New:</b> ${escapeHtml(b.notes)}</p>` : ""}
        <div class="apps-card-foot"><small>${status2}</small></div>`;
      const foot = el.querySelector(".apps-card-foot");
      if (mine) {
        if (stale) {
          const go = document.createElement("button");
          go.type = "button";
          go.className = "apps-card-get";
          go.textContent = "Update";
          go.addEventListener("click", updateShell);
          foot.append(go);
        }
      } else if (shell) {
        const a = document.createElement("small");
        a.className = "apps-card-url";
        a.textContent = absolute(b.url).replace(/^https?:\/\//, "");
        foot.append(a);
      } else {
        const a = document.createElement("a");
        a.className = "apps-card-get";
        a.href = b.url;
        a.setAttribute("download", b.url.slice(1));
        a.textContent = "Download";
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
    if (typeof sheet.showModal === "function") sheet.showModal();
    else sheet.setAttribute("open", "");
  };
  const close = () => {
    if (typeof sheet.close === "function") sheet.close();
    else sheet.removeAttribute("open");
  };
  btn.addEventListener("click", open);
  document.querySelector("#close-apps-sheet").addEventListener("click", close);
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) close();
  });
  fetch("/api/apps").then((r) => r.ok ? r.json() : null).then((data) => {
    if (!data || !Object.keys(data).length) {
      btn.hidden = true;
      return;
    }
    builds = data;
    if (shell && builds.android && cmpVersion(shell, builds.android.versionName) < 0) {
      if (dot) dot.hidden = false;
      showBar(`Cinewave app v${builds.android.versionName} is ready.`, "Update", updateShell);
      return;
    }
    if (shell) return;
    const seen = readSeen();
    if (!seen) {
      if (isAndroid2 && builds.android) showBar("Cinewave has an Android app.", "Get it", open);
      else markSeen();
      return;
    }
    const fresh = CARDS.filter((c) => builds[c.key] && builds[c.key].versionCode > (seen[c.key] || 0));
    if (!fresh.length) return;
    if (dot) dot.hidden = false;
    const f = fresh[0];
    showBar(`New ${f.key === "tv" ? "Android TV" : "Android"} app v${builds[f.key].versionName} is out.`, "See what is new", open);
  }).catch(() => {
    btn.hidden = true;
  });
})();
function initDeviceDownloads() {
  const menuBtn = document.querySelector("#device-downloads-btn");
  if (!menuBtn) return;
  if (window.CinewaveApp && typeof window.CinewaveApp.openDownloads === "function") {
    menuBtn.hidden = false;
    menuBtn.addEventListener("click", () => window.CinewaveApp.openDownloads());
    return;
  }
  const sheet = document.querySelector("#device-dl-sheet");
  const list = document.querySelector("#device-dl-list");
  const empty = document.querySelector("#device-dl-empty");
  const pill = document.querySelector("#device-dl-pill");
  if (!sheet || !list || !pill) return;
  menuBtn.hidden = false;
  const STORE = "cinewave-device-downloads";
  const NO_START_MS = 90 * 1e3;
  const STALL_MS = 60 * 1e3;
  const RING = 2 * Math.PI * 19;
  let entries = load2();
  let polling = null;
  let finishedFlash = null;
  function load2() {
    try {
      const v = JSON.parse(localStorage.getItem(STORE) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(entries.slice(0, 60)));
    } catch (e) {
    }
  }
  function newToken() {
    const a = new Uint8Array(12);
    window.crypto.getRandomValues(a);
    return Array.prototype.map.call(a, (b) => (b < 16 ? "0" : "") + b.toString(16)).join("");
  }
  function bytes(n) {
    if (!Number.isFinite(n) || n <= 0) return "0 MB";
    if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} GB`;
    return `${Math.max(1, Math.round(n / 1e6))} MB`;
  }
  const pct = (e) => e.total > 0 ? Math.min(100, Math.floor(e.sent / e.total * 100)) : 0;
  const isActive = (e) => e.state === "starting" || e.state === "downloading";
  const escapeHtml2 = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const findItem = (id) => mediaItems.find((x) => x.id === id) || null;
  function labelFor(item, fallback) {
    if (!item) return fallback || "Movie";
    const s = item.series;
    const ep = s && s.season != null && s.episode != null ? ` · S${s.season}E${s.episode}` : "";
    return (displayTitle(item) || fallback || "Movie") + ep;
  }
  document.addEventListener("click", (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href*="download=1"]') : null;
    if (!a) return;
    const m = a.getAttribute("href").match(/\/media\/([0-9a-f-]{32,36})\?download=1/i);
    if (!m) return;
    const item = findItem(m[1]);
    if (item && !String(item.mime || "").startsWith("video/")) return;
    const token = newToken();
    a.setAttribute("href", `${a.getAttribute("href").replace(/&dl=[^&]*/, "")}&dl=${token}`);
    entries.unshift({
      token,
      mediaId: m[1],
      title: labelFor(item, a.getAttribute("download")),
      file: a.getAttribute("download") || "",
      total: item && item.size ? item.size : 0,
      sent: 0,
      state: "starting",
      startedAt: Date.now(),
      updatedAt: Date.now()
    });
    save();
    setTimeout(closeAllTileMenus, 0);
    showPlayerToast("Download started. Follow it under Downloads.", { ms: 3e3 });
    render();
    startPolling();
  }, true);
  function poll() {
    return __async(this, null, function* () {
      const active = entries.filter(isActive);
      if (!active.length) {
        stopPolling();
        return;
      }
      let downloads = {};
      try {
        const r = yield fetch(`/api/device-downloads?tokens=${active.map((e) => e.token).join(",")}`, { credentials: "same-origin" });
        if (r.ok) downloads = (yield r.json()).downloads || {};
      } catch (e) {
        return;
      }
      const now = Date.now();
      for (const e of active) {
        const s = downloads[e.token];
        if (s) {
          e.total = s.total || e.total;
          e.sent = s.sent;
          if (s.state === "done") e.state = "done";
          else if (s.state === "interrupted") e.state = now - s.updatedAt > 8e3 ? "stopped" : "downloading";
          else e.state = now - s.updatedAt > STALL_MS ? "stopped" : "downloading";
          e.updatedAt = s.updatedAt;
          if (e.state === "done") finishedFlash = { entry: e, until: now + 5e3 };
        } else if (now - e.startedAt > NO_START_MS) {
          e.state = "failed";
        }
      }
      save();
      render();
    });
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
    if (finishedFlash) setTimeout(renderPill, Math.max(0, finishedFlash.until - Date.now()) + 50);
  }
  function renderPill() {
    const active = entries.filter(isActive);
    const flash = finishedFlash && finishedFlash.until > Date.now() ? finishedFlash.entry : null;
    const playerOpen = Boolean(document.querySelector(".nf-player"));
    if (!active.length && !flash || playerOpen) {
      pill.hidden = true;
      return;
    }
    pill.hidden = false;
    pill.classList.toggle("is-done", !active.length);
    const fill = document.querySelector("#device-dl-ring-fill");
    const ringText = document.querySelector("#device-dl-ring-text");
    const title = document.querySelector("#device-dl-pill-title");
    const sub = document.querySelector("#device-dl-pill-sub");
    let p;
    if (active.length) {
      const total = active.reduce((n, e) => n + (e.total || 0), 0);
      const sent = active.reduce((n, e) => n + (e.sent || 0), 0);
      p = total > 0 ? Math.min(100, Math.floor(sent / total * 100)) : 0;
      ringText.textContent = `${p}%`;
      if (active.length === 1) {
        title.textContent = active[0].title;
        sub.textContent = active[0].state === "starting" ? "Starting…" : `${bytes(sent)} of ${bytes(total)}`;
      } else {
        title.textContent = `${active.length} movies downloading`;
        sub.textContent = `${bytes(sent)} of ${bytes(total)}`;
      }
    } else {
      p = 100;
      ringText.textContent = "✓";
      title.textContent = flash.title;
      sub.textContent = "Downloaded · tap to see your downloads";
    }
    fill.style.strokeDasharray = `${RING}`;
    fill.style.strokeDashoffset = `${RING * (1 - p / 100)}`;
  }
  function statusLine(e) {
    switch (e.state) {
      case "starting":
        return "Starting…";
      case "downloading":
        return `${pct(e)}% · ${bytes(e.sent)} of ${bytes(e.total)}`;
      case "done":
        return `Downloaded · ${bytes(e.total)}`;
      case "stopped":
        return `Stopped at ${pct(e)}%`;
      default:
        return "Didn’t start";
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
      const again = e.state === "stopped" || e.state === "failed";
      return `<li class="device-dl-row is-${e.state}" data-token="${e.token}">
        <span class="device-dl-thumb" style="background-image:url('/thumb/${e.mediaId}')" aria-hidden="true"></span>
        <span class="device-dl-info">
          <strong>${escapeHtml2(e.title)}</strong>
          <small>${escapeHtml2(statusLine(e))}</small>
          ${isActive(e) ? `<span class="device-dl-bar"><span style="width:${pct(e)}%"></span></span>` : ""}
        </span>
        <span class="device-dl-actions">
          ${canPlay ? `<button type="button" class="device-dl-act" data-act="play" aria-label="Play ${escapeHtml2(e.title)}" title="Play">${ICON_PLAY}</button>` : ""}
          ${again ? `<a class="device-dl-act" data-act="again" href="/media/${e.mediaId}?download=1" download="${escapeHtml2(e.file)}" aria-label="Download again" title="Download again">${ICON_AGAIN}</a>` : ""}
          ${isActive(e) ? "" : `<button type="button" class="device-dl-act" data-act="remove" aria-label="Remove from list" title="Remove from list">${ICON_REMOVE}</button>`}
        </span>
      </li>`;
    }).join("");
  }
  function render() {
    renderPill();
    renderList();
  }
  function openSheet() {
    if (typeof sheet.showModal === "function" && !sheet.open) sheet.showModal();
    else sheet.setAttribute("open", "");
    document.body.classList.add("sheet-open");
    renderList();
    if (entries.some(isActive)) startPolling();
  }
  function closeSheet() {
    if (sheet.open && typeof sheet.close === "function") sheet.close();
    else sheet.removeAttribute("open");
    document.body.classList.remove("sheet-open");
  }
  menuBtn.addEventListener("click", openSheet);
  pill.addEventListener("click", openSheet);
  document.querySelector("#close-device-dl").addEventListener("click", closeSheet);
  sheet.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeSheet();
  });
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) {
      closeSheet();
      return;
    }
    const act = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!act) return;
    const row = act.closest(".device-dl-row");
    const entry = entries.find((x) => row && x.token === row.dataset.token);
    if (!entry) return;
    if (act.dataset.act === "remove") {
      entries = entries.filter((x) => x !== entry);
      save();
      renderList();
    } else if (act.dataset.act === "play") {
      const item = findItem(entry.mediaId);
      if (!item) return;
      closeSheet();
      const group = item.series && item.series.key ? seriesGroupFor(item.series.key) : null;
      if (group) playEpisode(group, item);
      else inlinePlayer(item);
    } else if (act.dataset.act === "again") {
      entries = entries.filter((x) => x !== entry);
      save();
      setTimeout(renderList, 0);
    }
  });
  if (entries.some(isActive)) startPolling();
  render();
}
