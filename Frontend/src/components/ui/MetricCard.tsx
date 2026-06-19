type StatusLevel = "optimal" | "good" | "warning" | "critical";

interface MetricCardProps {
  label: string;
  value: string;
  statusLabel: string;
  statusLevel?: StatusLevel;
}

const statusClass: Record<StatusLevel, string> = {
  optimal: "status-dot--optimal",
  good: "status-dot--good",
  warning: "status-dot--warning",
  critical: "status-dot--critical"
};

export function MetricCard({ label, value, statusLabel, statusLevel = "good" }: MetricCardProps) {
  return (
    <div className="metric-card">
      <div className="metric-card__label">{label}</div>
      <div className="metric-card__value">{value}</div>
      <div className="metric-card__status">
        <span className={`status-dot ${statusClass[statusLevel]}`} />
        {statusLabel}
      </div>
    </div>
  );
}
