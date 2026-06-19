import { PlotPurpose, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { assertFarmAccess } from "../farms/farm-access";

const router = Router();

const createPlotSchema = z.object({
  farmId: z.string().uuid(),
  name: z.string().min(2).max(120),
  purpose: z.nativeEnum(PlotPurpose).default(PlotPurpose.CROP),
  boundaryGeoJson: z.string().optional(),
  areaHectares: z.number().positive().optional()
});

const listPlotQuerySchema = z.object({
  farmId: z.string().uuid()
});

router.use(authMiddleware);

router.post(
  "/",
  requireRole("OWNER", "MANAGER", "STAFF", "AGRONOMIST"),
  asyncHandler(async (req, res) => {
    const input = createPlotSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const plot = await prisma.plot.create({
      data: input as Prisma.PlotUncheckedCreateInput
    });

    return sendSuccess(res, plot, "Plot created", 201);
  })
);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = listPlotQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const plots = await prisma.plot.findMany({
      where: { farmId: query.farmId },
      orderBy: { createdAt: "desc" }
    });

    return sendSuccess(res, plots, "Plots fetched");
  })
);

export default router;
