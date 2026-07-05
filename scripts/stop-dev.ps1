# Stops all Expo dev servers for Staked (fixes duplicate Expo Go entries).
$project = Split-Path $PSScriptRoot -Parent
function Stop-IfProofV2Expo([int]$procId) {
  if ($procId -le 0) { return $false }
  $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$procId" -ErrorAction SilentlyContinue
  if (-not $proc -or -not $proc.CommandLine) { return $false }
  $cmd = $proc.CommandLine
  if ($cmd -notmatch 'expo') { return $false }
  if ($cmd -like "*$project*" -or $cmd -match 'proof-v2') {
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
    return $true
  }
  return $false
}

$pids = Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
  Where-Object {
    $_.CommandLine -and
    $_.CommandLine -match 'expo\\bin\\cli' -and
    ($_.CommandLine -like "*$project*" -or $_.CommandLine -match 'proof-v2')
  } |
  Select-Object -ExpandProperty ProcessId -Unique

if ($pids.Count -eq 0) {
  Write-Host "No Staked dev servers running."
} else {
  Write-Host "Stopping Staked dev servers: $($pids -join ', ')"
  foreach ($procId in $pids) {
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
  }
}

foreach ($port in 8080..8100) {
  $conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($conn -and (Stop-IfProofV2Expo $conn.OwningProcess)) {
    Write-Host "Freed port $port"
  }
}

$demoConn = Get-NetTCPConnection -LocalPort 9876 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($demoConn -and (Stop-IfProofV2Expo $demoConn.OwningProcess)) {
  Write-Host "Freed demo port 9876"
}

Write-Host "Done. Run 'npm run start:clean' for a single fresh server."