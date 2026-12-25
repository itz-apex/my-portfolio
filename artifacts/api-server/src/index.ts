import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.NODE_ENV === "development") {
  const envFilePath = resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../../../.env",
  );

  if (existsSync(envFilePath)) {
    const fallbackPassword = process.env.PORTFOLIO_ADMIN_PASSWORD;
    delete process.env.PORTFOLIO_ADMIN_PASSWORD;
    try {
      process.loadEnvFile(envFilePath);
    } finally {
      if (!process.env.PORTFOLIO_ADMIN_PASSWORD && fallbackPassword) {
        process.env.PORTFOLIO_ADMIN_PASSWORD = fallbackPassword;
      }
    }
  }
}

const [{ default: app }, { logger }] = await Promise.all([
  import("./app"),
  import("./lib/logger"),
]);

const rawPort = process.env["PORT"] || process.env["SERVER_PORT"] || "5000";

const port = Number(rawPort);
const publicUrl = process.env.PUBLIC_URL?.trim()
  || (process.env.SERVER_PORT
    ? `http://${process.env.PUBLIC_HOST?.trim() || "fi8.bot-hosting.net"}:${process.env.SERVER_PORT}`
    : undefined);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  if (publicUrl) {
    logger.info({ port, websiteUrl: publicUrl }, `WEBSITE READY: ${publicUrl}`);
  } else {
    logger.info({ port }, "Server listening");
  }
});
