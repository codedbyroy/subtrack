export function buildUpiDeepLink({ pa, pn, am, tn }: { pa: string; pn: string; am: number | string; tn: string }): string {
  const params = new URLSearchParams({ pa, pn, am: String(am), tn, cu: "INR" });
  return `upi://pay?${params}`;
}

export interface SmsProvider { send(to: string, message: string): Promise<void> }
export const demoSmsProvider: SmsProvider = {
  async send(to, message) { console.log(`[SMS] to=${to} ${message}`); },
};

export async function sendEmail(to: string, subject: string, text: string): Promise<"resend" | "console"> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[Email] to=${to} subject=${subject} ${text}`);
    return "console";
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL ?? "SubTrack <onboarding@resend.dev>", to: [to], subject, text }),
  });
  if (!response.ok) throw new Error(`Resend failed: ${response.status} ${await response.text()}`);
  return "resend";
}
