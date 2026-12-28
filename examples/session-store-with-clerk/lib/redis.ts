import { Redis } from "@upstash/redis";

// Reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. Only import this on the server.
export const redis = Redis.fromEnv();
