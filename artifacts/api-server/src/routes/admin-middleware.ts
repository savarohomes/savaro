import { type Request, type Response, type NextFunction } from "express";
import crypto from "crypto";

function signingSecret() {
  return process.env.ADMIN_PASSWORD ?? "savaro-admin-fallback-secret-2024";
}

export function verifyToken(token: string): string | null {
  const dot = token.lastIndexOf(".");
  if (dot === -1) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", signingSecret()).update(payload).digest("base64url");
  if (expected !== sig) return null;
  try {
    const { username, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!username || Date.now() > exp) return null;
    return username as string;
  } catch {
    return null;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token || !verifyToken(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}
