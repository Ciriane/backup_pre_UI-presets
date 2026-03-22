# Run DIY Hobby app in dev mode (internal review)
# Usage: 

Set-Location $PSScriptRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js no encontrado. Instala Node.js desde https://nodejs.org y vuelve a ejecutar este script." -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependencias (npm install)..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "Iniciando servidor de desarrollo (npm run dev)..." -ForegroundColor Green
Write-Host "Abre http://localhost:3000 en el navegador." -ForegroundColor Cyan
npm run dev
