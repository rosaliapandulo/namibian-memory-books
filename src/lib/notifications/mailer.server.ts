// Server-only email sending. Nothing is sent until the business adds an email account in the project's
// Secrets: EMAIL_PROVIDER=resend, RESEND_API_KEY and EMAIL_FROM (an address on a domain verified with the
// provider). Without them every call returns { sent: false } and the order carries on, so a missing email
// setup never blocks an order. Add another provider by adding a branch in sendEmail.
import { logServerError } from "@/lib/server-log";
import type { RenderedEmail } from "./templates";

export type SendResult = { sent: true } | { sent: false; reason: string };

export function emailConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return env["EMAIL_PROVIDER"] === "resend" && !!env["RESEND_API_KEY"] && !!env["EMAIL_FROM"];
}

export type SendOptions = { /** Shown in the server log, for example "order NMB-1042". */ context?: string; timeoutMs?: number };

const DEFAULT_TIMEOUT_MS = 8000;

export async function sendEmail(
  to: string,
  email: RenderedEmail,
  env: Record<string, string | undefined> = process.env,
  options: SendOptions = {},
): Promise<SendResult> {
  const where = options.context ?? "an email";
  const fail = (reason: string, detail: string): SendResult => {
    logServerError("email", new Error(`Email not sent for ${where}: ${detail}`));
    return { sent: false, reason };
  };
  if (!emailConfigured(env)) return fail("Email is not set up yet.", "EMAIL_PROVIDER, RESEND_API_KEY and EMAIL_FROM must all be set in the project secrets.");
  if (!/^[^s@]+@[^s@]+.[^s@]+$/.test(to)) return fail("The customer has no valid email address.", "the customer email address is missing or invalid.");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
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
    if (!res.ok) return fail(`The email service answered ${res.status}.`, `the email service answered ${res.status}.`);
    return { sent: true };
  } catch {
    return fail("The email service could not be reached.", "the email service did not answer in time or could not be reached.");
  }
}
