#!/bin/sh
set -eu

# Leave room for the panel, npm's lifecycle process, and native build tools
# inside small Pterodactyl memory limits.
NODE_OPTIONS=--max-old-space-size=96 corepack pnpm install \
  --frozen-lockfile \
  --prod=false \
  --filter @workspace/api-server... \
  --filter @workspace/aegis-portfolio... \
  --network-concurrency=1 \
  --child-concurrency=1 \
  --reporter=append-only

NODE_OPTIONS=--max-old-space-size=96 \
  corepack pnpm --filter @workspace/api-server run build

NODE_ENV=production \
  PORT="${PORT:-${SERVER_PORT:-5000}}" \
  NODE_OPTIONS=--max-old-space-size=160 \
  BASE_PATH="/" \
  corepack pnpm --filter @workspace/aegis-portfolio run build

echo "Host install and production builds completed successfully."
