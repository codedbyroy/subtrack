export type Classification = {
  category: string;
  type: "SUBSCRIPTION" | "BILL" | "MOBILE_RECHARGE";
  billingCycle: "MONTHLY" | "YEARLY" | "CUSTOM_DAYS";
  customDays?: number;
};

export function fallbackCategorize(name: string): Classification {
  const value = name.toLowerCase();
  if (/netflix|spotify/.test(value)) return { category: "OTT", type: "SUBSCRIPTION", billingCycle: "MONTHLY" };
  if (/swiggy|zomato/.test(value)) return { category: "Food & Delivery", type: "SUBSCRIPTION", billingCycle: "MONTHLY" };
  if (/jio|airtel/.test(value)) return { category: "Telecom", type: "MOBILE_RECHARGE", billingCycle: "MONTHLY" };
  if (/electricity|wi[ -]?fi|rent/.test(value)) return { category: "Utilities & Bills", type: "BILL", billingCycle: "MONTHLY" };
  return { category: "Other", type: "SUBSCRIPTION", billingCycle: "MONTHLY" };
}

export async function categorize(name: string): Promise<Classification> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fallbackCategorize(name);
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: `Classify this recurring expense: ${JSON.stringify(name)}` }] }], generationConfig: {
        responseMimeType: "application/json", responseSchema: { type: "OBJECT", properties: {
          category: { type: "STRING" }, type: { type: "STRING", enum: ["SUBSCRIPTION", "BILL", "MOBILE_RECHARGE"] },
          billingCycle: { type: "STRING", enum: ["MONTHLY", "YEARLY", "CUSTOM_DAYS"] }, customDays: { type: "INTEGER" }
        }, required: ["category", "type", "billingCycle"] }
      } }), signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error("Gemini request failed");
    const data = await response.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const result = JSON.parse(data.candidates?.[0]?.content?.parts?.[0]?.text ?? "null");
    if (!result || typeof result.category !== "string" || !result.category.trim() || !["SUBSCRIPTION", "BILL", "MOBILE_RECHARGE"].includes(result.type) || !["MONTHLY", "YEARLY", "CUSTOM_DAYS"].includes(result.billingCycle) || (result.billingCycle === "CUSTOM_DAYS" && (!Number.isInteger(result.customDays) || result.customDays < 1))) throw new Error("Invalid classification");
    return { category: result.category, type: result.type, billingCycle: result.billingCycle, ...(result.billingCycle === "CUSTOM_DAYS" ? { customDays: result.customDays } : {}) };
  } catch { return fallbackCategorize(name); }
}
