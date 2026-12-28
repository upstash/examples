"use strict";

const Redis = require("ioredis");

const time = new Date();

// Created outside the handler so warm invocations reuse the connection
const client = new Redis(process.env.REDIS_URL);
client.on("error", (err) => console.error("Redis error", err));

module.exports.hello = async () => {
  await client.set("hello", "world");
  const response = await client.get("hello");
  return { response: `${response}-${time.toISOString()}` };
};
