import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";
import { NextResponse } from "next/server";
import { getHealthcheck, pingUrl } from "@/app/libs/healthcheck";

async function ping(request: Request) {
  const { sessionToken } = await request.json();

  const healthcheck = await getHealthcheck(sessionToken);
  if (!healthcheck) return NextResponse.json({ message: "Healthcheck was deleted" });

  return NextResponse.json(await pingUrl(sessionToken, healthcheck.url));
}

// QStash calls this route on the schedule. The signature proves that the request comes from QStash.
// The signing keys are read on each request, so the app builds without them.
export const POST = (request: Request) => verifySignatureAppRouter(ping)(request);
