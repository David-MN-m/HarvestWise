import { FarmType, Role } from "@prisma/client";
import { z } from "zod";

export const createFarmSchema = z.object({
  name: z.string().min(2).max(120),
  locationName: z.string().max(255).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  sizeHectares: z.number().positive().optional(),
  farmType: z.nativeEnum(FarmType)
});

export const addFarmMemberSchema = z.object({
  email: z.string().email(),
  role: z.nativeEnum(Role)
});
