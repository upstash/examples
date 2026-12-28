import { Redis } from "@upstash/redis/cloudflare";
import { env } from "cloudflare:workers";

if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
  throw new Error("Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. See .env.example.");
}

export default Redis.fromEnv(env);
