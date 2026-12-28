import { Redis } from "@upstash/redis/cloudflare";

export default {
  async fetch(request, env) {
    // Reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
    const redis = Redis.fromEnv(env);

    const country = request.headers.get("cf-ipcountry");
    const greeting = country ? await redis.get(country) : null;
    return new Response(greeting ?? "Hello!");
  },
};
