# Builds the fast "demo" version of the site into .output (preview features stay on: sign-in off, admin on this computer only).
# Needs a git-ignored .env.demo.local containing VITE_DISABLE_AUTH=true (this script creates it if missing).
# Uses plain Node, never bun. Run again after every change you want to show.
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..')
Set-Location $root

$envFile = Join-Path $root '.env.demo.local'
if (-not (Test-Path $envFile)) {
  Set-Content -Path $envFile -Value 'VITE_DISABLE_AUTH=true' -Encoding ascii
  Write-Host 'Created .env.demo.local (git-ignored).'
}

$sw = [Diagnostics.Stopwatch]::StartNew()
$attempts = 3
for ($i = 1; $i -le $attempts; $i++) {
  & node node_modules\vite\bin\vite.js build --mode demo
  if ($LASTEXITCODE -eq 0) { break }
  if ($i -eq $attempts) { Write-Host 'Build failed.' -ForegroundColor Red; exit 1 }
  Write-Host "Build failed (a file may have been busy). Trying again ($($i + 1) of $attempts)..."
  Start-Sleep -Seconds 5
}
Write-Host ("Demo build finished in {0:n0} seconds. Start it with tools\demo\serve-demo.ps1" -f $sw.Elapsed.TotalSeconds) -ForegroundColor Green
