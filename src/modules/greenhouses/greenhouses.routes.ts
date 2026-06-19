import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { assertFarmAccess } from "../farms/farm-access";

const router = Router();

const createGreenhouseSchema = z.object({
  farmId: z.string().uuid(),
  plotId: z.string().uuid().optional(),
  name: z.string().min(2).max(120),
  sizeSqm: z.number().positive().optional(),
  cropType: z.string().max(100).optional(),
  setupDetails: z.string().optional()
});

const listGreenhouseQuerySchema = z.object({
  farmId: z.string().uuid()
});

router.use(authMiddleware);

router.post(
  "/",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = createGreenhouseSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const greenhouse = await prisma.greenhouse.create({
      data: input as Prisma.GreenhouseUncheckedCreateInput
    });

    return sendSuccess(res, greenhouse, "Greenhouse created", 201);
  })
);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = listGreenhouseQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const greenhouses = await prisma.greenhouse.findMany({
      where: { farmId: query.farmId },
      include: {
        sensors: {
          select: {
            id: true,
            name: true,
            sensorType: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return sendSuccess(res, greenhouses, "Greenhouses fetched");
  })
);

export default router;
