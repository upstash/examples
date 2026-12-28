import { existsSync } from "node:fs";
import { serve } from "@hono/node-server";
import { getConnInfo } from "@hono/node-server/conninfo";
import { serveStatic } from "@hono/node-server/serve-static";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { type Context, Hono } from "hono";

for (const name of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) {
  if (!process.env[name]) {
    console.error(`${name} is not set. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

const redis = Redis.fromEnv();

// 5 votes per IP address per minute
const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "60 s"),
  prefix: "ratelimit:vote",
});

const question = "What do you build with Vite?";
const options = [
  { id: "web-app", label: "Web apps" },
  { id: "library", label: "Libraries" },
  { id: "docs", label: "Docs and blogs" },
];

// A hash with one field per option
const VOTES_KEY = "poll:vite";

async function getPoll() {
  const votes = await redis.hgetall<Record<string, number>>(VOTES_KEY);
  return { question, options: options.map((o) => ({ ...o, votes: votes?.[o.id] ?? 0 })) };
}

// Behind a proxy, set TRUST_PROXY to the number of proxies in front: the client
// IP is then read from X-Forwarded-For, that many entries from the right. Leave
// it unset when Node is exposed directly, or any client could pick its own IP.
const trustedProxies = Number(process.env.TRUST_PROXY ?? 0);

function clientIp(c: Context) {
  const forwardedFor = c.req.header("x-forwarded-for");
  if (trustedProxies > 0 && forwardedFor) {
    const ips = forwardedFor.split(",").map((ip) => ip.trim());
    return ips[Math.max(ips.length - trustedProxies, 0)];
  }
  return getConnInfo(c).remote.address ?? "anonymous";
}

const app = new Hono();

app.get("/api/poll", async (c) => c.json(await getPoll()));

app.post("/api/vote", async (c) => {
  const { success, reset } = await ratelimit.limit(clientIp(c));
  if (!success) {
    c.header("Retry-After", String(Math.ceil((reset - Date.now()) / 1000)));
    return c.json({ error: "Too many requests" }, 429);
  }

  const body = await c.req.json<{ option?: unknown }>().catch(() => null);
  const option = options.find((o) => o.id === body?.option);
  if (!option) return c.json({ error: "Unknown option" }, 400);

  await redis.hincrby(VOTES_KEY, option.id, 1);
  return c.json(await getPoll());
});

app.all("/api/*", (c) => c.json({ error: "Not found" }, 404));

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "Internal server error" }, 500);
});

// After `npm run build`, the same server also serves the built Vite app.
// The path is relative to the working directory, which `npm start` sets to this folder.
if (existsSync("dist")) {
  app.use("/*", serveStatic({ root: "./dist" }));
}

const server = serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 3001) }, (info) => {
  console.log(`API listening on http://localhost:${info.port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
