import { Worker, QueueEvents } from "bullmq";
import { redisForWorker } from "../lib/redis";
import { QUEUE_NAMES } from "../queues/queueNames";
import type { AppointmentCreatedEmailJobData } from "../queues/appointmentEmail.queue";
import { appointmentEmailProcessor } from "./processors/appointmentEmail.processor";

export const appointmentEmailWorker = new Worker<AppointmentCreatedEmailJobData>(
  QUEUE_NAMES.APPOINTMENT_EMAILS,
  appointmentEmailProcessor,
  {
    connection: redisForWorker,
    concurrency: 5,
  }
);

const queueEvents = new QueueEvents(QUEUE_NAMES.APPOINTMENT_EMAILS, {
  connection: redisForWorker,
});

appointmentEmailWorker.on("completed", (job) => {
  console.log(`[Worker] Completed job ${job?.id}`);
});

appointmentEmailWorker.on("failed", (job, error) => {
  console.error(`[Worker] Failed job ${job?.id}:`, error.message);
});

queueEvents.on("completed", ({ jobId }) => {
  console.log(`[QueueEvents] Job completed: ${jobId}`);
});

queueEvents.on("failed", ({ jobId, failedReason }) => {
  console.error(`[QueueEvents] Job failed: ${jobId}`, failedReason);
});

console.log("[Worker] appointmentEmail.worker started");