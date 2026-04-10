import { Router } from "express";
import { getDashboardStatsController } from "../controllers/dashboard.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.use(authMiddleware);

router.get("/", getDashboardStatsController);

export default router;