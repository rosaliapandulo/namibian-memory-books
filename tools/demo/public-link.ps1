# Points the public link (ngrok) at the dev server (8080) or the demo build (4173), and says which one is live.
# Only restarts the ngrok tunnel; it never touches the site servers.
param([Parameter(Mandatory = $true)][ValidateSet('dev', 'demo')][string]$Mode)
$ErrorActionPreference = 'Stop'
$domain = 'peso-backup-tipped.ngrok-free.dev'
$port = if ($Mode -eq 'dev') { 8080 } else { 4173 }

$listening = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue
if (-not $listening) {
  Write-Host "Nothing is running on port $port yet, so the link would show an error. Start that server first." -ForegroundColor Red
  exit 1
}

# Stop only the ngrok tunnel program (the public link), then start it again at the chosen port.
Get-Process -Name ngrok -ErrorAction SilentlyContinue | Stop-Process
Start-Sleep -Seconds 1
$logDir = 'C:\dev\namibian-dev-queue\logs'
if (-not (Test-Path $logDir)) { $logDir = $env:TEMP }
Start-Process -FilePath 'ngrok' -ArgumentList @('http', "--url=$domain", '--region', 'eu', "http://127.0.0.1:$port", '--log', (Join-Path $logDir 'ngrok.log')) -WindowStyle Hidden

$target = $null
for ($i = 0; $i -lt 20; $i++) {
  Start-Sleep -Milliseconds 750
  try {
    $t = (Invoke-RestMethod -Uri 'http://127.0.0.1:4040/api/tunnels' -TimeoutSec 3).tunnels | Where-Object { $_.public_url -like "*$domain*" } | Select-Object -First 1
    if ($t) { $target = $t.config.addr; break }
  } catch { }
}
if (-not $target) { Write-Host 'The public link did not start. Check ngrok.log.' -ForegroundColor Red; exit 1 }
$live = if ($target -like '*:8080') { 'dev server (8080)' } elseif ($target -like '*:4173') { 'demo build (4173)' } else { $target }
Write-Host "Public link https://$domain is now showing the $live." -ForegroundColor Green
