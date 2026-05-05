import type { Job } from "bullmq";
import type { AppointmentCreatedEmailJobData } from "../../queues/appointmentEmail.queue";
import { sendAppointmentCreatedEmail } from "../../services/email.service";

export const appointmentEmailProcessor = async (
  job: Job<AppointmentCreatedEmailJobData>
) => {
  await sendAppointmentCreatedEmail({
    clientName: job.data.clientName,
    clientEmail: job.data.clientEmail,
    createdByName: job.data.createdByName,
    createdByEmail: job.data.createdByEmail,
    title: job.data.title,
    startTime: job.data.startTime,
    endTime: job.data.endTime,
    location: job.data.location,
  });
};