export type SpendItem = { amount: { toString(): string } | number; splitCount: number; billingCycle: "MONTHLY" | "YEARLY" | "CUSTOM_DAYS"; customDays: number | null; lastUsedAt: Date | null; createdAt: Date };
export const userShareAmount = (item: Pick<SpendItem, "amount" | "splitCount">) => Number(item.amount) / Math.max(1, item.splitCount);
const monthly = (item: SpendItem) => Number(item.amount) * (item.billingCycle === "YEARLY" ? 1 / 12 : item.billingCycle === "CUSTOM_DAYS" ? 365 / 12 / (item.customDays || 1) : 1);
const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
export function calculateInsights(items: SpendItem[], now = new Date()) {
  let monthlyTotal = 0, splitSavings = 0, wastedSpend = 0;
  for (const item of items) {
    const full = monthly(item), share = full / Math.max(1, item.splitCount);
    monthlyTotal += share;
    splitSavings += full - share;
    if (now.getTime() - (item.lastUsedAt ?? item.createdAt).getTime() >= 30 * 86400000) wastedSpend += share;
  }
  wastedSpend = round(wastedSpend);
  return { monthlyTotal: round(monthlyTotal), splitSavings: round(splitSavings), wastedSpend, insight: `You wasted ₹${wastedSpend.toFixed(2)} on unused items this month.` };
}
export function advanceDueDate(date: Date, cycle: SpendItem["billingCycle"], customDays: number | null): Date {
  const next = new Date(date);
  if (cycle === "CUSTOM_DAYS") {
    if (!Number.isInteger(customDays) || !customDays || customDays < 1) throw new Error("Invalid custom days");
    next.setUTCDate(next.getUTCDate() + customDays);
  } else {
    const day = next.getUTCDate();
    next.setUTCDate(1);
    next.setUTCMonth(next.getUTCMonth() + (cycle === "YEARLY" ? 12 : 1));
    const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
    next.setUTCDate(Math.min(day, lastDay));
  }
  return next;
}
