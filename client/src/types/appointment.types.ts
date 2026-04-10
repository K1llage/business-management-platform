import type { Client } from "./client.types";

export type AppointmentUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
};

export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type Appointment = {
  id: string;
  title: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  location?: string | null;
  notes?: string | null;
  clientId: string;
  client: Client;
  createdBy: AppointmentUser;
  createdAt: string;
  updatedAt: string;
};