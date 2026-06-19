import { Router } from "express";
import authRoutes from "./auth/auth.routes";
import farmsRoutes from "./farms/farm.routes";
import plotsRoutes from "./plots/plots.routes";
import cropsRoutes from "./crops/crops.routes";
import livestockRoutes from "./livestock/livestock.routes";
import greenhousesRoutes from "./greenhouses/greenhouses.routes";
import weatherRoutes from "./weather/weather.routes";
import irrigationRoutes from "./irrigation/irrigation.routes";
import iotRoutes from "./iot/iot.routes";
import aiRoutes from "./ai/ai.routes";
import financeRoutes from "./finance/finance.routes";
import marketRoutes from "./market/market.routes";
import analyticsRoutes from "./analytics/analytics.routes";
import notificationsRoutes from "./notifications/notifications.routes";

const apiRouter = Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/farms", farmsRoutes);
apiRouter.use("/plots", plotsRoutes);
apiRouter.use("/crops", cropsRoutes);
apiRouter.use("/livestock", livestockRoutes);
apiRouter.use("/greenhouses", greenhousesRoutes);
apiRouter.use("/weather", weatherRoutes);
apiRouter.use("/irrigation", irrigationRoutes);
apiRouter.use("/iot", iotRoutes);
apiRouter.use("/ai", aiRoutes);
apiRouter.use("/finance", financeRoutes);
apiRouter.use("/market", marketRoutes);
apiRouter.use("/analytics", analyticsRoutes);
apiRouter.use("/notifications", notificationsRoutes);

export default apiRouter;
