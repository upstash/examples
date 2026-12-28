import { NextResponse, type NextRequest } from "next/server";

export const config = {
  matcher: "/",
};

// Give every visitor a random session token, which is the key of their data in Redis
export function proxy(request: NextRequest) {
  if (request.cookies.has("session_token")) return NextResponse.next();

  // Also set it on the request, so that the page can read it on the first visit
  request.cookies.set("session_token", crypto.randomUUID());
  const response = NextResponse.next({ request });
  response.cookies.set("session_token", request.cookies.get("session_token")!.value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
