#!/usr/bin/env bash
# ============================================================
# DocFusion Enterprise - Cross-Platform Electron Build
# ============================================================
# Usage:
#   ./scripts/build-electron.sh [platform]
#
# Platforms:
#   mac     - macOS (DMG + ZIP)
#   win     - Windows (NSIS installer + portable)
#   linux   - Linux (AppImage + deb + rpm)
#   all     - All platforms (default)
#
# Requires: node 22+, npm, electron-builder
# For Linux builds: libgtk-3-dev libwebkit2gtk-4.1-dev
# For Windows builds: wine (on non-Windows hosts)
# ============================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR/frontend"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[ELECTRON]${NC} $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()  { echo -e "${RED}[ERROR]${NC} $*" >&2; }

# Platform detection
HOST_OS="$(uname -s)"
case "$HOST_OS" in
    Darwin*)  HOST_OS="mac"   ;;
    Linux*)   HOST_OS="linux" ;;
    MINGW*|MSYS*|CYGWIN*) HOST_OS="win" ;;
    *)        err "Unsupported host OS: $HOST_OS"; exit 1 ;;
esac

log "Host platform: $HOST_OS"

# Resolve target platform
TARGET="${1:-all}"

case "$TARGET" in
    mac|darwin|macos)
        targets=("mac")
        ;;
    win|windows)
        targets=("win")
        if [[ "$HOST_OS" != "win" ]]; then
            warn "Cross-compiling Windows from $HOST_OS requires wine"
        fi
        ;;
    linux)
        targets=("linux")
        if [[ "$HOST_OS" != "linux" ]]; then
            err "Linux builds must be performed on Linux"
            exit 1
        fi
        ;;
    all)
        targets=("mac" "win" "linux")
        if [[ "$HOST_OS" != "linux" ]]; then
            warn "Linux builds skipped (not on Linux host)"
            targets=("${targets[@]/linux}")
        fi
        ;;
    *)
        err "Unknown platform: $TARGET"
        echo "Usage: $0 [mac|win|linux|all]"
        exit 1
        ;;
esac

# Build Angular app for Electron
log "Building Angular app for Electron..."
npm run build:electron -- --stats-json=false

# Package for each target
for platform in "${targets[@]}"; do
    if [[ -z "$platform" ]]; then continue; fi
    log "Packaging for $platform..."
    npm run "electron:build:$platform"
done

log "Electron packages complete!"
log "Output: frontend/release/"
ls -lh release/ 2>/dev/null || true

# Show file sizes
if command -v du &>/dev/null; then
    log "Package sizes:"
    find release/ -type f \( -name '*.dmg' -o -name '*.exe' -o -name '*.AppImage' -o -name '*.deb' -o -name '*.rpm' -o -name '*.zip' \) \
        -exec du -h {} \; 2>/dev/null | sort -hr || true
fi
