import { WeatherAlertLevel } from "@prisma/client";
import { NotificationSeverity, NotificationType } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { HttpError } from "../../utils/httpError";
import { dispatchFarmNotification } from "../notifications/notificationDispatch.service";
import { fetchFarmWeather } from "./weatherProvider.service";

function resolveAlertLevel(tempC: number, rainMm: number, windKph: number): WeatherAlertLevel {
  if (tempC >= 38 || windKph >= 60 || rainMm >= 40) return WeatherAlertLevel.SEVERE;
  if (tempC >= 34 || windKph >= 45 || rainMm >= 20) return WeatherAlertLevel.WARNING;
  if (tempC <= 2 || rainMm >= 8) return WeatherAlertLevel.WATCH;
  return WeatherAlertLevel.NONE;
}

export async function syncFarmWeatherFromPublicSources(farmId: string) {
  const farm = await prisma.farm.findUnique({
    where: { id: farmId },
    select: { id: true, name: true, latitude: true, longitude: true, locationName: true }
  });

  if (!farm) {
    throw new HttpError("Farm not found", 404);
  }

  const bundle = await fetchFarmWeather(farm.latitude, farm.longitude);
  const alertLevel = resolveAlertLevel(
    bundle.current.temperatureC,
    bundle.daily[0]?.precipitationMm ?? 0,
    bundle.current.windKph
  );

  const notes = JSON.stringify({
    provider: bundle.provider,
    summary: bundle.summary,
    forecast: bundle.daily.slice(0, 7),
    weatherCode: bundle.current.weatherCode,
    description: bundle.current.description
  });

  const snapshot = await prisma.weatherSnapshot.create({
    data: {
      farmId,
      source: bundle.provider,
      observedAt: bundle.current.observedAt,
      temperatureC: bundle.current.temperatureC,
      humidityPercent: bundle.current.humidityPercent,
      rainfallMm: bundle.current.rainfallMm,
      windKph: bundle.current.windKph,
      forecastHours: 168,
      alertLevel,
      notes
    }
  });

  if (alertLevel === WeatherAlertLevel.WARNING || alertLevel === WeatherAlertLevel.SEVERE) {
    await dispatchFarmNotification({
      farmId,
      type: NotificationType.WEATHER,
      severity: alertLevel === WeatherAlertLevel.SEVERE ? NotificationSeverity.CRITICAL : NotificationSeverity.WARNING,
      title: `Weather ${alertLevel.toLowerCase()} for ${farm.name}`,
      message: bundle.summary
    });
  }

  return { snapshot, bundle };
}
