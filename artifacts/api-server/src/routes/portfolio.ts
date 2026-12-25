import {
  GetAdminAccessResponse,
  GetPortfolioResponse,
  UpdatePortfolioBody,
  UpdatePortfolioResponse,
} from "@workspace/api-zod";
import { db, portfolioContentTable } from "@workspace/db";
import {
  defaultPortfolioContent,
  portfolioContentSchema,
  type PortfolioContent,
} from "@workspace/portfolio-content";
import { eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { removeReplacedMediaFiles } from "../lib/localMedia";
import { adminOnly, isPortfolioAdmin } from "../middlewares/adminOnly";

const router: IRouter = Router();
const listeners = new Set<Response>();
const singletonId = "main";
const publicLinkBase = "https://portfolio.invalid";
const safePublicProtocols = new Set(["https:", "http:", "mailto:", "tel:"]);

async function ensurePortfolioContent() {
  await db.insert(portfolioContentTable)
    .values({ id: singletonId, content: defaultPortfolioContent })
    .onConflictDoNothing({ target: portfolioContentTable.id });
  const [row] = await db.select().from(portfolioContentTable)
    .where(eq(portfolioContentTable.id, singletonId));
  if (!row) throw new Error("Portfolio content could not be initialized");
  const parsedContent = portfolioContentSchema.safeParse(row.content);
  if (parsedContent.success && parsedContent.data.brand.name === "Aegis") {
    const content = replaceBrandMentions(parsedContent.data, "Aegis", "Aegis Studio");
    const updatedAt = new Date();
    await db.update(portfolioContentTable)
      .set({ content, updatedAt })
      .where(eq(portfolioContentTable.id, singletonId));
    notifyListeners(updatedAt.toISOString());
    return { ...row, content, updatedAt };
  }
  return row;
}

function hasSafePublicLinks(value: unknown): boolean {
  if (typeof value === "string") return !/^\s*(javascript|data|vbscript):/i.test(value);
  if (Array.isArray(value)) return value.every(hasSafePublicLinks);
  if (typeof value !== "object" || value === null) return true;

  for (const [key, field] of Object.entries(value)) {
    if (["href", "url", "imageUrl", "backgroundImageUrl", "profileImageUrl", "faviconUrl"].includes(key)) {
      if (typeof field !== "string") return false;
      if (!field) continue;
      const link = field.trim();
      if (/^(javascript|data|vbscript):/i.test(link)) return false;
      if (link.startsWith("//") || link.startsWith("\\\\")) return false;
      try {
        const url = new URL(link, publicLinkBase);
        if (!safePublicProtocols.has(url.protocol)) return false;
        if (url.origin === publicLinkBase) {
          let pathname: string;
          try {
            pathname = decodeURIComponent(url.pathname);
          } catch {
            return false;
          }
          if (/^\/manage(?:\/|$)/i.test(pathname)) return false;
        }
      } catch {
        return false;
      }
    }
    if (!hasSafePublicLinks(field)) return false;
  }
  return true;
}

function mentionsPrivateEditorRoute(value: unknown): boolean {
  if (typeof value === "string") return /\/manage(?:\/|$|[?#])/i.test(value);
  if (Array.isArray(value)) return value.some(mentionsPrivateEditorRoute);
  if (typeof value !== "object" || value === null) return false;
  return Object.values(value).some(mentionsPrivateEditorRoute);
}

function replaceBrandMentions(
  content: PortfolioContent,
  previousName: string,
  nextName: string,
): PortfolioContent {
  if (!previousName || previousName.toLowerCase() === nextName.toLowerCase()) return content;
  const escaped = previousName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matcher = new RegExp(escaped, "gi");
  const skipKeys = new Set(["id", "href", "url", "imageUrl", "backgroundImageUrl", "profileImageUrl", "faviconUrl"]);

  const replace = (value: unknown, key = ""): unknown => {
    if (typeof value === "string") return skipKeys.has(key) ? value : value.replace(matcher, nextName);
    if (Array.isArray(value)) return value.map((item) => replace(item));
    if (typeof value !== "object" || value === null) return value;
    return Object.fromEntries(Object.entries(value).map(([childKey, child]) => [
      childKey,
      replace(child, childKey),
    ]));
  };
  return replace(content) as PortfolioContent;
}

function notifyListeners(updatedAt: string) {
  const message = `data: ${JSON.stringify({ type: "portfolio-updated", updatedAt })}\n\n`;
  for (const response of listeners) {
    if (response.writableEnded || response.destroyed) {
      listeners.delete(response);
      continue;
    }
    response.write(message);
  }
}

router.get("/portfolio", async (_req: Request, res: Response) => {
  const row = await ensurePortfolioContent();
  res.json(GetPortfolioResponse.parse({
    content: row.content,
    updatedAt: row.updatedAt.toISOString(),
  }));
});

router.get("/portfolio/events", async (_req: Request, res: Response) => {
  await ensurePortfolioContent();
  res.status(200);
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  res.write(`data: ${JSON.stringify({ type: "connected" })}\n\n`);
  listeners.add(res);

  const heartbeat = setInterval(() => res.write(": keepalive\n\n"), 25_000);
  res.on("close", () => {
    clearInterval(heartbeat);
    listeners.delete(res);
  });
});

router.get("/admin/access", (req: Request, res: Response) => {
  res.json(GetAdminAccessResponse.parse({
    canEdit: req.isAuthenticated() && isPortfolioAdmin(req.user?.email),
  }));
});

router.put("/portfolio", adminOnly, async (req: Request, res: Response) => {
  const requestBody = req.body as {
    content?: unknown;
    data?: { content?: unknown };
  } | null;
  const normalizedBody = requestBody?.content !== undefined
    ? requestBody
    : requestBody?.data?.content !== undefined
      ? requestBody.data
      : { content: req.body };
  const parsed = UpdatePortfolioBody.safeParse(normalizedBody);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => ({
      path: issue.path.map(String).join(".") || "request",
      message: issue.message,
    }));
    req.log.warn({ issues }, "Rejected malformed portfolio update");
    res.status(400).json({
      error: `The portfolio content is incomplete or invalid: ${issues.map(({ path, message }) => `${path} — ${message}`).join("; ")}`,
    });
    return;
  }
  const validated = portfolioContentSchema.safeParse(parsed.data.content);
  if (!validated.success) {
    const issues = validated.error.issues.map((issue) => ({
      path: issue.path.map(String).join(".") || "content",
      message: issue.message,
    }));
    req.log.warn({ issues }, "Rejected invalid portfolio content");
    res.status(400).json({
      error: `Check these fields before saving: ${issues.map(({ path, message }) => `${path} — ${message}`).join("; ")}`,
    });
    return;
  }
  if (!hasSafePublicLinks(parsed.data.content)) {
    res.status(400).json({ error: "Check the URLs in your portfolio before saving." });
    return;
  }
  if (mentionsPrivateEditorRoute(validated.data)) {
    res.status(400).json({ error: "Public content cannot contain the private editor route" });
    return;
  }

  const previous = await ensurePortfolioContent();
  const content = replaceBrandMentions(
    validated.data,
    previous.content.brand.name,
    validated.data.brand.name,
  );
  const updatedAt = new Date();
  const [row] = await db.insert(portfolioContentTable)
    .values({ id: singletonId, content, updatedAt })
    .onConflictDoUpdate({
      target: portfolioContentTable.id,
      set: { content, updatedAt },
    })
    .returning();

  const mediaCleanupFailures = await removeReplacedMediaFiles(previous.content, content);
  for (const filename of mediaCleanupFailures) {
    req.log.warn({ filename }, "Could not remove replaced portfolio media file");
  }

  const response = UpdatePortfolioResponse.parse({
    content: row.content,
    updatedAt: row.updatedAt.toISOString(),
  });
  notifyListeners(updatedAt.toISOString());
  res.json(response);
});

export default router;
