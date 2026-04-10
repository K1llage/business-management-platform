import { z } from "zod";

const appointmentStatusEnum = z.enum([
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
]);

export const createAppointmentSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters")
    .max(100, "Title must be at most 100 characters"),

  description: z
    .string()
    .max(1000, "Description must be at most 1000 characters")
    .optional(),

  startTime: z.string().datetime("startTime must be a valid ISO datetime"),

  endTime: z.string().datetime("endTime must be a valid ISO datetime"),

  status: appointmentStatusEnum.optional(),

  location: z
    .string()
    .max(150, "Location must be at most 150 characters")
    .optional(),

  notes: z.string().max(1000, "Notes must be at most 1000 characters").optional(),

  clientId: z.string().uuid("clientId must be a valid UUID"),
});

export const updateAppointmentSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters")
    .max(100, "Title must be at most 100 characters")
    .optional(),

  description: z
    .string()
    .max(1000, "Description must be at most 1000 characters")
    .optional(),

  startTime: z.string().datetime("startTime must be a valid ISO datetime").optional(),

  endTime: z.string().datetime("endTime must be a valid ISO datetime").optional(),

  status: appointmentStatusEnum.optional(),

  location: z
    .string()
    .max(150, "Location must be at most 150 characters")
    .optional(),

  notes: z.string().max(1000, "Notes must be at most 1000 characters").optional(),

  clientId: z.string().uuid("clientId must be a valid UUID").optional(),
});