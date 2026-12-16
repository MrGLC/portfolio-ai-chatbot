#!/bin/sh
# Runs on the VPS, in a clone at the commit to deploy: pulls the image that
# scripts/build-image.sh pushed for HEAD (never builds here) and fails if the
# site does not answer with that commit. Needs `docker login ghcr.io` (read:packages).
#   SITE_DOMAIN=example.com scripts/deploy.sh
set -eu
cd "$(dirname "$0")/.."

: "${SITE_DOMAIN:?set SITE_DOMAIN to the public domain, without www}"
GIT_COMMIT=$(git rev-parse HEAD)
export GIT_COMMIT

compose="docker compose -f docker-compose.prod.yml -f docker-compose.caddy.yml"
$compose pull frontend caddy
$compose up -d --no-build --no-deps frontend caddy
scripts/check-version.sh "https://$SITE_DOMAIN/version"
