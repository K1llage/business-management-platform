import prisma from "../lib/prisma";

export const createClient = async (data: {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  notes?: string;
}) => {
  if (data.email) {
    const existingClient = await prisma.client.findUnique({
      where: { email: data.email },
    });

    if (existingClient) {
      throw new Error("Client with this email already exists");
    }
  }

  const client = await prisma.client.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      notes: data.notes,
    },
  });

  return client;
};

export const getAllClients = async () => {
  const clients = await prisma.client.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return clients;
};

export const getClientById = async (id: string) => {
  const client = await prisma.client.findUnique({
    where: { id },
  });

  if (!client) {
    throw new Error("Client not found");
  }

  return client;
};

export const updateClient = async (
  id: string,
  data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    notes?: string;
    isActive?: boolean;
  }
) => {
  const existingClient = await prisma.client.findUnique({
    where: { id },
  });

  if (!existingClient) {
    throw new Error("Client not found");
  }

  if (data.email && data.email !== existingClient.email) {
    const emailAlreadyUsed = await prisma.client.findUnique({
      where: { email: data.email },
    });

    if (emailAlreadyUsed) {
      throw new Error("Another client with this email already exists");
    }
  }

  const updatedClient = await prisma.client.update({
    where: { id },
    data,
  });

  return updatedClient;
};

export const deleteClient = async (id: string) => {
  const existingClient = await prisma.client.findUnique({
    where: { id },
  });

  if (!existingClient) {
    throw new Error("Client not found");
  }

  await prisma.client.delete({
    where: { id },
  });

  return { message: "Client deleted successfully" };
};