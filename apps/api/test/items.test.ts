import { test } from "node:test";
import assert from "node:assert/strict";
import { fallbackCategorize } from "../src/services/categorizer";
import { advanceDueDate, calculateInsights, userShareAmount } from "../src/services/insights";

test("keyword categorization has deterministic defaults", () => {
  for (const [name, category, type] of [["Netflix", "OTT", "SUBSCRIPTION"], ["Spotify", "OTT", "SUBSCRIPTION"], ["Swiggy", "Food & Delivery", "SUBSCRIPTION"], ["Zomato", "Food & Delivery", "SUBSCRIPTION"], ["Jio", "Telecom", "MOBILE_RECHARGE"], ["Airtel", "Telecom", "MOBILE_RECHARGE"], ["Electricity", "Utilities & Bills", "BILL"], ["Wi-Fi", "Utilities & Bills", "BILL"], ["Rent", "Utilities & Bills", "BILL"]]) {
    assert.deepEqual(fallbackCategorize(name), { category, type, billingCycle: "MONTHLY" });
  }
  assert.equal(fallbackCategorize("Unknown").category, "Other");
});
test("split costs and advance billing dates", () => {
  assert.equal(userShareAmount({ amount: 1200, splitCount: 4 }), 300);
  assert.equal(advanceDueDate(new Date("2024-01-31T00:00:00Z"), "MONTHLY", null).toISOString(), "2024-02-29T00:00:00.000Z");
  assert.equal(advanceDueDate(new Date("2024-02-29T00:00:00Z"), "YEARLY", null).toISOString(), "2025-02-28T00:00:00.000Z");
  assert.equal(advanceDueDate(new Date("2024-01-31T00:00:00Z"), "CUSTOM_DAYS", 30).toISOString(), "2024-03-01T00:00:00.000Z");
});
test("monthly insights use share and only count items unused for 30 days", () => {
  const items = [{ amount: 1200, splitCount: 2, billingCycle: "YEARLY" as const, customDays: null, lastUsedAt: null, createdAt: new Date("2024-01-01") }, { amount: 300, splitCount: 3, billingCycle: "MONTHLY" as const, customDays: null, lastUsedAt: new Date("2024-03-25"), createdAt: new Date("2024-01-01") }];
  assert.deepEqual(calculateInsights(items, new Date("2024-04-01")), { monthlyTotal: 150, splitSavings: 250, wastedSpend: 50, insight: "You wasted ₹50.00 on unused items this month." });
});
