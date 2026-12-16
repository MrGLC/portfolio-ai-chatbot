#!/bin/sh
# Builds the frontend image off the VPS, tags it with the commit and pushes it
# to the private registry. Needs `docker login ghcr.io` (token with write:packages).
# PUSH=0 builds without pushing.
set -eu
cd "$(dirname "$0")/.."

[ -z "$(git status --porcelain)" ] || { echo "uncommitted changes: the image would not match its commit tag" >&2; exit 1; }
sha=$(git rev-parse HEAD)
image="${FRONTEND_IMAGE:-ghcr.io/mrglc/portfolio-ai-chatbot-frontend}:$sha"

docker build --build-arg GIT_COMMIT="$sha" -f frontend/Dockerfile.prod -t "$image" frontend
[ "${PUSH:-1}" = 0 ] || docker push "$image"
echo "$image"
