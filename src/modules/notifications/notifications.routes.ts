import { NotificationSeverity, NotificationType, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { HttpError } from "../../utils/httpError";
import { assertFarmAccess } from "../farms/farm-access";

const router = Router();

const createNotificationSchema = z.object({
  farmId: z.string().uuid(),
  type: z.nativeEnum(NotificationType),
  severity: z.nativeEnum(NotificationSeverity),
  title: z.string().min(2),
  message: z.string().min(2)
});

const listNotificationQuerySchema = z.object({
  farmId: z.string().uuid(),
  unreadOnly: z.enum(["true", "false"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

const markReadParamsSchema = z.object({
  notificationId: z.string().uuid()
});

router.use(authMiddleware);

router.post(
  "/",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = createNotificationSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const notification = await prisma.notification.create({
      data: input as Prisma.NotificationUncheckedCreateInput
    });

    return sendSuccess(res, notification, "Notification created", 201);
  })
);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = listNotificationQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const notifications = await prisma.notification.findMany({
      where: {
        farmId: query.farmId,
        ...(query.unreadOnly ? { isRead: query.unreadOnly === "true" } : {})
      },
      orderBy: { createdAt: "desc" },
      take: query.limit
    });

    return sendSuccess(res, notifications, "Notifications fetched");
  })
);

router.patch(
  "/:notificationId/read",
  asyncHandler(async (req, res) => {
    const params = markReadParamsSchema.parse(req.params);
    const notification = await prisma.notification.findUnique({
      where: { id: params.notificationId },
      select: { id: true, farmId: true, isRead: true }
    });

    if (!notification) {
      throw new HttpError("Notification not found", 404);
    }

    await assertFarmAccess(req.user!.id, notification.farmId);

    if (notification.isRead) {
      return sendSuccess(res, notification, "Notification was already marked as read");
    }

    const updated = await prisma.notification.update({
      where: { id: params.notificationId },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });

    return sendSuccess(res, updated, "Notification marked as read");
  })
);

export default router;
