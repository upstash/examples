import { Redis } from "@upstash/redis";
const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { accountID, themePreference, greetingMessage } = req.body;
  if (!/^0x[0-9a-fA-F]{40}$/.test(accountID)) {
    return res.status(400).json({ error: "accountID must be an Ethereum address" });
  }

  const setResult = await redis.set(accountID, { accountID, themePreference, greetingMessage });
  res.status(200).json({ result: setResult });
}
