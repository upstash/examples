import { randomBytes } from "node:crypto";
import { serve } from "@hono/node-server";
import { getConnInfo } from "@hono/node-server/conninfo";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { Hono, type Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { homePage } from "./page.js";

// Every key this app writes starts with this prefix.
const PREFIX = process.env.KEY_PREFIX || "starter";
const CACHE_TTL_SECONDS = 60;
const SESSION_TTL_SECONDS = 60 * 60 * 24; // renewed on every read (sliding)
const SESSION_COOKIE = "sid";

const redis = Redis.fromEnv();

// 10 requests per 10 seconds per IP, shared by all /api routes.
const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "10 s"),
  prefix: `${PREFIX}:ratelimit`,
});

const app = new Hono();

app.get("/", (c) => c.html(homePage));
app.get("/health", (c) => c.json({ status: "ok" }));

// Railway's edge sets X-Real-IP to the client IP. X-Forwarded-For is a fallback for
// other proxies; its first hop can be set by the client, so it is less trustworthy.
function clientIp(c: Context): string {
  const ip = c.req.header("x-real-ip")?.trim() || c.req.header("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip) return ip;
  try {
    return getConnInfo(c).remote.address ?? "unknown";
  } catch {
    return "unknown";
  }
}

// ---- Rate limiting ----

app.use("/api/*", async (c, next) => {
  const { success, limit, remaining, reset } = await ratelimit.limit(clientIp(c));
  c.header("X-RateLimit-Limit", String(limit));
  c.header("X-RateLimit-Remaining", String(remaining));
  c.header("X-RateLimit-Reset", String(Math.ceil(reset / 1000)));
  if (!success) {
    c.header("Retry-After", String(Math.max(1, Math.ceil((reset - Date.now()) / 1000))));
    return c.json({ error: "Too many requests" }, 429);
  }
  await next();
});

app.get("/api/ping", (c) => c.json({ pong: true }));

// ---- Cache-aside ----

type Item = { id: string; name: string; fetchedAt: string };

// Stands in for a slow database or third-party API.
async function fetchFromUpstream(id: string): Promise<Item> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return { id, name: `Item ${id}`, fetchedAt: new Date().toISOString() };
}

const ITEM_ID = /^[A-Za-z0-9_-]{1,64}$/;
const cacheKey = (id: string) => `${PREFIX}:cache:item:${id}`;

app.get("/api/data/:id", async (c) => {
  const id = c.req.param("id");
  if (!ITEM_ID.test(id)) return c.json({ error: "Invalid id" }, 400);

  const start = performance.now();
  let data = await redis.get<Item>(cacheKey(id));
  const cache = data ? "HIT" : "MISS";
  if (!data) {
    data = await fetchFromUpstream(id);
    await redis.set(cacheKey(id), data, { ex: CACHE_TTL_SECONDS });
  }
  const ms = Math.round(performance.now() - start);

  c.header("X-Cache", cache);
  c.header("X-Response-Time", `${ms}ms`);
  return c.json({ cache, ms, data });
});

app.delete("/api/data/:id", async (c) => {
  const id = c.req.param("id");
  if (!ITEM_ID.test(id)) return c.json({ error: "Invalid id" }, 400);
  const deleted = await redis.del(cacheKey(id));
  return c.json({ deleted: deleted === 1 });
});

// ---- Sessions ----

type Session = { name: string; createdAt: string };

const SESSION_ID = /^[A-Za-z0-9_-]{43}$/; // 32 random bytes, base64url
const sessionKey = (sid: string) => `${PREFIX}:session:${sid}`;

function readSessionId(c: Context): string | undefined {
  const sid = getCookie(c, SESSION_COOKIE);
  return sid && SESSION_ID.test(sid) ? sid : undefined;
}

function writeSessionCookie(c: Context, sid: string) {
  setCookie(c, SESSION_COOKIE, sid, {
    httpOnly: true,
    sameSite: "Lax",
    secure: c.req.header("x-forwarded-proto") === "https" || c.req.url.startsWith("https:"),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

app.get("/api/session", async (c) => {
  const sid = readSessionId(c);
  // GETEX reads the session and pushes its expiry forward in one command.
  const session = sid ? await redis.getex<Session>(sessionKey(sid), { ex: SESSION_TTL_SECONDS }) : null;
  if (!sid || !session) {
    if (getCookie(c, SESSION_COOKIE)) deleteCookie(c, SESSION_COOKIE, { path: "/" });
    return c.json({ session: null });
  }
  writeSessionCookie(c, sid);
  return c.json({ session });
});

app.post("/api/session", async (c) => {
  const body = await c.req.json<{ name?: unknown }>().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 50) return c.json({ error: "name must be 1-50 characters" }, 400);

  // Setting the name acts like logging in, so always issue a fresh session id
  // (prevents session fixation) and carry over data from the old session.
  const oldSid = readSessionId(c);
  const existing = oldSid ? await redis.get<Session>(sessionKey(oldSid)) : null;
  const sid = randomBytes(32).toString("base64url");

  const session: Session = { name, createdAt: existing?.createdAt ?? new Date().toISOString() };
  await redis.set(sessionKey(sid), session, { ex: SESSION_TTL_SECONDS });
  if (oldSid) await redis.del(sessionKey(oldSid));
  writeSessionCookie(c, sid);
  return c.json({ session });
});

app.delete("/api/session", async (c) => {
  const sid = readSessionId(c);
  if (sid) await redis.del(sessionKey(sid));
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
  return c.json({ session: null });
});

const port = Number(process.env.PORT) || 3000;
serve({ fetch: app.fetch, port, hostname: "0.0.0.0" }, (info) => {
  console.log(`Listening on http://localhost:${info.port}`);
});
