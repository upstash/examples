// Follow this setup guide to integrate the Deno language server with your editor:
// https://docs.deno.com/runtime/getting_started/setup_your_environment/
// This enables autocomplete, go to definition, etc.

import { Redis } from "@upstash/redis";

console.log(`Function "upstash-redis-counter" up and running!`);

const redis = new Redis({
  url: Deno.env.get("UPSTASH_REDIS_REST_URL")!,
  token: Deno.env.get("UPSTASH_REDIS_REST_TOKEN")!,
});

Deno.serve(async (_req) => {
  try {
    // SB_REGION is set to the region of the invocation when deployed
    const region = Deno.env.get("SB_REGION") ?? "localhost";
    await redis.hincrby("supa-edge-counter", region, 1);

    // Get all values
    const counterHash = await redis.hgetall<Record<string, number>>("supa-edge-counter");
    const regions = Object.fromEntries(Object.entries(counterHash ?? {}).sort(([, a], [, b]) => b - a));
    const total = Object.values(regions).reduce((sum, count) => sum + count, 0);

    return Response.json({ counters: { total, regions } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not update the counter" }, { status: 500 });
  }
});

// To invoke, navigate to 'http://localhost:54321/functions/v1/upstash-redis-counter'.
