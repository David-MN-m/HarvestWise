import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCrop, listCrops } from "../../api/crops";
import { listPlots } from "../../api/plots";
import { useFarm } from "../../hooks/useFarm";
import { getApiErrorMessage } from "../../lib/apiError";
import { formatDate } from "../../lib/format";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";

export function CropsPage() {
  const queryClient = useQueryClient();
  const { selectedFarmId } = useFarm();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    variety: "",
    plotId: "",
    plantingDate: new Date().toISOString().slice(0, 10),
    expectedHarvestDate: "",
    stage: "PLANNED",
    expectedYieldKg: ""
  });

  const cropsQuery = useQuery({
    queryKey: ["crops", selectedFarmId],
    queryFn: () => listCrops(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const plotsQuery = useQuery({
    queryKey: ["plots", selectedFarmId],
    queryFn: () => listPlots(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const createMutation = useMutation({
    mutationFn: createCrop,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["crops", selectedFarmId] });
      setForm((current) => ({
        ...current,
        name: "",
        variety: "",
        plotId: "",
        expectedHarvestDate: "",
        expectedYieldKg: ""
      }));
      setError(null);
    },
    onError: (mutationError) => {
      setError(getApiErrorMessage(mutationError, "Unable to create crop"));
    }
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!selectedFarmId) return;

    createMutation.mutate({
      farmId: selectedFarmId,
      name: form.name,
      variety: form.variety || undefined,
      plotId: form.plotId || undefined,
      plantingDate: new Date(form.plantingDate).toISOString(),
      expectedHarvestDate: form.expectedHarvestDate ? new Date(form.expectedHarvestDate).toISOString() : undefined,
      stage: form.stage as "PLANNED" | "GERMINATION" | "VEGETATIVE" | "FLOWERING" | "FRUITING" | "HARVESTED",
      expectedYieldKg: form.expectedYieldKg ? Number(form.expectedYieldKg) : undefined
    });
  }

  if (!selectedFarmId) {
    return (
      <div className="page">
        <EmptyState title="No farm selected" message="Choose a farm to manage crop lifecycle." />
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Crop Management</h1>
      <p className="page-subtitle">Track crop lifecycle, planting decisions, and expected outcomes by plot.</p>

      <div className="grid" style={{ gridTemplateColumns: "minmax(0, 330px) minmax(0, 1fr)" }}>
        <Card>
          <h3 style={{ marginTop: 0 }}>Register Crop</h3>
          <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
            <Input
              label="Crop Name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
            />
            <Input
              label="Variety"
              value={form.variety}
              onChange={(event) => setForm((current) => ({ ...current, variety: event.target.value }))}
            />
            <Select
              label="Plot"
              value={form.plotId}
              onChange={(event) => setForm((current) => ({ ...current, plotId: event.target.value }))}
            >
              <option value="">Unassigned</option>
              {plotsQuery.data?.map((plot) => (
                <option key={plot.id} value={plot.id}>
                  {plot.name}
                </option>
              ))}
            </Select>
            <Input
              label="Planting Date"
              type="date"
              value={form.plantingDate}
              onChange={(event) => setForm((current) => ({ ...current, plantingDate: event.target.value }))}
              required
            />
            <Input
              label="Expected Harvest Date"
              type="date"
              value={form.expectedHarvestDate}
              onChange={(event) => setForm((current) => ({ ...current, expectedHarvestDate: event.target.value }))}
            />
            <Select
              label="Stage"
              value={form.stage}
              onChange={(event) => setForm((current) => ({ ...current, stage: event.target.value }))}
            >
              <option value="PLANNED">Planned</option>
              <option value="GERMINATION">Germination</option>
              <option value="VEGETATIVE">Vegetative</option>
              <option value="FLOWERING">Flowering</option>
              <option value="FRUITING">Fruiting</option>
              <option value="HARVESTED">Harvested</option>
            </Select>
            <Input
              label="Expected Yield (kg)"
              type="number"
              value={form.expectedYieldKg}
              onChange={(event) => setForm((current) => ({ ...current, expectedYieldKg: event.target.value }))}
            />

            {error ? <small className="error-text">{error}</small> : null}
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving..." : "Save crop"}
            </Button>
          </form>
        </Card>

        <Card>
          <h3 style={{ marginTop: 0 }}>Crop Records</h3>
          {cropsQuery.isLoading ? (
            <Spinner label="Loading crops..." />
          ) : cropsQuery.data && cropsQuery.data.length > 0 ? (
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
              {cropsQuery.data.map((crop) => (
                <div key={crop.id} style={{ border: "1px solid rgba(132, 207, 75, 0.2)", borderRadius: 10, padding: "0.7rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <strong>{crop.name}</strong>
                    <Badge text={crop.stage} />
                  </div>
                  <small className="muted" style={{ display: "block", marginTop: 4 }}>
                    Variety: {crop.variety || "N/A"}
                  </small>
                  <small className="muted" style={{ display: "block", marginTop: 2 }}>
                    Planted: {formatDate(crop.plantingDate)}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No crops yet" message="Register your first crop to start lifecycle tracking." />
          )}
        </Card>
      </div>
    </div>
  );
}
