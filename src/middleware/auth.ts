import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { HttpError } from "../utils/httpError";

type TokenPayload = JwtPayload & {
  sub: string;
  email: string;
  role: string;
};

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new HttpError("Unauthorized", 401));
  }

  const token = authHeader.replace("Bearer ", "").trim();

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    if (!decoded.sub || !decoded.email || !decoded.role) {
      return next(new HttpError("Invalid token payload", 401));
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role
    };

    return next();
  } catch {
    return next(new HttpError("Invalid or expired token", 401));
  }
}
