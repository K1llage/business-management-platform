import {
  appointmentEmailQueue,
  AppointmentCreatedEmailJobData,
} from "../queues/appointmentEmail.queue";

export const enqueueAppointmentCreatedEmail = async (
  data: AppointmentCreatedEmailJobData
) => {
  return appointmentEmailQueue.add("appointment-created-email", data, {
    jobId: `appointment-created-email:${data.appointmentId}`,
  });
};