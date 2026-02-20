import Redis from "ioredis";
import { envConfig } from "./env.config";

export const redisClient = new Redis({
  host: envConfig.redis.host,
  port: envConfig.redis.port,
  password: envConfig.redis.password,
  retryStrategy: (times: number): number => {
    return Math.min(times * 50, 2000);
  },
  maxRetriesPerRequest: 3,
});

export const connectRedis = async (): Promise<void> => {
  try {
    await redisClient.ping();
    console.log("Redis connected successfully");
  } catch (error) {
    console.error("Redis connection failed:", error);
    process.exit(1);
  }
};
