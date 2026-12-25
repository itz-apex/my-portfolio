import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { authMiddleware } from "./middlewares/authMiddleware";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.set("trust proxy", 1);
app.use(cors({ credentials: true, origin: true }));
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(authMiddleware);

app.use("/api", router);

// Pterodactyl runs one Node process for the website and API. Replit provides
// BASE_PATH for its separately routed API artifact, so only standalone hosts
// serve the sibling Vite build here.
const frontendDir = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../aegis-portfolio/dist/public",
);
const frontendIndex = resolve(frontendDir, "index.html");

if (!process.env.BASE_PATH && existsSync(frontendIndex)) {
  app.use(express.static(frontendDir));
  app.get("/{*path}", (req, res, next) => {
    if (req.path === "/api" || req.path.startsWith("/api/")) {
      next();
      return;
    }
    res.sendFile(frontendIndex, (error) => {
      if (error) next(error);
    });
  });
}

export default app;
