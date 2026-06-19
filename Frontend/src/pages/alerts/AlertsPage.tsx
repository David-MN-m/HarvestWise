import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listNotifications, markNotificationRead } from "../../api/notifications";
import { useFarm } from "../../hooks/useFarm";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Spinner } from "../../components/ui/Spinner";

export function AlertsPage() {
  const queryClient = useQueryClient();
  const { selectedFarmId, selectedFarm } = useFarm();

  const alertsQuery = useQuery({
    queryKey: ["notifications", selectedFarmId],
    queryFn: () => listNotifications(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const markReadMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications", selectedFarmId] });
      void queryClient.invalidateQueries({ queryKey: ["analytics-overview", selectedFarmId] });
    }
  });

  if (!selectedFarmId) {
    return <EmptyState title="Select a farm" message="Choose a farm to view alerts and notifications." />;
  }

  if (alertsQuery.isLoading) return <Spinner label="Loading alerts..." />;

  const alerts = alertsQuery.data ?? [];

  return (
    <div className="page">
      <p className="page-subtitle" style={{ marginTop: 0 }}>
        Notifications for {selectedFarm?.name}
      </p>

      {alerts.length === 0 ? (
        <EmptyState title="All clear" message="No alerts for this farm. You're up to date." />
      ) : (
        <div className="grid" style={{ gap: 12 }}>
          {alerts.map((alert) => (
            <Card key={alert.id} style={{ opacity: alert.isRead ? 0.75 : 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <h3 style={{ margin: 0, fontSize: 15 }}>{alert.title}</h3>
                    <Badge
                      text={alert.severity}
                      tone={alert.severity === "CRITICAL" ? "danger" : alert.severity === "WARNING" ? "warning" : "neutral"}
                    />
                  </div>
                  <p style={{ margin: 0, color: "var(--text-muted)", lineHeight: 1.55 }}>{alert.message}</p>
                  <p className="muted" style={{ margin: "8px 0 0", fontSize: 12 }}>
                    {alert.type} · {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </div>
                {!alert.isRead ? (
                  <Button variant="secondary" onClick={() => markReadMutation.mutate(alert.id)}>
                    Mark read
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
