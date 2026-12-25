# Aegis Studio

A personal portfolio site with a private dashboard for editing portfolio content.

## Run & Operate

- `pnpm --filter @workspace/aegis-portfolio run dev` — run the Aegis portfolio website
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run host:install` — install the full workspace and build the API for a Node host
- `pnpm run host:start` — start the built API on the host-provided `PORT`
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- App data is stored in `data/aegis.sqlite` by default; set `SQLITE_DB_PATH` to choose a different SQLite file.
- The SQLite schema is initialized automatically on first API-server startup. Schema migrations are versioned with SQLite `user_version`.
- This setup does not import records from the former PostgreSQL database. A new SQLite database is seeded with the built-in default portfolio; recover customized legacy content from a PostgreSQL export/backup before treating it as migrated.
- Replit published-app storage is ephemeral: local SQLite data can be lost on restart, redeploy, or scale-out. Back up the database file before redeploying; SQLite is intended for a single server instance.
- Dashboard sign-in requires `PORTFOLIO_ADMIN_EMAIL` and `PORTFOLIO_ADMIN_PASSWORD`; the password must be at least 12 characters. On Replit, configure these as secrets. For Pterodactyl, configure them as server environment variables or put them in a private workspace-root `.env` file; the production start script loads that file if present. Panel environment variables take precedence. `.env` is Git-ignored and must never be committed or shared.

### External Node hosting

This repository uses pnpm workspaces and `workspace:*` dependencies. On Pterodactyl, use Corepack and set the panel's install command to `corepack pnpm run host:install` and startup command to `corepack pnpm run host:start`. Avoid wrapping these commands in `npm install`/`npm start` on small-memory servers: npm remains resident while its postinstall hook launches pnpm, which can push a 256 MiB container over its memory limit. The host install script installs only the API and website workspace dependency trees, serializes package work, and caps Node heaps (96 MiB for install/API, 160 MiB for Vite). It preserves the previous API bundle unless the replacement and Pino worker files build successfully; startup stops with a clear message if the API worker or website output is missing. The frontend imports only its used Lucide icons to reduce build memory. The API serves the built website and `/api` routes from the same port. On the Bot-Hosting panel shown in the setup, startup prints `http://fi8.bot-hosting.net:<SERVER_PORT>` when ready; set `PUBLIC_URL` to override the complete public URL (for example, if the provider gives you HTTPS or a custom domain). The API creates the local SQLite file automatically on first startup; set `SQLITE_DB_PATH` to move it outside the default `data/` directory. Protect and back up this file yourself. For dashboard login, set `PORTFOLIO_ADMIN_EMAIL` and `PORTFOLIO_ADMIN_PASSWORD` (minimum 12 characters) in Pterodactyl's server environment or in a private `.env` file in the project root; `host:start` loads the root `.env` if it exists. If using the file, create it beside `package.json`, not inside `artifacts/`. For other external Node hosts, use `corepack pnpm run host:install` and `corepack pnpm run host:start`.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: SQLite + Drizzle ORM; portfolio content is stored as a validated JSON document in the `portfolio_content` table.
- Dashboard sessions are stored in SQLite; uploaded image files use Replit Object Storage, with image paths saved in the portfolio content.
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
