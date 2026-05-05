import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import clientRoutes from "./routes/client.routes";
import appointmentRoutes from "./routes/appointment.routes";
import paymentRoutes from "./routes/payment.routes";
import dashboardRoutes from "./routes/dashboard.routes";  
import { errorMiddleware } from "./middlewares/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/payments", paymentRoutes);  
app.use("/api/dashboard", dashboardRoutes);
app.use(errorMiddleware);

app.get("/api/health", (_req, res) => {
  res.json({ message: "API is running" });
});

export default app;