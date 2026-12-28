import { Redis } from "@upstash/redis";

// Reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
const redis = Redis.fromEnv();

export const main = async () => {
  const count = await redis.incr("counter");
  return {
    statusCode: 200,
    body: JSON.stringify({ count }),
  };
};
