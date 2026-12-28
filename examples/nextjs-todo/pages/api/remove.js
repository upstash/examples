import { redis } from "../../lib/redis";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed.");
  if (!req.query.todo) return res.status(400).send("todo parameter required.");

  const removed = await redis("LREM", "todo", 1, req.query.todo);
  return res.status(200).json(removed);
}
