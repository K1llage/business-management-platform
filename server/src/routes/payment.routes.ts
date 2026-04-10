import { Router } from "express";
import {
  createPaymentController,
  getAllPaymentsController,
  getPaymentByIdController,
  updatePaymentController,
  deletePaymentController,
} from "../controllers/payment.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createPaymentSchema,
  updatePaymentSchema,
} from "../validators/payment.validator";

const router = Router();

router.use(authMiddleware);

router.post("/", validate(createPaymentSchema), createPaymentController);
router.get("/", getAllPaymentsController);
router.get("/:id", getPaymentByIdController);
router.put("/:id", validate(updatePaymentSchema), updatePaymentController);
router.delete("/:id", deletePaymentController);

export default router;