import { http } from "./http";
import { ApiResponse } from "../types/api";

export interface WeatherSnapshot {
  id: string;
  farmId: string;
  source?: string | null;
  observedAt: string;
  temperatureC?: number | null;
  humidityPercent?: number | null;
  rainfallMm?: number | null;
  windKph?: number | null;
  alertLevel: string;
  notes?: string | null;
}

export interface WeatherSyncResult {
  snapshot: WeatherSnapshot;
  summary: string;
  forecast: { date: string; tempMaxC: number; tempMinC: number; precipitationMm: number }[];
  current: { temperatureC: number; humidityPercent: number; rainfallMm: number; windKph: number };
}

export async function syncFarmWeather(farmId: string) {
  const response = await http.post<ApiResponse<WeatherSyncResult>>("/weather/sync", { farmId });
  return response.data.data;
}

export async function listWeatherSnapshots(farmId: string) {
  const response = await http.get<ApiResponse<WeatherSnapshot[]>>("/weather/snapshots", {
    params: { farmId, limit: 10 }
  });
  return response.data.data;
}

export async function getWeatherProviderStatus() {
  const response = await http.get<
    ApiResponse<{ activeProvider: string; googleConfigured: boolean; fallback: string }>
  >("/weather/status");
  return response.data.data;
}
