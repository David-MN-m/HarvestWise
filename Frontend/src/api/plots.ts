import { http } from "./http";
import { ApiResponse, Plot, PlotPurpose } from "../types/api";

export interface CreatePlotInput {
  farmId: string;
  name: string;
  purpose: PlotPurpose;
  boundaryGeoJson?: string;
  areaHectares?: number;
}

export async function listPlots(farmId: string) {
  const response = await http.get<ApiResponse<Plot[]>>("/plots", {
    params: { farmId }
  });
  return response.data.data;
}

export async function createPlot(payload: CreatePlotInput) {
  const response = await http.post<ApiResponse<Plot>>("/plots", payload);
  return response.data.data;
}
