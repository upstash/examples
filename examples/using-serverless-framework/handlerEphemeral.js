"use strict";

const Redis = require("ioredis");

module.exports.hello = async () => {
  const client = new Redis(process.env.REDIS_URL);
  client.on("error", (err) => console.error("Redis error", err));
  try {
    await client.set("hello", "world");
    const response = await client.get("hello");
    return { response };
  } finally {
    client.disconnect();
  }
};
