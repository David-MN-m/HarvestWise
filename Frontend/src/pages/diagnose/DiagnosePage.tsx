import { FormEvent, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Camera, CloudOff, RefreshCw, Upload, Wifi } from "lucide-react";
import { diagnoseCropImage, getAiStatus } from "../../api/ai";
import { listCrops } from "../../api/crops";
import { useFarm } from "../../hooks/useFarm";
import { useOfflineDiagnoseSync } from "../../hooks/useOfflineDiagnoseSync";
import { enqueueDiagnoseItem } from "../../lib/offlineDiagnoseQueue";
import { getApiErrorMessage } from "../../lib/apiError";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";
import { Badge } from "../../components/ui/Badge";

export function DiagnosePage() {
  const { selectedFarmId, selectedFarm } = useFarm();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [cropId, setCropId] = useState("");
  const [notes, setNotes] = useState("");
  const [queuedMsg, setQueuedMsg] = useState<string | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof diagnoseCropImage>> | null>(null);

  const { pending, online, syncing, syncPending } = useOfflineDiagnoseSync((count) => {
    setQueuedMsg(`${count} offline diagnosis(es) synced successfully.`);
  });

  const statusQuery = useQuery({ queryKey: ["ai-status"], queryFn: getAiStatus });

  const cropsQuery = useQuery({
    queryKey: ["crops", selectedFarmId],
    queryFn: () => listCrops(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const diagnoseMutation = useMutation({
    mutationFn: () => diagnoseCropImage(selectedFarmId!, file!, { cropId: cropId || undefined, notes: notes || undefined }),
    onSuccess: (data) => {
      setResult(data);
      setQueuedMsg(null);
    }
  });

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (!selectedFarmId) {
    return <EmptyState title="Select a farm" message="Choose a farm to diagnose crop pests and diseases from photos." />;
  }

  function onFileChange(selected: File | null) {
    setFile(selected);
    setResult(null);
    setQueuedMsg(null);
    if (preview) URL.revokeObjectURL(preview);
    if (selected) setPreview(URL.createObjectURL(selected));
    else setPreview(null);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!file) return;

    if (!online) {
      await enqueueDiagnoseItem({
        farmId: selectedFarmId,
        cropId: cropId || undefined,
        notes: notes || undefined,
        fileName: file.name,
        mimeType: file.type,
        blob: file
      });
      setQueuedMsg("Saved offline. Diagnosis will run automatically when you reconnect.");
      setFile(null);
      onFileChange(null);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    diagnoseMutation.mutate();
  }

  return (
    <div className="page">
      <p className="page-subtitle" style={{ marginTop: 0 }}>
        Snap or upload a photo on <strong style={{ color: "var(--lime)" }}>{selectedFarm?.name}</strong>.
        Works offline—photos queue locally and sync when back online.
      </p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: "1rem" }}>
        <Badge text={online ? "Online" : "Offline mode"} tone={online ? "success" : "warning"} />
        {pending.length > 0 ? (
          <Badge text={`${pending.length} queued`} tone="warning" />
        ) : null}
        {!online ? (
          <span className="muted" style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
            <CloudOff size={14} /> Photos saved on device until connection returns
          </span>
        ) : null}
        {pending.length > 0 && online ? (
          <Button variant="secondary" disabled={syncing} onClick={() => void syncPending()}>
            <RefreshCw size={14} style={{ marginRight: 6 }} />
            {syncing ? "Syncing..." : "Sync queue now"}
          </Button>
        ) : null}
      </div>

      {statusQuery.data ? (
        <Card style={{ marginBottom: "1rem", padding: "0.85rem 1rem" }}>
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>{statusQuery.data.message}</p>
        </Card>
      ) : null}

      {queuedMsg ? (
        <Card accent style={{ marginBottom: "1rem", padding: "0.85rem 1rem" }}>
          <p style={{ margin: 0, fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            {online ? <Wifi size={16} /> : <CloudOff size={16} />}
            {queuedMsg}
          </p>
        </Card>
      ) : null}

      <div className="grid" style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: "1rem" }}>
        <Card accent>
          <h3 style={{ marginTop: 0 }}>Upload image</h3>
          <form onSubmit={(e) => void onSubmit(e)} style={{ display: "grid", gap: 12 }}>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: "none" }}
              onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            />

            <div
              style={{
                border: "2px dashed var(--stroke-strong)",
                borderRadius: 12,
                minHeight: 200,
                display: "grid",
                placeItems: "center",
                background: "var(--bg-soft)",
                overflow: "hidden"
              }}
            >
              {preview ? (
                <img src={preview} alt="Preview" style={{ maxWidth: "100%", maxHeight: 280, objectFit: "contain" }} />
              ) : (
                <div style={{ textAlign: "center", color: "var(--text-muted)", padding: 20 }}>
                  <Camera size={40} style={{ marginBottom: 8, opacity: 0.6 }} />
                  <p style={{ margin: 0 }}>Tap to take a photo or choose a file</p>
                </div>
              )}
            </div>

            <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
              <Upload size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
              Choose image
            </Button>

            <Select label="Link to crop (optional)" value={cropId} onChange={(e) => setCropId(e.target.value)}>
              <option value="">— None —</option>
              {(cropsQuery.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.stage})
                </option>
              ))}
            </Select>

            <Input
              label="Symptoms you noticed (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Yellow spots on lower leaves..."
            />

            <Button type="submit" disabled={!file || diagnoseMutation.isPending}>
              {diagnoseMutation.isPending
                ? "Analyzing..."
                : online
                  ? "Diagnose with AI"
                  : "Save for offline diagnosis"}
            </Button>

            {diagnoseMutation.isError ? (
              <p className="error-text">{getApiErrorMessage(diagnoseMutation.error, "Diagnosis failed")}</p>
            ) : null}
          </form>
        </Card>

        <div>
          {diagnoseMutation.isPending ? <Spinner label="AI is analyzing your image..." /> : null}

          {result ? (
            <Card accent>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                <h3 style={{ margin: 0 }}>{result.pestOrDisease}</h3>
                <Badge
                  text={`${Math.round(result.confidence * 100)}% confidence`}
                  tone={result.confidence >= 0.7 ? "success" : "warning"}
                />
              </div>
              <Badge text={`Urgency: ${result.urgency}`} tone={result.urgency === "high" ? "danger" : "neutral"} />

              {result.imageUrl ? (
                <img
                  src={result.imageUrl}
                  alt="Diagnosed"
                  style={{ width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 10, margin: "12px 0" }}
                />
              ) : null}

              <p style={{ lineHeight: 1.65, color: "var(--text-muted)" }}>{result.diagnosis}</p>

              <h4 style={{ marginBottom: 8 }}>Recommended actions</h4>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, color: "var(--text-muted)" }}>
                {result.treatments.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>

              <h4 style={{ marginBottom: 8, marginTop: 16 }}>Prevention</h4>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, color: "var(--text-muted)" }}>
                {result.prevention.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>

              {result.urgency === "high" ? (
                <p className="highlight" style={{ marginTop: 14, fontSize: 13 }}>
                  High urgency — SMS alert sent to enabled numbers if Twilio is configured.
                </p>
              ) : null}
            </Card>
          ) : (
            <EmptyState
              title="Results appear here"
              message="Upload in the field even without signal. Queued photos analyze when you're back online."
            />
          )}
        </div>
      </div>
    </div>
  );
}
