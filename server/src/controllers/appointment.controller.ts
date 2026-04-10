import { Response, Request } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
} from "../services/appointment.service";

export const createAppointmentController = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const appointment = await createAppointment({
      ...req.body,
      createdById: req.user!.id,
    });

    res.status(201).json(appointment);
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

export const getAllAppointmentsController = async (
  _req: AuthRequest,
  res: Response
) => {
  try {
    const appointments = await getAllAppointments();
    res.status(200).json(appointments);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getAppointmentByIdController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const appointment = await getAppointmentById(req.params.id);
    res.status(200).json(appointment);
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
};

export const updateAppointmentController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const appointment = await updateAppointment(req.params.id, req.body);
    res.status(200).json(appointment);
  } catch (error: any) {
    if (
      error.message === "Appointment not found" ||
      error.message === "Client not found"
    ) {
      return res.status(404).json({ message: error.message });
    }

    res.status(400).json({ message: error.message });
  }
};

export const deleteAppointmentController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const result = await deleteAppointment(req.params.id);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
};