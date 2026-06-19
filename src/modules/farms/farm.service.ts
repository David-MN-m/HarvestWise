import { Prisma, Role } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { HttpError } from "../../utils/httpError";
import { addFarmMemberSchema, createFarmSchema } from "./farm.schemas";

type CreateFarmInput = typeof createFarmSchema._type;
type AddMemberInput = typeof addFarmMemberSchema._type;

export async function createFarmForUser(ownerId: string, payload: CreateFarmInput) {
  return prisma.$transaction(async (tx) => {
    const farm = await tx.farm.create({
      data: {
        ...payload,
        ownerId
      } as Prisma.FarmUncheckedCreateInput
    });

    await tx.farmMembership.upsert({
      where: {
        farmId_userId: {
          farmId: farm.id,
          userId: ownerId
        }
      },
      update: { role: Role.OWNER },
      create: {
        farmId: farm.id,
        userId: ownerId,
        role: Role.OWNER
      }
    });

    return farm;
  });
}

export async function listFarmsForUser(userId: string) {
  return prisma.farm.findMany({
    where: {
      OR: [{ ownerId: userId }, { memberships: { some: { userId } } }]
    },
    include: {
      memberships: {
        include: {
          user: {
            select: { id: true, fullName: true, email: true }
          }
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function getFarmDetailsForUser(userId: string, farmId: string) {
  const farm = await prisma.farm.findFirst({
    where: {
      id: farmId,
      OR: [{ ownerId: userId }, { memberships: { some: { userId } } }]
    },
    include: {
      memberships: {
        include: {
          user: {
            select: { id: true, fullName: true, email: true }
          }
        }
      },
      _count: {
        select: {
          plots: true,
          crops: true,
          animals: true,
          greenhouses: true,
          sensors: true
        }
      }
    }
  });

  if (!farm) {
    throw new HttpError("Farm not found", 404);
  }

  return farm;
}

export async function addMemberToFarm(actorUserId: string, farmId: string, payload: AddMemberInput) {
  const canManage = await prisma.farm.findFirst({
    where: {
      id: farmId,
      OR: [
        { ownerId: actorUserId },
        {
          memberships: {
            some: {
              userId: actorUserId,
              role: { in: [Role.OWNER, Role.MANAGER] }
            }
          }
        }
      ]
    },
    select: {
      id: true
    }
  });

  if (!canManage) {
    throw new HttpError("You are not allowed to manage members for this farm", 403);
  }

  const user = await prisma.user.findUnique({
    where: { email: payload.email.toLowerCase() }
  });

  if (!user) {
    throw new HttpError("Member email is not registered in HarvestWise yet", 404);
  }

  return prisma.farmMembership.upsert({
    where: {
      farmId_userId: {
        farmId,
        userId: user.id
      }
    },
    update: {
      role: payload.role
    },
    create: {
      farmId,
      userId: user.id,
      role: payload.role
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      }
    }
  });
}
