import { http } from "./http";
import { AnalyticsOverview, AnalyticsSnapshot, ApiResponse } from "../types/api";

export async function getAnalyticsOverview(farmId: string) {
  const response = await http.get<ApiResponse<AnalyticsOverview>>(`/analytics/overview/${farmId}`);
  return response.data.data;
}

export async function listAnalyticsSnapshots(farmId: string, metricName?: string) {
  const response = await http.get<ApiResponse<AnalyticsSnapshot[]>>("/analytics/snapshots", {
    params: { farmId, metricName }
  });
  return response.data.data;
}
