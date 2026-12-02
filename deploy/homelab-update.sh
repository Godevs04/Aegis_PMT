#!/usr/bin/env bash
# Update Aegis on the Kevin home-lab host (self-hosted runner or manual SSH).
#
# Usage (on Kevin, from the repo root):
#   bash deploy/homelab-update.sh
#
# Env overrides:
#   HOMELAB_DIR     — repo path (default: this repo's root when run from checkout)
#   AEGIS_HEALTH_URL — health check URL (default: http://127.0.0.1:8080/health)
#   AEGIS_HTTP_PORT  — host port mapped by docker compose (default: 8080)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
HOMELAB_DIR="${HOMELAB_DIR:-$ROOT_DIR}"
AEGIS_HEALTH_URL="${AEGIS_HEALTH_URL:-http://127.0.0.1:8080/health}"

cd "$HOMELAB_DIR"

if [ ! -f docker-compose.yml ]; then
  echo "docker-compose.yml not found in $HOMELAB_DIR" >&2
  exit 1
fi

if [ ! -f project-management-api/.env.production ]; then
  echo "Missing project-management-api/.env.production — copy from .env.production.example and fill secrets." >&2
  exit 1
fi

echo "==> Fetching origin/main"
git fetch origin main
git reset --hard origin/main

echo "==> Rebuilding stack"
docker compose up -d --build --remove-orphans

echo "==> Waiting for health: $AEGIS_HEALTH_URL"
ok=0
for i in $(seq 1 40); do
  if curl -fsS --max-time 5 "$AEGIS_HEALTH_URL" >/dev/null 2>&1; then
    ok=1
    break
  fi
  sleep 3
done

if [ "$ok" -ne 1 ]; then
  echo "Health check failed" >&2
  docker compose ps >&2 || true
  exit 1
fi

curl -fsS "$AEGIS_HEALTH_URL"
echo
echo "==> Deploy OK ($(git rev-parse --short HEAD))"
docker compose ps
