import { PrismaClient } from "@prisma/client";
import { createReminderQueue, scheduleDailyReminders } from "./jobs/reminderQueue";
import { createReminderWorker } from "./jobs/reminderWorker";

const db = new PrismaClient();
const queue = createReminderQueue();
const worker = createReminderWorker(db);
scheduleDailyReminders(queue).catch(error => { console.error(error); process.exitCode = 1; });
async function shutdown() { await worker.close(); await queue.close(); await db.$disconnect(); }
process.once("SIGTERM", () => { void shutdown(); });
process.once("SIGINT", () => { void shutdown(); });
