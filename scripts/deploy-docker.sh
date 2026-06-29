#!/usr/bin/env bash
# ============================================================
# DocFusion Enterprise - Docker Deployment
# ============================================================
# Usage:
#   ./scripts/deploy-docker.sh [command]
#
# Commands:
#   up        Start all services (default)
#   down      Stop all services
#   restart   Restart all services
#   logs      Tail logs
#   ps        Show service status
#   update    Pull latest images and recreate
#   clean     Remove volumes and reset data
# ============================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

COMPOSE_FILE="docker-compose.yml"
COMPOSE_PROJECT="docfusion"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[DOCKER]${NC} $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()  { echo -e "${RED}[ERROR]${NC} $*" >&2; }

check_docker() {
    command -v docker >/dev/null 2>&1 || { err "Docker not found"; exit 1; }
    command -v docker-compose >/dev/null 2>&1 || command -v docker >/dev/null 2>&1 || {
        err "docker-compose not found"; exit 1;
    }
}

# Determine docker compose command
DOCKER_COMPOSE="docker compose"
if ! docker compose version >/dev/null 2>&1; then
    DOCKER_COMPOSE="docker-compose"
fi

check_docker

CMD="${1:-up}"

case "$CMD" in
    up)
        log "Starting services..."
        $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" up -d --build
        log "Services started"
        $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" ps
        ;;

    down)
        log "Stopping services..."
        $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" down
        log "Services stopped"
        ;;

    restart)
        log "Restarting services..."
        $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" restart
        log "Services restarted"
        ;;

    logs)
        shift
        $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" logs -f "$@"
        ;;

    ps)
        $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" ps
        ;;

    update)
        log "Pulling latest images..."
        $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" pull
        log "Recreating services..."
        $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" up -d --build
        log "Update complete"
        ;;

    clean)
        warn "This will remove ALL Docker volumes for DocFusion!"
        warn "Data in postgres-data and docfusion-data will be LOST."
        read -rp "Are you sure? (y/N) " confirm
        if [[ "$confirm" == "y" || "$confirm" == "Y" ]]; then
            log "Stopping and removing containers with volumes..."
            $DOCKER_COMPOSE -f "$COMPOSE_FILE" -p "$COMPOSE_PROJECT" down -v
            log "Clean complete"
        else
            log "Aborted"
        fi
        ;;

    *)
        err "Unknown command: $CMD"
        echo "Usage: $0 [up|down|restart|logs|ps|update|clean]"
        exit 1
        ;;
esac
