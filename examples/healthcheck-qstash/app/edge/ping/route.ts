import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";
import { NextResponse } from "next/server";
import { getHealthcheck, pingUrl } from "@/app/libs/healthcheck";

// QStash calls this route on the schedule. The signature proves that the request comes from QStash.
export const POST = verifySignatureAppRouter(async (request: Request) => {
  const { sessionToken } = await request.json();

  const healthcheck = await getHealthcheck(sessionToken);
  if (!healthcheck) return NextResponse.json({ message: "Healthcheck was deleted" });

  return NextResponse.json(await pingUrl(sessionToken, healthcheck.url));
});
