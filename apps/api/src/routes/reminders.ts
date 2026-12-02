import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { requireAuth } from "../auth/middleware";
import { scanUpcomingRenewals } from "../jobs/reminderWorker";

export async function reminderRoutes(app: FastifyInstance) {
  const db = new PrismaClient();
  app.addHook("onClose", async () => { await db.$disconnect(); });
  app.addHook("preHandler", requireAuth);
  app.get("/reminders/logs", async req => db.reminderLog.findMany({ where: { recurringItem: { userId: req.userId } }, orderBy: { sentAt: "desc" } }));
  app.post("/reminders/scan", async req => scanUpcomingRenewals(db, new Date(), req.userId));
}
