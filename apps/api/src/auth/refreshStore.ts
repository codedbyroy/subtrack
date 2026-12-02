import { createHash, randomUUID } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";
import type Redis from "ioredis";
import { signRefreshToken, verifyToken } from "./jwt";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const expires = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
export class RefreshStore {
  constructor(private db: PrismaClient, private redis: Redis) {}
  async issue(userId: string) {
    const familyId = randomUUID();
    const token = signRefreshToken(userId, familyId);
    await this.db.refreshToken.create({ data: { tokenHash: hash(token), userId, familyId, expiresAt: expires() } });
    return token;
  }
  async rotate(token: string): Promise<string | null> {
    let claims;
    try { claims = verifyToken(token, "refresh"); } catch { return null; }
    const familyId = claims.familyId!;
    const result = await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${familyId}))`;
      const row = await tx.refreshToken.findUnique({ where: { tokenHash: hash(token) } });
      if (!row || row.userId !== claims.sub || row.familyId !== familyId || row.expiresAt <= new Date()) return null;
      if (row.revokedAt) {
        await tx.refreshToken.updateMany({ where: { familyId }, data: { revokedAt: new Date() } });
        return "reuse";
      }
      await tx.refreshToken.update({ where: { id: row.id }, data: { revokedAt: new Date() } });
      const next = signRefreshToken(row.userId, familyId);
      await tx.refreshToken.create({ data: { tokenHash: hash(next), userId: row.userId, familyId, expiresAt: expires() } });
      return next;
    });
    if (result === "reuse") {
      await this.redis.set(`revoked-family:${familyId}`, "1", "EX", 604800);
      return null;
    }
    return result;
  }
  async revoke(token: string) {
    let claims;
    try { claims = verifyToken(token, "refresh"); } catch { return; }
    await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${claims.familyId!}))`;
      await tx.refreshToken.updateMany({ where: { familyId: claims.familyId!, userId: claims.sub }, data: { revokedAt: new Date() } });
    });
    await this.redis.set(`revoked-family:${claims.familyId}`, "1", "EX", 604800);
  }
}
