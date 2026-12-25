#!/bin/sh
set -eu

api_dist="artifacts/api-server/dist"
web_index="artifacts/aegis-portfolio/dist/public/index.html"

if [ ! -s "$api_dist/index.mjs" ] || [ ! -s "$api_dist/thread-stream-worker.mjs" ]; then
  echo "The API production bundle is incomplete (thread-stream worker missing)." >&2
  echo "Run the panel install command again and wait for 'Host install and production builds completed successfully.'" >&2
  exit 1
fi

if [ ! -s "$web_index" ]; then
  echo "The portfolio website production build is missing." >&2
  echo "Run the panel install command again and wait for 'Host install and production builds completed successfully.'" >&2
  exit 1
fi

export NODE_ENV="${NODE_ENV:-production}"
export PORT="${PORT:-${SERVER_PORT:-5000}}"
if [ -f .env ]; then
  exec node --env-file=.env --enable-source-maps "$api_dist/index.mjs"
fi
exec node --enable-source-maps "$api_dist/index.mjs"
