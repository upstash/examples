import { Redis } from "@upstash/redis/cloudflare";

interface Env {
  UPSTASH_REDIS_REST_URL: string;
  UPSTASH_REDIS_REST_TOKEN: string;
}

// A sorted set with one member per country, scored by its number of visitors
const COUNTRIES_KEY = "visitors:countries";
const DAY = 24 * 60 * 60;

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== "/api/visit") return Response.json({ error: "Not found" }, { status: 404 });
    if (request.method !== "POST") {
      return Response.json({ error: "Use POST" }, { status: 405, headers: { Allow: "POST" } });
    }

    try {
      return Response.json(await countVisit(request, Redis.fromEnv(env)));
    } catch (err) {
      console.error(err);
      return Response.json({ error: "Internal server error" }, { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;

async function countVisit(request: Request, redis: Redis) {
  // Cloudflare adds both of these to every request. Country is "XX" if unknown.
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const country = (request.cf?.country as string | undefined) ?? "XX";

  // NX only sets a missing key, so each address counts once a day.
  const isNew = await redis.set(`visitors:seen:${ip}`, 1, { nx: true, ex: DAY });

  // A pipeline sends all its commands in one HTTP request.
  const pipeline = redis.pipeline();
  if (isNew) pipeline.zincrby(COUNTRIES_KEY, 1, country);
  pipeline.zrange(COUNTRIES_KEY, 0, 9, { rev: true, withScores: true });
  const top = (await pipeline.exec()).at(-1) as (string | number)[];

  // ["DE", 12, "TR", 7] -> [{ country: "DE", visitors: 12 }, ...]
  const countries = [];
  for (let i = 0; i < top.length; i += 2) {
    countries.push({ country: String(top[i]), visitors: Number(top[i + 1]) });
  }
  return { country, countries };
}
