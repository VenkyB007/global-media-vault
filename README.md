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

- **Superadmin** â€” vault PC (localhost / host NICs) + IPs in `admin-ips.json` (IP mode). Sees **Manage Access** (Admin + Guest). Always has folder / email / telegram / delete.
- **Admin** â€” emails (password / Cloudflare mode) or IPs (IP mode) promoted in Manage Access. Sees only the **Guest** section. Features are permanent toggles set by Superadmin.
- **Guest** â€” listed guest emails / allowlisted IPs. Can browse/upload. Feature grants (delete, folder, email, telegram) require a **1â€“24 hour** duration and auto-expire.

Feature grants, admin/guest membership, and password hashes are stored in `data/access.json`.

## Cloudflare Tunnel + password login (recommended)

Keep the app on your machine. Do **not** invite guests into Tailscale. Guests open your HTTPS hostname, sign in with email/password on Cinewaveâ€™s `/login` page, then Manage Access authorizes roles and features.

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

1. Share `https://vault.example.com` â€” guests see Sign in / Create an account.
2. Optionally promote trusted guests to Admin in Manage Access.
3. Remove guests from your Tailnet when they no longer need it.

`AUTH_MODE=password` uses signed session cookies after login. Existing emails without a stored password cannot sign in until you set one in Manage Access. IP allowlisting is not used for Tunnel traffic; `allowed-ips.json` remains for `AUTH_MODE=ip` / LAN-only setups.

## Launcher scripts (Windows)

For convenience, three launcher files are included:

- **`start-server.bat`** â€“ Double-click this to open the launcher menu.
- **`start-server.ps1`** â€“ The interactive menu (start/stop server + tunnel, enable/disable startup, view log, open browser).
- **`run-server.ps1`** â€“ Hidden background launcher used by the Windows startup shortcut. Do not run this directly.
- **`run-cloudflared.ps1`** â€“ Hidden tunnel launcher (token via `CLOUDFLARED_TOKEN` or `cloudflared.token`).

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
$env:PACKAGE_MAX_JOBS = "1"
# $env:HLS_VIDEO_ENCODER = "h264_nvenc"  # optional force; default auto
# $env:HLS_SEGMENT_SECONDS = "2"         # live-HLS segment length (1â€“10); shorter = faster start/seek
# $env:MEDIA_CACHE_TTL_MS = "10000"      # how long the shared-folder scan is reused between requests
# $env:MEDIA_READ_CHUNK = "1048576"      # read chunk for direct streaming / downloads (bytes)
# $env:SHAKA_PACKAGER = "D:\apps\cinewave\tools\packager-win-x64.exe"
node server.js
```

## Playback efficiency (HLS + CMAF packages)

In-browser movie playback uses two modes:

1. **Live HLS** (on-demand ffmpeg) â€” used immediately for MKV / multi-audio while a permanent package is building.
2. **CMAF package** (Netflix-style) â€” background job encodes H.264 + AAC once, packages with **Shaka Packager** into `data/packages/{id}/`, then the player switches to **Shaka Player** with instant audio/subtitle switching and full-file seek.

To keep CPU low:

1. **H.264 video is stream-copied** into packages/HLS when possible (no software re-encode).
2. Otherwise the server prefers a **GPU encoder** (`h264_nvenc` / `h264_amf` / `h264_qsv`) and falls back to thread-capped `libx264`.
3. **`HLS_MAX_SESSIONS`** (default `1`) limits concurrent live ffmpeg jobs.
4. **`PACKAGE_MAX_JOBS`** (default `1`) limits concurrent background package encodes.
5. Optional **`SHAKA_PACKAGER`** â€” full path to the packager binary. If unset, Cinewave uses `tools/packager-win-x64.exe` (or Linux/macOS equivalent) and auto-downloads from GitHub releases when missing.

Streaming latency (what makes start/seek feel instant):

- The shared-folder scan and `ffprobe` results are cached (`MEDIA_CACHE_TTL_MS`), so a byte-range request or playlist fetch no longer re-walks the whole library.
- Live HLS uses 2-second segments/keyframes (`HLS_SEGMENT_SECONDS`): the first frame appears after ~2 s of media and a seek-restart lands in well under a second on GPU encode.
- Seeking inside the part the transcoder has already produced never restarts ffmpeg â€” the player just jumps; only a seek beyond the transcoded edge starts a new session at that position.
- NVENC colour tagging is done with a bitstream filter (`h264_metadata`) instead of `-color_*` output options, which otherwise break the all-GPU NVDECâ†’NVENC path on sources with unknown colour tags; if that path still fails for a file, NVENC is retried with CPU decode before falling back to libx264.
- Player: **playback speed** 0.5Ã—â€“2Ã— from the `1Ã—` button (or `<` / `>` keys); the choice is remembered like volume.
- Player: **quality** Auto / 1080p / 720p for packaged movies (the package ladder is 1080p â‰¤ 6 Mbps + 720p â‰¤ 3 Mbps). Every open starts in Auto (the player adapts to the connection); pinning a rung lasts for that viewing and survives audio switches. Live-HLS streams have a single quality, so the control is hidden for them.
- Player: the URL carries `#watch=<id>` while a movie is open, so a **reload reopens the same movie** and resumes from the saved position.
- Player: each viewer's **audio track and subtitle choice is remembered per movie** (stored with the watch position on the server), so it survives reloads, re-logins and other devices.

