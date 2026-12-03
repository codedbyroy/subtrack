import { FastifyInstance } from "fastify";
import { PrismaClient, Prisma } from "@prisma/client";
import { requireAuth } from "../auth/middleware";
import { categorize } from "../services/categorizer";
import { advanceDueDate, calculateInsights, userShareAmount } from "../services/insights";
import { scanUpcomingRenewals } from "../jobs/reminderWorker";

const types = ["SUBSCRIPTION", "BILL", "MOBILE_RECHARGE"] as const;
const cycles = ["MONTHLY", "YEARLY", "CUSTOM_DAYS"] as const;
type Input = { name: string; category: string; type: typeof types[number]; billingCycle: typeof cycles[number]; customDays: number | null; amount: number; currency: string; nextDueAt: Date; splitCount: number; lastUsedAt: Date | null };
function validate(body: unknown, existing?: Input): Input | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const data = body as Record<string, unknown>;
  const allowed = ["name", "category", "type", "billingCycle", "customDays", "amount", "currency", "nextDueAt", "splitCount", "lastUsedAt"];
  if (Object.keys(data).some(key => !allowed.includes(key))) return null;
  const merged = { ...existing, ...data };
  const date = (value: unknown) => typeof value === "string" || value instanceof Date ? new Date(value) : new Date(NaN);
  const nextDueAt = date(merged.nextDueAt);
  const lastUsedAt = merged.lastUsedAt == null ? null : date(merged.lastUsedAt);
  if (typeof merged.name !== "string" || !merged.name.trim() || typeof merged.category !== "string" || !merged.category.trim() || !types.includes(merged.type as Input["type"]) || !cycles.includes(merged.billingCycle as Input["billingCycle"]) || typeof merged.amount !== "number" || !Number.isFinite(merged.amount) || merged.amount < 0 || merged.amount > 9999999999.99 || typeof merged.currency !== "string" || !/^[A-Z]{3}$/.test(merged.currency) || !Number.isInteger(merged.splitCount) || (merged.splitCount as number) < 1 || (merged.splitCount as number) > 2147483647 || !Number.isFinite(nextDueAt.getTime()) || (lastUsedAt && !Number.isFinite(lastUsedAt.getTime())) || (merged.billingCycle === "CUSTOM_DAYS" && (!Number.isInteger(merged.customDays) || (merged.customDays as number) < 1 || (merged.customDays as number) > 2147483647))) return null;
  return { name: merged.name.trim(), category: merged.category.trim(), type: merged.type as Input["type"], billingCycle: merged.billingCycle as Input["billingCycle"], customDays: merged.billingCycle === "CUSTOM_DAYS" ? merged.customDays as number : null, amount: merged.amount, currency: merged.currency, nextDueAt, splitCount: merged.splitCount as number, lastUsedAt };
}

export async function itemRoutes(app: FastifyInstance) {
  const db = new PrismaClient();
  app.addHook("onClose", async () => { await db.$disconnect(); });
  app.addHook("preHandler", requireAuth);
  app.get("/items", async req => (await db.recurringItem.findMany({ where: { userId: req.userId }, orderBy: { nextDueAt: "asc" } })).map(item => ({ ...item, userShareAmount: userShareAmount(item) })));
  app.get("/items/insights", async req => calculateInsights(await db.recurringItem.findMany({ where: { userId: req.userId } })));
  app.post("/items", async (req, reply) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) return reply.code(400).send({ error: "Invalid item" });
    const body = req.body as Record<string, unknown>;
    if (typeof body.name !== "string" || !body.name.trim()) return reply.code(400).send({ error: "Invalid item" });
    const classification = body.category === undefined || body.type === undefined ? await categorize(body.name) : undefined;
    const data = validate({ currency: "INR", splitCount: 1, lastUsedAt: null, billingCycle: "MONTHLY", ...classification, ...body });
    if (!data) return reply.code(400).send({ error: "Invalid item" });
    const item = await db.recurringItem.create({ data: { ...data, userId: req.userId } });
    void scanUpcomingRenewals(db, new Date(), req.userId).catch(() => {});
    return reply.code(201).send({ ...item, userShareAmount: userShareAmount(item) });
  });
  app.patch<{ Params: { id: string } }>("/items/:id", async (req, reply) => {
    const item = await db.recurringItem.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!item) return reply.code(404).send({ error: "Item not found" });
    const data = validate(req.body, { ...item, amount: Number(item.amount) });
    if (!data) return reply.code(400).send({ error: "Invalid item" });
    const result = await db.recurringItem.updateMany({ where: { id: item.id, userId: req.userId }, data });
    if (!result.count) return reply.code(404).send({ error: "Item not found" });
    return { ...item, ...data, userShareAmount: userShareAmount(data) };
  });
  app.delete<{ Params: { id: string } }>("/items/:id", async (req, reply) => {
    const result = await db.recurringItem.deleteMany({ where: { id: req.params.id, userId: req.userId } });
    return result.count ? reply.code(204).send() : reply.code(404).send({ error: "Item not found" });
  });
  app.post<{ Params: { id: string } }>("/items/:id/mark-paid", async (req, reply) => {
    const item = await db.recurringItem.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!item) return reply.code(404).send({ error: "Item not found" });
    const paidAt = new Date();
    try {
      const updated = await db.$transaction(async tx => {
        const result = await tx.recurringItem.updateMany({ where: { id: item.id, userId: req.userId, nextDueAt: item.nextDueAt }, data: { nextDueAt: advanceDueDate(item.nextDueAt, item.billingCycle, item.customDays), lastUsedAt: paidAt } });
        if (!result.count) return null;
        await tx.paymentLog.create({ data: { recurringItemId: item.id, amount: item.amount, paidAt } });
        return tx.recurringItem.findUniqueOrThrow({ where: { id: item.id } });
      });
      if (!updated) return reply.code(409).send({ error: "Item changed; retry" });
      return { ...updated, userShareAmount: userShareAmount(updated) };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return reply.code(404).send({ error: "Item not found" });
      throw error;
    }
  });
}
