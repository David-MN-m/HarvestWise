import { User } from "../types/api";

const TOKEN_KEY = "harvestwise_token";
const USER_KEY = "harvestwise_user";
const SELECTED_FARM_KEY = "harvestwise_selected_farm_id";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as User;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function setStoredUser(user: User) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredUser() {
  localStorage.removeItem(USER_KEY);
}

export function setAuthSession(token: string, user: User) {
  setToken(token);
  setStoredUser(user);
}

export function clearAuthSession() {
  clearToken();
  clearStoredUser();
}

export function getSelectedFarmId() {
  return localStorage.getItem(SELECTED_FARM_KEY);
}

export function setSelectedFarmId(farmId: string) {
  localStorage.setItem(SELECTED_FARM_KEY, farmId);
}
