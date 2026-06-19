import { useMemo } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { getAnalyticsOverview, listAnalyticsSnapshots } from "../../api/analytics";
import { listSensors, listSensorReadings } from "../../api/iot";
import { useFarm } from "../../hooks/useFarm";
import { EmptyState } from "../../components/ui/EmptyState";
import { Spinner } from "../../components/ui/Spinner";
import { MetricCard } from "../../components/ui/MetricCard";
import { TrendChart } from "../../components/charts/TrendChart";
import { DonutChart } from "../../components/charts/DonutChart";
import {
  computeFieldHealthPercent,
  genericGoodStatus,
  moistureStatus,
  pickLatestByType
} from "../../lib/sensorMetrics";

export function DashboardPage() {
  const { selectedFarm, selectedFarmId, farmsLoading } = useFarm();

  const overviewQuery = useQuery({
    queryKey: ["analytics-overview", selectedFarmId],
    queryFn: () => getAnalyticsOverview(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const snapshotsQuery = useQuery({
    queryKey: ["analytics-snapshots", selectedFarmId],
    queryFn: () => listAnalyticsSnapshots(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const sensorsQuery = useQuery({
    queryKey: ["sensors", selectedFarmId],
    queryFn: () => listSensors(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const sensors = sensorsQuery.data ?? [];

  const readingQueries = useQueries({
    queries: sensors.slice(0, 12).map((sensor) => ({
      queryKey: ["sensor-readings", sensor.id],
      queryFn: () => listSensorReadings(sensor.id, 1),
      enabled: !!selectedFarmId && sensors.length > 0
    }))
  });

  const envMetrics = useMemo(() => {
    const map = new Map<string, import("../../types/api").SensorReading[]>();
    sensors.forEach((sensor, index) => {
      const data = readingQueries[index]?.data;
      if (data?.length) map.set(sensor.id, data);
    });
    return pickLatestByType(sensors, map);
  }, [sensors, readingQueries]);

  const trendData = useMemo(() => {
    if (snapshotsQuery.data && snapshotsQuery.data.length > 0) {
      return snapshotsQuery.data
        .slice(0, 14)
        .reverse()
        .map((item) => ({
          name: new Date(item.generatedAt).toLocaleDateString(undefined, { weekday: "short" }),
          value: item.metricValue
        }));
    }
    const o = overviewQuery.data;
    if (!o) return [];
    return [
      { name: "Plots", value: o.plotCount },
      { name: "Crops", value: o.activeCropCount },
      { name: "Stock", value: o.livestockCount },
      { name: "GH", value: o.greenhouseCount },
      { name: "Alerts", value: o.unreadNotificationCount }
    ];
  }, [overviewQuery.data, snapshotsQuery.data]);

  const sensorDonut = useMemo(() => {
    const active = sensors.filter((s) => s.isActive).length;
    const warning = overviewQuery.data?.unreadNotificationCount ?? 0;
    return [
      { name: "Active", value: Math.max(active, sensors.length > 0 ? 1 : 0), color: "#8fd14f" },
      { name: "Warning", value: warning, color: "#f5a623" }
    ];
  }, [sensors, overviewQuery.data]);

  if (farmsLoading) {
    return <Spinner label="Loading farms..." />;
  }

  if (!selectedFarmId || !selectedFarm) {
    return (
      <EmptyState
        title="No farm selected"
        message="Create a farm in Settings to start monitoring real-time operations."
        actionLabel="Go to Settings"
        actionTo="/settings"
      />
    );
  }

  if (overviewQuery.isLoading) {
    return <Spinner label="Building dashboard..." />;
  }

  const overview = overviewQuery.data;
  if (!overview) {
    return <EmptyState title="Dashboard unavailable" message="Unable to load analytics for this farm." />;
  }

  const fieldHealth = computeFieldHealthPercent(overview.plotCount, overview.activeCropCount);
  const soil = envMetrics.soilMoisture;
  const temp = envMetrics.temperature;
  const humidity = envMetrics.humidity;

  const donutData =
    sensorDonut.length > 0
      ? sensorDonut
      : [
          { name: "Active", value: 0, color: "#8fd14f" },
          { name: "Warning", value: 0, color: "#f5a623" }
        ];

  return (
    <div className="page">
      <p className="page-subtitle" style={{ marginTop: 0 }}>
        Real-time snapshot for <strong style={{ color: "var(--lime)" }}>{selectedFarm.name}</strong>
      </p>

      <div className="metric-grid">
        <MetricCard
          label="Soil Moisture"
          value={soil ? `${Math.round(soil.value)}${soil.unit}` : "—"}
          statusLabel={soil ? moistureStatus(soil.value).label : "No sensor"}
          statusLevel={soil ? moistureStatus(soil.value).level : "warning"}
        />
        <MetricCard
          label="Temperature"
          value={temp ? `${Math.round(temp.value)}${temp.unit}` : "—"}
          statusLabel={temp ? genericGoodStatus("Good").label : "No sensor"}
          statusLevel={temp ? "good" : "warning"}
        />
        <MetricCard
          label="Humidity"
          value={humidity ? `${Math.round(humidity.value)}${humidity.unit}` : "—"}
          statusLabel={humidity ? genericGoodStatus("Good").label : "No sensor"}
          statusLevel={humidity ? "good" : "warning"}
        />
        <MetricCard
          label="Field Health"
          value={`${fieldHealth}%`}
          statusLabel={fieldHealth >= 70 ? "Healthy" : fieldHealth >= 40 ? "Fair" : "Needs attention"}
          statusLevel={fieldHealth >= 70 ? "optimal" : fieldHealth >= 40 ? "good" : "warning"}
        />
      </div>

      <div className="dashboard-charts">
        <TrendChart title="Field Health Overview" data={trendData} />
        <DonutChart
          title="Sensor Status"
          data={donutData}
          centerLabel={String(sensors.length)}
        />
      </div>
    </div>
  );
}
