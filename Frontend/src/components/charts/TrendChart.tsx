import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Card } from "../ui/Card";

export interface TrendPoint {
  name: string;
  value: number;
}

export function TrendChart({
  title,
  data,
  color = "#8fd14f",
  compact = false
}: {
  title: string;
  data: TrendPoint[];
  color?: string;
  compact?: boolean;
}) {
  return (
    <Card accent>
      <h3 className="chart-card__title" style={{ marginTop: 0 }}>
        {title}
      </h3>
      <div style={{ height: compact ? 200 : 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="rgba(133, 207, 75, 0.15)" strokeDasharray="4 6" />
            <XAxis dataKey="name" stroke="#b7d3bf" style={{ fontSize: 12 }} />
            <YAxis stroke="#b7d3bf" style={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid rgba(133, 207, 75, 0.4)",
                background: "rgba(14, 45, 33, 0.95)",
                color: "#e3f8d6",
                padding: "0.75rem"
              }}
              cursor={{ stroke: "rgba(133, 207, 75, 0.3)", strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={3}
              dot={{ r: 4, fill: color }}
              activeDot={{ r: 6 }}
              isAnimationActive
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