Several viewers at once:

- Viewers of the **same movie share one ffmpeg session** (`GET /hls/{id}/session` hands back a running session whenever the requested position is already transcoded). Each player identifies itself with a viewer id; a session is torn down only when its last viewer leaves or stops polling for ~90 s.
- `HLS_MAX_SESSIONS` counts only sessions that are still *encoding* (finished ones are just files). When every slot has a live viewer a newcomer gets a clear "busy, retrying" toast instead of someone else losing their stream mid-film. `run-server.ps1` sets it to 6; with NVENC each session is ~10 % CPU.
- A hardware encoder that fails for one stream is **re-probed** rather than abandoned; if the probe itself fails it is benched for 10 minutes, then re-detected.
- Background package encodes are **deferred while â‰¥ `PACKAGE_DEFER_AT_LIVE` (default 3) live sessions run**, so the ABR ladder never competes with viewers for NVENC sessions.

Packages can use significant disk under `data/packages/`. Delete a package with `DELETE /packages/{id}` (original movie files are never removed by packaging).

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

## Sign in with Google

Guests can sign in with one tap instead of typing an email + password. It reuses the same session and role model â€” Google just supplies a **verified email**, so no password is stored for those users.

**One-time setup (Google Cloud Console):**
1. Create (or pick) a project at https://console.cloud.google.com/ â†’ **APIs & Services â†’ Credentials**.
2. Configure the **OAuth consent screen** (External; add your email as a test user or publish).
3. **Create credentials â†’ OAuth client ID â†’ Web application.**
4. Under **Authorized JavaScript origins** add your vault origin(s): `https://cinewave.nikolatesla.co.in` (and `http://localhost:3000` if you want it locally). No redirect URI is needed â€” Cinewave uses the Google Identity token flow.
5. Copy the **Client ID** and add it to `data/settings.json`:

    ```json
    { "googleAuth": { "clientId": "XXXX.apps.googleusercontent.com" } }
    ```

    Optional: `"hostedDomain": "yourdomain.com"` to accept only that Google Workspace domain. The setting is read per request, so it takes effect immediately â€” no restart.

**Behaviour:** a Google email that's already an admin/guest signs straight in; a new one files an access request that an admin approves in **Manage Access** (exactly like email sign-up, minus the password). With no `clientId` set, the button simply doesn't appear and the email/password form is unchanged.

## Theatre (watch together)

An admin opens a **Theatre** from the top bar and gets a six-character code. Anyone signed in to Cinewave joins with that code (or the invite link `https://vault.example.com/#theatre=ABC123`). The host picks the film and holds the remote â€” play, pause, seek and speed apply to everyone; guests keep volume, subtitles, quality and full screen.

