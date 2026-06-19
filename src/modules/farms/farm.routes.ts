import { Router } from "express";
import { authMiddleware } from "../../middleware/auth";
import { requireRole } from "../../middleware/requireRole";
import { validate } from "../../middleware/validate";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { addFarmMemberSchema, createFarmSchema } from "./farm.schemas";
import { addMemberToFarm, createFarmForUser, getFarmDetailsForUser, listFarmsForUser } from "./farm.service";

const router = Router();

router.use(authMiddleware);

router.post(
  "/",
  requireRole("OWNER", "MANAGER", "STAFF"),
  validate(createFarmSchema),
  asyncHandler(async (req, res) => {
    const farm = await createFarmForUser(req.user!.id, req.body);
    return sendSuccess(res, farm, "Farm created", 201);
  })
);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const farms = await listFarmsForUser(req.user!.id);
    return sendSuccess(res, farms, "Farms fetched");
  })
);

router.get(
  "/:farmId",
  asyncHandler(async (req, res) => {
    const farm = await getFarmDetailsForUser(req.user!.id, req.params.farmId);
    return sendSuccess(res, farm, "Farm details fetched");
  })
);

router.post(
  "/:farmId/members",
  requireRole("OWNER", "MANAGER"),
  validate(addFarmMemberSchema),
  asyncHandler(async (req, res) => {
    const membership = await addMemberToFarm(req.user!.id, req.params.farmId, req.body);
    return sendSuccess(res, membership, "Farm member added or updated", 201);
  })
);

export default router;
