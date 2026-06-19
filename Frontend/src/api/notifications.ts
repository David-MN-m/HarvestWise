import { http } from "./http";
import { ApiResponse, Notification } from "../types/api";

export async function listNotifications(farmId: string, unreadOnly?: boolean) {
  const response = await http.get<ApiResponse<Notification[]>>("/notifications", {
    params: { farmId, unreadOnly: unreadOnly ? "true" : undefined }
  });
  return response.data.data;
}

export async function markNotificationRead(notificationId: string) {
  const response = await http.patch<ApiResponse<Notification>>(`/notifications/${notificationId}/read`);
  return response.data.data;
}
