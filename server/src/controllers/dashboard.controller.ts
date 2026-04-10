import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import { getDashboardStats } from "../services/dashboard.service";

export const getDashboardStatsController = async (
  _req: AuthRequest,
  res: Response
) => {
  try {
    const dashboardData = await getDashboardStats();
    res.status(200).json(dashboardData);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};