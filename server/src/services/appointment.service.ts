import prisma from "../lib/prisma";
import { enqueueAppointmentCreatedEmail } from "../jobs/appointmentEmail.job";
import { getCache, setCache, deleteCache } from "../lib/cache";
import { CACHE_KEYS } from "../cache/cacheKeys";
import { AppError } from "../utils/AppError";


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
    throw new AppError("This client already has an overlapping appointment", 404);
  }
};

export const createAppointment = async (data: CreateAppointmentInput) => {
  const client = await prisma.client.findUnique({
    where: { id: data.clientId },
  });

  if (!client) {
    throw new AppError("Client not found", 404);
  }

  const user = await prisma.user.findUnique({
    where: { id: data.createdById },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const start = new Date(data.startTime);
  const end = new Date(data.endTime);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new AppError("Invalid startTime or endTime", 400);
  }

  if (end <= start) {
    throw new AppError("endTime must be later than startTime", 400);
  }

  const now = new Date();

  if (start < now) {
    throw new AppError("startTime cannot be in the past", 400);
  }

  await checkAppointmentConflict({
    clientId: data.clientId,
    start,
    end,
  });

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

  if (!appointment.client.email) {
  throw new AppError("Client email is required", 400);
}

await deleteCache(CACHE_KEYS.APPOINTMENTS_ALL);

 try {
  await enqueueAppointmentCreatedEmail({
    appointmentId: appointment.id,
    clientName: `${appointment.client.firstName} ${appointment.client.lastName}`,
    clientEmail: appointment.client.email,
    createdByName: `${appointment.createdBy.firstName} ${appointment.createdBy.lastName}`,
    createdByEmail: appointment.createdBy.email,
    title: appointment.title,
    startTime: appointment.startTime.toISOString(),
    endTime: appointment.endTime.toISOString(),
    location: appointment.location ?? undefined,
  });
} catch (error) {
  console.error("Failed to enqueue appointment email job:", error);
}
  return appointment;
};

export const getAllAppointments = async () => {
  const cachedAppointments = await getCache<any[]>(
    CACHE_KEYS.APPOINTMENTS_ALL
  );

  if (cachedAppointments) {
    console.log("Appointments served from cache");
    return cachedAppointments;
  }

  console.log("Appointments served from database");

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

  await setCache(CACHE_KEYS.APPOINTMENTS_ALL, appointments, 60);

  return appointments;
};

export const getAppointmentById = async (id: string) => {
  const cacheKey = CACHE_KEYS.APPOINTMENT_BY_ID(id);

  const cachedAppointment = await getCache<any>(cacheKey);

  if (cachedAppointment) {
    console.log("Appointment detail served from cache");
    return cachedAppointment;
  }

  console.log("Appointment detail served from database");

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
    throw new AppError("Appointment not found", 404);
  }

  await setCache(cacheKey, appointment, 60);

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
    throw new AppError("Appointment not found", 404);
  }

  if (data.clientId) {
    const client = await prisma.client.findUnique({
      where: { id: data.clientId },
    });

    if (!client) {
      throw new AppError("Client not found", 404);
    }
  }

  const start = data.startTime
    ? new Date(data.startTime)
    : existingAppointment.startTime;

  const end = data.endTime
    ? new Date(data.endTime)
    : existingAppointment.endTime;

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new AppError("Invalid startTime or endTime", 400);
  }

  if (end <= start) {
    throw new AppError("endTime must be later than startTime", 400);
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

  await deleteCache(CACHE_KEYS.APPOINTMENTS_ALL);
  await deleteCache(CACHE_KEYS.APPOINTMENT_BY_ID(id));

  return updatedAppointment;
};


export const deleteAppointment = async (id: string) => {
  const existingAppointment = await prisma.appointment.findUnique({
    where: { id },
  });

  if (!existingAppointment) {
    throw new AppError("Appointment not found", 404);
  }

  await prisma.appointment.delete({
    where: { id },
  });

  await deleteCache(CACHE_KEYS.APPOINTMENTS_ALL);
  await deleteCache(CACHE_KEYS.APPOINTMENT_BY_ID(id));
  return { message: "Appointment deleted successfully" };
};