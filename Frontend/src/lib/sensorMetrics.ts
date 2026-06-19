import { Sensor, SensorReading, SensorType } from "../types/api";

export interface EnvironmentMetrics {
  soilMoisture?: { value: number; unit: string };
  temperature?: { value: number; unit: string };
  humidity?: { value: number; unit: string };
}

export function pickLatestByType(
  sensors: Sensor[],
  readingsBySensor: Map<string, SensorReading[]>
): EnvironmentMetrics {
  const result: EnvironmentMetrics = {};
  const types: SensorType[] = ["SOIL_MOISTURE", "TEMPERATURE", "HUMIDITY"];

  for (const type of types) {
    const match = sensors.find((s) => s.sensorType === type && s.isActive);
    if (!match) continue;
    const readings = readingsBySensor.get(match.id);
    const latest = readings?.[0];
    if (!latest) continue;
    const entry = { value: latest.value, unit: match.unit ?? defaultUnit(type) };
    if (type === "SOIL_MOISTURE") result.soilMoisture = entry;
    if (type === "TEMPERATURE") result.temperature = entry;
    if (type === "HUMIDITY") result.humidity = entry;
  }

  return result;
}

function defaultUnit(type: SensorType): string {
  if (type === "SOIL_MOISTURE") return "%";
  if (type === "TEMPERATURE") return "°C";
  if (type === "HUMIDITY") return "%";
  return "";
}

export function moistureStatus(value: number): { label: string; level: "optimal" | "good" | "warning" | "critical" } {
  if (value >= 45 && value <= 65) return { label: "Optimal", level: "optimal" };
  if (value >= 25 && value < 45) return { label: "Good", level: "good" };
  if (value < 25) return { label: "Low", level: "warning" };
  return { label: "High", level: "warning" };
}

export function genericGoodStatus(label = "Good"): { label: string; level: "good" } {
  return { label, level: "good" };
}

export function computeFieldHealthPercent(plotCount: number, activeCropCount: number): number {
  if (plotCount === 0) return 0;
  const ratio = activeCropCount / plotCount;
  return Math.min(100, Math.round(40 + ratio * 30 + Math.min(plotCount, 5) * 3));
}
