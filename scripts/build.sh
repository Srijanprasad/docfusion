#!/usr/bin/env bash
# ============================================================
# DocFusion Enterprise - Build Script
# ============================================================
# Usage:
#   ./scripts/build.sh [options]
#
# Options:
#   --backend          Build backend only
#   --frontend         Build frontend only
#   --electron         Build frontend + package Electron
#   --docker           Build Docker images
#   --all              Build everything (default)
#   --skip-tests       Skip tests during backend build
#   --release          Production release build
#   --help             Show this help
# ============================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[BUILD]${NC} $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()  { echo -e "${RED}[ERROR]${NC} $*" >&2; }

# Parse args
BUILD_BACKEND=false
BUILD_FRONTEND=false
BUILD_ELECTRON=false
BUILD_DOCKER=false
SKIP_TESTS=false
RELEASE=false

if [[ $# -eq 0 ]]; then
    BUILD_BACKEND=true
    BUILD_FRONTEND=true
fi

while [[ $# -gt 0 ]]; do
    case "$1" in
        --backend)   BUILD_BACKEND=true  ;;
        --frontend)  BUILD_FRONTEND=true ;;
        --electron)  BUILD_FRONTEND=true; BUILD_ELECTRON=true ;;
        --docker)    BUILD_DOCKER=true   ;;
        --all)       BUILD_BACKEND=true; BUILD_FRONTEND=true; BUILD_ELECTRON=true; BUILD_DOCKER=true ;;
        --skip-tests) SKIP_TESTS=true    ;;
        --release)   RELEASE=true        ;;
        --help)
            sed -n '2,14p' "$0"
            exit 0
            ;;
        *)
            err "Unknown option: $1"
            exit 1
            ;;
    esac
    shift
done

# ============================================================
# Pre-flight checks
# ============================================================
check_deps() {
    local missing=()
    command -v java    >/dev/null 2>&1 || missing+=("java (JDK 21+)")
    command -v mvn     >/dev/null 2>&1 || missing+=("mvn (Maven 3.9+)")
    command -v node    >/dev/null 2>&1 || missing+=("node (Node 22+)")
    command -v npm     >/dev/null 2>&1 || missing+=("npm")

    if [[ ${#missing[@]} -gt 0 ]]; then
        err "Missing dependencies:"
        for dep in "${missing[@]}"; do
            err "  - $dep"
        done
        exit 1
    fi
}

# ============================================================
# Backend build
# ============================================================
build_backend() {
    log "Building backend..."
    cd "$ROOT_DIR/backend"

    local mvn_args="clean package"
    if [[ "$SKIP_TESTS" == "true" ]]; then
        mvn_args="$mvn_args -DskipTests"
        warn "Tests skipped"
    fi
    if [[ "$RELEASE" == "true" ]]; then
        mvn_args="$mvn_args -Pproduction"
        log "Production profile activated"
    fi

    mvn $mvn_args -q
    local jar=$(find target -maxdepth 1 -name 'docfusion-*.jar' -type f | head -1)
    if [[ -n "$jar" ]]; then
        log "Backend built: $jar ($(du -h "$jar" | cut -f1))"
    fi
    cd "$ROOT_DIR"
}

# ============================================================
# Frontend build
# ============================================================
build_frontend() {
    log "Building frontend..."
    cd "$ROOT_DIR/frontend"

    if [[ ! -d "node_modules" ]]; then
        log "Installing dependencies (legacy peer deps)..."
        npm install --legacy-peer-deps --no-audit --no-fund
    fi

    local ng_args=""
    if [[ "$RELEASE" == "true" ]]; then
        ng_args="--configuration production"
    fi

    npx ng build $ng_args --stats-json=false
    log "Frontend built: dist/frontend/browser"
    cd "$ROOT_DIR"
}

# ============================================================
# Electron packaging
# ============================================================
package_electron() {
    log "Packaging Electron app..."
    cd "$ROOT_DIR/frontend"

    if [[ ! -d "dist/frontend/browser" ]]; then
        warn "Frontend not built yet — building first..."
        build_frontend
    fi

    npx electron-builder --publish=never
    log "Electron packages: release/"
    ls -lh release/ 2>/dev/null || true
    cd "$ROOT_DIR"
}

# ============================================================
# Docker images
# ============================================================
build_docker() {
    log "Building Docker images..."

    log "Building backend-runtime image..."
    docker build --target backend-runtime -t docfusion/backend:latest .

    log "Building nginx-runtime image..."
    docker build --target nginx-runtime -t docfusion/frontend:latest .

    log "Docker images built"
    docker images --filter "reference=docfusion/*" --format "table {{.Repository}}:{{.Tag}}"
}

# ============================================================
# Main
# ============================================================
echo -e "${GREEN}"
echo "  ____            _____            _   _ "
echo " |  _ \\  ___   __|_   _|__  _ __  | | | |___  ___ _ __ "
echo " | | | |/ _ \\ / _ \\| |/ _ \\| '_ \\ | | | / __|/ _ \\ '_ \\ "
echo " | |_| | (_) | (_) | | (_) | | | | | |_| \\__ \\  __/ | | |"
echo " |____/ \\___/ \\___/|_|\\___/|_| |_|  \\___/|___/\\___|_| |_|"
echo -e "${NC}"
log "DocFusion Enterprise Build"
log "========================="

check_deps

if [[ "$BUILD_BACKEND" == "true" ]]; then
    build_backend
fi

if [[ "$BUILD_FRONTEND" == "true" ]]; then
    build_frontend
fi

if [[ "$BUILD_ELECTRON" == "true" ]]; then
    package_electron
fi

if [[ "$BUILD_DOCKER" == "true" ]]; then
    build_docker
fi

log "Build complete!"
