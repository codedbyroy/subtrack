import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { requireAuth } from "../auth/middleware";
import { sendEmail } from "../services/notifications";
import { scanUpcomingRenewals } from "../jobs/reminderWorker";

export async function reminderRoutes(app: FastifyInstance) {
  const db = new PrismaClient();
  app.addHook("onClose", async () => { await db.$disconnect(); });
  app.addHook("preHandler", requireAuth);
  const defaults = { reminderDays: [7, 3, 0], notifyEmail: true, notifySms: false };
  app.get("/reminders/preferences", async req => {
    try { return await db.user.findUniqueOrThrow({ where: { id: req.userId }, select: { reminderDays: true, notifyEmail: true, notifySms: true } }); }
    catch (error) { if ((error as { code?: string }).code === "P2022") return defaults; throw error; }
  });
  app.patch("/reminders/preferences", async (req, reply) => {
    const body = req.body as Record<string, unknown> | null;
    if (!body || Object.keys(body).some(k => !["reminderDays", "notifyEmail", "notifySms"].includes(k)) || (body.reminderDays !== undefined && (!Array.isArray(body.reminderDays) || body.reminderDays.some(d => ![7, 3, 0].includes(d)))) || (body.notifyEmail !== undefined && typeof body.notifyEmail !== "boolean") || (body.notifySms !== undefined && typeof body.notifySms !== "boolean")) return reply.code(400).send({ error: "Invalid preferences" });
    try { return await db.user.update({ where: { id: req.userId }, data: body, select: { reminderDays: true, notifyEmail: true, notifySms: true } }); }
    catch (error) { if ((error as { code?: string }).code === "P2022") return reply.code(503).send({ error: "Reminder preferences require a database migration" }); throw error; }
  });
  app.post("/reminders/test", async req => {
    const user = await db.user.findUniqueOrThrow({ where: { id: req.userId }, select: { email: true } });
    const channel = await sendEmail(user.email, "SubTrack sample reminder", "Your SubTrack email reminders are working.");
    return { ok: true, channel };
  });
  app.get("/reminders/logs", async req => db.reminderLog.findMany({ where: { recurringItem: { userId: req.userId } }, orderBy: { sentAt: "desc" } }));
  app.post("/reminders/scan", async req => scanUpcomingRenewals(db, new Date(), req.userId));
}
