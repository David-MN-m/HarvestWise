import { IrrigationMode, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { assertFarmAccess } from "../farms/farm-access";

const router = Router();

const createScheduleSchema = z.object({
  farmId: z.string().uuid(),
  plotId: z.string().uuid().optional(),
  greenhouseId: z.string().uuid().optional(),
  mode: z.nativeEnum(IrrigationMode),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
  durationMinutes: z.number().int().positive().optional(),
  daysOfWeek: z.string().optional(),
  targetMoisture: z.number().min(0).max(100).optional(),
  recommendedBySystem: z.boolean().optional(),
  isActive: z.boolean().optional()
});

const listScheduleQuerySchema = z.object({
  farmId: z.string().uuid(),
  isActive: z.enum(["true", "false"]).optional()
});

const createIrrigationEventSchema = z.object({
  farmId: z.string().uuid(),
  scheduleId: z.string().uuid().optional(),
  plotId: z.string().uuid().optional(),
  greenhouseId: z.string().uuid().optional(),
  triggeredBy: z.string().min(2),
  waterUsedLiters: z.number().min(0).optional(),
  automated: z.boolean().optional()
});

router.use(authMiddleware);

router.post(
  "/schedules",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = createScheduleSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const schedule = await prisma.irrigationSchedule.create({
      data: input as Prisma.IrrigationScheduleUncheckedCreateInput
    });

    return sendSuccess(res, schedule, "Irrigation schedule created", 201);
  })
);

router.get(
  "/schedules",
  asyncHandler(async (req, res) => {
    const query = listScheduleQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const schedules = await prisma.irrigationSchedule.findMany({
      where: {
        farmId: query.farmId,
        ...(query.isActive ? { isActive: query.isActive === "true" } : {})
      },
      orderBy: { createdAt: "desc" }
    });

    return sendSuccess(res, schedules, "Irrigation schedules fetched");
  })
);

router.post(
  "/events",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = createIrrigationEventSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const event = await prisma.irrigationEvent.create({
      data: {
        ...input,
        automated: input.automated ?? false
      } as Prisma.IrrigationEventUncheckedCreateInput
    });

    return sendSuccess(res, event, "Irrigation event logged", 201);
  })
);

export default router;
