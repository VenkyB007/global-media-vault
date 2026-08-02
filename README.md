# Global Media Vault

A small, dependency-free media sharing service. It is designed to run on a machine you control, while permitting only explicitly allowlisted source IP addresses to access it.

## Run locally

1. Copy the example config files and edit them:

    ```powershell
    copy allowed-ips.example.json allowed-ips.json
    copy admin-ips.example.json admin-ips.json
    copy data\settings.example.json data\settings.json
    ```

2. Put allowlisted client IPs in `allowed-ips.json`. Put admin device IPs in `admin-ips.json` (in addition to the vault PC itself).
3. Start it:

    ```powershell
    node server.js
    ```

4. Open `http://localhost:3000` from an allowlisted address.

Optional environment settings:

```powershell
$env:PORT = "3000"
$env:MAX_UPLOAD_MB = "250"
$env:TRUST_PROXY = "false"
$env:HOST = "0.0.0.0"
$env:MOVIE_NOTIFY_MINUTES = "2"
node server.js
```

## Email when a new movie is added

Only **shared-folder movies** (e.g. files dropped into `D:\Movies`) trigger email — not phone photo uploads.

1. Edit `data/settings.json` and set `notifyEmail` (see `data/settings.example.json`).
2. Use either **Gmail SMTP** (app password) or a **Resend** API key.
3. Set `vaultUrl` to the link guests open (e.g. `http://100.104.221.113:3000`).
4. Restart the server. Existing movies are remembered once so you are not spammed on first start; only **new** files email guests.

Example (Gmail) — keep the app password **out of** `settings.json`:

```json
"notifyEmail": {
  "enabled": true,
  "to": ["friend@example.com"],
  "from": "Media Vault <you@gmail.com>",
  "vaultUrl": "http://100.104.221.113:3000",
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

## Publish it safely to the internet

This app must not be exposed directly from a home machine without TLS and firewall controls.

1. Give the machine a stable public address, or put it behind a reverse proxy/tunnel with a stable public address.
2. Use HTTPS at the edge (Caddy, Nginx, or a managed tunnel).
3. Configure the network firewall to accept the application port only from the same IP addresses/CIDRs in `allowed-ips.json`.
4. If a reverse proxy is in front of the app, set `TRUST_PROXY=true` **only** when the app port is reachable exclusively by that proxy. This allows the app to use the proxy's `X-Forwarded-For` source IP safely.
5. Keep the operating system patched and back up `data/`.

The app's allowlist is a second layer; a firewall rule is the boundary that prevents untrusted traffic from reaching the service at all.

## Use Cloudflare Tunnel for remote access

For a machine behind home or office internet, use a Cloudflare Tunnel instead of opening port 3000 on your router.

1. On the mobile network, find the phone's current public IP and add it to `allowed-ips.json`.
2. Create a remotely-managed Cloudflare Tunnel with a public hostname and point its service to `http://localhost:3000`.
3. Run the app only on localhost and trust the tunnel's forwarded client IP:

   ```powershell
   $env:HOST = "127.0.0.1"
   $env:TRUST_PROXY = "true"
   node server.js
   ```

4. Run `cloudflared` using the tunnel token supplied by the Cloudflare dashboard.

Do not use `TRUST_PROXY=true` with an internet-reachable port 3000. A public IP allowlist is inconvenient for mobile networks because their public IP can change; update the allowlist whenever it changes.

## Allowlist formats

`allowed-ips.json` accepts individual IPv4/IPv6 addresses and IPv4 CIDR blocks:

```json
["198.51.100.42", "203.0.113.0/24", "2001:db8::12"]
```

Restart the server after changing the file. When the list is empty, all requests are denied.
