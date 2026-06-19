import { http } from "./http";
import { ApiResponse, AuthResult, User } from "../types/api";

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function register(payload: RegisterInput) {
  const response = await http.post<ApiResponse<AuthResult>>("/auth/register", payload);
  return response.data.data;
}

export async function login(payload: LoginInput) {
  const response = await http.post<ApiResponse<AuthResult>>("/auth/login", payload);
  return response.data.data;
}

export async function me() {
  const response = await http.get<ApiResponse<User>>("/auth/me");
  return response.data.data;
}

export interface UpdateProfileInput {
  phoneNumber?: string | null;
  smsAlertsEnabled?: boolean;
}

export async function updateProfile(payload: UpdateProfileInput) {
  const response = await http.patch<ApiResponse<User>>("/auth/profile", payload);
  return response.data.data;
}

export async function sendTestSms() {
  const response = await http.post<ApiResponse<{ sent: boolean; reason?: string }>>("/auth/profile/test-sms");
  return response.data.data;
}
