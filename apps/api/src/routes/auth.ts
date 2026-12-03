import { randomBytes } from "node:crypto";
import { FastifyInstance, FastifyReply } from "fastify";
import { PrismaClient } from "@prisma/client";
import Redis from "ioredis";
import { hashPassword, verifyPassword } from "../auth/password";
import { signAccessToken, verifyToken } from "../auth/jwt";
import { requireAuth } from "../auth/middleware";
import { RefreshStore } from "../auth/refreshStore";
import { getRedisUrl } from "../lib/redisUrl";
import { sendEmail } from "../services/notifications";

export async function authRoutes(app: FastifyInstance) {
  const db = new PrismaClient();
  const redis = new Redis(getRedisUrl(), { lazyConnect: true });
  const store = new RefreshStore(db, redis);
  app.addHook("onClose", async () => { await db.$disconnect(); redis.disconnect(); });
  const cookie = (reply: FastifyReply, token: string) => reply.setCookie("refreshToken", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "strict", path: "/auth", maxAge: 604800 });
  const credentials = (body: unknown) => {
    if (!body || typeof body !== "object") return null;
    const { email, password } = body as Record<string, unknown>;
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof password !== "string" || password.length < 8 || password.length > 1024) return null;
    return { email: email.toLowerCase(), password };
  };
  app.post("/auth/demo", async (_req, reply) => {
    const passwordHash = await hashPassword(randomBytes(32).toString("hex"));
    const user = await db.user.upsert({ where: { email: "demo@subtrack.in" }, update: {}, create: { email: "demo@subtrack.in", passwordHash } });
    await db.$transaction(async tx => {
      // Serialize concurrent demo seeding for this user.
      await tx.user.update({ where: { id: user.id }, data: { email: user.email } });
      if (await tx.recurringItem.count({ where: { userId: user.id } })) return;
      const now = Date.now();
      const day = 86400000;
      await tx.recurringItem.createMany({ data: [
        { userId: user.id, name: "Netflix", category: "Entertainment", type: "SUBSCRIPTION", billingCycle: "MONTHLY", amount: 649, splitCount: 4, lastUsedAt: new Date(now - 35 * day), nextDueAt: new Date(now + 4 * day) },
        { userId: user.id, name: "Swiggy One", category: "Food", type: "SUBSCRIPTION", billingCycle: "MONTHLY", amount: 149, nextDueAt: new Date(now + 8 * day) },
        { userId: user.id, name: "Jio 299 Prepaid", category: "Mobile", type: "MOBILE_RECHARGE", billingCycle: "CUSTOM_DAYS", customDays: 28, amount: 299, nextDueAt: new Date(now + 12 * day) },
        { userId: user.id, name: "Airtel Wi-Fi", category: "Internet", type: "BILL", billingCycle: "MONTHLY", amount: 799, nextDueAt: new Date(now + 15 * day) },
        { userId: user.id, name: "BESCOM Electricity", category: "Utilities", type: "BILL", billingCycle: "MONTHLY", amount: 1450, nextDueAt: new Date(now + 20 * day) },
      ] });
    });
    cookie(reply, await store.issue(user.id));
    return { accessToken: signAccessToken(user.id) };
  });
  app.post("/auth/register", async (req, reply) => {
    const input = credentials(req.body);
    if (!input) return reply.code(400).send({ error: "Invalid credentials" });
    try {
      const user = await db.user.create({ data: { email: input.email, passwordHash: await hashPassword(input.password) } });
      void sendEmail(user.email, "Welcome to SubTrack — Email Alerts Active", "Your SubTrack account is ready! Email reminders are enabled for 7 days before, 3 days before, and on the due date. You can turn them off anytime in Alerts.").catch(() => {});
      cookie(reply, await store.issue(user.id));
      return reply.code(201).send({ accessToken: signAccessToken(user.id) });
    } catch (error: any) { if (error.code === "P2002") return reply.code(409).send({ error: "Email already registered" }); throw error; }
  });
  app.post("/auth/login", async (req, reply) => {
    const input = credentials(req.body);
    if (!input) return reply.code(400).send({ error: "Invalid credentials" });
    const user = await db.user.findUnique({ where: { email: input.email } });
    if (!user || !await verifyPassword(input.password, user.passwordHash)) return reply.code(401).send({ error: "Invalid credentials" });
    if (user.notifyEmail !== false) {
      void sendEmail(user.email, "SubTrack — Email Alerts Active", "You're signed in! Email reminders are active for 7 days before, 3 days before, and on the due date. You can turn them off anytime in Alerts.").catch(() => {});
    }
    cookie(reply, await store.issue(user.id));
    return { accessToken: signAccessToken(user.id) };
  });
  app.post("/auth/refresh", async (req, reply) => {
    const token = req.cookies.refreshToken;
    const next = token && await store.rotate(token);
    if (!next) { reply.clearCookie("refreshToken", { path: "/auth" }); return reply.code(401).send({ error: "Unauthorized" }); }
    cookie(reply, next);
    return { accessToken: signAccessToken(verifyToken(next, "refresh").sub) };
  });
  app.post("/auth/logout", async (req, reply) => {
    if (req.cookies.refreshToken) await store.revoke(req.cookies.refreshToken);
    reply.clearCookie("refreshToken", { path: "/auth" });
    return reply.code(204).send();
  });
  app.get("/auth/me", { preHandler: requireAuth }, async (req, reply) => {
    const user = await db.user.findUnique({ where: { id: req.userId }, select: { id: true, email: true, createdAt: true } });
    return user ?? reply.code(401).send({ error: "Unauthorized" });
  });
}
