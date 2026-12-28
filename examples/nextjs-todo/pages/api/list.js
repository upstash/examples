import { redis } from "../../lib/redis";

export default async function handler(req, res) {
  const todos = await redis("LRANGE", "todo", 0, 100);
  return res.status(200).json(todos);
}
