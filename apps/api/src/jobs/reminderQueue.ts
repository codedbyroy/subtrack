import { Queue } from "bullmq";

export const connection = { url: process.env.REDIS_URL ?? "redis://127.0.0.1:6379" };
export function createReminderQueue() {
  return new Queue("renewal-reminders", { connection, defaultJobOptions: { attempts: 3, backoff: { type: "exponential", delay: 1000 } } });
}
export async function scheduleDailyReminders(queue: Queue) {
  await queue.add("scan", {}, { repeat: { pattern: "0 0 * * *" }, jobId: "daily-scan" });
}
