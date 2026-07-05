# Opens one Staked Expo dev server (tunnel = works even if firewall blocks LAN).
$project = Split-Path $PSScriptRoot -Parent
$port = 8086
$node = (Get-Command node -ErrorAction Stop).Source

& "$PSScriptRoot\stop-dev.ps1"

$batchFile = Join-Path $project ".start-staked-run.bat"
$bat = @"
@echo off
title Staked Dev Server - TUNNEL (port $port)
cd /d "$project"
echo.
echo  STAKED - DO NOT CLOSE THIS WINDOW
echo  =================================
echo  Using TUNNEL mode (works even if Wi-Fi/firewall blocked LAN).
echo  Wait for QR code - first load can take 2-3 minutes.
echo  Delete old Staked entries in Expo Go before scanning.
echo.
"$node" node_modules\expo\bin\cli start --port $port --clear --tunnel
echo.
echo Server stopped.
pause
"@
Set-Content -Path $batchFile -Value $bat -Encoding ASCII
Start-Process -FilePath $batchFile -WindowStyle Normal

Write-Host ""
Write-Host "Tunnel server opening in CMD window."
Write-Host "Scan the QR when it appears (works on any network)."
Write-Host "Stop: npm run stop:dev"