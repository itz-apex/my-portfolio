#!/bin/sh
set -eu

case "${npm_config_user_agent:-}" in
  pnpm/*)
    # pnpm has already installed the full workspace; avoid recursive setup.
    exit 0
    ;;
  npm/*)
    echo "Pterodactyl npm bootstrap detected; skipping the nested pnpm build to avoid memory exhaustion."
    echo "Set BOT_JS_FILE=scripts/pterodactyl-start.cjs or START_BASH_FILE=scripts/pterodactyl-start.sh to build and start after npm exits."
    exit 0
    ;;
  *)
    echo "Unsupported package manager. Use pnpm to install this workspace." >&2
    exit 1
    ;;
esac
