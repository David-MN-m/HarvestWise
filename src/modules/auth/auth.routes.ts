import { Router } from "express";
import { authMiddleware } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { getCurrentUser, loginUser, registerUser, updateUserProfile } from "./auth.service";
import { loginSchema, registerSchema, updateProfileSchema } from "./auth.schemas";
import { sendTestSmsToUser } from "../../services/notifications/notificationDispatch.service";

const router = Router();

router.post(
  "/register",
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const result = await registerUser(req.body);
    return sendSuccess(res, result, "Registration successful", 201);
  })
);

router.post(
  "/login",
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const result = await loginUser(req.body);
    return sendSuccess(res, result, "Login successful", 200);
  })
);

router.get(
  "/me",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const user = await getCurrentUser(req.user!.id);
    return sendSuccess(res, user, "Current user fetched");
  })
);

router.patch(
  "/profile",
  authMiddleware,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const user = await updateUserProfile(req.user!.id, req.body);
    return sendSuccess(res, user, "Profile updated");
  })
);

router.post(
  "/profile/test-sms",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const result = await sendTestSmsToUser(req.user!.id);
    return sendSuccess(res, result, result.sent ? "Test SMS sent" : "Test SMS not sent");
  })
);

export default router;
