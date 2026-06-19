import { http } from "./http";
import { ApiResponse, Crop, CropStage } from "../types/api";

export interface CreateCropInput {
  farmId: string;
  plotId?: string;
  name: string;
  variety?: string;
  plantingDate: string;
  expectedHarvestDate?: string;
  stage?: CropStage;
  expectedYieldKg?: number;
  notes?: string;
}

export async function listCrops(farmId: string, stage?: CropStage) {
  const response = await http.get<ApiResponse<Crop[]>>("/crops", {
    params: { farmId, stage }
  });
  return response.data.data;
}

export async function createCrop(payload: CreateCropInput) {
  const response = await http.post<ApiResponse<Crop>>("/crops", payload);
  return response.data.data;
}
