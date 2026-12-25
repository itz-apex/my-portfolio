import { mkdirSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { drizzle, type RemoteCallback } from "drizzle-orm/sqlite-proxy";
import * as schema from "./schema";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../../");
const configuredPath = process.env.SQLITE_DB_PATH?.trim();
const databasePath = configuredPath
  ? isAbsolute(configuredPath)
    ? configuredPath
    : resolve(workspaceRoot, configuredPath)
  : resolve(workspaceRoot, "data/aegis.sqlite");

mkdirSync(dirname(databasePath), { recursive: true });

const sqlite = new DatabaseSync(databasePath);
sqlite.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");

const versionRow = sqlite.prepare("PRAGMA user_version").get() as
  | { user_version?: number | bigint }
  | undefined;
const schemaVersion = Number(versionRow?.user_version ?? 0);

if (schemaVersion > 1) {
  sqlite.close();
  throw new Error(`SQLite database schema ${schemaVersion} is newer than this app supports.`);
}

if (schemaVersion === 0) {
  sqlite.exec("BEGIN IMMEDIATE");
  try {
    sqlite.exec(`
      CREATE TABLE sessions (
        sid TEXT PRIMARY KEY NOT NULL,
        sess TEXT NOT NULL,
        expire INTEGER NOT NULL
      );
      CREATE INDEX IDX_session_expire ON sessions(expire);
      CREATE TABLE users (
        id TEXT PRIMARY KEY NOT NULL,
        email TEXT UNIQUE,
        first_name TEXT,
        last_name TEXT,
        profile_image_url TEXT,
        created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
        updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
      );
      CREATE TABLE portfolio_content (
        id TEXT PRIMARY KEY NOT NULL,
        content TEXT NOT NULL,
        updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
      );
      PRAGMA user_version = 1;
    `);
    sqlite.exec("COMMIT");
  } catch (error) {
    sqlite.exec("ROLLBACK");
    sqlite.close();
    throw error;
  }
}

const runSqliteQuery: RemoteCallback = async (query, params, method) => {
  const statement = sqlite.prepare(query);
  const boundValues = params as SQLInputValue[];

  if (method === "run") {
    statement.run(...boundValues);
    return { rows: [] };
  }

  if (method === "get") {
    const row = statement.get(...boundValues);
    return { rows: (row ? Object.values(row) : undefined) as unknown as any[] };
  }

  if (method === "values") {
    const rows = statement.all(...boundValues).map((row) => Object.values(row));
    return { rows };
  }

  const rows = statement.all(...boundValues).map((row) => Object.values(row));
  return { rows };
};

export const db = drizzle(runSqliteQuery, { schema });

export * from "./schema";
