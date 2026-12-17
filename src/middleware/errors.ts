import { NextFunction, Request, Response } from "express";
export function notFound(_req: Request, res: Response) { res.status(404).json({ error: "Route not found" }); }
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
 const status = err?.name === "ZodError" ? 400 : Number(err?.status) || 500;
 if (status >= 500) console.error("API_ERROR", err?.message || "Unknown error");
 res.status(status).json({ error: status >= 500 ? "Internal server error" : (err.message || "Invalid request"), ...(status === 400 ? { details: err.issues } : {}) });
}
