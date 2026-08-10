# start-server.ps1
# Cinewave launcher - starts/stops the server and manages Windows startup.

$ErrorActionPreference = 'Stop'
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$LogFile = Join-Path $ProjectDir 'server.log'
$ErrFile = Join-Path $ProjectDir 'server-error.log'
$StartupDir = [Environment]::GetFolderPath('Startup')
$StartupShortcut = Join-Path $StartupDir 'MediaVaultServer.lnk'
$CfStartupShortcut = Join-Path $StartupDir 'MediaVaultCloudflared.lnk'

function Test-NodeInstalled {
    try {
        $null = Get-Command node -ErrorAction Stop
        return $true
    } catch {
        return $false
    }
}

function Test-CloudflaredInstalled {
    try {
        $null = Get-Command cloudflared -ErrorAction Stop
        return $true
    } catch {
        return $false
    }
}

function Test-ServerRunning {
    $node = Get-Process node -ErrorAction SilentlyContinue | Where-Object {
        $_.Path -and $_.Path -like '*node*'
    }
    return [bool]$node
}

function Test-CloudflaredRunning {
    return [bool](Get-Process cloudflared -ErrorAction SilentlyContinue)
}

function Test-StartupEnabled {
    return Test-Path $StartupShortcut
}

function Test-CloudflaredStartupEnabled {
    return Test-Path $CfStartupShortcut
}

function Enable-Startup {
    $scriptPath = Join-Path $ProjectDir 'run-server.ps1'
    $shell = New-Object -ComObject WScript.Shell
    $shortcut = $shell.CreateShortcut($StartupShortcut)
    $shortcut.TargetPath = 'powershell.exe'
    $shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$scriptPath`""
    $shortcut.WorkingDirectory = $ProjectDir
    $shortcut.Description = 'Cinewave Server'
    $shortcut.Save()
    Write-Host "  [OK] Startup enabled - server will start when you log in." -ForegroundColor Green
}

function Disable-Startup {
    if (Test-Path $StartupShortcut) {
        Remove-Item $StartupShortcut -Force
        Write-Host "  [OK] Startup disabled." -ForegroundColor Green
    } else {
        Write-Host "  [--] Startup was not enabled." -ForegroundColor Yellow
    }
}

function Enable-CloudflaredStartup {
    $scriptPath = Join-Path $ProjectDir 'run-cloudflared.ps1'
    $shell = New-Object -ComObject WScript.Shell
    $shortcut = $shell.CreateShortcut($CfStartupShortcut)
    $shortcut.TargetPath = 'powershell.exe'
    $shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$scriptPath`""
    $shortcut.WorkingDirectory = $ProjectDir
    $shortcut.Description = 'Cinewave Cloudflare Tunnel'
    $shortcut.Save()
    Write-Host "  [OK] cloudflared startup enabled." -ForegroundColor Green
}

function Disable-CloudflaredStartup {
    if (Test-Path $CfStartupShortcut) {
        Remove-Item $CfStartupShortcut -Force
        Write-Host "  [OK] cloudflared startup disabled." -ForegroundColor Green
    } else {
        Write-Host "  [--] cloudflared startup was not enabled." -ForegroundColor Yellow
    }
}

function Start-Server {
    if (Test-ServerRunning) {
        Write-Host "  [--] Server is already running." -ForegroundColor Yellow
        return
    }
    if (-not (Test-NodeInstalled)) {
        Write-Host "  [!!] Node.js is not installed or not in PATH." -ForegroundColor Red
        return
    }
    & (Join-Path $ProjectDir 'run-server.ps1')
    Start-Sleep -Seconds 2
    if (Test-ServerRunning) {
        Write-Host "  [OK] Server started. Open http://localhost:3000" -ForegroundColor Green
    } else {
        Write-Host "  [!!] Server failed to start. Check server.log" -ForegroundColor Red
    }
}

function Stop-Server {
    $node = Get-Process node -ErrorAction SilentlyContinue | Where-Object {
        $_.Path -and $_.Path -like '*node*'
    }
    if ($node) {
        $node | Stop-Process -Force
        Write-Host "  [OK] Server stopped." -ForegroundColor Green
    } else {
        Write-Host "  [--] Server is not running." -ForegroundColor Yellow
    }
}

