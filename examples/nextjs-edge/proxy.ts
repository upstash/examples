import { Redis } from "@upstash/redis";
import { NextResponse, type NextRequest } from "next/server";

const redis = Redis.fromEnv();

export const config = {
  matcher: "/api/hello",
};

export async function proxy(req: NextRequest) {
  // Vercel sets this header on every request. It is missing when you run the app locally.
  const country = req.headers.get("x-vercel-ip-country") ?? "US";
  const greeting = await redis.get<string>(country);
  return new NextResponse(greeting ?? "Hello World!");
}
