#!/bin/sh
set -eu

if ! command -v corepack >/dev/null 2>&1; then
  echo "Corepack is required. Use a Node image that includes Corepack." >&2
  exit 1
fi

echo "Installing dependencies and building outside npm's lifecycle to avoid exit 137."
corepack pnpm run host:install

exec corepack pnpm run host:start
