import { NotificationSeverity, NotificationType, Prisma, SensorType } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { HttpError } from "../../utils/httpError";
import { assertFarmAccess } from "../farms/farm-access";
import { dispatchFarmNotification } from "../../services/notifications/notificationDispatch.service";

const router = Router();

const createSensorSchema = z.object({
  farmId: z.string().uuid(),
  plotId: z.string().uuid().optional(),
  greenhouseId: z.string().uuid().optional(),
  animalId: z.string().uuid().optional(),
  sensorType: z.nativeEnum(SensorType),
  name: z.string().min(2),
  deviceIdentifier: z.string().min(3),
  unit: z.string().optional(),
  isActive: z.boolean().optional()
});

const listSensorQuerySchema = z.object({
  farmId: z.string().uuid(),
  sensorType: z.nativeEnum(SensorType).optional()
});

const createSensorReadingSchema = z.object({
  sensorId: z.string().uuid(),
  value: z.number(),
  recordedAt: z.coerce.date(),
  metaJson: z.string().optional()
});

const listReadingQuerySchema = z.object({
  sensorId: z.string().uuid(),
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

router.use(authMiddleware);

router.post(
  "/sensors",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = createSensorSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const sensor = await prisma.sensor.create({
      data: {
        ...input,
        isActive: input.isActive ?? true
      } as Prisma.SensorUncheckedCreateInput
    });

    return sendSuccess(res, sensor, "Sensor registered", 201);
  })
);

router.get(
  "/sensors",
  asyncHandler(async (req, res) => {
    const query = listSensorQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const sensors = await prisma.sensor.findMany({
      where: {
        farmId: query.farmId,
        ...(query.sensorType ? { sensorType: query.sensorType } : {})
      },
      orderBy: { createdAt: "desc" }
    });

    return sendSuccess(res, sensors, "Sensors fetched");
  })
);

router.post(
  "/readings",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = createSensorReadingSchema.parse(req.body);

    const sensor = await prisma.sensor.findUnique({
      where: { id: input.sensorId },
      select: { id: true, farmId: true, sensorType: true, name: true }
    });

    if (!sensor) {
      throw new HttpError("Sensor not found", 404);
    }

    await assertFarmAccess(req.user!.id, sensor.farmId);

    const reading = await prisma.sensorReading.create({
      data: input as Prisma.SensorReadingUncheckedCreateInput
    });

    if (sensor.sensorType === SensorType.SOIL_MOISTURE && input.value < 20) {
      await dispatchFarmNotification({
        farmId: sensor.farmId,
        type: NotificationType.IRRIGATION,
        severity: NotificationSeverity.WARNING,
        title: "Low soil moisture detected",
        message: `${sensor.name} reported ${input.value}%. Consider irrigation.`
      });
    }

    return sendSuccess(res, reading, "Sensor reading captured", 201);
  })
);

router.get(
  "/readings",
  asyncHandler(async (req, res) => {
    const query = listReadingQuerySchema.parse(req.query);
    const sensor = await prisma.sensor.findUnique({
      where: { id: query.sensorId },
      select: { farmId: true }
    });

    if (!sensor) {
      throw new HttpError("Sensor not found", 404);
    }

    await assertFarmAccess(req.user!.id, sensor.farmId);

    const readings = await prisma.sensorReading.findMany({
      where: {
        sensorId: query.sensorId
      },
      orderBy: {
        recordedAt: "desc"
      },
      take: query.limit
    });

    return sendSuccess(res, readings, "Sensor readings fetched");
  })
);

export default router;
