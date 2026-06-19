import { CropStage } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { HttpError } from "../../utils/httpError";
import { assertFarmAccess } from "../../modules/farms/farm-access";

export async function buildFarmContext(userId: string, farmId: string) {
  await assertFarmAccess(userId, farmId);

  const farm = await prisma.farm.findUnique({
    where: { id: farmId },
    include: {
      plots: { select: { id: true, name: true, purpose: true, areaHectares: true } },
      crops: {
        where: { stage: { not: CropStage.HARVESTED } },
        select: {
          id: true,
          name: true,
          variety: true,
          stage: true,
          plotId: true,
          issues: { where: { status: "OPEN" }, take: 5, select: { symptoms: true, diagnosis: true } }
        },
        take: 15
      },
      sensors: { where: { isActive: true }, select: { id: true, name: true, sensorType: true }, take: 15 },
      weatherSnapshots: { orderBy: { observedAt: "desc" }, take: 3 },
      notifications: { where: { isRead: false }, orderBy: { createdAt: "desc" }, take: 5 }
    }
  });

  if (!farm) {
    throw new HttpError("Farm not found", 404);
  }

  const [plotCount, openIssueCount, animalCount] = await Promise.all([
    prisma.plot.count({ where: { farmId } }),
    prisma.cropIssue.count({ where: { crop: { farmId }, status: "OPEN" } }),
    prisma.animal.count({ where: { farmId } })
  ]);

  const latestWeather = farm.weatherSnapshots[0];
  let weatherSummary: string | null = null;
  let forecast: unknown[] = [];

  if (latestWeather?.notes) {
    try {
      const parsed = JSON.parse(latestWeather.notes) as { summary?: string; forecast?: unknown[] };
      weatherSummary = parsed.summary ?? null;
      forecast = parsed.forecast ?? [];
    } catch {
      weatherSummary = latestWeather.notes;
    }
  }

  return {
    farm: {
      id: farm.id,
      name: farm.name,
      locationName: farm.locationName,
      latitude: farm.latitude,
      longitude: farm.longitude,
      farmType: farm.farmType,
      sizeHectares: farm.sizeHectares
    },
    stats: { plotCount, openIssueCount, animalCount, activeCrops: farm.crops.length, activeSensors: farm.sensors.length },
    plots: farm.plots,
    crops: farm.crops,
    sensors: farm.sensors,
    weather: latestWeather
      ? {
          observedAt: latestWeather.observedAt,
          temperatureC: latestWeather.temperatureC,
          humidityPercent: latestWeather.humidityPercent,
          rainfallMm: latestWeather.rainfallMm,
          windKph: latestWeather.windKph,
          alertLevel: latestWeather.alertLevel,
          source: latestWeather.source,
          summary: weatherSummary,
          forecast
        }
      : null,
    unreadAlerts: farm.notifications.map((n) => ({ title: n.title, message: n.message, severity: n.severity }))
  };
}

export type FarmContext = Awaited<ReturnType<typeof buildFarmContext>>;
