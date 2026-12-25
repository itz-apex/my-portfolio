import type { NextFunction, Request, Response } from "express";

export function isPortfolioAdmin(email: string | null | undefined): boolean {
  const allowedEmail = process.env.PORTFOLIO_ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(allowedEmail && email?.trim().toLowerCase() === allowedEmail);
}

export function adminOnly(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Sign-in required" });
    return;
  }
  if (!isPortfolioAdmin(req.user?.email)) {
    res.status(403).json({ error: "This account cannot edit the portfolio" });
    return;
  }
  next();
}
