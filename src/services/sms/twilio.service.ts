import { env } from "../../config/env";
import { logger } from "../../config/logger";

export function isSmsConfigured(): boolean {
  return Boolean(
    env.TWILIO_ACCOUNT_SID &&
      env.TWILIO_AUTH_TOKEN &&
      env.TWILIO_FROM_NUMBER &&
      env.TWILIO_ACCOUNT_SID.startsWith("AC")
  );
}

export async function sendSms(to: string, body: string): Promise<boolean> {
  if (!isSmsConfigured()) {
    logger.info("SMS skipped (Twilio not configured)", { to: to.slice(0, 6) + "***" });
    return false;
  }

  const normalized = normalizePhone(to);
  if (!normalized) {
    logger.warn("Invalid phone number for SMS", { to });
    return false;
  }

  const sid = env.TWILIO_ACCOUNT_SID;
  const auth = Buffer.from(`${sid}:${env.TWILIO_AUTH_TOKEN}`).toString("base64");
  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      To: normalized,
      From: env.TWILIO_FROM_NUMBER,
      Body: body.slice(0, 1500)
    })
  });

  if (!response.ok) {
    const err = await response.text();
    logger.error("Twilio SMS failed", { status: response.status, err: err.slice(0, 200) });
    return false;
  }

  return true;
}

function normalizePhone(phone: string): string | null {
  const trimmed = phone.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("+")) return trimmed.replace(/\s/g, "");
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10) return null;
  if (digits.length === 10) return `+1${digits}`;
  return `+${digits}`;
}
