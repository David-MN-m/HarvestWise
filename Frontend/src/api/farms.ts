import { http } from "./http";
import { ApiResponse, Farm, FarmType } from "../types/api";

export interface CreateFarmInput {
  name: string;
  locationName?: string;
  latitude: number;
  longitude: number;
  sizeHectares?: number;
  farmType: FarmType;
}

export async function listFarms() {
  const response = await http.get<ApiResponse<Farm[]>>("/farms");
  return response.data.data;
}

export async function createFarm(payload: CreateFarmInput) {
  const response = await http.post<ApiResponse<Farm>>("/farms", payload);
  return response.data.data;
}

export async function getFarm(farmId: string) {
  const response = await http.get<ApiResponse<Farm>>(`/farms/${farmId}`);
  return response.data.data;
}
