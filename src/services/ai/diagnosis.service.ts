import { RecommendationType, NotificationSeverity, NotificationType } from "@prisma/client";
import path from "path";
import fs from "fs";
import { prisma } from "../../db/prisma";
import { env } from "../../config/env";
import { buildFarmContext } from "./farmContext.service";
import { analyzeImageWithVision, isLlmConfigured } from "./llm.service";
import { dispatchFarmNotification } from "../notifications/notificationDispatch.service";

export interface DiagnosisResult {
  pestOrDisease: string;
  confidence: number;
  diagnosis: string;
  treatments: string[];
  prevention: string[];
  urgency: "low" | "medium" | "high";
  imageUrl?: string;
  usedLlm: boolean;
}

const VISION_PROMPT = `You are an expert agricultural pathologist helping farmers in the field.
Analyze this plant/crop image. Respond ONLY with valid JSON:
{
  "pestOrDisease": "common name or 'uncertain'",
  "confidence": 0.0-1.0,
  "diagnosis": "2-4 sentences",
  "treatments": ["step 1", "step 2"],
  "prevention": ["step 1"],
  "urgency": "low"|"medium"|"high"
}
If the image is unclear or not a plant, say so in diagnosis and set confidence below 0.4.`;

function ensureUploadDir() {
  const dir = path.resolve(env.UPLOAD_DIR);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function fallbackDiagnosis(notes?: string): DiagnosisResult {
  return {
    pestOrDisease: "Unable to identify (vision AI not configured)",
    confidence: 0.35,
    diagnosis:
      "HarvestWise could not run vision analysis. Add OPENAI_API_KEY to enable photo-based pest and disease ID. Meanwhile: isolate affected plants, photograph leaves top and bottom in good light, and note spread pattern for an agronomist.",
    treatments: [
      "Remove heavily infected leaves and destroy away from the field",
      "Avoid overhead irrigation on affected plots",
      "Consult local extension officer with your photos"
    ],
    prevention: ["Weekly scouting", "Crop rotation where applicable", "Use certified clean seed"],
    urgency: "medium",
    usedLlm: false
  };
}

function parseVisionJson(raw: string): DiagnosisResult | null {
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const p = JSON.parse(cleaned) as DiagnosisResult;
    if (!p.diagnosis) return null;
    return {
      pestOrDisease: p.pestOrDisease ?? "Unknown",
      confidence: Math.min(1, Math.max(0, p.confidence ?? 0.5)),
      diagnosis: p.diagnosis,
      treatments: Array.isArray(p.treatments) ? p.treatments : [],
      prevention: Array.isArray(p.prevention) ? p.prevention : [],
      urgency: p.urgency ?? "medium",
      usedLlm: true
    };
  } catch {
    return {
      pestOrDisease: "Analysis complete",
      confidence: 0.6,
      diagnosis: raw.slice(0, 800),
      treatments: ["Follow label directions for any crop protection product", "Re-check plants in 5–7 days"],
      prevention: ["Improve airflow", "Monitor neighboring plots"],
      urgency: "medium",
      usedLlm: true
    };
  }
}

export async function diagnoseCropImage(params: {
  userId: string;
  farmId: string;
  cropId?: string;
  file: Express.Multer.File;
  farmerNotes?: string;
}) {
  const ctx = await buildFarmContext(params.userId, params.farmId);
  const uploadDir = ensureUploadDir();
  const filename = `${Date.now()}-${params.file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filepath = path.join(uploadDir, filename);
  fs.writeFileSync(filepath, params.file.buffer);

  const imageUrl = `/uploads/${filename}`;
  const base64 = params.file.buffer.toString("base64");

  let result: DiagnosisResult;

  if (isLlmConfigured()) {
    const cropHint = params.cropId
      ? ctx.crops.find((c) => c.id === params.cropId)
      : ctx.crops[0];
    const extra = [
      cropHint ? `Crop: ${cropHint.name}, stage: ${cropHint.stage}` : "",
      ctx.weather?.summary ? `Weather: ${ctx.weather.summary}` : "",
      params.farmerNotes ? `Farmer notes: ${params.farmerNotes}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    const raw = await analyzeImageWithVision(
      base64,
      params.file.mimetype,
      `${VISION_PROMPT}\n\nFarm: ${ctx.farm.name}\n${extra}`
    );
    result = parseVisionJson(raw) ?? fallbackDiagnosis();
    result.imageUrl = imageUrl;
    result.usedLlm = true;
  } else {
    result = fallbackDiagnosis(params.farmerNotes);
    result.imageUrl = imageUrl;
  }

  let cropIssueId: string | undefined;

  if (params.cropId) {
    const issue = await prisma.cropIssue.create({
      data: {
        cropId: params.cropId,
        imageUrl,
        symptoms: params.farmerNotes ?? "Photo diagnosis requested",
        diagnosis: result.diagnosis,
        recommendedAction: result.treatments.join("; "),
        status: "OPEN"
      }
    });
    cropIssueId = issue.id;
  }

  const insight = await prisma.aiInsight.create({
    data: {
      farmId: params.farmId,
      type: RecommendationType.CROP,
      title: `Diagnosis: ${result.pestOrDisease}`,
      summary: result.diagnosis,
      confidence: result.confidence,
      payloadJson: JSON.stringify({ ...result, cropIssueId })
    }
  });

  if (result.urgency === "high") {
    await dispatchFarmNotification({
      farmId: params.farmId,
      type: NotificationType.CROP,
      severity: NotificationSeverity.CRITICAL,
      title: `Urgent crop issue: ${result.pestOrDisease}`,
      message: result.diagnosis.slice(0, 200)
    });
  }

  return { ...result, insightId: insight.id, cropIssueId };
}
