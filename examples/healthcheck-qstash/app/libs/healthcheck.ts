import { cookies } from "next/headers";
import { redis } from "./redis-client";

export type Healthcheck = { url: string; schedule: string; scheduleId: string };
export type Ping = { time: string; ping: number; ok: boolean };

export const pingKey = (sessionToken: string, url: string) => `ping_data:${sessionToken}:${url}`;
export const sessionKey = (sessionToken: string) => `session_data:${sessionToken}`;

export async function getSessionToken() {
  return (await cookies()).get("session_token")?.value;
}

export async function getHealthcheck(sessionToken: string) {
  return redis.hgetall<Healthcheck>(sessionKey(sessionToken));
}

/** Requests the URL and appends the result to the JSON array of the session. */
export async function pingUrl(sessionToken: string, url: string) {
  const start = Date.now();
  let ok = false;
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    ok = res.ok;
  } catch {
    // The endpoint is unreachable or too slow, which is a result we want to store
  }

  const result: Ping = { time: new Date(start).toISOString(), ping: Date.now() - start, ok };
  const key = pingKey(sessionToken, url);
  await redis
    .multi()
    .json.set(key, "$", [], { nx: true })
    .json.arrappend(key, "$", result)
    .json.arrtrim(key, "$", -100, -1)
    .exec();
  return result;
}
