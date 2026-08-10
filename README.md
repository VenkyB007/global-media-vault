# Cinewave

A small media sharing service that runs on a machine you control. Remote guests reach it through **Cloudflare Tunnel** and sign in with **email + password** in Cinewave. Locally on the vault PC you still open `http://localhost:3000` as superadmin (no login).

## Run locally

1. Copy the example config files and edit them:

    ```powershell
    copy allowed-ips.example.json allowed-ips.json
    copy admin-ips.example.json admin-ips.json
    copy data\settings.example.json data\settings.json
    ```

2. For **IP mode** only: put allowlisted client IPs in `allowed-ips.json` and superadmin device IPs in `admin-ips.json`.
3. Start it:

    ```powershell
    node server.js
    ```

4. Open `http://localhost:3000` from the vault PC (always treated as superadmin).

## Roles (Manage Access)

- **Superadmin** — vault PC (localhost / host NICs) + IPs in `admin-ips.json` (IP mode). Sees **Manage Access** (Admin + Guest). Always has folder / email / telegram / delete.
- **Admin** — emails (password / Cloudflare mode) or IPs (IP mode) promoted in Manage Access. Sees only the **Guest** section. Features are permanent toggles set by Superadmin.
- **Guest** — listed guest emails / allowlisted IPs. Can browse/upload. Feature grants (delete, folder, email, telegram) require a **1–24 hour** duration and auto-expire.

Feature grants, admin/guest membership, and password hashes are stored in `data/access.json`.

## Cloudflare Tunnel + password login (recommended)

Keep the app on your machine. Do **not** invite guests into Tailscale. Guests open your HTTPS hostname, sign in with email/password on Cinewave’s `/login` page, then Manage Access authorizes roles and features.

### 1. Cloudflare dashboard

1. Create a **Tunnel** and a public hostname pointing to `http://127.0.0.1:3000`.
2. **Do not put Cloudflare Access OTP in front of the hostname.** If an Access application already exists for that hostname, delete it or set a **Bypass** policy so traffic reaches Cinewave directly. Tunnel alone is enough for HTTPS.
3. (Optional legacy) Cloudflare Access JWT mode still exists as `AUTH_MODE=cloudflare` if you need it later.

### 2. App config

Edit [`run-server.ps1`](run-server.ps1) (or set env vars before `node server.js`):

```powershell
$env:HOST = "127.0.0.1"
$env:TRUST_PROXY = "true"
$env:AUTH_MODE = "password"
# optional: $env:SESSION_SECRET = "long-random-string"
```

On first start in password mode, Cinewave creates `data/session-secret` if `SESSION_SECRET` is unset (gitignored). Set `notifyEmail.vaultUrl` in `data/settings.json` to your public HTTPS URL (e.g. `https://vault.example.com`).

### 3. Run cloudflared

Install [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/), then either:

```powershell
$env:CLOUDFLARED_TOKEN = "eyJ..."   # token from the Cloudflare tunnel install command
.\run-cloudflared.ps1
```

or put the token in a gitignored `cloudflared.token` file next to the scripts.

Use the launcher menu (`start-server.bat`) to start/stop the server and tunnel, and to enable both on Windows login.

### 4. Invite guests

Anyone with the vault URL can **Sign up** or use **Forgot password?** on `/login`. Admins manage roles and feature grants in **Manage Access** (no password setting there).

1. Share `https://vault.example.com` — guests see Sign in / Create an account.
2. Optionally promote trusted guests to Admin in Manage Access.
3. Remove guests from your Tailnet when they no longer need it.

`AUTH_MODE=password` uses signed session cookies after login. Existing emails without a stored password cannot sign in until you set one in Manage Access. IP allowlisting is not used for Tunnel traffic; `allowed-ips.json` remains for `AUTH_MODE=ip` / LAN-only setups.

## Launcher scripts (Windows)

For convenience, three launcher files are included:

