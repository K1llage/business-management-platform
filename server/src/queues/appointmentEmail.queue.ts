import { Queue } from "bullmq";
import { redisForQueue } from "../lib/redis";
import { QUEUE_NAMES } from "./queueNames";

export type AppointmentCreatedEmailJobData = {
  appointmentId: string;
  clientName: string;
  clientEmail: string;
  createdByName: string;
  createdByEmail: string;
  title: string;
  startTime: string;
  endTime: string;
  location?: string;
};

export const appointmentEmailQueue = new Queue<AppointmentCreatedEmailJobData>(
  QUEUE_NAMES.APPOINTMENT_EMAILS,
  {
    connection: redisForQueue,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 3000,
      },
      removeOnComplete: 100,
      removeOnFail: 200,
    },
  }
);