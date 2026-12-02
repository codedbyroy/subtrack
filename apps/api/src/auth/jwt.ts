import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

function secret(): string {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  return value;
}
export type Claims = { sub: string; type: "access" | "refresh"; familyId?: string; jti: string };
function sign(sub: string, type: Claims["type"], familyId?: string): string {
  return jwt.sign({ type, ...(familyId ? { familyId } : {}) }, secret(), { algorithm: "HS256", subject: sub, jwtid: randomUUID(), expiresIn: type === "access" ? "15m" : "7d" });
}
export const signAccessToken = (userId: string) => sign(userId, "access");
export const signRefreshToken = (userId: string, familyId: string) => sign(userId, "refresh", familyId);
export function verifyToken(token: string, type: Claims["type"]): Claims {
  const payload = jwt.verify(token, secret(), { algorithms: ["HS256"] });
  if (typeof payload === "string" || payload.type !== type || typeof payload.sub !== "string" || typeof payload.jti !== "string" || (type === "refresh" && typeof payload.familyId !== "string")) throw new Error("Invalid token");
  return payload as Claims;
}
