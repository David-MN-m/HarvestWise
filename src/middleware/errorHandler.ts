import { ErrorRequestHandler } from "express";
import { logger } from "../config/logger";
import { HttpError } from "../utils/httpError";

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const multerMessage = error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "LIMIT_FILE_SIZE"
    ? "Image file is too large"
    : null;

  const statusCode = error instanceof HttpError ? error.statusCode : multerMessage ? 400 : 500;
  const message =
    error instanceof HttpError ? error.message : multerMessage ?? (error instanceof Error ? error.message : "Internal server error");

  logger.error("Request failed", {
    statusCode,
    message: error.message,
    path: req.originalUrl,
    method: req.method
  });

  res.status(statusCode).json({
    success: false,
    message
  });
};
