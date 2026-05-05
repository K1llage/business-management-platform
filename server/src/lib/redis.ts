import IORedis from "ioredis";
import { env } from "../config/env";

const baseRedisOptions = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD || undefined,
};

export const redisForQueue = new IORedis({
  ...baseRedisOptions,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});

export const redisForWorker = new IORedis({
  ...baseRedisOptions,
  maxRetriesPerRequest: null,
});

export const redisForCache = new IORedis({
  ...baseRedisOptions,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});

redisForQueue.on("connect", () => {
  console.log("[Redis][Queue] connected");
});

redisForQueue.on("error", (error) => {
  console.error("[Redis][Queue] error:", error.message);
});

redisForWorker.on("connect", () => {
  console.log("[Redis][Worker] connected");
});

redisForWorker.on("error", (error) => {
  console.error("[Redis][Worker] error:", error.message);
});