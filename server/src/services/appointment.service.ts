import prisma from "../lib/prisma";

type CreateAppointmentInput = {
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  status?: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  location?: string;
  notes?: string;
  clientId: string;
  createdById: string;
};

type UpdateAppointmentInput = {
  title?: string;
  description?: string;
  startTime?: string;
  endTime?: string;
  status?: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  location?: string;
  notes?: string;
  clientId?: string;
};

const checkAppointmentConflict = async ({
  clientId,
  start,
  end,
  excludeAppointmentId,
}: {
  clientId: string;
  start: Date;
  end: Date;
  excludeAppointmentId?: string;
}) => {
  const conflictingAppointment = await prisma.appointment.findFirst({
    where: {
      clientId,
      ...(excludeAppointmentId
        ? {
            NOT: {
              id: excludeAppointmentId,
            },
          }
        : {}),
      startTime: {
        lt: end,
      },
      endTime: {
        gt: start,
      },
    },
  });

  if (conflictingAppointment) {
    throw new Error("This client already has an overlapping appointment");
  }
};

export const createAppointment = async (data: CreateAppointmentInput) => {
  const client = await prisma.client.findUnique({
    where: { id: data.clientId },
  });

  if (!client) {
    throw new Error("Client not found");
  }

  const user = await prisma.user.findUnique({
    where: { id: data.createdById },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const start = new Date(data.startTime);
  const end = new Date(data.endTime);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new Error("Invalid startTime or endTime");
  }

  if (end <= start) {
    throw new Error("endTime must be later than startTime");
  }

  const now = new Date();

  if (start < now) {
    throw new Error("startTime cannot be in the past");
  }

  await checkAppointmentConflict({
    clientId: data.clientId,
    start,
    end,
  });

  if (start < now) {
    throw new Error("startTime cannot be in the past");
  }

  const appointment = await prisma.appointment.create({
    data: {
      title: data.title,
      description: data.description,
      startTime: start,
      endTime: end,
      status: data.status,
      location: data.location,
      notes: data.notes,
      clientId: data.clientId,
      createdById: data.createdById,
    },
    include: {
      client: true,
      createdBy: {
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

  return appointment;
};

export const getAllAppointments = async () => {
  const appointments = await prisma.appointment.findMany({
    orderBy: {
      startTime: "asc",
    },
    include: {
      client: true,
      createdBy: {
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

  return appointments;
};

export const getAppointmentById = async (id: string) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      client: true,
      createdBy: {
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

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  return appointment;
};

export const updateAppointment = async (
  id: string,
  data: UpdateAppointmentInput
) => {
  const existingAppointment = await prisma.appointment.findUnique({
    where: { id },
  });

  if (!existingAppointment) {
    throw new Error("Appointment not found");
  }

  if (data.clientId) {
    const client = await prisma.client.findUnique({
      where: { id: data.clientId },
    });

    if (!client) {
      throw new Error("Client not found");
    }
  }

  const start = data.startTime
    ? new Date(data.startTime)
    : existingAppointment.startTime;

  const end = data.endTime
    ? new Date(data.endTime)
    : existingAppointment.endTime;

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new Error("Invalid startTime or endTime");
  }

  if (end <= start) {
    throw new Error("endTime must be later than startTime");
  }

  await checkAppointmentConflict({
  clientId: data.clientId || existingAppointment.clientId,
  start,
  end,
  excludeAppointmentId: id,
  });

  const updatedAppointment = await prisma.appointment.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      startTime: data.startTime ? new Date(data.startTime) : undefined,
      endTime: data.endTime ? new Date(data.endTime) : undefined,
      status: data.status,
      location: data.location,
      notes: data.notes,
      clientId: data.clientId,
    },
    include: {
      client: true,
      createdBy: {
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

  return updatedAppointment;
};

export const deleteAppointment = async (id: string) => {
  const existingAppointment = await prisma.appointment.findUnique({
    where: { id },
  });

  if (!existingAppointment) {
    throw new Error("Appointment not found");
  }

  await prisma.appointment.delete({
    where: { id },
  });

  return { message: "Appointment deleted successfully" };
};