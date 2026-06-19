import { HttpError } from "../../utils/httpError";

export interface OpenMeteoCurrent {
  temperatureC: number;
  humidityPercent: number;
  rainfallMm: number;
  windKph: number;
  weatherCode: number;
  observedAt: Date;
}

export interface OpenMeteoForecastDay {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  precipitationMm: number;
  humidityMax: number;
}

export interface OpenMeteoBundle {
  current: OpenMeteoCurrent;
  daily: OpenMeteoForecastDay[];
  summary: string;
}

const WMO_DESCRIPTIONS: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  80: "Rain showers",
  95: "Thunderstorm"
};

function describeWeatherCode(code: number): string {
  return WMO_DESCRIPTIONS[code] ?? "Variable conditions";
}

export async function fetchOpenMeteoWeather(latitude: number, longitude: number): Promise<OpenMeteoBundle> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_max,weather_code",
    timezone: "auto",
    forecast_days: "7"
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new HttpError("Unable to fetch weather from Open-Meteo", 502);
  }

  const data = (await response.json()) as {
    current: {
      time: string;
      temperature_2m: number;
      relative_humidity_2m: number;
      precipitation: number;
      wind_speed_10m: number;
      weather_code: number;
    };
    daily: {
      time: string[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      precipitation_sum: number[];
      relative_humidity_2m_max: number[];
      weather_code: number[];
    };
  };

  const current = data.current;
  const daily: OpenMeteoForecastDay[] = data.daily.time.map((date, index) => ({
    date,
    tempMaxC: data.daily.temperature_2m_max[index],
    tempMinC: data.daily.temperature_2m_min[index],
    precipitationMm: data.daily.precipitation_sum[index],
    humidityMax: data.daily.relative_humidity_2m_max[index]
  }));

  const todayCode = data.daily.weather_code[0] ?? current.weather_code;
  const summary = `${describeWeatherCode(todayCode)}. ${Math.round(current.temperature_2m)}°C now, up to ${Math.round(
    daily[0]?.precipitationMm ?? 0
  )}mm rain expected today.`;

  return {
    current: {
      temperatureC: current.temperature_2m,
      humidityPercent: current.relative_humidity_2m,
      rainfallMm: current.precipitation,
      windKph: current.wind_speed_10m,
      weatherCode: current.weather_code,
      observedAt: new Date(current.time)
    },
    daily,
    summary
  };
}
