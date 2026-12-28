import { Redis } from "@upstash/redis/cloudflare";

const CACHE_SECONDS = 10;

export default {
  async fetch(request, env, ctx) {
    const redis = Redis.fromEnv(env);
    if (request.method === "GET") {
      return getLeaderboard(request, redis, ctx);
    }
    if (request.method === "POST") {
      return addScore(request, redis);
    }
    return new Response("Invalid Request!", { status: 405, headers: { Allow: "GET, POST" } });
  },
};

async function getLeaderboard(request, redis, ctx) {
  // Ignore the query string, so every visitor shares one cache entry
  const cacheKey = new URL("/", request.url).toString();
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  // ["player1", 18, "player2", 17, ...]
  const entries = await redis.zrange("scores", 0, 999, { rev: true, withScores: true });
  const leaderboard = [];
  for (let i = 0; i < entries.length; i += 2) {
    leaderboard.push({ player: entries[i], score: Number(entries[i + 1]) });
  }

  const response = Response.json(leaderboard, {
    headers: { "Cache-Control": `public, max-age=${CACHE_SECONDS}` },
  });
  ctx.waitUntil(caches.default.put(cacheKey, response.clone()));
  return response;
}

async function addScore(request, redis) {
  const { searchParams } = new URL(request.url);
  const player = searchParams.get("player");
  const score = Number.parseFloat(searchParams.get("score") ?? "");
  if (!player || !Number.isFinite(score)) {
    return new Response("A player and a numeric score are required", { status: 400 });
  }

  await redis.zadd("scores", { score, member: player });
  return Response.json({ player, score });
}
