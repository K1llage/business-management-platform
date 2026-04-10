import { Router } from "express";
import {
  createAppointmentController,
  getAllAppointmentsController,
  getAppointmentByIdController,
  updateAppointmentController,
  deleteAppointmentController,
} from "../controllers/appointment.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createAppointmentSchema,
  updateAppointmentSchema,
} from "../validators/appointment.validator";

const router = Router();

router.use(authMiddleware);

router.post("/", validate(createAppointmentSchema), createAppointmentController);
router.get("/", getAllAppointmentsController);
router.get("/:id", getAppointmentByIdController);
router.put("/:id", validate(updateAppointmentSchema), updateAppointmentController);
router.delete("/:id", deleteAppointmentController);

export default router;