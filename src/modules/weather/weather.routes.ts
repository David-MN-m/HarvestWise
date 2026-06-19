import { NotificationSeverity, NotificationType, Prisma, WeatherAlertLevel } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { assertFarmAccess } from "../farms/farm-access";
import { syncFarmWeatherFromPublicSources } from "../../services/weather/weatherSync.service";
import { fetchFarmWeather, getActiveWeatherProvider } from "../../services/weather/weatherProvider.service";
import { isGoogleWeatherConfigured } from "../../services/weather/googleWeather.service";

const router = Router();

const createWeatherSnapshotSchema = z.object({
  farmId: z.string().uuid(),
  source: z.string().max(120).optional(),
  observedAt: z.coerce.date(),
  temperatureC: z.number().optional(),
  humidityPercent: z.number().min(0).max(100).optional(),
  rainfallMm: z.number().min(0).optional(),
  windKph: z.number().min(0).optional(),
  forecastHours: z.number().int().min(0).optional(),
  alertLevel: z.nativeEnum(WeatherAlertLevel).default(WeatherAlertLevel.NONE),
  notes: z.string().optional()
});

const listWeatherQuerySchema = z.object({
  farmId: z.string().uuid(),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

const farmIdBodySchema = z.object({
  farmId: z.string().uuid()
});

const liveQuerySchema = z.object({
  farmId: z.string().uuid()
});

router.use(authMiddleware);

router.get(
  "/status",
  asyncHandler(async (_req, res) => {
    return sendSuccess(
      res,
      {
        activeProvider: getActiveWeatherProvider(),
        googleConfigured: isGoogleWeatherConfigured(),
        fallback: "open-meteo"
      },
      "Weather provider status"
    );
  })
);

router.post(
  "/sync",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const { farmId } = farmIdBodySchema.parse(req.body);
    await assertFarmAccess(req.user!.id, farmId);

    const result = await syncFarmWeatherFromPublicSources(farmId);

    return sendSuccess(
      res,
      {
        snapshot: result.snapshot,
        summary: result.bundle.summary,
        forecast: result.bundle.daily,
        current: result.bundle.current
      },
      "Public weather data synced (Open-Meteo)"
    );
  })
);

router.get(
  "/live",
  asyncHandler(async (req, res) => {
    const query = liveQuerySchema.parse(req.query);
    const farm = await prisma.farm.findFirst({
      where: {
        id: query.farmId,
        OR: [{ ownerId: req.user!.id }, { memberships: { some: { userId: req.user!.id } } }]
      },
      select: { latitude: true, longitude: true, name: true }
    });

    if (!farm) {
      return res.status(404).json({ success: false, message: "Farm not found" });
    }

    const bundle = await fetchFarmWeather(farm.latitude, farm.longitude);
    return sendSuccess(res, { farmName: farm.name, ...bundle }, "Live weather preview (not saved)");
  })
);

router.post(
  "/snapshots",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = createWeatherSnapshotSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const snapshot = await prisma.weatherSnapshot.create({
      data: input as Prisma.WeatherSnapshotUncheckedCreateInput
    });

    if (input.alertLevel === WeatherAlertLevel.WARNING || input.alertLevel === WeatherAlertLevel.SEVERE) {
      await prisma.notification.create({
        data: {
          farmId: input.farmId,
          type: NotificationType.WEATHER,
          severity:
            input.alertLevel === WeatherAlertLevel.SEVERE
              ? NotificationSeverity.CRITICAL
              : NotificationSeverity.WARNING,
          title: `Weather ${input.alertLevel.toLowerCase()} alert`,
          message:
            input.notes ??
            `Weather update requires attention. Alert level: ${input.alertLevel}. Check farm preparedness.`
        }
      });
    }

    return sendSuccess(res, snapshot, "Weather snapshot recorded", 201);
  })
);

router.get(
  "/snapshots",
  asyncHandler(async (req, res) => {
    const query = listWeatherQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const snapshots = await prisma.weatherSnapshot.findMany({
      where: { farmId: query.farmId },
      orderBy: { observedAt: "desc" },
      take: query.limit
    });

    return sendSuccess(res, snapshots, "Weather snapshots fetched");
  })
);

export default router;
