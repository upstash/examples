import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: Netlify.env.get("UPSTASH_REDIS_REST_URL"),
  token: Netlify.env.get("UPSTASH_REDIS_REST_TOKEN"),
});

export default async () => {
  const counter = await redis.incr("edge_counter");
  return new Response(String(counter));
};

export const config = { path: "/test" };
