import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { Role, User } from "@prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../db/prisma";
import { HttpError } from "../../utils/httpError";
import { loginSchema, registerSchema, updateProfileSchema } from "./auth.schemas";

type RegisterInput = typeof registerSchema._type;
type LoginInput = typeof loginSchema._type;
type UpdateProfileInput = typeof updateProfileSchema._type;

type SafeUser = {
  id: string;
  fullName: string;
  email: string;
  globalRole: Role;
  phoneNumber: string | null;
  smsAlertsEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    globalRole: user.globalRole,
    phoneNumber: user.phoneNumber,
    smsAlertsEnabled: user.smsAlertsEnabled,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

function issueToken(user: User) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.globalRole
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN
    } as SignOptions
  );
}

export async function registerUser(payload: RegisterInput) {
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email.toLowerCase() }
  });

  if (existingUser) {
    throw new HttpError("Email is already registered", 409);
  }

  const passwordHash = await bcrypt.hash(payload.password, env.BCRYPT_SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      fullName: payload.fullName,
      email: payload.email.toLowerCase(),
      passwordHash,
      globalRole: payload.globalRole ?? Role.OWNER
    }
  });

  return {
    user: toSafeUser(user),
    token: issueToken(user)
  };
}

export async function loginUser(payload: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: payload.email.toLowerCase() }
  });

  if (!user) {
    throw new HttpError("Invalid email or password", 401);
  }

  const validPassword = await bcrypt.compare(payload.password, user.passwordHash);
  if (!validPassword) {
    throw new HttpError("Invalid email or password", 401);
  }

  return {
    user: toSafeUser(user),
    token: issueToken(user)
  };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new HttpError("User not found", 404);
  }

  return toSafeUser(user);
}

export async function updateUserProfile(userId: string, payload: UpdateProfileInput) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(payload.phoneNumber !== undefined ? { phoneNumber: payload.phoneNumber || null } : {}),
      ...(payload.smsAlertsEnabled !== undefined ? { smsAlertsEnabled: payload.smsAlertsEnabled } : {})
    }
  });

  return toSafeUser(user);
}
