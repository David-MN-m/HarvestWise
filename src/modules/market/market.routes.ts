import { Prisma, SaleProductType } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { assertFarmAccess } from "../farms/farm-access";

const router = Router();

const createMarketPriceSchema = z.object({
  farmId: z.string().uuid().optional(),
  region: z.string().optional(),
  commodity: z.string().min(2),
  unit: z.string().min(1),
  price: z.number().positive(),
  source: z.string().optional(),
  capturedAt: z.coerce.date()
});

const listMarketPriceQuerySchema = z.object({
  farmId: z.string().uuid().optional(),
  commodity: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

const createSaleSchema = z.object({
  farmId: z.string().uuid(),
  productType: z.nativeEnum(SaleProductType),
  productName: z.string().min(2),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  pricePerUnit: z.number().nonnegative(),
  buyerName: z.string().optional(),
  soldAt: z.coerce.date()
});

const listSalesQuerySchema = z.object({
  farmId: z.string().uuid(),
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

router.use(authMiddleware);

router.post(
  "/prices",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = createMarketPriceSchema.parse(req.body);
    if (input.farmId) {
      await assertFarmAccess(req.user!.id, input.farmId);
    }

    const price = await prisma.marketPrice.create({
      data: input as Prisma.MarketPriceUncheckedCreateInput
    });

    return sendSuccess(res, price, "Market price recorded", 201);
  })
);

router.get(
  "/prices",
  asyncHandler(async (req, res) => {
    const query = listMarketPriceQuerySchema.parse(req.query);
    if (query.farmId) {
      await assertFarmAccess(req.user!.id, query.farmId);
    }

    const prices = await prisma.marketPrice.findMany({
      where: {
        ...(query.farmId ? { farmId: query.farmId } : {}),
        ...(query.commodity ? { commodity: query.commodity } : {})
      },
      orderBy: { capturedAt: "desc" },
      take: query.limit
    });

    return sendSuccess(res, prices, "Market prices fetched");
  })
);

router.post(
  "/sales",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = createSaleSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const sale = await prisma.sale.create({
      data: {
        ...input,
        totalRevenue: input.quantity * input.pricePerUnit
      } as Prisma.SaleUncheckedCreateInput
    });

    return sendSuccess(res, sale, "Sale recorded", 201);
  })
);

router.get(
  "/sales",
  asyncHandler(async (req, res) => {
    const query = listSalesQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const sales = await prisma.sale.findMany({
      where: {
        farmId: query.farmId
      },
      orderBy: { soldAt: "desc" },
      take: query.limit
    });

    return sendSuccess(res, sales, "Sales fetched");
  })
);

export default router;
