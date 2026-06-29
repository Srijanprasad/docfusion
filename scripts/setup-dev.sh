#!/usr/bin/env bash
# ============================================================
# DocFusion Enterprise - Development Environment Setup
# ============================================================
# Usage:
#   ./scripts/setup-dev.sh
#
# Sets up:
#   - Backend: Maven dependencies, DB initialization (SQLite)
#   - Frontend: npm install with legacy peer deps
#   - Pre-commit hooks
#   - Data directories
# ============================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[SETUP]${NC} $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()  { echo -e "${RED}[ERROR]${NC} $*" >&2; }

log "DocFusion Enterprise - Dev Setup"
log "================================"

# ---- 1. Check prerequisites ----
log "Checking prerequisites..."
command -v java >/dev/null 2>&1 || { err "JDK 21+ required"; exit 1; }
command -v mvn  >/dev/null 2>&1 || { err "Maven 3.9+ required"; exit 1; }
command -v node >/dev/null 2>&1 || { err "Node 22+ required"; exit 1; }
command -v npm  >/dev/null 2>&1 || { err "npm required"; exit 1; }

JAVA_VER=$(java -version 2>&1 | head -1 | cut -d'"' -f2 | cut -d'.' -f1)
log "  Java $JAVA_VER, Node $(node -v), npm $(npm -v)"

# ---- 2. Setup data directories ----
log "Creating data directories..."
mkdir -p "$HOME/.docfusion/storage"
mkdir -p "$HOME/.docfusion/temp"
mkdir -p "$HOME/.docfusion/logs"
mkdir -p "$HOME/.docfusion/plugins"
mkdir -p "$HOME/.docfusion/backups"
log "  ~/.docfusion/ initialized"

# ---- 3. Backend ----
log "Configuring backend..."
cd "$ROOT_DIR/backend"

# Copy default application-dev.yml if not exists
if [[ ! -f "src/main/resources/application-dev.yml" ]]; then
    cp src/main/resources/application.yml src/main/resources/application-dev.yml
    warn "  Created application-dev.yml from defaults — review settings"
fi

# Download Maven dependencies
log "  Downloading Maven dependencies..."
mvn dependency:go-offline -B -q
log "  Maven dependencies cached"

# ---- 4. Frontend ----
log "Configuring frontend..."
cd "$ROOT_DIR/frontend"

if [[ ! -d "node_modules" ]]; then
    log "  Installing npm dependencies..."
    npm install --legacy-peer-deps --no-audit --no-fund
    log "  npm dependencies installed"
else
    log "  node_modules exists, running npm ci..."
    npm ci --legacy-peer-deps --no-audit --no-fund
fi

# ---- 5. Git hooks ----
log "Setting up Git hooks..."
HOOKS_DIR="$ROOT_DIR/.githooks"
if [[ -d "$HOOKS_DIR" ]]; then
    git config core.hooksPath .githooks
    log "  Git hooks configured: .githooks/"
else
    warn "  No .githooks/ directory found — skipping"
fi

# ---- 6. .env file ----
if [[ ! -f "$ROOT_DIR/.env" ]]; then
    if [[ -f "$ROOT_DIR/.env.example" ]]; then
        cp "$ROOT_DIR/.env.example" "$ROOT_DIR/.env"
        log "  Created .env from .env.example — update secrets before production"
    fi
fi

# ---- 7. Summary ----
cd "$ROOT_DIR"
log ""
log "================================="
log "Setup complete!"
log "================================="
log ""
log "Quick start:"
log ""
log "  Start backend (dev):"
log "    cd backend && mvn spring-boot:run -Dspring-boot.run.profiles=dev"
log ""
log "  Start frontend (dev):"
log "    cd frontend && npm start"
log ""
log "  Start Electron app (dev):"
log "    cd frontend && npm run start:electron"
log ""
log "  Open in browser: http://localhost:4200"
log ""
