"use server";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { headers } from "next/headers";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.fixedWindow(10, "30s"),
});

export const checkRatelimit = async () => {
  // Vercel overwrites this header. If you host the app elsewhere, a client can send any value, unless your reverse proxy sets it.
  const forwardedFor = (await headers()).get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0].trim() || "anonymous";
  const result = await ratelimit.limit(ip);
  return result;
};

export type RatelimitResponse = Awaited<ReturnType<Ratelimit["limit"]>>;
