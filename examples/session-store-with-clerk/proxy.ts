import { clerkMiddleware } from "@clerk/nextjs/server";

// Makes auth() available. The pages and actions that need a user check for one themselves.
export default clerkMiddleware();

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
