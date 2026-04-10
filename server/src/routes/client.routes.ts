import { Router } from "express";
import {
  createClientController,
  getAllClientsController,
  getClientByIdController,
  updateClientController,
  deleteClientController,
} from "../controllers/client.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createClientSchema,
  updateClientSchema,
} from "../validators/client.validator";

const router = Router();

router.use(authMiddleware);

router.post("/", validate(createClientSchema), createClientController);
router.get("/", getAllClientsController);
router.get("/:id", getClientByIdController);
router.put("/:id", validate(updateClientSchema), updateClientController);
router.delete("/:id", deleteClientController);

export default router;