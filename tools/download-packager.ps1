# Download Shaka Packager into tools/ (used for CMAF packaging).
# Usage: powershell -File tools/download-packager.ps1

$ErrorActionPreference = 'Stop'
$version = 'v3.9.3'
$root = Split-Path -Parent $PSScriptRoot
$tools = Join-Path $root 'tools'
New-Item -ItemType Directory -Force -Path $tools | Out-Null

$asset = if ($IsMacOS) {
  'packager-osx-x64'
} elseif ($IsLinux) {
  'packager-linux-x64'
} else {
  'packager-win-x64.exe'
}

$url = "https://github.com/shaka-project/shaka-packager/releases/download/$version/$asset"
$dest = Join-Path $tools $asset
Write-Host "Downloading $url"
Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing
Write-Host "Saved $dest"
& $dest --version
