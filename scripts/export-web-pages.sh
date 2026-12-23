#!/usr/bin/env bash
# Production web export for GitHub Pages project hosting.
# Usage: bash scripts/export-web-pages.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export EXPO_BASE_URL="${EXPO_BASE_URL:-/move_habibi}"

npx expo export -p web

# GitHub Pages serves 404.html for unknown paths; copy the SPA shell so /en and
# deep links hydrate instead of showing GitHub's 404 page.
cp dist/index.html dist/404.html
touch dist/.nojekyll
