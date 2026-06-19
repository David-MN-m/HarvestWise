import { http } from "./http";
import { AiInsight, ApiResponse } from "../types/api";

export interface AiChatResult {
  answer: string;
  suggestedAction: string;
  insightId: string;
  usedLlm: boolean;
}

export interface AiStatus {
  visionEnabled: boolean;
  chatEnabled: boolean;
  weatherProvider: string;
  googleWeatherConfigured?: boolean;
  smsAlertsEnabled?: boolean;
  message: string;
}

export interface FarmAiContext {
  farm: { name: string; locationName?: string | null; farmType: string };
  weather: {
    summary?: string | null;
    temperatureC?: number | null;
    humidityPercent?: number | null;
    alertLevel?: string;
    forecast?: unknown[];
  } | null;
  stats: { plotCount: number; openIssueCount: number; activeCrops: number };
}

export interface RecommendationResult {
  usedLlm: boolean;
  recommendations: {
    type: string;
    title: string;
    summary: string;
    confidence: number;
    suggestedActions: string[];
  }[];
  weather: FarmAiContext["weather"];
}

export interface DiagnosisResult {
  pestOrDisease: string;
  confidence: number;
  diagnosis: string;
  treatments: string[];
  prevention: string[];
  urgency: string;
  imageUrl?: string;
  usedLlm: boolean;
  insightId: string;
  cropIssueId?: string;
}

export async function getAiStatus() {
  const response = await http.get<ApiResponse<AiStatus>>("/ai/status");
  return response.data.data;
}

export async function getFarmAiContext(farmId: string) {
  const response = await http.get<ApiResponse<FarmAiContext>>(`/ai/context/${farmId}`);
  return response.data.data;
}

export async function listAiInsights(farmId: string, type?: string) {
  const response = await http.get<ApiResponse<AiInsight[]>>("/ai/insights", {
    params: { farmId, type }
  });
  return response.data.data;
}

export async function askAiChat(farmId: string, question: string) {
  const response = await http.post<ApiResponse<AiChatResult>>("/ai/chat", { farmId, question });
  return response.data.data;
}

export async function generateRecommendations(farmId: string, syncWeatherFirst = true) {
  const response = await http.post<ApiResponse<RecommendationResult>>("/ai/recommendations", {
    farmId,
    syncWeatherFirst
  });
  return response.data.data;
}

export async function diagnoseCropImage(
  farmId: string,
  file: File,
  options?: { cropId?: string; notes?: string }
) {
  const form = new FormData();
  form.append("farmId", farmId);
  form.append("image", file);
  if (options?.cropId) form.append("cropId", options.cropId);
  if (options?.notes) form.append("notes", options.notes);

  const response = await http.post<ApiResponse<DiagnosisResult>>("/ai/diagnose", form, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return response.data.data;
}
