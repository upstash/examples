import "dotenv/config";
import { Redis } from "@upstash/redis";
import type { Todo } from "~/components/todo-item";

if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
  throw new Error("Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. See .env.example.");
}

const redis = Redis.fromEnv();

const DATABASE_KEY = process.env.DATABASE_KEY || "redis-with-remix";

export async function fetchData(): Promise<Todo[]> {
  const todos = await redis.hgetall<Record<string, Omit<Todo, "id">>>(DATABASE_KEY);

  // sort by date (id=timestamp)
  return Object.entries(todos ?? {})
    .map(([id, todo]) => ({ id, ...todo }))
    .sort((a, b) => parseInt(b.id) - parseInt(a.id));
}

export async function insertOrUpdateData(id: string, todo: Omit<Todo, "id">) {
  await redis.hset(DATABASE_KEY, { [id]: todo });
}
