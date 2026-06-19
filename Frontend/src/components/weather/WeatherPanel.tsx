import { CloudRain, Droplets, Thermometer, Wind } from "lucide-react";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";

export interface WeatherDisplay {
  summary?: string | null;
  temperatureC?: number | null;
  humidityPercent?: number | null;
  rainfallMm?: number | null;
  windKph?: number | null;
  alertLevel?: string;
  source?: string | null;
  observedAt?: string;
}

export function WeatherPanel({ weather, compact }: { weather: WeatherDisplay | null; compact?: boolean }) {
  if (!weather) {
    return (
      <Card>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          No weather synced yet. Use Insights → Sync weather to pull live public data for your farm location.
        </p>
      </Card>
    );
  }

  return (
    <Card accent={!compact}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: "0 0 6px", fontSize: compact ? 14 : 16 }}>Regional weather</h3>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>
            {weather.summary ?? "Conditions logged"} · {weather.source ?? "open-meteo"}
          </p>
        </div>
        {weather.alertLevel && weather.alertLevel !== "NONE" ? (
          <Badge text={weather.alertLevel} tone="warning" />
        ) : (
          <Badge text="Normal" tone="success" />
        )}
      </div>

      <div
        className="metric-grid"
        style={{ marginTop: 14, gridTemplateColumns: compact ? "repeat(2, 1fr)" : "repeat(4, 1fr)" }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Thermometer size={18} color="var(--lime)" />
          <div>
            <div className="muted" style={{ fontSize: 11 }}>Temperature</div>
            <strong>{weather.temperatureC != null ? `${Math.round(weather.temperatureC)}°C` : "—"}</strong>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Droplets size={18} color="var(--lime)" />
          <div>
            <div className="muted" style={{ fontSize: 11 }}>Humidity</div>
            <strong>{weather.humidityPercent != null ? `${Math.round(weather.humidityPercent)}%` : "—"}</strong>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <CloudRain size={18} color="var(--lime)" />
          <div>
            <div className="muted" style={{ fontSize: 11 }}>Rain</div>
            <strong>{weather.rainfallMm != null ? `${weather.rainfallMm} mm` : "—"}</strong>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Wind size={18} color="var(--lime)" />
          <div>
            <div className="muted" style={{ fontSize: 11 }}>Wind</div>
            <strong>{weather.windKph != null ? `${Math.round(weather.windKph)} km/h` : "—"}</strong>
          </div>
        </div>
      </div>
    </Card>
  );
}
