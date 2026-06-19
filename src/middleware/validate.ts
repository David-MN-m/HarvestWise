import { NextFunction, Request, Response } from "express";
import { AnyZodObject } from "zod";
import { HttpError } from "../utils/httpError";

type ValidationSource = "body" | "query" | "params";

export function validate(schema: AnyZodObject, source: ValidationSource = "body") {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const messages = parsed.error.issues.map((issue) => issue.message).join(", ");
      return next(new HttpError(messages || "Validation failed", 422));
    }

    req[source] = parsed.data;
    return next();
  };
}
