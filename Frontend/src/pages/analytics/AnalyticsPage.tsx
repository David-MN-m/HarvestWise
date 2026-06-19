import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAnalyticsOverview, listAnalyticsSnapshots } from "../../api/analytics";
import { useFarm } from "../../hooks/useFarm";
import { EmptyState } from "../../components/ui/EmptyState";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";
import { TrendChart } from "../../components/charts/TrendChart";
import { Card } from "../../components/ui/Card";
import { formatCurrency } from "../../lib/format";

export function AnalyticsPage() {
  const { selectedFarmId } = useFarm();
  const [metricName, setMetricName] = useState("");

  const overviewQuery = useQuery({
    queryKey: ["analytics-overview", selectedFarmId],
    queryFn: () => getAnalyticsOverview(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const snapshotQuery = useQuery({
    queryKey: ["analytics-snapshots", selectedFarmId, metricName],
    queryFn: () => listAnalyticsSnapshots(selectedFarmId!, metricName || undefined),
    enabled: !!selectedFarmId
  });

  const chartData = useMemo(
    () =>
      (snapshotQuery.data ?? []).slice(0, 15).reverse().map((item) => ({
        name: item.metricName.slice(0, 10),
        value: item.metricValue
      })),
    [snapshotQuery.data]
  );

  if (!selectedFarmId) {
    return (
      <div className="page">
        <EmptyState title="No farm selected" message="Select a farm to view analytics and reports." />
      </div>
    );
  }

  if (overviewQuery.isLoading || snapshotQuery.isLoading) {
    return (
      <div className="page">
        <Spinner label="Loading analytics..." />
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Analytics & Reporting</h1>
      <p className="page-subtitle">Visualize operational, financial, and production performance over time.</p>

      <div className="grid" style={{ gridTemplateColumns: "1fr", marginBottom: 12 }}>
        <Card>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <strong>Filter metric</strong>
            <div style={{ minWidth: 230 }}>
              <Select value={metricName} onChange={(event) => setMetricName(event.target.value)}>
                <option value="">All metrics</option>
                <option value="yield">Yield</option>
                <option value="water">Water</option>
                <option value="temperature">Temperature</option>
                <option value="humidity">Humidity</option>
              </Select>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)" }}>
        <TrendChart title="Metric Trend" data={chartData.length ? chartData : [{ name: "No data", value: 0 }]} />

        <Card>
          <h3 style={{ marginTop: 0 }}>Financial Snapshot</h3>
          <div className="grid">
            <div>
              <small className="muted">Total Revenue</small>
              <div style={{ fontSize: 24, fontWeight: 800 }}>
                {formatCurrency(overviewQuery.data?.salesRevenue ?? 0)}
              </div>
            </div>
            <div>
              <small className="muted">Total Expenses</small>
              <div style={{ fontSize: 24, fontWeight: 800 }}>{formatCurrency(overviewQuery.data?.expenses ?? 0)}</div>
            </div>
            <div>
              <small className="muted">Net</small>
              <div style={{ fontSize: 24, fontWeight: 800 }}>
                {formatCurrency((overviewQuery.data?.salesRevenue ?? 0) - (overviewQuery.data?.expenses ?? 0))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
