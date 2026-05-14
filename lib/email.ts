import nodemailer from "nodemailer";

interface SendOptions {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
}

let cachedTransporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !port || !user || !pass) {
    return null;
  }
  if (cachedTransporter) return cachedTransporter;
  cachedTransporter = nodemailer.createTransport({
    host,
    port: Number(port),
    secure: Number(port) === 465,
    auth: { user, pass },
  });
  return cachedTransporter;
}

export async function sendEmail(opts: SendOptions): Promise<{ ok: boolean; reason?: string }> {
  const t = getTransporter();
  if (!t) {
    // No SMTP configured — graceful no-op so the app works in dev / before SMTP is set up
    console.log(
      `[email skipped — no SMTP] to=${Array.isArray(opts.to) ? opts.to.join(",") : opts.to} subject="${opts.subject}"`
    );
    return { ok: false, reason: "smtp-not-configured" };
  }
  const from = process.env.SMTP_FROM || process.env.SMTP_USER!;
  try {
    await t.sendMail({
      from,
      to: Array.isArray(opts.to) ? opts.to.join(",") : opts.to,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
    });
    return { ok: true };
  } catch (e) {
    console.error("Email send failed:", e);
    return { ok: false, reason: e instanceof Error ? e.message : String(e) };
  }
}

/** Recipients for immediate installer field-report alerts. */
export function getImmediateRecipients(): string[] {
  return (process.env.NOTIFY_IMMEDIATE_TO ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Recipients for the weekly Monday digest. */
export function getDigestRecipients(): string[] {
  return (process.env.NOTIFY_DIGEST_TO ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
