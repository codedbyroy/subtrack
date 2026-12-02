import { FastifyInstance, FastifyReply } from "fastify";
import { PrismaClient } from "@prisma/client";
import Redis from "ioredis";
import { hashPassword, verifyPassword } from "../auth/password";
import { signAccessToken, verifyToken } from "../auth/jwt";
import { requireAuth } from "../auth/middleware";
import { RefreshStore } from "../auth/refreshStore";

export async function authRoutes(app: FastifyInstance) {
  const db = new PrismaClient();
  const redis = new Redis(process.env.REDIS_URL ?? "redis://127.0.0.1:6379", { lazyConnect: true });
  const store = new RefreshStore(db, redis);
  app.addHook("onClose", async () => { await db.$disconnect(); redis.disconnect(); });
  const cookie = (reply: FastifyReply, token: string) => reply.setCookie("refreshToken", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/auth", maxAge: 604800 });
  const credentials = (body: unknown) => {
    if (!body || typeof body !== "object") return null;
    const { email, password } = body as Record<string, unknown>;
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof password !== "string" || password.length < 8 || password.length > 1024) return null;
    return { email: email.toLowerCase(), password };
  };
  app.post("/auth/register", async (req, reply) => {
    const input = credentials(req.body);
    if (!input) return reply.code(400).send({ error: "Invalid credentials" });
    try {
      const user = await db.user.create({ data: { email: input.email, passwordHash: await hashPassword(input.password) } });
      cookie(reply, await store.issue(user.id));
      return reply.code(201).send({ accessToken: signAccessToken(user.id) });
    } catch (error: any) { if (error.code === "P2002") return reply.code(409).send({ error: "Email already registered" }); throw error; }
  });
  app.post("/auth/login", async (req, reply) => {
    const input = credentials(req.body);
    if (!input) return reply.code(400).send({ error: "Invalid credentials" });
    const user = await db.user.findUnique({ where: { email: input.email } });
    if (!user || !await verifyPassword(input.password, user.passwordHash)) return reply.code(401).send({ error: "Invalid credentials" });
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