function Start-Cloudflared {
    if (Test-CloudflaredRunning) {
        Write-Host "  [--] cloudflared is already running." -ForegroundColor Yellow
        return
    }
    if (-not (Test-CloudflaredInstalled)) {
        Write-Host "  [!!] cloudflared is not installed or not in PATH." -ForegroundColor Red
        return
    }
    try {
        & (Join-Path $ProjectDir 'run-cloudflared.ps1')
        Start-Sleep -Seconds 2
        if (Test-CloudflaredRunning) {
            Write-Host "  [OK] Cloudflare Tunnel started." -ForegroundColor Green
        } else {
            Write-Host "  [!!] Tunnel failed to start. Check cloudflared-error.log" -ForegroundColor Red
        }
    } catch {
        Write-Host "  [!!] $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Stop-Cloudflared {
    $procs = Get-Process cloudflared -ErrorAction SilentlyContinue
    if ($procs) {
        $procs | Stop-Process -Force
        Write-Host "  [OK] cloudflared stopped." -ForegroundColor Green
    } else {
        Write-Host "  [--] cloudflared is not running." -ForegroundColor Yellow
    }
}

function Show-Status {
    $running = Test-ServerRunning
    $startup = Test-StartupEnabled
    $cfRunning = Test-CloudflaredRunning
    $cfStartup = Test-CloudflaredStartupEnabled
    Write-Host ""
    Write-Host "  Server status: $(if ($running) { 'RUNNING' } else { 'STOPPED' })" -ForegroundColor $(if ($running) { 'Green' } else { 'Red' })
    Write-Host "  Server startup: $(if ($startup) { 'ENABLED' } else { 'DISABLED' })" -ForegroundColor $(if ($startup) { 'Green' } else { 'Yellow' })
    Write-Host "  Tunnel status: $(if ($cfRunning) { 'RUNNING' } else { 'STOPPED' })" -ForegroundColor $(if ($cfRunning) { 'Green' } else { 'Yellow' })
    Write-Host "  Tunnel startup: $(if ($cfStartup) { 'ENABLED' } else { 'DISABLED' })" -ForegroundColor $(if ($cfStartup) { 'Green' } else { 'Yellow' })
    Write-Host ""
}

function Show-Menu {
    Clear-Host
    Write-Host "=============================================" -ForegroundColor Cyan
    Write-Host "        Cinewave Server Launcher" -ForegroundColor Cyan
    Write-Host "=============================================" -ForegroundColor Cyan
    Show-Status
    Write-Host "  [1] Start server" -ForegroundColor White
    Write-Host "  [2] Stop server" -ForegroundColor White
    Write-Host "  [3] Enable server startup on login" -ForegroundColor White
    Write-Host "  [4] Disable server startup on login" -ForegroundColor White
    Write-Host "  [5] View server log" -ForegroundColor White
    Write-Host "  [6] Open Cinewave in browser" -ForegroundColor White
    Write-Host "  [7] Start Cloudflare Tunnel" -ForegroundColor White
    Write-Host "  [8] Stop Cloudflare Tunnel" -ForegroundColor White
    Write-Host "  [9] Enable tunnel startup on login" -ForegroundColor White
    Write-Host "  [A] Disable tunnel startup on login" -ForegroundColor White
    Write-Host "  [0] Exit" -ForegroundColor White
    Write-Host ""
}

# --- Main loop (only runs when executed directly, not when dot-sourced) ---
if ($MyInvocation.InvocationName -ne '.') {
    while ($true) {
        Show-Menu
        $choice = Read-Host "  Select an option"
        switch ($choice) {
            '1' { Start-Server }
            '2' { Stop-Server }
            '3' { Enable-Startup }
            '4' { Disable-Startup }
            '5' {
                if (Test-Path $LogFile) {
                    Get-Content $LogFile -Tail 50
                    if (Test-Path $ErrFile) {
                        $errs = Get-Content $ErrFile -Tail 20
                        if ($errs) {
                            Write-Host "`n  --- Errors ---" -ForegroundColor Red
                            $errs
                        }
                    }
                } else {
                    Write-Host "  [--] No log file yet." -ForegroundColor Yellow
                }
            }
            '6' {
                Start-Process 'http://localhost:3000'
                Write-Host "  [OK] Opening browser..." -ForegroundColor Green
            }
            '7' { Start-Cloudflared }
            '8' { Stop-Cloudflared }
            '9' { Enable-CloudflaredStartup }
            { $_ -eq 'A' -or $_ -eq 'a' } { Disable-CloudflaredStartup }
            '0' { Write-Host "  Goodbye!" -ForegroundColor Cyan; break }
            default { Write-Host "  [!!] Invalid option." -ForegroundColor Red }
        }
        if ($choice -ne '0') {
            Write-Host ""
            Read-Host "  Press Enter to continue..."
        }
    }
}
