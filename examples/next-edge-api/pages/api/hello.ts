import { Redis } from "@upstash/redis";
import type { NextApiRequest, NextApiResponse } from "next";

const redis = Redis.fromEnv();

export default async function handler(req: NextApiRequest, res: NextApiResponse<string>) {
  // Vercel sets this header on every request. It is missing when you run the app locally.
  const loc = req.headers["x-vercel-ip-country"] ?? "World";
  const count = await redis.incr(`views:${loc}`);
  res.status(200).send(`Location: ${loc}  View count: ${count}`);
}
