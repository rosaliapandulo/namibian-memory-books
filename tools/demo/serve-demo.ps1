# Starts the built demo site with plain Node on port 4173 and prints the address.
# Refuses to start if the port is already in use. Never stops any other process.
param([int]$Port = 4173)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$entry = Join-Path $PSScriptRoot 'demo-server.mjs'
if (-not (Test-Path (Join-Path $root '.output\server\index.mjs'))) { Write-Host 'No build found. Run tools\demo\demo-build.ps1 first.' -ForegroundColor Red; exit 1 }

$busy = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
if ($busy) {
  Write-Host "Port $Port is already in use (process id $($busy[0].OwningProcess)). Not starting a second server." -ForegroundColor Red
  exit 1
}

$logDir = 'C:\dev\namibian-dev-queue\logs'
if (-not (Test-Path $logDir)) { $logDir = $env:TEMP }
$env:PORT = "$Port"
$env:HOST = '127.0.0.1'
$env:NITRO_PORT = "$Port"
$env:NITRO_HOST = '127.0.0.1'
$p = Start-Process -FilePath 'node' -ArgumentList "`"$entry`"" -WorkingDirectory $root -WindowStyle Hidden -PassThru `
  -RedirectStandardOutput (Join-Path $logDir 'demo.out.log') -RedirectStandardError (Join-Path $logDir 'demo.err.log')

for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep -Milliseconds 500
  try { Invoke-WebRequest -Uri "http://127.0.0.1:$Port/" -UseBasicParsing -TimeoutSec 5 | Out-Null; break } catch { }
}
Write-Host "Demo site: http://localhost:$Port (process id $($p.Id))" -ForegroundColor Green
Write-Host "To stop it later: Stop-Process -Id $($p.Id)"
