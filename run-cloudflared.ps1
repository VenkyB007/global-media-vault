# run-cloudflared.ps1
# Hidden launcher for Cloudflare Tunnel (cloudflared).
# Requires cloudflared on PATH and CLOUDFLARED_TOKEN set (never commit the token).

$ErrorActionPreference = 'Stop'
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectDir

# Prefer a process env var, then an optional local file (gitignored).
if (-not $env:CLOUDFLARED_TOKEN) {
    $tokenFile = Join-Path $ProjectDir 'cloudflared.token'
    if (Test-Path $tokenFile) {
        $env:CLOUDFLARED_TOKEN = (Get-Content -Path $tokenFile -Raw).Trim()
    }
}

if (-not $env:CLOUDFLARED_TOKEN) {
    throw 'CLOUDFLARED_TOKEN is not set. Set the env var or create cloudflared.token in the project folder.'
}

$cloudflared = Get-Command cloudflared -ErrorAction SilentlyContinue
if (-not $cloudflared) {
    throw 'cloudflared not found on PATH. Install from https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/'
}

$LogFile = Join-Path $ProjectDir 'cloudflared.log'
$ErrFile = Join-Path $ProjectDir 'cloudflared-error.log'

Start-Process -FilePath $cloudflared.Source `
    -ArgumentList @('tunnel', 'run', '--token', $env:CLOUDFLARED_TOKEN) `
    -WorkingDirectory $ProjectDir `
    -WindowStyle Hidden `
    -RedirectStandardOutput $LogFile `
    -RedirectStandardError $ErrFile
