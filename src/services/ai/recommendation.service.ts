import { RecommendationType } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { buildFarmContext, FarmContext } from "./farmContext.service";
import { chatCompletion, isLlmConfigured } from "./llm.service";
import { syncFarmWeatherFromPublicSources } from "../weather/weatherSync.service";

export interface GeneratedRecommendation {
  type: RecommendationType;
  title: string;
  summary: string;
  confidence: number;
  suggestedActions: string[];
}

function contextToPrompt(ctx: FarmContext): string {
  return JSON.stringify(
    {
      farm: ctx.farm,
      stats: ctx.stats,
      crops: ctx.crops.map((c) => ({
        name: c.name,
        stage: c.stage,
        openIssues: c.issues?.length ?? 0
      })),
      weather: ctx.weather,
      alerts: ctx.unreadAlerts,
      sensors: ctx.sensors.map((s) => s.sensorType)
    },
    null,
    2
  );
}

function ruleBasedRecommendations(ctx: FarmContext): GeneratedRecommendation[] {
  const recs: GeneratedRecommendation[] = [];
  const w = ctx.weather;

  if (!w) {
    recs.push({
      type: RecommendationType.RISK,
      title: "Sync public weather data",
      summary:
        "No weather snapshot exists for this farm yet. Run a weather sync so recommendations can factor in temperature, rain, and humidity for your location.",
      confidence: 0.95,
      suggestedActions: ["Open Insights and tap Sync weather & public data", "Confirm farm latitude/longitude are correct"]
    });
  } else {
    if ((w.temperatureC ?? 0) >= 32) {
      recs.push({
        type: RecommendationType.IRRIGATION,
        title: "Heat stress irrigation plan",
        summary: `Temperature is about ${Math.round(w.temperatureC!)}°C. Increase irrigation frequency for shallow-rooted crops and avoid midday spraying.`,
        confidence: 0.82,
        suggestedActions: ["Irrigate early morning or evening", "Mulch exposed soil", "Monitor leaf wilt on sensitive crops"]
      });
    }
    if ((w.humidityPercent ?? 0) >= 75) {
      recs.push({
        type: RecommendationType.CROP,
        title: "High humidity — fungal risk",
        summary:
          "Humidity is elevated. Improve canopy airflow, scout for leaf spots, and avoid overhead irrigation until humidity drops.",
        confidence: 0.78,
        suggestedActions: ["Scout fields within 48 hours", "Document symptoms with photos in Crop Diagnose", "Remove infected debris"]
      });
    }
    if (w.alertLevel === "WARNING" || w.alertLevel === "SEVERE") {
      recs.push({
        type: RecommendationType.RISK,
        title: "Weather alert active",
        summary: w.summary ?? "Adverse weather is forecast. Secure equipment, check drainage, and protect livestock shelters.",
        confidence: 0.88,
        suggestedActions: ["Review 7-day forecast in dashboard", "Delay non-essential field work", "Notify farm team via Alerts"]
      });
    }
  }

  if (ctx.stats.openIssueCount > 0) {
    recs.push({
      type: RecommendationType.CROP,
      title: "Open crop health issues",
      summary: `You have ${ctx.stats.openIssueCount} open pest or disease reports. Prioritize identification and treatment before spread.`,
      confidence: 0.85,
      suggestedActions: ["Use Crop Diagnose with clear photos", "Log treatments as crop activities", "Isolate affected plots if needed"]
    });
  }

  if (ctx.stats.activeCrops > 0 && ctx.stats.activeSensors === 0) {
    recs.push({
      type: RecommendationType.GREENHOUSE,
      title: "Add sensors when ready",
      summary:
        "Public weather covers your region; field-level sensors will improve irrigation and microclimate decisions once hardware is installed.",
      confidence: 0.7,
      suggestedActions: ["Start with soil moisture sensors on priority plots", "Sync weather weekly until sensors are live"]
    });
  }

  if (recs.length === 0) {
    recs.push({
      type: RecommendationType.CROP,
      title: "Operations look stable",
      summary:
        "Based on current weather and farm records, no urgent risks detected. Keep logging crop stages and scouting weekly.",
      confidence: 0.65,
      suggestedActions: ["Maintain crop activity logs", "Re-sync weather after major forecast changes"]
    });
  }

  return recs;
}