- **`start-server.bat`** – Double-click this to open the launcher menu.
- **`start-server.ps1`** – The interactive menu (start/stop server + tunnel, enable/disable startup, view log, open browser).
- **`run-server.ps1`** – Hidden background launcher used by the Windows startup shortcut. Do not run this directly.
- **`run-cloudflared.ps1`** – Hidden tunnel launcher (token via `CLOUDFLARED_TOKEN` or `cloudflared.token`).

Optional environment settings:

```powershell
$env:PORT = "3000"
$env:MAX_UPLOAD_MB = "250"
$env:TRUST_PROXY = "true"
$env:HOST = "127.0.0.1"
$env:AUTH_MODE = "password"
# $env:SESSION_SECRET = "long-random-string"
$env:MOVIE_NOTIFY_MINUTES = "2"
$env:HLS_MAX_SESSIONS = "1"
# $env:HLS_VIDEO_ENCODER = "h264_nvenc"  # optional force; default auto
node server.js
```

## Playback efficiency (HLS)

In-browser movie playback uses ffmpeg HLS when needed (MKV / multi-audio). To keep CPU low:

1. **H.264 video is stream-copied** into HLS when possible (no software re-encode).
2. Otherwise the server prefers a **GPU encoder** (`h264_nvenc` / `h264_amf` / `h264_qsv`) and falls back to thread-capped `libx264`.
3. **`HLS_MAX_SESSIONS`** (default `1`) limits how many heavy ffmpeg jobs run at once.

Legacy IP-only mode (no Tunnel):

```powershell
$env:AUTH_MODE = "ip"
$env:HOST = "0.0.0.0"
$env:TRUST_PROXY = "false"
node server.js
```

Legacy Cloudflare Access mode (OTP / Google at the edge):

```powershell
$env:AUTH_MODE = "cloudflare"
$env:CF_ACCESS_TEAM_DOMAIN = "https://yourteam.cloudflareaccess.com"
$env:CF_ACCESS_AUD = "your-aud-tag"
```

## Email when a new movie is added

Only **shared-folder movies** (e.g. files dropped into `D:\Movies`) trigger email — not phone photo uploads.

1. Edit `data/settings.json` and set `notifyEmail` (see `data/settings.example.json`).
2. Use either **Gmail SMTP** (app password) or a **Resend** API key.
3. Set `vaultUrl` to the link guests open (e.g. `https://vault.example.com`).
4. Restart the server. Existing movies are remembered once so you are not spammed on first start; only **new** files email guests.

Example (Gmail) — keep the app password **out of** `settings.json`:

```json
"notifyEmail": {
  "enabled": true,
  "to": ["friend@example.com"],
  "from": "Cinewave <you@gmail.com>",
  "vaultUrl": "https://vault.example.com",
  "smtp": {
    "host": "smtp.gmail.com",
    "port": 587,
    "secure": false,
    "user": "you@gmail.com"
  }
}
```

Then start the server with the secret in the environment:

```powershell
$env:SMTP_PASS = "your-16-char-app-password"
# optional: $env:SMTP_USER = "you@gmail.com"
# optional: $env:RESEND_API_KEY = "re_..."
node server.js
```

`SMTP_PASS` (or `SMTP_PASSWORD`) is read from the environment only — never from the JSON file.

## Publish it safely

1. Prefer Cloudflare Tunnel so you never open port 3000 on your router.
2. Bind the app to localhost (`HOST=127.0.0.1`) and set `TRUST_PROXY=true` so client IPs come from `CF-Connecting-IP`.
3. Use `AUTH_MODE=password` and Manage Access emails/passwords; disable Cloudflare Access OTP on the hostname.
4. Do not use `TRUST_PROXY=true` with an internet-reachable port 3000.
5. Keep the operating system patched and back up `data/` (including `access.json` and `session-secret`).

## Allowlist formats (IP mode)

`allowed-ips.json` accepts individual IPv4/IPv6 addresses and IPv4 CIDR blocks:

```json
["198.51.100.42", "203.0.113.0/24", "2001:db8::12"]
```

Restart the server after changing the file. When the list is empty, all non-host requests are denied in IP mode.
