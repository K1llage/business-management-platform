import request from "supertest";
import express from "express";
import appointmentRoutes from "../../routes/appointment.routes";
import * as appointmentService from "../../services/appointment.service";
import { AppError } from "../../utils/AppError";
import { errorMiddleware } from "../../middlewares/error.middleware";

jest.mock("../../services/appointment.service");

jest.mock("../../middlewares/auth.middleware", () => ({
  authMiddleware: (req: any, _res: any, next: any) => {
    req.user = { id: "user-1", role: "ADMIN" };
    next();
  },
}));

jest.mock("../../lib/cache", () => ({
  getCache: jest.fn(),
  setCache: jest.fn(),
  deleteCache: jest.fn(),
}));

const mockedAppointmentService = appointmentService as jest.Mocked<
  typeof appointmentService
>;

const app = express();

app.use(express.json());
app.use("/api/appointments", appointmentRoutes);
app.use(errorMiddleware);

describe("Appointment API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("GET /api/appointments should return appointments", async () => {
    mockedAppointmentService.getAllAppointments.mockResolvedValue([
      {
        id: "appointment-1",
        title: "Consultation",
      },
    ] as any);

    const response = await request(app).get("/api/appointments");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        id: "appointment-1",
        title: "Consultation",
      },
    ]);

    expect(mockedAppointmentService.getAllAppointments).toHaveBeenCalledTimes(1);
  });

  it("GET /api/appointments/:id should return one appointment", async () => {
    mockedAppointmentService.getAppointmentById.mockResolvedValue({
      id: "appointment-1",
      title: "Consultation",
    } as any);

    const response = await request(app).get("/api/appointments/appointment-1");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: "appointment-1",
      title: "Consultation",
    });

    expect(mockedAppointmentService.getAppointmentById).toHaveBeenCalledWith(
      "appointment-1"
    );
  });

  it("GET /api/appointments/:id should return 404 if appointment is not found", async () => {
    mockedAppointmentService.getAppointmentById.mockRejectedValue(
          new AppError("Appointment not found", 404)
    );

    const response = await request(app).get("/api/appointments/appointment-404");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
        message: "Appointment not found",
    });
    });

  it("POST /api/appointments should create appointment", async () => {
    const clientId = "11111111-1111-4111-8111-111111111111";
  mockedAppointmentService.createAppointment.mockResolvedValue({
    id: "appointment-1",
    title: "New appointment",
    description: "Test description",
    startTime: "2027-05-01T10:00:00.000Z",
    endTime: "2027-05-01T11:00:00.000Z",
    status: "CONFIRMED",
    location: "Office",
    notes: "Test notes",
    clientId,
    createdById: "user-1",
  } as any);

  const response = await request(app)
    .post("/api/appointments")
    .send({
      title: "New appointment",
      description: "Test description",
      startTime: "2027-05-01T10:00:00.000Z",
      endTime: "2027-05-01T11:00:00.000Z",
      status: "CONFIRMED",
      location: "Office",
      notes: "Test notes",
      clientId,
    });

  expect(response.status).toBe(201);

  expect(response.body).toEqual({
    id: "appointment-1",
    title: "New appointment",
    description: "Test description",
    startTime: "2027-05-01T10:00:00.000Z",
    endTime: "2027-05-01T11:00:00.000Z",
    status: "CONFIRMED",
    location: "Office",
    notes: "Test notes",
    clientId,
    createdById: "user-1",
  });

  expect(mockedAppointmentService.createAppointment).toHaveBeenCalledWith({
    title: "New appointment",
    description: "Test description",
    startTime: "2027-05-01T10:00:00.000Z",
    endTime: "2027-05-01T11:00:00.000Z",
    status: "CONFIRMED",
    location: "Office",
    notes: "Test notes",
    clientId,
    createdById: "user-1",
  });
});

it("POST /api/appointments should return 400 if payload is invalid", async () => {
  const response = await request(app)
    .post("/api/appointments")
    .send({
      title: "",
      startTime: "invalid-date",
      endTime: "invalid-date",
      clientId: "not-a-uuid",
    });

  expect(response.status).toBe(400);
  expect(response.body).toHaveProperty("message", "Validation error");
  expect(response.body).toHaveProperty("errors");

  expect(mockedAppointmentService.createAppointment).not.toHaveBeenCalled();
});

it("POST /api/appointments should return 404 if client is not found", async () => {
  const clientId = "11111111-1111-4111-8111-111111111111";

  mockedAppointmentService.createAppointment.mockRejectedValue(
    new AppError("Client not found", 404)
  );

  const response = await request(app)
    .post("/api/appointments")
    .send({
      title: "New appointment",
      description: "Test description",
      startTime: "2027-05-01T10:00:00.000Z",
      endTime: "2027-05-01T11:00:00.000Z",
      status: "CONFIRMED",
      location: "Office",
      notes: "Test notes",
      clientId,
    });

  expect(response.status).toBe(404);
  expect(response.body).toEqual({
    message: "Client not found",
  });
});

it("PUT /api/appointments/:id should return 404 if appointment is not found", async () => {
  mockedAppointmentService.updateAppointment.mockRejectedValue(
    new AppError("Appointment not found", 404)
  );

  const response = await request(app)
    .put("/api/appointments/appointment-404")
    .send({
      title: "Updated appointment",
    });

  expect(response.status).toBe(404);
  expect(response.body).toEqual({
    message: "Appointment not found",
  });
});

  it("DELETE /api/appointments/:id should delete appointment", async () => {
    mockedAppointmentService.deleteAppointment.mockResolvedValue({
      message: "Appointment deleted successfully",
    });

    const response = await request(app).delete(
      "/api/appointments/appointment-1"
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Appointment deleted successfully",
    });

    expect(mockedAppointmentService.deleteAppointment).toHaveBeenCalledWith(
      "appointment-1"
    );
  });

  it("DELETE /api/appointments/:id should return 404 if appointment is not found", async () => {
  mockedAppointmentService.deleteAppointment.mockRejectedValue(
    new AppError("Appointment not found", 404)
  );

  const response = await request(app).delete(
    "/api/appointments/appointment-404"
  );

  expect(response.status).toBe(404);
  expect(response.body).toEqual({
    message: "Appointment not found",
  });
});
});