import { Role } from "@prisma/client";
import { z } from "zod";

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export const registerSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email().max(255),
  password: z
    .string()
    .regex(
      strongPasswordRegex,
      "Password must be at least 8 chars and include uppercase, lowercase, and number"
    ),
  globalRole: z.nativeEnum(Role).optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const updateProfileSchema = z.object({
  phoneNumber: z.string().max(20).optional().nullable(),
  smsAlertsEnabled: z.boolean().optional()
});
