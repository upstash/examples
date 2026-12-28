import { Redis } from "@upstash/redis";

/**
 * GET /api/notification?version=<n>
 *
 * Returns the latest notification whose version is <n> or higher, or null.
 * The notifications are in a sorted set. The score of each one is its version.
 */
export async function GET(request) {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
  if (!url || !token) {
    console.error("Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. See .env.example.");
    return Response.json({ error: "The server is not configured" }, { status: 500 });
  }

  const version = Number(new URL(request.url).searchParams.get("version") ?? 0);
  if (!Number.isSafeInteger(version)) {
    return Response.json({ error: "version must be an integer" }, { status: 400 });
  }

  try {
    const redis = new Redis({ url, token, automaticDeserialization: false });
    const [message, score] = await redis.zrange("messages", "+inf", version, {
      byScore: true,
      rev: true,
      withScores: true,
      offset: 0,
      count: 1,
    });

    return Response.json(message === undefined ? null : { message, version: Number(score) });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not read the notifications" }, { status: 500 });
  }
}
