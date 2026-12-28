import { Redis } from "@upstash/redis";
const redis = Redis.fromEnv();

export default async function handler(req, res) {
  const accountID = req.query.accountAddress;
  if (!/^0x[0-9a-fA-F]{40}$/.test(accountID)) {
    return res.status(400).json({ error: "accountAddress must be an Ethereum address" });
  }

  const getResult = await redis.get(accountID);

  res.status(200).json({ result: getResult });
}
