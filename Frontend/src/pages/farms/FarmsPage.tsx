import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFarm } from "../../api/farms";
import { useFarm } from "../../hooks/useFarm";
import { getApiErrorMessage } from "../../lib/apiError";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";

export function FarmsPage() {
  const queryClient = useQueryClient();
  const { farms, farmsLoading, selectedFarmId, setSelectedFarmId } = useFarm();
  const [form, setForm] = useState({
    name: "",
    locationName: "",
    latitude: "6.5244",
    longitude: "3.3792",
    sizeHectares: "",
    farmType: "MIXED"
  });
  const [error, setError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: createFarm,
    onSuccess: async (farm) => {
      await queryClient.invalidateQueries({ queryKey: ["farms"] });
      setSelectedFarmId(farm.id);
      setForm({
        name: "",
        locationName: "",
        latitude: "6.5244",
        longitude: "3.3792",
        sizeHectares: "",
        farmType: "MIXED"
      });
      setError(null);
    },
    onError: (mutationError) => {
      setError(getApiErrorMessage(mutationError, "Unable to create farm"));
    }
  });

  const farmsByType = useMemo(() => {
    const summary = { CROP: 0, LIVESTOCK: 0, MIXED: 0 };
    farms.forEach((farm) => {
      summary[farm.farmType] += 1;
    });
    return summary;
  }, [farms]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    createMutation.mutate({
      name: form.name,
      locationName: form.locationName || undefined,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      sizeHectares: form.sizeHectares ? Number(form.sizeHectares) : undefined,
      farmType: form.farmType as "CROP" | "LIVESTOCK" | "MIXED"
    });
  }

  if (farmsLoading) {
    return (
      <div className="page">
        <Spinner label="Loading farms..." />
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Farm Profiles</h1>
      <p className="page-subtitle">Digitize farms, assign geography, and manage multi-farm operations.</p>

      <div className="grid" style={{ gridTemplateColumns: "minmax(0, 360px) minmax(0, 1fr)" }}>
        <Card accent style={{ borderTopWidth: 3 }}>
          <h3 style={{ marginTop: 0, color: "var(--brand)" }}>➕ Create Farm</h3>
          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <Input
              label="Farm Name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="My Farm"
              required
            />
            <Input
              label="Location Name"
              value={form.locationName}
              onChange={(event) => setForm((current) => ({ ...current, locationName: event.target.value }))}
              placeholder="e.g., Northern Field"
            />
            <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <Input
                label="Latitude"
                type="number"
                step="0.000001"
                value={form.latitude}
                onChange={(event) => setForm((current) => ({ ...current, latitude: event.target.value }))}
                required
              />
              <Input
                label="Longitude"
                type="number"
                step="0.000001"
                value={form.longitude}
                onChange={(event) => setForm((current) => ({ ...current, longitude: event.target.value }))}
                required
              />
            </div>
            <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <Input
                label="Size (ha)"
                type="number"
                step="0.01"
                value={form.sizeHectares}
                onChange={(event) => setForm((current) => ({ ...current, sizeHectares: event.target.value }))}
              />
              <Select
                label="Farm Type"
                value={form.farmType}
                onChange={(event) => setForm((current) => ({ ...current, farmType: event.target.value }))}
              >
                <option value="MIXED">Mixed</option>
                <option value="CROP">Crop</option>
                <option value="LIVESTOCK">Livestock</option>
              </Select>
            </div>

            {error ? (
              <div
                style={{
                  padding: "0.75rem",
                  borderRadius: 10,
                  background: "rgba(255, 107, 107, 0.15)",
                  border: "1px solid rgba(255, 107, 107, 0.3)",
                  color: "#ffc4c4",
                  fontSize: 13
                }}
              >
                {error}
              </div>
            ) : null}
            <Button type="submit" disabled={createMutation.isPending} style={{ width: "100%", fontSize: 15 }}>
              {createMutation.isPending ? "Creating..." : "Create Farm"}
            </Button>
          </form>
        </Card>

        <div className="grid">
          <Card accent style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>Farm Overview:</div>
            <Badge text={`🌾 Crop: ${farmsByType.CROP}`} tone="default" />
            <Badge text={`🐄 Livestock: ${farmsByType.LIVESTOCK}`} tone="ok" />
            <Badge text={`🔀 Mixed: ${farmsByType.MIXED}`} tone="warn" />
          </Card>

          {farms.length === 0 ? (
            <EmptyState title="No farms yet" message="Create your first farm profile to activate mapping and operational dashboards." />
          ) : (
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
              {farms.map((farm) => (
                <Card
                  key={farm.id}
                  accent={selectedFarmId === farm.id}
                  style={{
                    cursor: "pointer",
                    border: selectedFarmId === farm.id ? "2px solid var(--brand)" : "1px solid rgba(133, 207, 75, 0.2)",
                    transition: "all 0.2s ease"
                  }}
                  onClick={() => setSelectedFarmId(farm.id)}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "var(--brand)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 24px rgba(133, 207, 75, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = selectedFarmId === farm.id ? "var(--brand)" : "rgba(133, 207, 75, 0.2)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "start" }}>
                    <div>
                      <h3 style={{ margin: "0 0 0.5rem", color: "var(--text)", fontSize: 16 }}>{farm.name}</h3>
                      <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 12 }}>
                        📍 {farm.locationName || "No location"} • 📏 {farm.sizeHectares ?? "N/A"} ha
                      </p>
                    </div>
                    <Badge text={farm.farmType} tone={farm.farmType === "MIXED" ? "ok" : "default"} />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
