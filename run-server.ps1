# run-server.ps1
# Hidden launcher used by the Windows startup task.
# Starts the Cinewave server in the background.

$ErrorActionPreference = 'Stop'
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectDir

# Cloudflare Tunnel + in-app password login (recommended for remote guests)
$env:HOST = "127.0.0.1"
$env:TRUST_PROXY = "true"
$env:AUTH_MODE = "password"
# Optional: set explicitly, otherwise data/session-secret is created on first boot
# $env:SESSION_SECRET = "long-random-string"

# Legacy Cloudflare Access (OTP / Google) — only if you switch AUTH_MODE back to cloudflare
# $env:AUTH_MODE = "cloudflare"
# $env:CF_ACCESS_TEAM_DOMAIN = "https://holy-fog-41e8.cloudflareaccess.com"
# $env:CF_ACCESS_AUD = "a64e1bbf792e5947d7d039d136b4bd4c407ad7e24c1feca5096bb6c3b6c7ba82"

# Optional overrides
# $env:PORT = "3000"
# $env:MAX_UPLOAD_MB = "250"
# $env:MOVIE_NOTIFY_MINUTES = "2"
# $env:SMTP_PASS = "your-16-char-app-password"
# $env:RESEND_API_KEY = "re_..."
# HLS efficiency (defaults are fine for a home vault PC):
$env:HLS_MAX_SESSIONS = "6"            # concurrent live transcodes (only used for
                                       # movies not yet packaged). Measured: this GPU
                                       # sustains 5+ concurrent NVENC sessions, and at
                                       # 1 a second viewer used to evict the first.
# $env:HLS_VIDEO_ENCODER = ""          # auto: copy H.264 when possible, else nvenc/amf/qsv/libx264
# # force examples: "copy" | "h264_nvenc" | "h264_amf" | "h264_qsv" | "libx264"
# Telegram download speed (defaults use near-max bandwidth):
# $env:TELEGRAM_DOWNLOAD_WORKERS = "12"   # parallel chunks (1–16)
# $env:TELEGRAM_DOWNLOAD_PART_KB = "512"  # chunk size KB (max 512)

# Log files for the server output
$LogFile = Join-Path $ProjectDir 'server.log'
$ErrFile = Join-Path $ProjectDir 'server-error.log'
# Start-Process truncates the redirect targets, so keep the previous run's log for diagnosis.
foreach ($f in @($LogFile, $ErrFile)) {
    if (Test-Path $f) {
        $prev = [System.IO.Path]::ChangeExtension($f, '.prev.log')
        try { Move-Item -Force $f $prev -ErrorAction Stop } catch { }
    }
}

# Start node in the background, redirecting output to the logs
$node = Get-Command node -ErrorAction Stop
Start-Process -FilePath $node.Source `
    -ArgumentList 'server.js' `
    -WorkingDirectory $ProjectDir `
    -WindowStyle Hidden `
    -RedirectStandardOutput $LogFile `
    -RedirectStandardError $ErrFile
