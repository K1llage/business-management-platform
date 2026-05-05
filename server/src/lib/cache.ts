import { redisForCache } from "./redis";

export const getCache = async <T>(key: string): Promise<T | null> => {
  try {
    const cached = await redisForCache.get(key);

    console.log("GET CACHE KEY:", key);
    console.log("CACHE VALUE EXISTS:", !!cached);

    if (!cached) return null;

    return JSON.parse(cached) as T;
  } catch (error) {
    console.error("Redis cache get error:", error);
    return null;
  }
};

export const setCache = async (
  key: string,
  value: unknown,
  ttlSeconds: number
) => {
  try {
    console.log("SET CACHE KEY:", key);

    await redisForCache.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch (error) {
    console.error("Redis cache set error:", error);
  }
};

export const deleteCache = async (key: string) => {
  try {
    await redisForCache.del(key);
  } catch (error) {
    console.error("Redis cache delete error:", error);
  }
};