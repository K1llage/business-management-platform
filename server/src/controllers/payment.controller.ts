import { Response, Request } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  createPayment,
  getAllPayments,
  getPaymentById,
  updatePayment,
  deletePayment,
} from "../services/payment.service";

export const createPaymentController = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const payment = await createPayment({
      ...req.body,
      recordedById: req.user!.id,
    });

    res.status(201).json(payment);
  } catch (error: any) {
    if (
      error.message === "Client not found" ||
      error.message === "User not found"
    ) {
      return res.status(404).json({ message: error.message });
    }

    res.status(400).json({ message: error.message });
  }
};

export const getAllPaymentsController = async (
  _req: AuthRequest,
  res: Response
) => {
  try {
    const payments = await getAllPayments();
    res.status(200).json(payments);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getPaymentByIdController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const payment = await getPaymentById(req.params.id);
    res.status(200).json(payment);
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
};

export const updatePaymentController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const payment = await updatePayment(req.params.id, req.body);
    res.status(200).json(payment);
  } catch (error: any) {
    if (
      error.message === "Payment not found" ||
      error.message === "Client not found"
    ) {
      return res.status(404).json({ message: error.message });
    }

    res.status(400).json({ message: error.message });
  }
};

export const deletePaymentController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const result = await deletePayment(req.params.id);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
};