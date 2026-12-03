import { Queue } from "bullmq";
import { getRedisUrl } from "../lib/redisUrl";

export const connection = { url: getRedisUrl() };
export function createReminderQueue() {
  return new Queue("renewal-reminders", { connection, defaultJobOptions: { attempts: 3, backoff: { type: "exponential", delay: 1000 } } });
}
export async function scheduleDailyReminders(queue: Queue) {
  await queue.add("scan", {}, { repeat: { pattern: "0 0 * * *" }, jobId: "daily-scan" });
}
