#!/bin/sh
# Fails unless the commit published at <url> (the site's /version) is HEAD.
#   scripts/check-version.sh https://example.com/version
set -eu
want=$(git -C "$(dirname "$0")/.." rev-parse HEAD)
got=$(curl -fsS --retry 10 --retry-delay 3 --retry-all-errors "$1")
[ "$got" = "$want" ] || { echo "published commit '$got' is not HEAD '$want'" >&2; exit 1; }
echo "published commit matches HEAD ($want)"
