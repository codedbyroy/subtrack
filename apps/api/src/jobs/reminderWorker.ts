import { PrismaClient, Prisma } from "@prisma/client";
import { Worker } from "bullmq";
import { connection } from "./reminderQueue";
import { sendEmail } from "../services/notifications";

const day = 86400000;
export function reminderWindow(due: Date, now: Date): number | null {
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dueDay = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  const days = (dueDay - start) / day;
  return [7, 3, 0].includes(days) ? days : null;
}

export async function scanUpcomingRenewals(db: PrismaClient, now = new Date(), userId?: string) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const items = await db.recurringItem.findMany({ where: { userId, nextDueAt: { gte: start, lt: new Date(start.getTime() + 8 * day) } }, include: { user: true } });
  let sent = 0;
  for (const item of items) {
    const windowDays = reminderWindow(item.nextDueAt, now);
    if (windowDays === null || !(item.user.reminderDays ?? [7, 3, 0]).includes(windowDays) || item.user.notifyEmail === false) continue;
    const key = { recurringItemId: item.id, dueAt: item.nextDueAt, windowDays };
    let log;
    try {
      log = await db.reminderLog.create({ data: { ...key, channel: "email", status: "pending" } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
      throw error;
    }
    try {
      const subject = windowDays === 0 ? `Reminder: ${item.name} is due today` : `Reminder: ${item.name} due in ${windowDays} days`;
      const channel = await sendEmail(item.user.email, subject, `${item.name} is due on ${item.nextDueAt.toISOString().slice(0, 10)}. Amount: ${item.currency} ${item.amount}.`);
      await db.reminderLog.update({ where: { id: log.id }, data: { status: "sent", channel, sentAt: new Date() } });
      sent++;
    } catch (error) {
      await db.reminderLog.delete({ where: { id: log.id } });
      throw error;
    }
  }
  return { sent };
}

export function createReminderWorker(db: PrismaClient) {
  const worker = new Worker("renewal-reminders", async () => scanUpcomingRenewals(db), { connection });
  worker.on("failed", async (job, error) => {
    if (!job || job.attemptsMade < (job.opts.attempts ?? 1)) return;
    console.error("Reminder scan exhausted retries", error);
    try {
      await db.reminderLog.create({ data: { channel: "worker", status: "FAILED", error: error.message } });
    } catch (logError) {
      console.error("Failed to persist reminder dead-letter", logError);
    }
  });
  return worker;
}
