import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { createAppointment } from "../../services/appointment.service";
import prisma from "../../lib/prisma";
import { enqueueAppointmentCreatedEmail } from "../../jobs/appointmentEmail.job";


jest.mock("../../lib/cache", () => ({
  getCache: jest.fn(),
  setCache: jest.fn(),
  deleteCache: jest.fn(),
}));

jest.mock("../../jobs/appointmentEmail.job", () => ({
  enqueueAppointmentCreatedEmail: jest.fn(),
}));

jest.mock("../../lib/prisma", () => ({
  __esModule: true,
  default: {
    client: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
    appointment: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  },
}));


const mockClientFindUnique = prisma.client.findUnique as jest.MockedFunction<any>;
const mockUserFindUnique = prisma.user.findUnique as jest.MockedFunction<any>;
const mockAppointmentFindFirst = prisma.appointment.findFirst as jest.MockedFunction<any>;
const mockAppointmentCreate = prisma.appointment.create as jest.MockedFunction<any>;
const mockedEnqueue = enqueueAppointmentCreatedEmail as jest.MockedFunction<any>;
const mockedPrisma = prisma as jest.Mocked<typeof prisma>;

const startDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
const endDate = new Date(Date.now() + 25 * 60 * 60 * 1000);


describe("createAppointment", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create appointment and enqueue email job", async () => {
    mockClientFindUnique.mockResolvedValue({
      id: "client-1",
      firstName: "Mario",
      lastName: "Rossi",
      email: "mario@example.com",
    } as any);

    mockUserFindUnique.mockResolvedValue({
      id: "user-1",
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com",
      role: "ADMIN",
    } as any);

    mockAppointmentFindFirst.mockResolvedValue(null as any);

    mockAppointmentCreate.mockResolvedValue({
    id: "appointment-1",
    title: "Consultation",
    startTime: startDate,
    endTime: endDate,
    location: "Office",
    client: {
      firstName: "Mario",
      lastName: "Rossi",
      email: "mario@example.com",
    },
    createdBy: {
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com",
    },
  } as any);

    const result = await createAppointment({
    title: "Consultation",
    startTime: startDate.toISOString(),
    endTime: endDate.toISOString(),
    clientId: "client-1",
    createdById: "user-1",
    location: "Office",
  });

    expect(result.id).toBe("appointment-1");
    expect(mockedEnqueue).toHaveBeenCalledTimes(1);
  });
});

it("should still create appointment even if enqueue fails", async () => {
   const consoleSpy = jest
    .spyOn(console, "error")
    .mockImplementation(() => {});
  mockedPrisma.client.findUnique.mockResolvedValue({
    id: "client-1",
    firstName: "Mario",
    lastName: "Rossi",
    email: "mario@example.com",
  } as any);

  mockedPrisma.user.findUnique.mockResolvedValue({
    id: "user-1",
    firstName: "Admin",
    lastName: "User",
    email: "admin@example.com",
    role: "ADMIN",
  } as any);

  mockedPrisma.appointment.findFirst.mockResolvedValue(null);

  mockedPrisma.appointment.create.mockResolvedValue({
  id: "appointment-1",
  title: "Consultation",
  startTime: startDate,
  endTime: endDate,
  location: "Office",
  client: {
    firstName: "Mario",
    lastName: "Rossi",
    email: "mario@example.com",
  },
  createdBy: {
    firstName: "Admin",
    lastName: "User",
    email: "admin@example.com",
  },
} as any);

  //  forza errore queue
  mockedEnqueue.mockRejectedValue(new Error("Redis down"));

 const input = {
  title: "Consultation",
  startTime: startDate.toISOString(),
  endTime: endDate.toISOString(),
  clientId: "client-1",
  createdById: "user-1",
};

  const result = await createAppointment(input as any);

  expect(result.id).toBe("appointment-1");
  expect(mockedEnqueue).toHaveBeenCalledTimes(1);
  expect(consoleSpy).toHaveBeenCalled();

  consoleSpy.mockRestore();
});