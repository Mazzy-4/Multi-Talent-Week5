import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
export interface AuthRequest extends Request { user?: { userId: string; workspaceId: string; role: string } }
export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
 const h = req.headers.authorization;
 if (!h?.startsWith("Bearer ")) return res.status(401).json({ error: "Missing bearer token" });
 try { const secret = process.env.JWT_SECRET; if (!secret || secret.length < 32) throw new Error(); req.user = jwt.verify(h.slice(7), secret) as AuthRequest["user"]; next(); }
 catch { return res.status(401).json({ error: "Invalid or expired token" }); }
}
