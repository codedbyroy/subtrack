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
  for (const days of [1, 3, 7]) assert.equal(reminderWindow(new Date(Date.UTC(2026, 11, 3 + days)), now), days);
  assert.equal(reminderWindow(new Date("2026-12-05T00:00:00Z"), now), null);
});

test("email falls back to console without a key", async () => {
  const key = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try { assert.equal(await sendEmail("demo@example.com", "Reminder", "Due soon"), "console"); }
  finally { if (key !== undefined) process.env.RESEND_API_KEY = key; }
});