async function llmRecommendations(ctx: FarmContext): Promise<GeneratedRecommendation[]> {
  const system = `You are HarvestWise, an agronomy assistant for smallholder and commercial farms in Africa and globally.
Use ONLY the JSON farm context provided. Return valid JSON array (max 5 items) with objects:
{ "type": "CROP"|"IRRIGATION"|"LIVESTOCK"|"GREENHOUSE"|"RISK", "title": string, "summary": string, "confidence": 0-1, "suggestedActions": string[] }
Be practical, specific to the farm's crops and weather. No markdown.`;

  const raw = await chatCompletion([
    { role: "system", content: system },
    { role: "user", content: `Farm context:\n${contextToPrompt(ctx)}\n\nGenerate prioritized recommendations.` }
  ]);

  if (!raw) return ruleBasedRecommendations(ctx);

  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned) as GeneratedRecommendation[];
    if (!Array.isArray(parsed) || parsed.length === 0) return ruleBasedRecommendations(ctx);
    return parsed.slice(0, 5).map((r) => ({
      type: (r.type as RecommendationType) ?? RecommendationType.CROP,
      title: r.title,
      summary: r.summary,
      confidence: Math.min(1, Math.max(0, r.confidence ?? 0.7)),
      suggestedActions: r.suggestedActions ?? []
    }));
  } catch {
    return ruleBasedRecommendations(ctx);
  }
}

export async function generateAndStoreRecommendations(
  userId: string,
  farmId: string,
  options: { syncWeatherFirst?: boolean } = {}
) {
  if (options.syncWeatherFirst !== false) {
    await syncFarmWeatherFromPublicSources(farmId);
  }

  const ctx = await buildFarmContext(userId, farmId);
  const recommendations = isLlmConfigured() ? await llmRecommendations(ctx) : ruleBasedRecommendations(ctx);

  const stored = await Promise.all(
    recommendations.map((rec) =>
      prisma.aiInsight.create({
        data: {
          farmId,
          type: rec.type,
          title: rec.title,
          summary: rec.summary,
          confidence: rec.confidence,
          payloadJson: JSON.stringify({ suggestedActions: rec.suggestedActions, source: isLlmConfigured() ? "openai" : "rules" })
        }
      })
    )
  );

  return { context: ctx, recommendations, insights: stored, usedLlm: isLlmConfigured() };
}

export async function answerFarmQuestion(userId: string, farmId: string, question: string) {
  const ctx = await buildFarmContext(userId, farmId);

  if (isLlmConfigured()) {
    const answer = await chatCompletion([
      {
        role: "system",
        content:
          "You are HarvestWise farm AI. Answer concisely with actionable steps for the farmer. Use the farm context JSON. If unsure, say what data to collect."
      },
      { role: "user", content: `Context:\n${contextToPrompt(ctx)}\n\nQuestion: ${question}` }
    ]);

    if (answer) {
      return {
        type: RecommendationType.CROP,
        title: "AI farm assistant",
        answer,
        suggestedAction: "Review weather sync and crop logs to validate this advice.",
        usedLlm: true
      };
    }
  }

  const lower = question.toLowerCase();
  let type = RecommendationType.GREENHOUSE;
  let title = "HarvestWise guidance";
  let answer =
    "Sync weather data first, then generate recommendations. Ask about irrigation, pests, weather, or specific crops.";
  let suggestedAction = "Use Sync weather & recommendations on the Insights page.";

  if (lower.includes("weather") || lower.includes("rain")) {
    type = RecommendationType.RISK;
    title = "Weather-based guidance";
    answer = ctx.weather
      ? `${ctx.weather.summary ?? "Current conditions logged."} Alert level: ${ctx.weather.alertLevel}. Plan field work around rain and heat.`
      : "No weather synced yet. Run public data sync for your farm coordinates.";
    suggestedAction = "Sync weather from Insights.";
  } else if (lower.includes("pest") || lower.includes("disease") || lower.includes("infect")) {
    type = RecommendationType.CROP;
    title = "Pest & disease help";
    answer =
      "Upload a clear photo in Crop Diagnose (leaf fill the frame, good light). Note spread pattern and crop stage for best results.";
    suggestedAction = "Open Crop Diagnose and attach an image.";
  } else if (lower.includes("irrigat") || lower.includes("water")) {
    type = RecommendationType.IRRIGATION;
    title = "Irrigation advice";
    const temp = ctx.weather?.temperatureC;
    answer = temp
      ? `At ~${Math.round(temp)}°C, irrigate early morning. ${ctx.stats.activeSensors ? "Check soil moisture sensors before run." : "Sync weather until soil sensors are installed."}`
      : "Sync weather, then irrigate based on crop stage and soil moisture.";
    suggestedAction = "Log irrigation as crop activities after each run.";
  }

  return { type, title, answer, suggestedAction, usedLlm: false };
}
