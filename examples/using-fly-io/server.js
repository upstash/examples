const express = require("express");
const { Redis } = require("@upstash/redis");

const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, PORT = 3000 } = process.env;
if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
  throw new Error("UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set");
}

const redis = Redis.fromEnv();
const app = express();

app.get("/favicon.ico", (req, res) => {
  res.sendStatus(204);
});

app.get(["/", "/:name"], async (req, res) => {
  const count = await redis.incr("count");
  res.send(`<h1>Hello From Node on Fly!</h1><br> Counter: ${count}`);
});

const server = app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`HelloNode app listening on port ${PORT}!`);
});

process.once("SIGINT", () => server.close());
process.once("SIGTERM", () => server.close());
