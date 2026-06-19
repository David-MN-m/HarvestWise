import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Cloud, Sparkles } from "lucide-react";
import {
  askAiChat,
  generateRecommendations,
  getAiStatus,
  getFarmAiContext,
  listAiInsights
} from "../../api/ai";
import { syncFarmWeather, getWeatherProviderStatus } from "../../api/weather";
import { useFarm } from "../../hooks/useFarm";
import { getApiErrorMessage } from "../../lib/apiError";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Input } from "../../components/ui/Input";
import { Spinner } from "../../components/ui/Spinner";
import { WeatherPanel } from "../../components/weather/WeatherPanel";

export function InsightsPage() {
  const queryClient = useQueryClient();
  const { selectedFarmId, selectedFarm } = useFarm();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);

  const statusQuery = useQuery({ queryKey: ["ai-status"], queryFn: getAiStatus });

  const weatherStatusQuery = useQuery({
    queryKey: ["weather-status"],
    queryFn: getWeatherProviderStatus
  });

  const contextQuery = useQuery({
    queryKey: ["ai-context", selectedFarmId],
    queryFn: () => getFarmAiContext(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const insightsQuery = useQuery({
    queryKey: ["ai-insights", selectedFarmId],
    queryFn: () => listAiInsights(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const syncMutation = useMutation({
    mutationFn: () => syncFarmWeather(selectedFarmId!),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["ai-context", selectedFarmId] });
      void queryClient.invalidateQueries({ queryKey: ["analytics-overview", selectedFarmId] });
    }
  });

  const recommendMutation = useMutation({
    mutationFn: () => generateRecommendations(selectedFarmId!, true),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["ai-insights", selectedFarmId] });
      void queryClient.invalidateQueries({ queryKey: ["ai-context", selectedFarmId] });
    }
  });

  const chatMutation = useMutation({
    mutationFn: (q: string) => askAiChat(selectedFarmId!, q),
    onSuccess: (data) => {
      setAnswer(data.answer);
      setQuestion("");
      void queryClient.invalidateQueries({ queryKey: ["ai-insights", selectedFarmId] });
    }
  });

  if (!selectedFarmId) {
    return <EmptyState title="Select a farm" message="Choose a farm to sync weather and get AI recommendations." />;
  }

  function onAsk(event: FormEvent) {
    event.preventDefault();
    if (!question.trim()) return;
    chatMutation.mutate(question.trim());
  }

  const weather = contextQuery.data?.weather;

  return (
    <div className="page">
      <p className="page-subtitle" style={{ marginTop: 0 }}>
        Live weather + farm data analyzed for <strong style={{ color: "var(--lime)" }}>{selectedFarm?.name}</strong>
      </p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: "1rem" }}>
        <Button
          variant="secondary"
          disabled={syncMutation.isPending}
          onClick={() => syncMutation.mutate()}
        >
          <Cloud size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
          {syncMutation.isPending ? "Syncing..." : "Sync weather (public data)"}
        </Button>
        <Button disabled={recommendMutation.isPending} onClick={() => recommendMutation.mutate()}>
          <Sparkles size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
          {recommendMutation.isPending ? "Analyzing..." : "Generate AI recommendations"}
        </Button>
      </div>

      {syncMutation.isError ? (
        <p className="error-text">{getApiErrorMessage(syncMutation.error, "Weather sync failed")}</p>
      ) : null}
      {recommendMutation.isError ? (
        <p className="error-text">{getApiErrorMessage(recommendMutation.error, "Could not generate recommendations")}</p>
      ) : null}

      {statusQuery.data ? (
        <p className="muted" style={{ fontSize: 13, marginBottom: "0.5rem" }}>{statusQuery.data.message}</p>
      ) : null}
      {weatherStatusQuery.data ? (
        <p className="muted" style={{ fontSize: 12, marginBottom: "1rem" }}>
          Weather source: <strong>{weatherStatusQuery.data.activeProvider}</strong>
          {weatherStatusQuery.data.googleConfigured ? " · Google API active" : " · add GOOGLE_WEATHER_API_KEY for Google"}
        </p>
      ) : null}

      {contextQuery.isLoading ? (
        <Spinner label="Loading farm context..." />
      ) : (
        <WeatherPanel
          weather={
            weather
              ? {
                  summary: weather.summary,
                  temperatureC: weather.temperatureC,
                  humidityPercent: weather.humidityPercent,
                  alertLevel: weather.alertLevel,
                  source: "open-meteo"
                }
              : syncMutation.data
                ? {
                    summary: syncMutation.data.summary,
                    temperatureC: syncMutation.data.current.temperatureC,
                    humidityPercent: syncMutation.data.current.humidityPercent,
                    rainfallMm: syncMutation.data.current.rainfallMm,
                    windKph: syncMutation.data.current.windKph
                  }
                : null
          }
        />
      )}

      <Card accent style={{ marginTop: "1rem", marginBottom: "1rem" }}>
        <h3 style={{ marginTop: 0 }}>Ask HarvestWise</h3>
        <form onSubmit={onAsk} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <Input
              label="Your question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Should I spray this week given the forecast?"
            />
          </div>
          <Button type="submit" disabled={chatMutation.isPending} style={{ alignSelf: "flex-end" }}>
            {chatMutation.isPending ? "Thinking..." : "Ask"}
          </Button>
        </form>
        {answer ? <div className="highlight" style={{ marginTop: 14 }}>{answer}</div> : null}
      </Card>

      {insightsQuery.isLoading ? (
        <Spinner label="Loading insights..." />
      ) : (insightsQuery.data ?? []).length === 0 ? (
        <EmptyState
          title="No insights yet"
          message="Sync weather, then generate recommendations — or ask a question above."
        />
      ) : (
        <div className="grid" style={{ gap: 12 }}>
          {(insightsQuery.data ?? []).map((insight) => (
            <Card key={insight.id}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <h3 style={{ margin: 0, fontSize: 15 }}>{insight.title}</h3>
                <span className="muted" style={{ fontSize: 12 }}>
                  {insight.type} · {new Date(insight.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p style={{ margin: "10px 0 0", lineHeight: 1.6, color: "var(--text-muted)" }}>{insight.summary}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
