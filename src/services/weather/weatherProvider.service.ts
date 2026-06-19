import { logger } from "../../config/logger";
import { fetchGoogleWeather, isGoogleWeatherConfigured } from "./googleWeather.service";
import { fetchOpenMeteoWeather } from "./openMeteo.service";
import { WeatherBundle } from "./weather.types";

export async function fetchFarmWeather(latitude: number, longitude: number): Promise<WeatherBundle> {
  if (isGoogleWeatherConfigured()) {
    try {
      return await fetchGoogleWeather(latitude, longitude);
    } catch (error) {
      logger.warn("Google Weather failed, falling back to Open-Meteo", {
        message: error instanceof Error ? error.message : String(error)
      });
    }
  }

  const openMeteo = await fetchOpenMeteoWeather(latitude, longitude);
  return {
    provider: "open-meteo",
    current: {
      temperatureC: openMeteo.current.temperatureC,
      humidityPercent: openMeteo.current.humidityPercent,
      rainfallMm: openMeteo.current.rainfallMm,
      windKph: openMeteo.current.windKph,
      weatherCode: openMeteo.current.weatherCode,
      observedAt: openMeteo.current.observedAt
    },
    daily: openMeteo.daily,
    summary: openMeteo.summary
  };
}

export function getActiveWeatherProvider(): string {
  return isGoogleWeatherConfigured() ? "google-weather (open-meteo fallback)" : "open-meteo";
}
