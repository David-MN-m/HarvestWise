import { ActivityType, CropStage, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { HttpError } from "../../utils/httpError";
import { assertFarmAccess } from "../farms/farm-access";

const router = Router();

const createCropSchema = z.object({
  farmId: z.string().uuid(),
  plotId: z.string().uuid().optional(),
  name: z.string().min(2).max(120),
  variety: z.string().max(120).optional(),
  plantingDate: z.coerce.date(),
  expectedHarvestDate: z.coerce.date().optional(),
  stage: z.nativeEnum(CropStage).default(CropStage.PLANNED),
  expectedYieldKg: z.number().positive().optional(),
  notes: z.string().optional()
});

const listCropQuerySchema = z.object({
  farmId: z.string().uuid(),
  stage: z.nativeEnum(CropStage).optional()
});

const createCropActivitySchema = z.object({
  activityType: z.nativeEnum(ActivityType),
  description: z.string().optional(),
  quantity: z.number().positive().optional(),
  unit: z.string().max(20).optional(),
  performedAt: z.coerce.date()
});

const createCropIssueSchema = z.object({
  imageUrl: z.string().url().optional(),
  symptoms: z.string().min(3),
  diagnosis: z.string().optional(),
  recommendedAction: z.string().optional(),
  status: z.string().optional()
});

router.use(authMiddleware);

router.post(
  "/",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = createCropSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const crop = await prisma.crop.create({
      data: input as Prisma.CropUncheckedCreateInput
    });

    return sendSuccess(res, crop, "Crop registered", 201);
  })
);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = listCropQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const crops = await prisma.crop.findMany({
      where: {
        farmId: query.farmId,
        ...(query.stage ? { stage: query.stage } : {})
      },
      include: {
        plot: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { plantingDate: "desc" }
    });

    return sendSuccess(res, crops, "Crops fetched");
  })
);

router.post(
  "/:cropId/activities",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = createCropActivitySchema.parse(req.body);
    const crop = await prisma.crop.findUnique({
      where: { id: req.params.cropId },
      select: { id: true, farmId: true }
    });

    if (!crop) {
      throw new HttpError("Crop not found", 404);
    }

    await assertFarmAccess(req.user!.id, crop.farmId);

    const activity = await prisma.cropActivity.create({
      data: {
        cropId: crop.id,
        ...input
      } as Prisma.CropActivityUncheckedCreateInput
    });

    return sendSuccess(res, activity, "Crop activity logged", 201);
  })
);

router.post(
  "/:cropId/issues",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = createCropIssueSchema.parse(req.body);
    const crop = await prisma.crop.findUnique({
      where: { id: req.params.cropId },
      select: { id: true, farmId: true }
    });

    if (!crop) {
      throw new HttpError("Crop not found", 404);
    }

    await assertFarmAccess(req.user!.id, crop.farmId);

    const issue = await prisma.cropIssue.create({
      data: {
        cropId: crop.id,
        ...input
      } as Prisma.CropIssueUncheckedCreateInput
    });

    return sendSuccess(res, issue, "Crop issue recorded", 201);
  })
);

export default router;
