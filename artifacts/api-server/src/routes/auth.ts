import {
  GetCurrentAuthUserResponse,
  LoginAdminBody,
  LoginAdminResponse,
  LogoutAdminResponse,
  type AuthUser,
} from "@workspace/api-zod";
import { Router, type IRouter, type Request, type Response } from "express";
import { timingSafeEqual } from "node:crypto";
import {
  clearSession,
  createSession,
  getSessionId,
  SESSION_COOKIE,
  SESSION_TTL,
} from "../lib/auth";

const router: IRouter = Router();
const MAX_LOGIN_ATTEMPTS = 8;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_PASSWORD_BYTES = 256;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(req: Request): boolean {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || "unknown";
  let attempt = loginAttempts.get(key);

  if (!attempt || attempt.resetAt <= now) {
    attempt = { count: 0, resetAt: now + LOGIN_WINDOW_MS };
    loginAttempts.set(key, attempt);
  }

  attempt.count += 1;

  if (loginAttempts.size > 10_000) {
    for (const [address, entry] of loginAttempts) {
      if (entry.resetAt <= now) loginAttempts.delete(address);
    }
  }

  return attempt.count > MAX_LOGIN_ATTEMPTS;
}

function clearLoginAttempts(req: Request): void {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  loginAttempts.delete(key);
}

function constantTimePasswordMatch(candidate: string, expected: string): boolean {
  const candidateBuffer = Buffer.from(candidate, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  const candidatePadded = Buffer.alloc(MAX_PASSWORD_BYTES);
  const expectedPadded = Buffer.alloc(MAX_PASSWORD_BYTES);

  candidateBuffer.copy(candidatePadded, 0, 0, MAX_PASSWORD_BYTES);
  expectedBuffer.copy(expectedPadded, 0, 0, MAX_PASSWORD_BYTES);

  const sameBytes = timingSafeEqual(candidatePadded, expectedPadded);
  return sameBytes && candidateBuffer.length === expectedBuffer.length;
}

function setSessionCookie(res: Response, sid: string): void {
  res.cookie(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

router.get("/auth/user", (req: Request, res: Response) => {
  res.json(GetCurrentAuthUserResponse.parse({
    user: req.isAuthenticated() ? req.user : null,
  }));
});

router.post("/auth/login", async (req: Request, res: Response): Promise<void> => {
  if (isRateLimited(req)) {
    res.status(429).json({ error: "Too many sign-in attempts. Wait a while and try again." });
    return;
  }

  const parsed = LoginAdminBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid email address and password." });
    return;
  }

  const adminEmail = process.env.PORTFOLIO_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.PORTFOLIO_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 12 || Buffer.byteLength(adminPassword, "utf8") > MAX_PASSWORD_BYTES) {
    res.status(503).json({ error: "Dashboard sign-in is not configured yet." });
    return;
  }

  const emailMatches = parsed.data.email.trim().toLowerCase() === adminEmail;
  const passwordMatches = constantTimePasswordMatch(parsed.data.password, adminPassword);
  if (!emailMatches || !passwordMatches) {
    res.status(401).json({ error: "Email or password is incorrect." });
    return;
  }

  clearLoginAttempts(req);
  const user: AuthUser = {
    id: "portfolio-owner",
    email: adminEmail,
    firstName: "Portfolio",
    lastName: "Owner",
    profileImageUrl: null,
  };
  const sid = await createSession({ user, authMethod: "password" });
  setSessionCookie(res, sid);
  res.json(LoginAdminResponse.parse({ user }));
});

router.post("/auth/logout", async (req: Request, res: Response): Promise<void> => {
  await clearSession(res, getSessionId(req));
  res.json(LogoutAdminResponse.parse({ signedOut: true }));
});

export default router;
