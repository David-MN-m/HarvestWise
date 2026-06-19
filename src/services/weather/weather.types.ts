export interface WeatherForecastDay {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  precipitationMm: number;
  humidityMax?: number;
  description?: string;
}

export interface WeatherCurrent {
  temperatureC: number;
  humidityPercent: number;
  rainfallMm: number;
  windKph: number;
  weatherCode?: number;
  observedAt: Date;
  description?: string;
}

export interface WeatherBundle {
  provider: "google-weather" | "open-meteo";
  current: WeatherCurrent;
  daily: WeatherForecastDay[];
  summary: string;
}
