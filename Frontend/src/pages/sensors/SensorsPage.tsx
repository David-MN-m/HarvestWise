import { useQuery } from "@tanstack/react-query";
import { listSensors } from "../../api/iot";
import { useFarm } from "../../hooks/useFarm";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Spinner } from "../../components/ui/Spinner";

export function SensorsPage() {
  const { selectedFarmId, selectedFarm } = useFarm();

  const sensorsQuery = useQuery({
    queryKey: ["sensors", selectedFarmId],
    queryFn: () => listSensors(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  if (!selectedFarmId) {
    return <EmptyState title="Select a farm" message="Choose a farm from the top bar to view sensors." />;
  }

  if (sensorsQuery.isLoading) return <Spinner label="Loading sensors..." />;

  const sensors = sensorsQuery.data ?? [];

  return (
    <div className="page">
      <p className="page-subtitle" style={{ marginTop: 0 }}>
        IoT devices registered on {selectedFarm?.name}
      </p>

      {sensors.length === 0 ? (
        <EmptyState
          title="No sensors yet"
          message="Register sensors via the API or seed script to see live readings on your dashboard."
        />
      ) : (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {sensors.map((sensor) => (
            <Card key={sensor.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>{sensor.name}</h3>
                <Badge text={sensor.isActive ? "Active" : "Inactive"} tone={sensor.isActive ? "success" : "warning"} />
              </div>
              <p className="muted" style={{ margin: "8px 0 0", fontSize: 13 }}>
                {sensor.sensorType.replace(/_/g, " ")}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-muted)" }}>ID: {sensor.deviceIdentifier}</p>
              {sensor.unit ? (
                <p style={{ margin: "8px 0 0", fontSize: 12 }}>Unit: {sensor.unit}</p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
