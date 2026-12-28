import { Redis } from "@upstash/redis/cloudflare";

async function recordRequest(request, env) {
  const redis = Redis.fromEnv(env);
  // One list per day (UTC), for example 2026-01-31
  const date = new Date().toISOString().slice(0, 10);
  // Only store what the report needs. Other headers can hold cookies and tokens.
  await redis.lpush(date, {
    url: request.url,
    accept: request.headers.get("accept"),
    country: request.headers.get("cf-ipcountry"),
    ip: request.headers.get("cf-connecting-ip"),
  });
}

export default {
  async fetch(request, env, ctx) {
    // Log after the response is sent, so analytics never slows the visitor down
    ctx.waitUntil(recordRequest(request, env).catch((err) => console.error("Could not record the request", err)));
    return new Response("My Awesome Website");
  },
};
