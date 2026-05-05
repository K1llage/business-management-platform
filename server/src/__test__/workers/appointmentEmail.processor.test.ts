import { appointmentEmailProcessor } from "../../workers/processors/appointmentEmail.processor";
import { sendAppointmentCreatedEmail } from "../../services/email.service";

jest.mock("../../services/email.service", () => ({
  sendAppointmentCreatedEmail: jest.fn(),
}));

const mockedSendAppointmentCreatedEmail =
  sendAppointmentCreatedEmail as jest.Mock;

describe("appointmentEmailProcessor", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should call sendAppointmentCreatedEmail with the correct job data", async () => {
    const mockJob = {
      id: "job-1",
      data: {
        appointmentId: "appointment-1",
        clientName: "Mario Rossi",
        clientEmail: "mario@example.com",
        createdByName: "Admin User",
        createdByEmail: "admin@example.com",
        title: "Consultation",
        startTime: "2026-04-20T10:00:00.000Z",
        endTime: "2026-04-20T11:00:00.000Z",
        location: "Office",
      },
    };

    await appointmentEmailProcessor(mockJob as any);

    expect(mockedSendAppointmentCreatedEmail).toHaveBeenCalledTimes(1);

    expect(mockedSendAppointmentCreatedEmail).toHaveBeenCalledWith({
      clientName: "Mario Rossi",
      clientEmail: "mario@example.com",
      createdByName: "Admin User",
      createdByEmail: "admin@example.com",
      title: "Consultation",
      startTime: "2026-04-20T10:00:00.000Z",
      endTime: "2026-04-20T11:00:00.000Z",
      location: "Office",
    });
  });

  it("should throw if sendAppointmentCreatedEmail fails", async () => {
    mockedSendAppointmentCreatedEmail.mockRejectedValue(
      new Error("Email provider failed")
    );

    const mockJob = {
      id: "job-2",
      data: {
        appointmentId: "appointment-2",
        clientName: "Mario Rossi",
        clientEmail: "mario@example.com",
        createdByName: "Admin User",
        createdByEmail: "admin@example.com",
        title: "Follow-up",
        startTime: "2026-04-21T10:00:00.000Z",
        endTime: "2026-04-21T11:00:00.000Z",
        location: "Office",
      },
    };

    await expect(appointmentEmailProcessor(mockJob as any)).rejects.toThrow(
      "Email provider failed"
    );
  });
});