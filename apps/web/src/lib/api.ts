export type ItemType = "SUBSCRIPTION" | "BILL" | "MOBILE_RECHARGE";
export type Item = { id: string; name: string; category: string; type: ItemType; billingCycle: "MONTHLY" | "YEARLY" | "CUSTOM_DAYS"; customDays: number | null; amount: string | number; currency: string; splitCount: number; nextDueAt: string; lastUsedAt: string | null; createdAt: string; userShareAmount: number };
export type Insights = { monthlyTotal: number; wastedSpend: number; splitSavings: number };
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? sessionStorage.getItem("accessToken") : null;
  const response = await fetch(`${API_URL}${path}`, { ...options, credentials: "include", headers: { ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || `Request failed (${response.status})`); }
  return response.status === 204 ? undefined as T : response.json();
}
export const demoItems = (): Item[] => {
  const now = Date.now(), day = 86400000;
  return ([ ["Netflix", "Entertainment", "SUBSCRIPTION", 649, 4, 4], ["Swiggy One", "Food", "SUBSCRIPTION", 149, 1, 8], ["Jio 299 Prepaid", "Mobile", "MOBILE_RECHARGE", 299, 1, 12], ["Airtel Wi-Fi", "Internet", "BILL", 799, 1, 15], ["BESCOM Electricity", "Utilities", "BILL", 1450, 1, 20] ] as const).map(([name, category, type, amount, splitCount, due], i) => ({ id: `demo-${i}`, name, category, type, amount, splitCount, currency: "INR", billingCycle: i === 2 ? "CUSTOM_DAYS" : "MONTHLY", customDays: i === 2 ? 28 : null, nextDueAt: new Date(now + due * day).toISOString(), lastUsedAt: i === 0 ? new Date(now - 35 * day).toISOString() : null, createdAt: new Date(now).toISOString(), userShareAmount: amount / splitCount }));
};
