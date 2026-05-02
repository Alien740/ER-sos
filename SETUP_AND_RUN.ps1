# Emergency Response Application - Automated Setup & Run Script
# Windows PowerShell Script
# Usage: .\SETUP_AND_RUN.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ER-SOS System Setup & Run Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Color functions
function Write-Success { Write-Host "✓ $args" -ForegroundColor Green }
function Write-Error-Custom { Write-Host "✗ $args" -ForegroundColor Red }
function Write-Info { Write-Host "» $args" -ForegroundColor Yellow }

# 1. Check Prerequisites
Write-Info "Checking prerequisites..."

# Check Node.js
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error-Custom "Node.js not found. Please install from https://nodejs.org/"
    exit 1
}
$nodeVersion = node --version
Write-Success "Node.js $nodeVersion found"

# Check npm
if (!(Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Error-Custom "npm not found. Please reinstall Node.js"
    exit 1
}
$npmVersion = npm --version
Write-Success "npm $npmVersion found"

# Check PostgreSQL
if (!(Get-Command psql -ErrorAction SilentlyContinue)) {
    Write-Error-Custom "PostgreSQL not found. Please install from https://www.postgresql.org/download/windows/"
    exit 1
}
$psqlVersion = psql --version
Write-Success "PostgreSQL $psqlVersion found"

Write-Host ""
Write-Info "Starting PostgreSQL service..."

# Start PostgreSQL
try {
    Get-Service PostgreSQL* | Where-Object { $_.Status -eq "Stopped" } | Start-Service -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Write-Success "PostgreSQL service started/verified"
} catch {
    Write-Error-Custom "Could not start PostgreSQL: $_"
}

Write-Host ""
Write-Info "Setting up database..."

# Create database and user
$sqlScript = @"
SELECT 1 FROM pg_database WHERE datname = 'ersos_db';
"@

$dbExists = psql -U postgres -t -c $sqlScript 2>&1 | Select-Object -First 1

if ($null -eq $dbExists -or $dbExists -eq "") {
    Write-Info "Creating database and user..."
    psql -U postgres -c "CREATE DATABASE ersos_db;" 2>&1 | Out-Null
    psql -U postgres -c "CREATE USER ersos_user WITH PASSWORD 'ersos_pass';" 2>&1 | Out-Null
    psql -U postgres -c "ALTER ROLE ersos_user SET client_encoding TO 'utf8';" 2>&1 | Out-Null
    psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE ersos_db TO ersos_user;" 2>&1 | Out-Null
    Write-Success "Database created"
} else {
    Write-Success "Database already exists"
}

Write-Info "Loading schema and seed data..."
if (Test-Path ".\database\schema.sql") {
    psql -U ersos_user -d ersos_db -f ".\database\schema.sql" 2>&1 | Out-Null
    Write-Success "Schema loaded"
} else {
    Write-Error-Custom "schema.sql not found"
}

if (Test-Path ".\database\seed.sql") {
    psql -U ersos_user -d ersos_db -f ".\database\seed.sql" 2>&1 | Out-Null
    Write-Success "Seed data loaded"
} else {
    Write-Error-Custom "seed.sql not found"
}

# Verify database
$userCount = psql -U ersos_user -d ersos_db -t -c "SELECT COUNT(*) FROM users;" 2>&1
Write-Success "Database ready ($userCount users found)"

Write-Host ""
Write-Info "Verifying project structure..."

$dirs = @("backend", "web-dashboard", "mobile-app", "database", "docs")
foreach ($dir in $dirs) {
    if (Test-Path $dir) {
        Write-Success "$dir folder found"
    } else {
        Write-Error-Custom "$dir folder missing"
    }
}

Write-Host ""
Write-Info "Setting up environment files..."

# Backend .env
if (!(Test-Path "backend\.env")) {
    if (Test-Path "backend\.env.example") {
        Copy-Item "backend\.env.example" "backend\.env"
        # Update DB credentials
        (Get-Content "backend\.env") -replace 'DB_HOST=.*', 'DB_HOST=localhost' | Set-Content "backend\.env"
        (Get-Content "backend\.env") -replace 'DB_USER=.*', 'DB_USER=ersos_user' | Set-Content "backend\.env"
        (Get-Content "backend\.env") -replace 'DB_PASSWORD=.*', 'DB_PASSWORD=ersos_pass' | Set-Content "backend\.env"
        (Get-Content "backend\.env") -replace 'DB_NAME=.*', 'DB_NAME=ersos_db' | Set-Content "backend\.env"
        Write-Success "backend\.env created"
    }
}

# Web Dashboard .env
if (!(Test-Path "web-dashboard\.env")) {
    Set-Content "web-dashboard\.env" "REACT_APP_API_URL=http://localhost:3000/api/v1`r`nREACT_APP_SOCKET_URL=http://localhost:3000"
    Write-Success "web-dashboard\.env created"
}

# Mobile .env
if (!(Test-Path "mobile-app\.env")) {
    Set-Content "mobile-app\.env" "API_BASE_URL=http://localhost:3000/api/v1"
    Write-Success "mobile-app\.env created"
}

Write-Host ""
Write-Success "Setup complete!"
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Ready to Start Services" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Run these commands in separate terminals:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Terminal 1 (Backend):" -ForegroundColor Cyan
Write-Host "  cd backend"
Write-Host "  npm install"
Write-Host "  npm run dev"
Write-Host ""
Write-Host "Terminal 2 (Web Dashboard):" -ForegroundColor Cyan
Write-Host "  cd web-dashboard"
Write-Host "  npm install"
Write-Host "  npm start"
Write-Host ""
Write-Host "Terminal 3 (Mobile - Optional):" -ForegroundColor Cyan
Write-Host "  cd mobile-app"
Write-Host "  npm install --legacy-peer-deps"
Write-Host "  npm start"
Write-Host ""
Write-Host "Then access:" -ForegroundColor Cyan
Write-Host "  Dashboard: http://localhost:3001" -ForegroundColor White
Write-Host "  Backend API: http://localhost:3000" -ForegroundColor White
Write-Host "  Login: admin@er-sos.com / password123" -ForegroundColor White
Write-Host ""
