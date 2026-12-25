import { defineConfig } from "drizzle-kit";
import { isAbsolute, resolve } from "node:path";
import { dirname, fileURLToPath } from "node:url";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const configuredPath = process.env.SQLITE_DB_PATH?.trim();
const databasePath = configuredPath
  ? isAbsolute(configuredPath)
    ? configuredPath
    : resolve(workspaceRoot, configuredPath)
  : resolve(workspaceRoot, "data/aegis.sqlite");

export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: databasePath,
  },
});
