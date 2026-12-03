import { test } from "node:test";
import assert from "node:assert/strict";
import { buildUpiDeepLink, sendEmail } from "../src/services/notifications";
import { reminderWindow } from "../src/jobs/reminderWorker";

test("UPI link encodes payment details", () => {
  const url = new URL(buildUpiDeepLink({ pa: "merchant@upi", pn: "A & B", am: 12.5, tn: "Phone bill" }));
  assert.equal(url.protocol, "upi:");
  assert.equal(url.host, "pay");
  assert.equal(url.searchParams.get("pn"), "A & B");
  assert.equal(url.searchParams.get("am"), "12.5");
});

test("matches calendar windows in UTC", () => {
  const now = new Date("2026-12-03T23:00:00Z");
  for (const days of [0, 3, 7]) assert.equal(reminderWindow(new Date(Date.UTC(2026, 11, 3 + days)), now), days);
  assert.equal(reminderWindow(new Date("2026-12-05T00:00:00Z"), now), null);
});

test("email falls back to console without a key", async () => {
  const key = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try { assert.equal(await sendEmail("demo@example.com", "Reminder", "Due soon"), "console"); }
  finally { if (key !== undefined) process.env.RESEND_API_KEY = key; }
});

test("repeated scans do not send duplicate reminders", async () => {
  const { scanUpcomingRenewals } = await import("../src/jobs/reminderWorker");
  const { Prisma } = await import("@prisma/client");
  let created = false;
  let sent = 0;
  const db = {
    recurringItem: { findMany: async () => [{ id: "item", nextDueAt: new Date("2026-12-03T00:00:00Z"), name: "Bill", currency: "INR", amount: 10, user: { email: "test@example.com" } }] },
    reminderLog: {
      create: async () => { if (created) throw new Prisma.PrismaClientKnownRequestError("duplicate", { code: "P2002", clientVersion: "test" }); created = true; return { id: "log" }; },
      update: async () => { sent++; },
    },
  };
  const key = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    assert.equal((await scanUpcomingRenewals(db as never, new Date("2026-12-03T00:00:00Z"))).sent, 1);
    assert.equal((await scanUpcomingRenewals(db as never, new Date("2026-12-03T00:00:00Z"))).sent, 0);
    assert.equal(sent, 1);
  } finally { if (key !== undefined) process.env.RESEND_API_KEY = key; }
});
