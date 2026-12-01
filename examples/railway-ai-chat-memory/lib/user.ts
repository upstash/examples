import { cookies } from "next/headers";

export const USER_COOKIE = "uid";
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const CHAT_ID = /^[A-Za-z0-9_-]{1,64}$/;

/** The anonymous user id that proxy.ts stores in an httpOnly cookie. */
export async function getUserId(): Promise<string | null> {
  const value = (await cookies()).get(USER_COOKIE)?.value;
  return value && UUID.test(value) ? value : null;
}
