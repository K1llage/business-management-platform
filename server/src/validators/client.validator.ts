import { z } from "zod";

export const createClientSchema = z.object({
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be at most 50 characters"),

  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be at most 50 characters"),

  email: z
    .string()
    .email("Invalid email address")
    .max(100, "Email must be at most 100 characters")
    .optional(),

  phone: z
    .string()
    .min(5, "Phone must be at least 5 characters")
    .max(20, "Phone must be at most 20 characters")
    .optional(),

  notes: z.string().max(1000, "Notes must be at most 1000 characters").optional(),
});

export const updateClientSchema = z.object({
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be at most 50 characters")
    .optional(),

  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be at most 50 characters")
    .optional(),

  email: z
    .string()
    .email("Invalid email address")
    .max(100, "Email must be at most 100 characters")
    .optional(),

  phone: z
    .string()
    .min(5, "Phone must be at least 5 characters")
    .max(20, "Phone must be at most 20 characters")
    .optional(),

  notes: z.string().max(1000, "Notes must be at most 1000 characters").optional(),

  isActive: z.boolean().optional(),
});