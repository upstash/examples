import { Client } from "@upstash/qstash";
import { NextResponse } from "next/server";
import { getHealthcheck, getSessionToken, pingKey, sessionKey } from "@/app/libs/healthcheck";
import { redis } from "@/app/libs/redis-client";
import { schedules } from "@/app/libs/schedules";

// Reads QSTASH_TOKEN, and QSTASH_URL if it is set
const qstash = new Client();

const isHttpUrl = (value: unknown) =>
  typeof value === "string" && URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);

// Create the schedule, or update it if it exists
export async function POST(request: Request) {
  const sessionToken = await getSessionToken();
  if (!sessionToken) return NextResponse.json({ error: "No session" }, { status: 401 });

  const { url, schedule } = await request.json();
  if (!isHttpUrl(url) || !Object.hasOwn(schedules, schedule)) {
    return NextResponse.json({ error: "Enter an http(s) URL and pick a schedule" }, { status: 400 });
  }

  const previous = await getHealthcheck(sessionToken);
  if (previous && previous.url !== url) await redis.del(pingKey(sessionToken, previous.url));

  // QStash replaces a schedule when you create one with the same id
  const { scheduleId } = await qstash.schedules.create({
    scheduleId: `healthcheck-${sessionToken}`,
    destination: `${process.env.APP_URL}/edge/ping`,
    cron: schedule,
    body: JSON.stringify({ sessionToken }),
    headers: { "Content-Type": "application/json" },
  });
  await redis.hset(sessionKey(sessionToken), { url, schedule, scheduleId });

  return NextResponse.json({ message: "Saved" });
}

export async function DELETE() {
  const sessionToken = await getSessionToken();
  const healthcheck = sessionToken && (await getHealthcheck(sessionToken));
  if (!healthcheck) return NextResponse.json({ error: "There is no schedule" }, { status: 404 });

  await qstash.schedules.delete(healthcheck.scheduleId);
  await redis.del(sessionKey(sessionToken), pingKey(sessionToken, healthcheck.url));
  return NextResponse.json({ message: "Deleted" });
}
