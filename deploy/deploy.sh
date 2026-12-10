#!/usr/bin/env bash
# Runs on the same EC2 server as Jenkins (called from the Jenkinsfile "Deploy" stage).
# Usage: bash deploy/deploy.sh <frontend-image> <backend-image> <backend-env-file>
#
# If the new version fails to start or fails its health check, the previous
# containers are restored automatically, so a bad build does not take the app down.
set -euo pipefail

FRONTEND_IMG="$1"
BACKEND_IMG="$2"
SOURCE_ENV="$3"

NAMES=(gp-server gp-client)
SWITCHED=0   # becomes 1 once the new version is verified

# Normalise "KEY = value" to "KEY=value": `docker --env-file` rejects spaces around "=".
# The cleaned copy is temporary and removed on exit; secrets never go into git or an image.
CLEAN_ENV="$(mktemp)"
sed -E 's/^([A-Za-z_][A-Za-z0-9_]*)[[:space:]]*=[[:space:]]*/\1=/; s/[[:space:]]+$//' "$SOURCE_ENV" \
  | grep -E '^[A-Za-z_][A-Za-z0-9_]*=' > "$CLEAN_ENV"

on_exit() {
  local rc=$?
  rm -f "$CLEAN_ENV"
  if [ "$rc" -ne 0 ] && [ "$SWITCHED" -eq 0 ]; then
    echo "==> Deployment failed (exit $rc). Rolling back to the previous version"
    for n in "${NAMES[@]}"; do
      docker logs --tail 30 "$n" 2>&1 || true
      docker rm -f "$n" >/dev/null 2>&1 || true
      if docker inspect "$n-old" >/dev/null 2>&1; then
        docker rename "$n-old" "$n"
        docker start "$n" >/dev/null
        echo "Restored $n"
      fi
    done
  fi
  exit "$rc"
}
trap on_exit EXIT

echo "==> Stopping current containers (kept as *-old for rollback)"
for n in "${NAMES[@]}"; do
  docker rm -f "$n-old" >/dev/null 2>&1 || true
  if docker inspect "$n" >/dev/null 2>&1; then
    docker stop "$n" >/dev/null
    docker rename "$n" "$n-old"
  fi
done

echo "==> Starting backend (port 4000)"
docker run -d \
  --name gp-server \
  --restart unless-stopped \
  -p 4000:4000 \
  --env-file "$CLEAN_ENV" \
  -e PORT=4000 \
  -v gp-uploads:/app/uploads \
  "$BACKEND_IMG"

echo "==> Starting frontend (port 80)"
docker run -d \
  --name gp-client \
  --restart unless-stopped \
  -p 80:80 \
  "$FRONTEND_IMG"

echo "==> Verifying deployment"
check() {  # name url min_code max_code
  local name="$1" url="$2" min="$3" max="$4" code="000"
  for _ in $(seq 1 15); do
    code=$(curl -s -o /dev/null -w '%{http_code}' "$url" || true)
    if [ "$code" -ge "$min" ] && [ "$code" -le "$max" ]; then
      echo "OK   $name -> HTTP $code"
      return 0
    fi
    sleep 2
  done
  echo "FAIL $name -> HTTP $code ($url)"
  return 1
}

check frontend http://localhost:80/ 200 299
# Backend has no public health route: any 2xx-4xx answer (e.g. 401 on /auth/me) proves it is up.
check backend  http://localhost:4000/api/v1/auth/me 200 499

# New version is healthy: drop the old containers.
SWITCHED=1
for n in "${NAMES[@]}"; do docker rm -f "$n-old" >/dev/null 2>&1 || true; done
docker ps --filter name=gp- --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'
docker image prune -f >/dev/null
echo "==> Deployment successful"
