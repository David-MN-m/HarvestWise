export type Role = "OWNER" | "MANAGER" | "STAFF" | "VET" | "AGRONOMIST";
export type FarmType = "CROP" | "LIVESTOCK" | "MIXED";
export type CropStage =
  | "PLANNED"
  | "GERMINATION"
  | "VEGETATIVE"
  | "FLOWERING"
  | "FRUITING"
  | "HARVESTED";
export type PlotPurpose = "CROP" | "LIVESTOCK" | "GREENHOUSE" | "MIXED" | "STORAGE" | "OTHER";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  globalRole: Role;
  phoneNumber?: string | null;
  smsAlertsEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResult {
  user: User;
  token: string;
}

export interface Farm {
  id: string;
  name: string;
  locationName?: string | null;
  latitude: number;
  longitude: number;
  sizeHectares?: number | null;
  farmType: FarmType;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    plots: number;
    crops: number;
    animals: number;
    greenhouses: number;
    sensors: number;
  };
}

export interface Plot {
  id: string;
  farmId: string;
  name: string;
  purpose: PlotPurpose;
  boundaryGeoJson?: string | null;
  areaHectares?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Crop {
  id: string;
  farmId: string;
  plotId?: string | null;
  name: string;
  variety?: string | null;
  stage: CropStage;
  plantingDate: string;
  expectedHarvestDate?: string | null;
  expectedYieldKg?: number | null;
  actualYieldKg?: number | null;
}

export interface AnalyticsOverview {
  farmId: string;
  plotCount: number;
  activeCropCount: number;
  livestockCount: number;
  greenhouseCount: number;
  unreadNotificationCount: number;
  expenses: number;
  salesRevenue: number;
}

export interface AnalyticsSnapshot {
  id: string;
  farmId: string;
  metricName: string;
  metricValue: number;
  unit?: string | null;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
}

export type SensorType =
  | "SOIL_MOISTURE"
  | "TEMPERATURE"
  | "HUMIDITY"
  | "LIGHT"
  | "CO2"
  | "RAINFALL"
  | "WIND_SPEED"
  | "ACTIVITY"
  | "MILK_YIELD"
  | "EGG_COUNT"
  | "GPS"
  | "OTHER";

export interface Sensor {
  id: string;
  farmId: string;
  plotId?: string | null;
  sensorType: SensorType;
  name: string;
  deviceIdentifier: string;
  unit?: string | null;
  isActive: boolean;
}

export interface SensorReading {
  id: string;
  sensorId: string;
  value: number;
  recordedAt: string;
}

export type NotificationSeverity = "INFO" | "WARNING" | "CRITICAL";

export interface Notification {
  id: string;
  farmId: string;
  type: string;
  severity: NotificationSeverity;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AiInsight {
  id: string;
  farmId: string;
  type: string;
  title: string;
  summary: string;
  confidence?: number | null;
  createdAt: string;
}
