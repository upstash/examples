import { NextResponse, type NextRequest } from "next/server";
import { USER_COOKIE, UUID } from "./lib/user";

// There is no login. Each browser gets a random user id in an httpOnly cookie, created here on the
// server, so the client never chooses whose chats and memories it reads.
export function proxy(request: NextRequest) {
  if (UUID.test(request.cookies.get(USER_COOKIE)?.value ?? "")) return NextResponse.next();

  const userId = crypto.randomUUID();
  request.cookies.set(USER_COOKIE, userId); // visible to this request's pages and routes
  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.set(USER_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|health).*)"],
};
