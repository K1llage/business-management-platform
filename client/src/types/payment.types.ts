import type { Client } from "./client.types";

export type PaymentUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
};

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type PaymentMethod = "CASH" | "CARD" | "BANK_TRANSFER" | "OTHER";

export type Payment = {
  id: string;
  amount: string | number;
  status: PaymentStatus;
  method: PaymentMethod;
  description?: string | null;
  paymentDate: string;
  clientId: string;
  client: Client;
  recordedBy: PaymentUser;
  createdAt: string;
  updatedAt: string;
};