import app from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { prisma } from "./db/prisma";

const server = app.listen(env.PORT, () => {
  logger.info(`HarvestWise API is running on port ${env.PORT}`);
});

async function shutdown(signal: string) {
  logger.warn(`Received ${signal}. Starting graceful shutdown...`);
  server.close(async () => {
    await prisma.$disconnect();
    logger.info("Server stopped cleanly");
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
