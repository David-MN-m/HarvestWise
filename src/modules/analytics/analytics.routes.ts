import { CropStage, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { assertFarmAccess } from "../farms/farm-access";

const router = Router();

const createSnapshotSchema = z.object({
  farmId: z.string().uuid(),
  metricName: z.string().min(2),
  metricValue: z.number(),
  unit: z.string().optional(),
  periodStart: z.coerce.date(),
  periodEnd: z.coerce.date()
});

const listSnapshotQuerySchema = z.object({
  farmId: z.string().uuid(),
  metricName: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

const overviewParamSchema = z.object({
  farmId: z.string().uuid()
});

router.use(authMiddleware);

router.post(
  "/snapshots",
  requireRole("OWNER", "MANAGER"),
  asyncHandler(async (req, res) => {
    const input = createSnapshotSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const snapshot = await prisma.analyticsSnapshot.create({
      data: input as Prisma.AnalyticsSnapshotUncheckedCreateInput
    });

    return sendSuccess(res, snapshot, "Analytics snapshot created", 201);
  })
);

router.get(
  "/snapshots",
  asyncHandler(async (req, res) => {
    const query = listSnapshotQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const snapshots = await prisma.analyticsSnapshot.findMany({
      where: {
        farmId: query.farmId,
        ...(query.metricName ? { metricName: query.metricName } : {})
      },
      orderBy: { generatedAt: "desc" },
      take: query.limit
    });

    return sendSuccess(res, snapshots, "Analytics snapshots fetched");
  })
);

router.get(
  "/overview/:farmId",
  asyncHandler(async (req, res) => {
    const params = overviewParamSchema.parse(req.params);
    await assertFarmAccess(req.user!.id, params.farmId);

    const [
      plotCount,
      activeCropCount,
      livestockCount,
      greenhouseCount,
      unreadNotificationCount,
      expenseAgg,
      revenueAgg
    ] = await Promise.all([
      prisma.plot.count({ where: { farmId: params.farmId } }),
      prisma.crop.count({
        where: {
          farmId: params.farmId,
          stage: { not: CropStage.HARVESTED }
        }
      }),
      prisma.animal.count({ where: { farmId: params.farmId } }),
      prisma.greenhouse.count({ where: { farmId: params.farmId } }),
      prisma.notification.count({
        where: { farmId: params.farmId, isRead: false }
      }),
      prisma.financialTransaction.aggregate({
        where: { farmId: params.farmId, type: "EXPENSE" },
        _sum: { amount: true }
      }),
      prisma.sale.aggregate({
        where: { farmId: params.farmId },
        _sum: { totalRevenue: true }
      })
    ]);

    return sendSuccess(
      res,
      {
        farmId: params.farmId,
        plotCount,
        activeCropCount,
        livestockCount,
        greenhouseCount,
        unreadNotificationCount,
        expenses: expenseAgg._sum.amount ?? 0,
        salesRevenue: revenueAgg._sum.totalRevenue ?? 0
      },
      "Farm analytics overview generated"
    );
  })
);

export default router;
