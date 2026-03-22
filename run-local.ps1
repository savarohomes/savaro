# run-local.ps1 — Starts Savaro locally (API + Vite dev server)
# Usage: .\run-local.ps1
# Requires: pnpm, Node.js 20+, a running PostgreSQL instance
#
# On first run, set DATABASE_URL in .env.local to point to your Postgres DB.

$EnvFile = Join-Path $PSScriptRoot ".env.local"

if (-Not (Test-Path $EnvFile)) {
    Write-Error "Missing .env.local – copy it from the template and fill in your values."
    exit 1
}

# Load .env.local into the current process environment
Get-Content $EnvFile | Where-Object { $_ -match '^\s*[^#].*=.*' } | ForEach-Object {
    $line = $_.Trim()
    $eq   = $line.IndexOf('=')
    if ($eq -gt 0) {
        $key   = $line.Substring(0, $eq).Trim()
        $value = $line.Substring($eq + 1).Trim()
        [System.Environment]::SetEnvironmentVariable($key, $value, "Process")
    }
}

Write-Host "✓ Loaded .env.local" -ForegroundColor Green

# ── API Server ────────────────────────────────────────────────
# PORT must be set for the API server
$apiPort = if ($env:PORT) { $env:PORT } else { "8080" }
[System.Environment]::SetEnvironmentVariable("PORT", $apiPort, "Process")

Write-Host "→ Starting API server on port $apiPort …" -ForegroundColor Cyan
$apiJob = Start-Job -ScriptBlock {
    param($root, $port, $dbUrl, $adminUser, $adminPass, $rzId, $rzSecret, $uploadDir)
    $env:PORT           = $port
    $env:DATABASE_URL   = $dbUrl
    $env:ADMIN_USERNAME = $adminUser
    $env:ADMIN_PASSWORD = $adminPass
    $env:RAZORPAY_KEY_ID     = $rzId
    $env:RAZORPAY_KEY_SECRET  = $rzSecret
    if ($uploadDir) { $env:UPLOAD_DIR = $uploadDir }
    Set-Location $root
    & pnpm --filter "@workspace/api-server" run dev 2>&1
} -ArgumentList $PSScriptRoot, $env:PORT, $env:DATABASE_URL, $env:ADMIN_USERNAME, $env:ADMIN_PASSWORD, $env:RAZORPAY_KEY_ID, $env:RAZORPAY_KEY_SECRET, $env:UPLOAD_DIR

# ── Frontend (Vite) ───────────────────────────────────────────
$vitePort = if ($env:VITE_PORT) { $env:VITE_PORT } else { "5173" }
Write-Host "→ Starting Vite dev server on port $vitePort …" -ForegroundColor Cyan
$viteJob = Start-Job -ScriptBlock {
    param($root, $port, $vitePort, $viteRzId)
    $env:PORT                 = $vitePort   # Vite reads PORT for its own server in Replit mode
    $env:VITE_RAZORPAY_KEY_ID = $viteRzId
    # Unset REPL_ID so vite.config.ts uses local defaults
    Remove-Item Env:REPL_ID -ErrorAction SilentlyContinue
    Set-Location $root
    & pnpm --filter "@workspace/ceramics-store" run dev 2>&1
} -ArgumentList $PSScriptRoot, $env:PORT, $vitePort, $env:VITE_RAZORPAY_KEY_ID

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "  Savaro running locally" -ForegroundColor White
Write-Host "  API:      http://localhost:$apiPort/api/health" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:$vitePort" -ForegroundColor Green
Write-Host "  Press Ctrl+C to stop both servers." -ForegroundColor DarkGray
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host ""

# Stream output from both jobs until Ctrl+C
try {
    while ($true) {
        Receive-Job -Job $apiJob  | ForEach-Object { Write-Host "[API]  $_" -ForegroundColor DarkCyan }
        Receive-Job -Job $viteJob | ForEach-Object { Write-Host "[Vite] $_" -ForegroundColor DarkMagenta }
        Start-Sleep -Milliseconds 300
    }
} finally {
    Stop-Job  -Job $apiJob, $viteJob
    Remove-Job -Job $apiJob, $viteJob
    Write-Host "Stopped." -ForegroundColor Yellow
}
