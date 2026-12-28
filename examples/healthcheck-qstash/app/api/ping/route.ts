import { NextResponse } from "next/server";
import { redis } from "@/app/libs/redis-client";
import { getHealthcheck, getSessionToken, pingKey, pingUrl, type Ping } from "@/app/libs/healthcheck";

async function getCurrent() {
  const sessionToken = await getSessionToken();
  const healthcheck = sessionToken && (await getHealthcheck(sessionToken));
  return healthcheck ? { sessionToken, url: healthcheck.url } : undefined;
}

const notFound = () => NextResponse.json({ error: "Create a schedule first" }, { status: 404 });

// The last 20 results
export async function GET() {
  const current = await getCurrent();
  if (!current) return notFound();
  const pings = await redis.json.get<Ping[]>(pingKey(current.sessionToken, current.url), "$[-20:]");
  return NextResponse.json(pings ?? []);
}

// Ping now, without waiting for the schedule
export async function POST() {
  const current = await getCurrent();
  if (!current) return notFound();
  return NextResponse.json(await pingUrl(current.sessionToken, current.url));
}

// Reset the results
export async function DELETE() {
  const current = await getCurrent();
  if (!current) return notFound();
  await redis.del(pingKey(current.sessionToken, current.url));
  return NextResponse.json({ message: "Reset" });
}
