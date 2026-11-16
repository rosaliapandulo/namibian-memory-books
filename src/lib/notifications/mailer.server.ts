// Server-only email sending. Nothing is sent until the business adds an email account in the project's
// Secrets: EMAIL_PROVIDER=resend, RESEND_API_KEY and EMAIL_FROM (an address on a domain verified with the
// provider). Without them every call returns { sent: false } and the order carries on, so a missing email
// setup never blocks an order. Add another provider by adding a branch in sendEmail.
import type { RenderedEmail } from "./templates";

export type SendResult = { sent: true } | { sent: false; reason: string };

export function emailConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return env["EMAIL_PROVIDER"] === "resend" && !!env["RESEND_API_KEY"] && !!env["EMAIL_FROM"];
}

export async function sendEmail(
  to: string,
  email: RenderedEmail,
  env: Record<string, string | undefined> = process.env,
): Promise<SendResult> {
  if (!emailConfigured(env)) return { sent: false, reason: "Email is not set up yet." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return { sent: false, reason: "The customer has no valid email address." };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env["RESEND_API_KEY"]}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env["EMAIL_FROM"],
        to: [to],
        subject: email.subject,
        text: email.text,
        html: email.html,
        ...(env["EMAIL_REPLY_TO"] ? { reply_to: env["EMAIL_REPLY_TO"] } : {}),
      }),
    });
    if (!res.ok) return { sent: false, reason: `The email service answered ${res.status}.` };
    return { sent: true };
  } catch {
    return { sent: false, reason: "The email service could not be reached." };
  }
}
