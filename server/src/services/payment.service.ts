import prisma from "../lib/prisma";

type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
type PaymentMethod = "CASH" | "CARD" | "BANK_TRANSFER" | "OTHER";

type CreatePaymentInput = {
  amount: number;
  status?: PaymentStatus;
  method: PaymentMethod;
  description?: string;
  paymentDate?: string;
  clientId: string;
  recordedById: string;
};

type UpdatePaymentInput = {
  amount?: number;
  status?: PaymentStatus;
  method?: PaymentMethod;
  description?: string;
  paymentDate?: string;
  clientId?: string;
};

export const createPayment = async (data: CreatePaymentInput) => {
  const client = await prisma.client.findUnique({
    where: { id: data.clientId },
  });

  if (!client) {
    throw new Error("Client not found");
  }

  const user = await prisma.user.findUnique({
    where: { id: data.recordedById },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (typeof data.amount !== "number" || isNaN(data.amount) || data.amount <= 0) {
    throw new Error("Amount must be a valid number greater than 0");
  }

  const parsedPaymentDate = data.paymentDate ? new Date(data.paymentDate) : new Date();

  if (isNaN(parsedPaymentDate.getTime())) {
    throw new Error("Invalid paymentDate");
  }

  const payment = await prisma.payment.create({
    data: {
      amount: data.amount,
      status: data.status,
      method: data.method,
      description: data.description,
      paymentDate: parsedPaymentDate,
      clientId: data.clientId,
      recordedById: data.recordedById,
    },
    include: {
      client: true,
      recordedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        },
      },
    },
  });

  return payment;
};

export const getAllPayments = async () => {
  const payments = await prisma.payment.findMany({
    orderBy: {
      paymentDate: "desc",
    },
    include: {
      client: true,
      recordedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        },
      },
    },
  });

  return payments;
};

export const getPaymentById = async (id: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      client: true,
      recordedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        },
      },
    },
  });

  if (!payment) {
    throw new Error("Payment not found");
  }

  return payment;
};

export const updatePayment = async (id: string, data: UpdatePaymentInput) => {
  const existingPayment = await prisma.payment.findUnique({
    where: { id },
  });

  if (!existingPayment) {
    throw new Error("Payment not found");
  }

  if (data.clientId) {
    const client = await prisma.client.findUnique({
      where: { id: data.clientId },
    });

    if (!client) {
      throw new Error("Client not found");
    }
  }

  if (data.amount !== undefined) {
    if (typeof data.amount !== "number" || isNaN(data.amount) || data.amount <= 0) {
      throw new Error("Amount must be a valid number greater than 0");
    }
  }

  let parsedPaymentDate: Date | undefined = undefined;

  if (data.paymentDate) {
    parsedPaymentDate = new Date(data.paymentDate);

    if (isNaN(parsedPaymentDate.getTime())) {
      throw new Error("Invalid paymentDate");
    }
  }

  const updatedPayment = await prisma.payment.update({
    where: { id },
    data: {
      amount: data.amount,
      status: data.status,
      method: data.method,
      description: data.description,
      paymentDate: parsedPaymentDate,
      clientId: data.clientId,
    },
    include: {
      client: true,
      recordedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        },
      },
    },
  });

  return updatedPayment;
};

export const deletePayment = async (id: string) => {
  const existingPayment = await prisma.payment.findUnique({
    where: { id },
  });

  if (!existingPayment) {
    throw new Error("Payment not found");
  }

  await prisma.payment.delete({
    where: { id },
  });

  return { message: "Payment deleted successfully" };
};