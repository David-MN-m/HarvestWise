import { env } from "../../config/env";
import { HttpError } from "../../utils/httpError";
import { WeatherBundle } from "./weather.types";

export function isGoogleWeatherConfigured(): boolean {
  return Boolean(env.GOOGLE_WEATHER_API_KEY && env.GOOGLE_WEATHER_API_KEY.length > 10);
}

type GoogleCurrentResponse = {
  currentTime?: string;
  relativeHumidity?: number;
  weatherCondition?: { description?: { text?: string } };
  temperature?: { degrees?: number };
  precipitation?: { qpf?: { quantity?: number } };
  wind?: { speed?: { value?: number } };
};

type GoogleForecastResponse = {
  forecastDays?: {
    displayDate?: { year?: number; month?: number; day?: number };
    maxTemperature?: { degrees?: number };
    minTemperature?: { degrees?: number };
    daytimeForecast?: {
      weatherCondition?: { description?: { text?: string } };
      relativeHumidity?: number;
    };
    daytimeWeather?: { precipitation?: { qpf?: { quantity?: number } } };
    maxPrecipitation?: { qpf?: { quantity?: number } };
  }[];
};

function formatGoogleDate(display?: { year?: number; month?: number; day?: number }): string {
  if (!display?.year || !display?.month || !display?.day) return new Date().toISOString().slice(0, 10);
  const m = String(display.month).padStart(2, "0");
  const d = String(display.day).padStart(2, "0");
  return `${display.year}-${m}-${d}`;
}

export async function fetchGoogleWeather(latitude: number, longitude: number): Promise<WeatherBundle> {
  if (!isGoogleWeatherConfigured()) {
    throw new HttpError("Google Weather API key is not configured", 503);
  }

  const base = "https://weather.googleapis.com/v1";
  const loc = `location.latitude=${latitude}&location.longitude=${longitude}&unitsSystem=METRIC`;
  const key = `key=${env.GOOGLE_WEATHER_API_KEY}`;

  const [currentRes, forecastRes] = await Promise.all([
    fetch(`${base}/currentConditions:lookup?${key}&${loc}`),
    fetch(`${base}/forecast/days:lookup?${key}&${loc}&days=7`)
  ]);

  if (!currentRes.ok) {
    const err = await currentRes.text();
    throw new HttpError(`Google Weather currentConditions failed: ${err.slice(0, 180)}`, 502);
  }

  const currentData = (await currentRes.json()) as GoogleCurrentResponse;
  let forecastDays: GoogleForecastResponse["forecastDays"] = [];

  if (forecastRes.ok) {
    const forecastData = (await forecastRes.json()) as GoogleForecastResponse;
    forecastDays = forecastData.forecastDays ?? [];
  }

  const description = currentData.weatherCondition?.description?.text ?? "Current conditions";
  const tempC = currentData.temperature?.degrees ?? 0;
  const humidity = currentData.relativeHumidity ?? 0;
  const rainMm = currentData.precipitation?.qpf?.quantity ?? 0;
  const windKph = currentData.wind?.speed?.value ?? 0;
  const observedAt = currentData.currentTime ? new Date(currentData.currentTime) : new Date();

  const daily = forecastDays.slice(0, 7).map((day) => ({
    date: formatGoogleDate(day.displayDate),
    tempMaxC: day.maxTemperature?.degrees ?? tempC,
    tempMinC: day.minTemperature?.degrees ?? tempC,
    precipitationMm: day.maxPrecipitation?.qpf?.quantity ?? day.daytimeWeather?.precipitation?.qpf?.quantity ?? 0,
    humidityMax: day.daytimeForecast?.relativeHumidity,
    description: day.daytimeForecast?.weatherCondition?.description?.text
  }));

  const todayRain = daily[0]?.precipitationMm ?? rainMm;
  const summary = `${description}. ${Math.round(tempC)}°C now, up to ${Math.round(todayRain)}mm rain expected today. (Google Weather)`;

  return {
    provider: "google-weather",
    current: {
      temperatureC: tempC,
      humidityPercent: humidity,
      rainfallMm: rainMm,
      windKph,
      observedAt,
      description
    },
    daily,
    summary
  };
}
