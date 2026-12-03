import nodemailer from "nodemailer";

export function buildUpiDeepLink({ pa, pn, am, tn }: { pa: string; pn: string; am: number | string; tn: string }): string {
  const params = new URLSearchParams({ pa, pn, am: String(am), tn, cu: "INR" });
  return `upi://pay?${params}`;
}

export interface SmsProvider { send(to: string, message: string): Promise<void> }
export const demoSmsProvider: SmsProvider = {
  async send(to, message) { console.log(`[SMS] to=${to} ${message}`); },
};

export async function sendEmail(to: string, subject: string, text: string): Promise<"resend" | "smtp" | "console"> {
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL ?? "SubTrack <onboarding@resend.dev>", to: [to], subject, text }),
    });
    if (!response.ok) throw new Error(`Resend failed: ${response.status} ${await response.text()}`);
    return "resend";
  }
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT ?? 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST ?? "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM ?? `SubTrack <${smtpUser}>`,
      to,
      subject,
      text,
    });
    return "smtp";
  }
  console.log(`[Email] to=${to} subject=${subject} ${text}`);
  return "console";
}
