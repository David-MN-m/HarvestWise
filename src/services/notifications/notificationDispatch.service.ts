import { NotificationSeverity, NotificationType, Role } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { logger } from "../../config/logger";
import { sendSms } from "../sms/twilio.service";

const SMS_SEVERITIES: NotificationSeverity[] = [NotificationSeverity.WARNING, NotificationSeverity.CRITICAL];

export async function dispatchFarmNotification(input: {
  farmId: string;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  message: string;
  sendSms?: boolean;
}) {
  const notification = await prisma.notification.create({
    data: {
      farmId: input.farmId,
      type: input.type,
      severity: input.severity,
      title: input.title,
      message: input.message
    }
  });

  const shouldTrySms = input.sendSms !== false && SMS_SEVERITIES.includes(input.severity);

  if (!shouldTrySms) {
    return { notification, smsSent: false };
  }

  const farm = await prisma.farm.findUnique({
    where: { id: input.farmId },
    select: {
      name: true,
      owner: { select: { phoneNumber: true, smsAlertsEnabled: true, fullName: true } },
      memberships: {
        where: { role: { in: [Role.OWNER, Role.MANAGER] } },
        select: { user: { select: { phoneNumber: true, smsAlertsEnabled: true } } }
      }
    }
  });

  const recipients = new Set<string>();

  if (farm?.owner.smsAlertsEnabled && farm.owner.phoneNumber) {
    recipients.add(farm.owner.phoneNumber);
  }

  for (const membership of farm?.memberships ?? []) {
    if (membership.user.smsAlertsEnabled && membership.user.phoneNumber) {
      recipients.add(membership.user.phoneNumber);
    }
  }

  const smsBody = `HarvestWise [${farm?.name ?? "Farm"}] ${input.severity}: ${input.title}. ${input.message}`.slice(
    0,
    320
  );

  let smsSent = false;
  for (const phone of recipients) {
    const ok = await sendSms(phone, smsBody);
    if (ok) smsSent = true;
  }

  if (recipients.size > 0 && !smsSent) {
    logger.warn("Notification created but SMS delivery failed", { farmId: input.farmId, title: input.title });
  }

  return { notification, smsSent };
}

export async function sendTestSmsToUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { phoneNumber: true, smsAlertsEnabled: true, fullName: true }
  });

  if (!user?.phoneNumber) {
    return { sent: false, reason: "Add a phone number in Settings first." };
  }

  if (!user.smsAlertsEnabled) {
    return { sent: false, reason: "Enable SMS alerts in Settings first." };
  }

  const sent = await sendSms(
    user.phoneNumber,
    `HarvestWise test: Hi ${user.fullName.split(" ")[0]}, SMS alerts are working. You will receive weather and crop warnings here.`
  );

  return sent ? { sent: true } : { sent: false, reason: "Twilio delivery failed. Check TWILIO_* env vars." };
}
