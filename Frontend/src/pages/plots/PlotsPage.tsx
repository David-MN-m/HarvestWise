import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createPlot, listPlots } from "../../api/plots";
import { useFarm } from "../../hooks/useFarm";
import { getApiErrorMessage } from "../../lib/apiError";
import { calculatePolygonAreaHectares, LatLngPoint, polygonToGeoJson } from "../../lib/area";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";
import { FarmMapEditor } from "../../components/map/FarmMapEditor";

export function PlotsPage() {
  const queryClient = useQueryClient();
  const { selectedFarm, selectedFarmId } = useFarm();
  const [plotName, setPlotName] = useState("");
  const [purpose, setPurpose] = useState("CROP");
  const [mapPoints, setMapPoints] = useState<LatLngPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  const plotsQuery = useQuery({
    queryKey: ["plots", selectedFarmId],
    queryFn: () => listPlots(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const createMutation = useMutation({
    mutationFn: createPlot,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["plots", selectedFarmId] });
      setPlotName("");
      setPurpose("CROP");
      setMapPoints([]);
      setError(null);
    },
    onError: (mutationError) => {
      setError(getApiErrorMessage(mutationError, "Unable to create plot"));
    }
  });

  const areaHectares = useMemo(() => calculatePolygonAreaHectares(mapPoints), [mapPoints]);

  if (!selectedFarmId || !selectedFarm) {
    return (
      <div className="page">
        <EmptyState title="No farm selected" message="Pick a farm from the top bar before mapping plots." />
      </div>
    );
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    createMutation.mutate({
      farmId: selectedFarmId,
      name: plotName,
      purpose: purpose as "CROP" | "LIVESTOCK" | "GREENHOUSE" | "MIXED" | "STORAGE" | "OTHER",
      boundaryGeoJson: polygonToGeoJson(mapPoints) ?? undefined,
      areaHectares: areaHectares > 0 ? Number(areaHectares.toFixed(2)) : undefined
    });
  }

  return (
    <div className="page">
      <p className="page-subtitle" style={{ marginTop: 0 }}>
        Define field boundaries and convert land zones into data containers on {selectedFarm.name}.
      </p>

      <div className="grid" style={{ gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)" }}>
        <FarmMapEditor points={mapPoints} setPoints={setMapPoints} />

        <div className="grid">
          <Card>
            <h3 style={{ marginTop: 0 }}>Create Plot on {selectedFarm.name}</h3>
            <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
              <Input label="Plot Name" value={plotName} onChange={(event) => setPlotName(event.target.value)} required />
              <Select label="Purpose" value={purpose} onChange={(event) => setPurpose(event.target.value)}>
                <option value="CROP">Crop</option>
                <option value="LIVESTOCK">Livestock</option>
                <option value="GREENHOUSE">Greenhouse</option>
                <option value="MIXED">Mixed</option>
                <option value="STORAGE">Storage</option>
                <option value="OTHER">Other</option>
              </Select>
              <small className="muted">Estimated area from map: {areaHectares.toFixed(2)} ha</small>
              {error ? <small className="error-text">{error}</small> : null}
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Saving..." : "Save plot"}
              </Button>
            </form>
          </Card>

          <Card>
            <h3 style={{ marginTop: 0 }}>Saved Plots</h3>
            {plotsQuery.isLoading ? (
              <Spinner label="Loading plots..." />
            ) : plotsQuery.data && plotsQuery.data.length > 0 ? (
              <div className="grid">
                {plotsQuery.data.map((plot) => (
                  <div key={plot.id} style={{ border: "1px solid rgba(132, 207, 75, 0.2)", borderRadius: 10, padding: "0.58rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <strong>{plot.name}</strong>
                      <Badge text={plot.purpose} />
                    </div>
                    <small className="muted">Area: {plot.areaHectares ?? "N/A"} ha</small>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No plots yet" message="Create your first zone from the map editor." />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
