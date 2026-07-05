# Run as Administrator: right-click PowerShell -> Run as administrator, then:
#   cd C:\Users\Eagle\proof-v2
#   .\scripts\allow-firewall.ps1

$node = (Get-Command node -ErrorAction Stop).Source
$ruleName = "Staked Expo Metro (8086)"

$existing = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
if ($existing) {
  Write-Host "Firewall rule already exists."
  exit 0
}

New-NetFirewallRule `
  -DisplayName $ruleName `
  -Direction Inbound `
  -Action Allow `
  -Protocol TCP `
  -LocalPort 8086 `
  -Profile Private `
  -Description "Allows Expo Go on your phone to reach the Staked dev server."

Write-Host "Firewall rule added for port 8086 (Private networks)."