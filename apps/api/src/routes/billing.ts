import { createHash } from "node:crypto";
import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import Stripe from "stripe";
import { requireAuth } from "../auth/middleware";

type BillingEvent = { id: string; type: string; data: { object: { metadata?: Record<string, string> | null; client_reference_id?: string | null } } };

export async function handleBillingEvent(db: PrismaClient, event: BillingEvent) {
  const existing = await db.webhookEvent.findUnique({ where: { stripeEventId: event.id } });
  if (existing?.status === "PROCESSED") return { received: true, duplicate: true };
  try {
    const processed = await db.$transaction(async tx => {
      await tx.webhookEvent.upsert({ where: { stripeEventId: event.id }, create: { stripeEventId: event.id, idempotencyKey: event.id }, update: {} });
      // This update locks the event row until the plan and status commit together.
      const claim = await tx.webhookEvent.updateMany({ where: { stripeEventId: event.id, status: { not: "PROCESSED" } }, data: { status: "PROCESSING" } });
      if (!claim.count) return false;
      if (event.type === "checkout.session.completed" || event.type === "customer.subscription.deleted") {
        const userId = event.data.object.metadata?.userId ?? event.data.object.client_reference_id;
        if (!userId) throw new Error("Missing userId in Stripe event");
        await tx.user.update({ where: { id: userId }, data: { plan: event.type === "checkout.session.completed" ? "PRO" : "FREE" } });
      }
      await tx.webhookEvent.update({ where: { stripeEventId: event.id }, data: { status: "PROCESSED" } });
      return true;
    });
    return processed ? { received: true } : { received: true, duplicate: true };
  } catch (error) {
    // Do not overwrite a successful concurrent delivery.
    await db.webhookEvent.upsert({ where: { stripeEventId: event.id }, create: { stripeEventId: event.id, idempotencyKey: event.id, status: "FAILED" }, update: {} });
    await db.webhookEvent.updateMany({ where: { stripeEventId: event.id, status: { not: "PROCESSED" } }, data: { status: "FAILED" } });
    throw error;
  }
}

export async function billingRoutes(app: FastifyInstance) {
  const db = new PrismaClient();
  app.addHook("onClose", async () => { await db.$disconnect(); });
  app.post("/billing/checkout", { preHandler: requireAuth }, async (req, reply) => {
    const { idempotencyKey } = (req.body ?? {}) as { idempotencyKey?: unknown };
    if (typeof idempotencyKey !== "string" || !idempotencyKey.trim() || idempotencyKey.length > 200) return reply.code(400).send({ error: "idempotencyKey is required" });
    const key = createHash("sha256").update(`${req.userId}:${idempotencyKey}`).digest("hex");
    if (!process.env.STRIPE_SECRET_KEY) return { url: `https://checkout.stripe.com/mock/${key}` };
    if (!process.env.STRIPE_SECRET_KEY.startsWith("sk_test_")) return reply.code(500).send({ error: "Stripe test key required" });
    if (!process.env.STRIPE_PRICE_ID || !process.env.APP_URL) return reply.code(500).send({ error: "STRIPE_PRICE_ID and APP_URL are required" });
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({ mode: "subscription", line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }], success_url: `${process.env.APP_URL}/billing?success=true`, cancel_url: `${process.env.APP_URL}/billing?canceled=true`, client_reference_id: req.userId, metadata: { userId: req.userId }, subscription_data: { metadata: { userId: req.userId } } }, { idempotencyKey: key });
    return { url: session.url };
  });
  await app.register(async webhookApp => {
    webhookApp.removeContentTypeParser("application/json");
    webhookApp.addContentTypeParser("application/json", { parseAs: "buffer" }, (_req, body, done) => done(null, body));
    webhookApp.post("/billing/webhook", async (req, reply) => {
      let event: BillingEvent;
      try {
        const body = req.body as Buffer;
        if (process.env.STRIPE_WEBHOOK_SECRET) {
          const signature = req.headers["stripe-signature"];
          if (typeof signature !== "string") throw new Error("Missing Stripe signature");
          event = Stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET) as unknown as BillingEvent;
        } else {
          if (process.env.NODE_ENV === "production") return reply.code(500).send({ error: "Webhook secret required" });
          event = JSON.parse(body.toString());
        }
        if (!event?.id || typeof event.id !== "string" || typeof event.type !== "string" || !event.data?.object) throw new Error("Invalid event");
      } catch { return reply.code(400).send({ error: "Invalid webhook" }); }
      return handleBillingEvent(db, event);
    });
  });
}
