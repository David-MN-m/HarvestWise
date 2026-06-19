import { Role } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { HttpError } from "../../utils/httpError";

export async function assertFarmAccess(userId: string, farmId: string) {
  const hasAccess = await prisma.farm.findFirst({
    where: {
      id: farmId,
      OR: [{ ownerId: userId }, { memberships: { some: { userId } } }]
    },
    select: { id: true }
  });

  if (!hasAccess) {
    throw new HttpError("You do not have access to this farm", 403);
  }
}

export async function assertFarmManagementAccess(userId: string, farmId: string) {
  const hasAccess = await prisma.farm.findFirst({
    where: {
      id: farmId,
      OR: [
        { ownerId: userId },
        {
          memberships: {
            some: {
              userId,
              role: { in: [Role.OWNER, Role.MANAGER] }
            }
          }
        }
      ]
    },
    select: { id: true }
  });

  if (!hasAccess) {
    throw new HttpError("You need OWNER or MANAGER access for this operation", 403);
  }
}
