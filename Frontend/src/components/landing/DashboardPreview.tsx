import { MetricCard } from "../ui/MetricCard";
import { TrendChart } from "../charts/TrendChart";
import { DonutChart } from "../charts/DonutChart";

const demoTrend = [
  { name: "Mon", value: 72 },
  { name: "Tue", value: 78 },
  { name: "Wed", value: 75 },
  { name: "Thu", value: 82 },
  { name: "Fri", value: 85 },
  { name: "Sat", value: 83 },
  { name: "Sun", value: 88 }
];

export function DashboardPreview() {
  return (
    <div
      className="surface"
      style={{
        background: "var(--bg)",
        padding: "1rem",
        borderRadius: 16,
        border: "1px solid var(--stroke-strong)"
      }}
    >
      <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text)" }}>Dashboard</span>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Farm A ▾</span>
      </div>
      <div className="metric-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
        <MetricCard label="Soil Moisture" value="52%" statusLabel="Optimal" statusLevel="optimal" />
        <MetricCard label="Temperature" value="28°C" statusLabel="Good" statusLevel="good" />
        <MetricCard label="Humidity" value="60%" statusLabel="Good" statusLevel="good" />
        <MetricCard label="Field Health" value="85%" statusLabel="Healthy" statusLevel="optimal" />
      </div>
      <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 8 }}>
        <div style={{ transform: "scale(0.92)", transformOrigin: "top left" }}>
          <TrendChart title="Field Health Overview" data={demoTrend} compact />
        </div>
        <div style={{ transform: "scale(0.92)", transformOrigin: "top left" }}>
          <DonutChart
            title="Sensor Status"
            data={[
              { name: "Active", value: 24, color: "#8fd14f" },
              { name: "Warning", value: 2, color: "#f5a623" }
            ]}
            centerLabel="26"
          />
        </div>
      </div>
    </div>
  );
}
