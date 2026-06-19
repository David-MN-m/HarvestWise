import { HealthEventType, Prisma } from "@prisma/client";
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

const createAnimalSchema = z.object({
  farmId: z.string().uuid(),
  plotId: z.string().uuid().optional(),
  tagId: z.string().min(2).max(100),
  species: z.string().min(2).max(80),
  breed: z.string().max(80).optional(),
  gender: z.string().max(30).optional(),
  birthDate: z.coerce.date().optional(),
  weightKg: z.number().positive().optional(),
  status: z.string().max(50).optional()
});

const listAnimalQuerySchema = z.object({
  farmId: z.string().uuid(),
  species: z.string().optional()
});

const addFeedLogSchema = z.object({
  farmId: z.string().uuid(),
  feedType: z.string().min(2),
  quantityKg: z.number().positive(),
  costAmount: z.number().nonnegative().optional(),
  groupName: z.string().optional(),
  loggedAt: z.coerce.date()
});

const addHealthRecordSchema = z.object({
  type: z.nativeEnum(HealthEventType),
  diagnosis: z.string().optional(),
  treatment: z.string().optional(),
  vetName: z.string().optional(),
  eventDate: z.coerce.date(),
  nextDueDate: z.coerce.date().optional(),
  notes: z.string().optional()
});

const addProductionRecordSchema = z.object({
  metric: z.string().min(2),
  quantity: z.number(),
  unit: z.string().min(1),
  recordedAt: z.coerce.date()
});

const addBreedingRecordSchema = z.object({
  mateAnimalId: z.string().uuid().optional(),
  cycleStartDate: z.coerce.date().optional(),
  matingDate: z.coerce.date().optional(),
  expectedBirthDate: z.coerce.date().optional(),
  actualBirthDate: z.coerce.date().optional(),
  notes: z.string().optional()
});

router.use(authMiddleware);

router.post(
  "/",
  requireRole("OWNER", "MANAGER", "STAFF", "VET"),
  asyncHandler(async (req, res) => {
    const input = createAnimalSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const animal = await prisma.animal.create({
      data: input as Prisma.AnimalUncheckedCreateInput
    });

    return sendSuccess(res, animal, "Animal registered", 201);
  })
);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = listAnimalQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const animals = await prisma.animal.findMany({
      where: {
        farmId: query.farmId,
        ...(query.species ? { species: query.species } : {})
      },
      orderBy: { createdAt: "desc" }
    });

    return sendSuccess(res, animals, "Animals fetched");
  })
);

router.post(
  "/:animalId/feed",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = addFeedLogSchema.parse(req.body);
    const animal = await prisma.animal.findUnique({
      where: { id: req.params.animalId },
      select: { id: true, farmId: true }
    });

    if (!animal) {
      throw new HttpError("Animal not found", 404);
    }

    if (animal.farmId !== input.farmId) {
      throw new HttpError("farmId does not match this animal's farm", 422);
    }

    await assertFarmAccess(req.user!.id, animal.farmId);

    const feedLog = await prisma.feedLog.create({
      data: {
        animalId: animal.id,
        ...input
      } as Prisma.FeedLogUncheckedCreateInput
    });

    return sendSuccess(res, feedLog, "Feed log added", 201);
  })
);

router.post(
  "/:animalId/health",
  requireRole("OWNER", "MANAGER", "STAFF", "VET"),
  asyncHandler(async (req, res) => {
    const input = addHealthRecordSchema.parse(req.body);
    const animal = await prisma.animal.findUnique({
      where: { id: req.params.animalId },
      select: { id: true, farmId: true }
    });

    if (!animal) {
      throw new HttpError("Animal not found", 404);
    }

    await assertFarmAccess(req.user!.id, animal.farmId);

    const healthRecord = await prisma.healthRecord.create({
      data: {
        animalId: animal.id,
        ...input
      } as Prisma.HealthRecordUncheckedCreateInput
    });

    return sendSuccess(res, healthRecord, "Health record added", 201);
  })
);

router.post(
  "/:animalId/production",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = addProductionRecordSchema.parse(req.body);
    const animal = await prisma.animal.findUnique({
      where: { id: req.params.animalId },
      select: { id: true, farmId: true }
    });

    if (!animal) {
      throw new HttpError("Animal not found", 404);
    }

    await assertFarmAccess(req.user!.id, animal.farmId);

    const productionRecord = await prisma.productionRecord.create({
      data: {
        animalId: animal.id,
        ...input
      } as Prisma.ProductionRecordUncheckedCreateInput
    });

    return sendSuccess(res, productionRecord, "Production record added", 201);
  })
);

router.post(
  "/:animalId/breeding",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = addBreedingRecordSchema.parse(req.body);
    const animal = await prisma.animal.findUnique({
      where: { id: req.params.animalId },
      select: { id: true, farmId: true }
    });

    if (!animal) {
      throw new HttpError("Animal not found", 404);
    }

    await assertFarmAccess(req.user!.id, animal.farmId);

    const breedingRecord = await prisma.breedingRecord.create({
      data: {
        animalId: animal.id,
        ...input
      } as Prisma.BreedingRecordUncheckedCreateInput
    });

    return sendSuccess(res, breedingRecord, "Breeding record added", 201);
  })
);

export default router;
