import { Prisma, TransactionType } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../db/prisma";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { assertFarmAccess } from "../farms/farm-access";

const router = Router();

const createTransactionSchema = z.object({
  farmId: z.string().uuid(),
  type: z.nativeEnum(TransactionType),
  category: z.string().min(2),
  description: z.string().optional(),
  amount: z.number().positive(),
  transactionDate: z.coerce.date()
});

const listTransactionsQuerySchema = z.object({
  farmId: z.string().uuid(),
  type: z.nativeEnum(TransactionType).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

const financeSummaryQuerySchema = z.object({
  farmId: z.string().uuid()
});

router.use(authMiddleware);

router.post(
  "/transactions",
  requireRole("OWNER", "MANAGER", "STAFF"),
  asyncHandler(async (req, res) => {
    const input = createTransactionSchema.parse(req.body);
    await assertFarmAccess(req.user!.id, input.farmId);

    const transaction = await prisma.financialTransaction.create({
      data: input as Prisma.FinancialTransactionUncheckedCreateInput
    });

    return sendSuccess(res, transaction, "Transaction recorded", 201);
  })
);

router.get(
  "/transactions",
  asyncHandler(async (req, res) => {
    const query = listTransactionsQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const transactions = await prisma.financialTransaction.findMany({
      where: {
        farmId: query.farmId,
        ...(query.type ? { type: query.type } : {})
      },
      orderBy: { transactionDate: "desc" },
      take: query.limit
    });

    return sendSuccess(res, transactions, "Transactions fetched");
  })
);

router.get(
  "/summary",
  asyncHandler(async (req, res) => {
    const query = financeSummaryQuerySchema.parse(req.query);
    await assertFarmAccess(req.user!.id, query.farmId);

    const [expenseAgg, revenueAgg, salesAgg] = await Promise.all([
      prisma.financialTransaction.aggregate({
        where: { farmId: query.farmId, type: TransactionType.EXPENSE },
        _sum: { amount: true }
      }),
      prisma.financialTransaction.aggregate({
        where: { farmId: query.farmId, type: TransactionType.REVENUE },
        _sum: { amount: true }
      }),
      prisma.sale.aggregate({
        where: { farmId: query.farmId },
        _sum: { totalRevenue: true }
      })
    ]);

    const totalExpenses = expenseAgg._sum.amount ?? 0;
    const totalRevenueTransactions = revenueAgg._sum.amount ?? 0;
    const totalSalesRevenue = salesAgg._sum.totalRevenue ?? 0;
    const netProfit = totalRevenueTransactions + totalSalesRevenue - totalExpenses;

    return sendSuccess(
      res,
      {
        totalExpenses,
        totalRevenueTransactions,
        totalSalesRevenue,
        netProfit
      },
      "Finance summary generated"
    );
  })
);

export default router;