- **Host** â€” Theatre â†’ *Open a theatre* â†’ share the code â†’ choose a film. Back in the player offers *Back to lobby* (everyone returns, code stays live) or *End theatre*. The members pill in the player lists who is watching and how they are doing (watching / catching up / buffering).
- **Guest** â€” Theatre â†’ enter the code â†’ you land straight on the host's frame. Leaving is always a confirmed action; rejoin any time with the code. A reload rejoins automatically.
- **Sync** â€” the host publishes `{ position, paused, rate, at: serverTime }` over Server-Sent Events (`/api/theatre/:code/events`); each guest pins its clock to the server with round-trip samples, bends the playback rate a few percent for small drift and hard-seeks only for large jumps. Late joiners compute the right frame themselves; a host rebuffer holds the room.
- **Talk, camera, chat** â€” the dock (mic Â· camera Â· chat) sits in the lobby header and in the player's top bar. Mic and camera go peer-to-peer between members (WebRTC mesh, signalled over the same SSE stream; public STUN by default, add a TURN relay under `theatre.iceServers` in `data/settings.json` for strict NATs). Faces appear as small tiles on the right (collapsible, speaking glow, mic-off badge); everyone's video is mirrored for themselves only. Chat is a side panel with an unread badge; history is kept for the life of the room so late joiners can catch up. Voice/camera need HTTPS (the tunnel hostname, or `localhost`).
- **Lifecycle** â€” rooms are in memory (a server restart ends every show). A room with nobody connected closes after 10 minutes; the host leaving ends it. Join attempts are rate-limited per IP.

Each viewer still streams from the vault on their own connection (packaged films are cheapest; unpackaged ones each take a live-transcode slot, see `HLS_MAX_SESSIONS`).

## Show more info (active users)

The app menu (⋯ in the top bar) has **Show more info**. It asks for a four-digit passkey
(default `7946`, override with `INSIGHTS_PASSKEY`) and then lists everyone the vault has seen:
email (or IP for the vault PC), role, whether they are active now / online / offline, last
activity, active time today, and all-time active time.

- Time counts only while someone is really using the app. The browser pings every 30 s
  while the person is interacting (mouse, keys, touch, scroll) or a video is playing, and
  says goodbye when the tab is hidden or closed, so the panel shows who is using it right
  now, not who was around a few minutes ago. Browsing, opening a film, streaming segments
  and saving progress also count. The 20-second background poll only marks a tab as
  *online*; it never adds time, so a tab left open overnight does not inflate anyone.
- "Using now" means activity within the last 75 s. A session ends after 3 minutes of
  silence. The panel refreshes itself every 5 s while open.
- Wrong passkeys are rate limited (6 per 10 minutes per IP, then a cool-off). A successful
  unlock is good for 30 minutes on that browser and is bound to the signed-in user.
- Data lives in `data/presence.json` (per-day totals for 45 days, up to 2,000 people).

## TV mode (remote / D-pad)

On a smart-TV browser (Android TV / Google TV, Fire TV, Tizen, webOS, etc.) Cinewave auto-enables a remote-friendly mode:

- **Arrow keys** move a focus highlight to the nearest poster / button; **OK/Enter** activates it; **Back** closes the sheet or player.
- In the player the arrows keep their meaning â€” left/right seek 10s, up/down volume, **OK** play/pause, **Back** exit.
- Detection is by user-agent. Force it on any device with `?tv=1` (bookmark that URL on the TV) or off with `?tv=0`; the choice is remembered per browser.

This layer is **inert on phones and laptops** â€” no arrow-key hijacking, no changed tab order, only the standard keyboard `:focus-visible` ring. Voice/camera in Theatre stays disabled on TVs (no mic/camera); a TV can still watch in sync, see others' cameras, and read chat. Casting/AirPlay of the transcoded stream is not supported (MSE); point the TV's own browser at the vault URL instead.

## Email when a new movie is added

Only **shared-folder movies** (e.g. files dropped into `D:\Movies`) trigger email â€” not phone photo uploads.

1. Edit `data/settings.json` and set `notifyEmail` (see `data/settings.example.json`).
2. Use either **Gmail SMTP** (app password) or a **Resend** API key.
3. Set `vaultUrl` to the link guests open (e.g. `https://vault.example.com`).
4. Restart the server. Existing movies are remembered once so you are not spammed on first start; only **new** files email guests.

Example (Gmail) â€” keep the app password **out of** `settings.json`:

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

`SMTP_PASS` (or `SMTP_PASSWORD`) is read from the environment only â€” never from the JSON file.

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
