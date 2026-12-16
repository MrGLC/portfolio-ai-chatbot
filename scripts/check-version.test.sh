#!/bin/sh
# Self-check for check-version.sh: passes on HEAD, fails on any other commit.
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT

git rev-parse HEAD > "$tmp"
./check-version.sh "file://$tmp" >/dev/null || { echo "FAIL: HEAD was rejected"; exit 1; }

echo 0000000000000000000000000000000000000000 > "$tmp"
if ./check-version.sh "file://$tmp" 2>/dev/null; then echo "FAIL: a different commit was accepted"; exit 1; fi

echo "ok check-version"
