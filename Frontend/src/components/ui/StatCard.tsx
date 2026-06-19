import { ReactNode } from "react";
import { Card } from "./Card";

interface StatCardProps {
  title: string;
  value: string;
  icon?: ReactNode;
  hint?: string;
  trend?: "up" | "down" | "neutral";
}

export function StatCard({ title, value, icon, hint, trend }: StatCardProps) {
  const getTrendColor = () => {
    if (trend === "up") return "#85cf4b";
    if (trend === "down") return "#ff6b6b";
    return "var(--text-muted)";
  };

  return (
    <Card accent>
      <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div style={{ color: "var(--text-muted)", fontSize: 13, fontWeight: 500 }}>{title}</div>
          <div style={{ marginTop: 8, fontSize: 32, fontWeight: 800, color: "var(--brand)" }}>{value}</div>
          {hint ? (
            <div style={{ marginTop: 6, fontSize: 12, color: getTrendColor(), fontWeight: 600 }}>
              {trend === "up" && "↑ "}
              {trend === "down" && "↓ "}
              {hint}
            </div>
          ) : null}
        </div>
        {icon ? (
          <div
            style={{
              width: 44,
              height: 44,
              display: "grid",
              placeItems: "center",
              borderRadius: 12,
              background: "linear-gradient(135deg, rgba(133, 207, 75, 0.2), rgba(87, 176, 69, 0.15))",
              color: "#85cf4b",
              flexShrink: 0
            }}
          >
            {icon}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
