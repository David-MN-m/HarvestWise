import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { env } from "./config/env";
import { globalRateLimiter } from "./middleware/rateLimiter";
import apiRouter from "./modules/router";
import { notFoundHandler } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";
import { sendSuccess } from "./utils/apiResponse";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);
app.use(cors());
app.use("/uploads", express.static(path.resolve(env.UPLOAD_DIR)));
app.use(globalRateLimiter);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) =>
  sendSuccess(res, { status: "healthy", timestamp: new Date().toISOString() }, "Service healthy")
);

app.use("/api", apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
