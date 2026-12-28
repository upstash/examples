import { Redis } from "@upstash/redis";
import { NextResponse, type NextRequest } from "next/server";

const COOKIE_NAME_ID = "__waiting_room_id";
const COOKIE_NAME_TIME = "__waiting_room_last_update_time";
const TOTAL_ACTIVE_USERS = 10;
const SESSION_DURATION_SECONDS = 30;

const redis = Redis.fromEnv();

export const config = {
  matcher: ["/"],
};

export async function proxy(req: NextRequest) {
  const userId = req.cookies.get(COOKIE_NAME_ID)?.value ?? makeid(8);

  const size = await redis.dbsize();

  // there is enough capacity
  if (size < TOTAL_ACTIVE_USERS) {
    return getDefaultResponse(req, userId);
  } else {
    // site capacity is full
    const isActive = await redis.exists(userId);
    if (isActive) {
      // the user has already active session
      return getDefaultResponse(req, userId);
    } else {
      // capacity is full so the user is forwarded to waiting room
      return getWaitingRoomResponse();
    }
  }
}

function makeid(length: number) {
  let result = "";
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

async function getDefaultResponse(request: NextRequest, userId: string) {
  // continue to the page
  const newResponse = NextResponse.next();

  const cookies = request.cookies;
  const now = Date.now();
  const lastUpdate = cookies.get(COOKIE_NAME_TIME)?.value;
  let lastUpdateTime = 0;
  if (lastUpdate) lastUpdateTime = parseInt(lastUpdate);
  const diff = now - lastUpdateTime;
  const updateInterval = (SESSION_DURATION_SECONDS * 1000) / 2;
  if (diff > updateInterval) {
    await redis.setex(userId, SESSION_DURATION_SECONDS, "1");
    newResponse.cookies.set(COOKIE_NAME_TIME, now.toString());
  }
  newResponse.cookies.set(COOKIE_NAME_ID, userId);
  return newResponse;
}

async function getWaitingRoomResponse() {
  const newResponse = new NextResponse(waiting_room_html);
  newResponse.headers.set("content-type", "text/html;charset=UTF-8");
  return newResponse;
}

const waiting_room_html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width" />
<meta http-equiv="refresh" content="30" />
<title>Waiting Room</title>
<style>
:root{color-scheme:light dark}
body{margin:0;background:light-dark(#fafafa,#0a0a0a);color:light-dark(#171717,#f5f5f5);font-family:system-ui,sans-serif;line-height:1.5}
main{max-width:40rem;margin:0 auto;padding:3rem 1rem}
h1{margin:0;font-size:1.5rem}
p{margin:.25rem 0 0;color:light-dark(#525252,#a3a3a3);font-size:.875rem}
div{margin-top:1.5rem;padding:1.25rem;background:light-dark(#fff,#171717);border:1px solid light-dark(#d4d4d4,#404040);border-radius:6px}
</style>
</head>
<body>
<main>
<h1>You are now in line</h1>
<p>We are experiencing a high volume of traffic. We will let you in soon.</p>
<div>This page refreshes by itself every 30 seconds. Please do not close your browser.</div>
</main>
</body>
</html>
`;
