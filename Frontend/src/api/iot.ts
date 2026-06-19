import { http } from "./http";
import { ApiResponse, Sensor, SensorReading } from "../types/api";

export async function listSensors(farmId: string, sensorType?: string) {
  const response = await http.get<ApiResponse<Sensor[]>>("/iot/sensors", {
    params: { farmId, sensorType }
  });
  return response.data.data;
}

export async function listSensorReadings(sensorId: string, limit = 30) {
  const response = await http.get<ApiResponse<SensorReading[]>>("/iot/readings", {
    params: { sensorId, limit }
  });
  return response.data.data;
}
