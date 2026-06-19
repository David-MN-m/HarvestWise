import { Prisma, RecommendationType } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { assertFarmAccess } from "../farms/farm-access";
import { imageUpload } from "../../middleware/upload";
import { HttpError } from "../../utils/httpError";
import { buildFarmContext } from "../../services/ai/farmContext.service";
import { answerFarmQuestion, generateAndStoreRecommendations } from "../../services/ai/recommendation.service";
import { diagnoseCropImage } from "../../services/ai/diagnosis.service";
import { isLlmConfigured } from "../../services/ai/llm.service";
import { getActiveWeatherProvider } from "../../services/weather/weatherProvider.service";
import { isGoogleWeatherConfigured } from "../../services/weather/googleWeather.service";
import { isSmsConfigured } from "../../services/sms/twilio.service";

const router = Router();

const createInsightSchema = z.object({
  farmId: z.string().uuid(),
  type: z.nativeEnum(RecommendationType),
  title: z.string().min(3),
  summary: z.string().min(5),
  confidence: z.number().min(0).max(1).optional(),
  payloadJson: z.string().optional()
});

const listInsightQuerySchema = z.object({
  farmId: z.string().uuid(),
  type: z.nativeEnum(RecommendationType).optional()
});

const chatSchema = z.object({
  farmId: z.string().uuid(),
  question: z.string().min(3)
});

const recommendationsSchema = z.object({
  farmId: z.string().uuid(),
  syncWeatherFirst: z.boolean().optional()
});

const farmIdParamSchema = z.object({
  farmId: z.string().uuid()
});

router.use(authMiddleware);

router.get(
  "/status",
  asyncHandler(async (_req, res) => {
    return sendSuccess(
      res,
      {
        visionEnabled: isLlmConfigured(),
        chatEnabled: isLlmConfigured(),
        weatherProvider: getActiveWeatherProvider(),
        googleWeatherConfigured: isGoogleWeatherConfigured(),
        smsAlertsEnabled: isSmsConfigured(),
        message: [
          isLlmConfigured() ? "AI chat + photo diagnosis active." : "AI uses smart rules; set OPENAI_API_KEY for vision.",
          isGoogleWeatherConfigured() ? "Google Weather primary with Open-Meteo fallback." : "Weather via Open-Meteo (free).",
          isSmsConfigured() ? "SMS alerts via Twilio ready." : "SMS alerts: configure TWILIO_* env vars."
        ].join(" ")
      },
      "AI capabilities"
    );
  })
);

router.get(
  "/context/:farmId",
  asyncHandler(async (req, res) => {
    const params = farmIdParamSchema.parse(req.params);
    const context = await buildFarmContext(req.user!.id, params.farmId);
    return sendSuccess(res, context, "Farm context for AI");
  })
);

router.post(
  "/recommendations",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = recommendationsSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const result = await generateAndStoreRecommendations(req.user!.id, input.farmId, {
      syncWeatherFirst: input.syncWeatherFirst ?? true
    });

    return sendSuccess(
      res,
      {
        usedLlm: result.usedLlm,
        recommendations: result.recommendations,
        weather: result.context.weather,
        insightIds: result.insights.map((i) => i.id)
      },
      "Farm recommendations generated"
    );
  })
);

router.post(
  "/diagnose",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  imageUpload.single("image"),
  asyncHandler(async (req, res) => {
    const farmId = z.string().uuid().parse(req.body.farmId);
    const cropId = req.body.cropId ? z.string().uuid().parse(req.body.cropId) : undefined;
    const farmerNotes = req.body.notes ? z.string().max(2000).parse(req.body.notes) : undefined;

    if (!req.file) {
      throw new HttpError("Image file is required (field name: image)", 400);
    }

    await assertFarmAccess(req.user!.id, farmId);

    const result = await diagnoseCropImage({
      userId: req.user!.id,
      farmId,
      cropId,
      file: req.file,
      farmerNotes
    });

    return sendSuccess(res, result, "Crop diagnosis complete", 201);
  })
);

router.post(
  "/insights",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = createInsightSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const insight = await prisma.aiInsight.create({
      data: input as Prisma.AiInsightUncheckedCreateInput
    });

    return sendSuccess(res, insight, "AI insight recorded", 201);
  })
);

router.get(
  "/insights",
  asyncHandler(async (req, res) => {
    const query = listInsightQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const insights = await prisma.aiInsight.findMany({
      where: {
        farmId: query.farmId,
        ...(query.type ? { type: query.type } : {})
      },
      orderBy: { createdAt: "desc" },
      take: 100
    });

    return sendSuccess(res, insights, "AI insights fetched");
  })
);

router.post(
  "/chat",
  asyncHandler(async (req, res) => {
    const input = chatSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const generated = await answerFarmQuestion(req.user!.id, input.farmId, input.question);

    const storedInsight = await prisma.aiInsight.create({
      data: {
        farmId: input.farmId,
        type: generated.type,
        title: generated.title,
        summary: generated.answer,
        confidence: generated.usedLlm ? 0.85 : 0.65,
        payloadJson: JSON.stringify({ suggestedAction: generated.suggestedAction, usedLlm: generated.usedLlm })
      } as Prisma.AiInsightUncheckedCreateInput
    });

    return sendSuccess(
      res,
      {
        answer: generated.answer,
        suggestedAction: generated.suggestedAction,
        insightId: storedInsight.id,
        usedLlm: generated.usedLlm
      },
      "AI response generated"
    );
  })
);

export default router;
