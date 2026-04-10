import { z } from "zod";

const paymentStatusEnum = z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]);
const paymentMethodEnum = z.enum(["CASH", "CARD", "BANK_TRANSFER", "OTHER"]);

export const createPaymentSchema = z.object({
  amount: z
    .number({
      message: "Amount must be a number",
    })
    .positive("Amount must be greater than 0"),

  status: paymentStatusEnum.optional(),

  method: paymentMethodEnum,

  description: z
    .string()
    .max(1000, "Description must be at most 1000 characters")
    .optional(),

  paymentDate: z
    .string()
    .datetime("paymentDate must be a valid ISO datetime")
    .optional(),

  clientId: z.string().uuid("clientId must be a valid UUID"),
});

export const updatePaymentSchema = z.object({
  amount: z
    .number({
      message: "Amount must be a number",
    })
    .positive("Amount must be greater than 0")
    .optional(),

  status: paymentStatusEnum.optional(),

  method: paymentMethodEnum.optional(),

  description: z
    .string()
    .max(1000, "Description must be at most 1000 characters")
    .optional(),

  paymentDate: z
    .string()
    .datetime("paymentDate must be a valid ISO datetime")
    .optional(),

  clientId: z.string().uuid("clientId must be a valid UUID").optional(),
});