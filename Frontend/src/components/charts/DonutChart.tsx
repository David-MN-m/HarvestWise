import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card } from "../ui/Card";

export interface DonutSegment {
  name: string;
  value: number;
  color: string;
}

export function DonutChart({
  title,
  data,
  centerLabel
}: {
  title: string;
  data: DonutSegment[];
  centerLabel?: string;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card accent>
      <h3 className="chart-card__title">{title}</h3>
      <div style={{ height: 260, position: "relative" }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: 10,
                border: "1px solid var(--stroke-strong)",
                background: "var(--surface-elevated)",
                color: "var(--text)"
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        {centerLabel ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              pointerEvents: "none",
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "var(--text)"
            }}
          >
            {centerLabel}
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: 8, justifyContent: "center" }}>
        {data.map((item) => (
          <div key={item.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: item.color }} />
            <span style={{ color: "var(--text-muted)" }}>
              {item.name}: <strong style={{ color: "var(--text)" }}>{item.value}</strong>
              {total > 0 ? ` (${Math.round((item.value / total) * 100)}%)` : ""}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
