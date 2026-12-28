"use strict";

const { createClient } = require("redis");

// Created outside the handler so warm invocations reuse the connection
const client = createClient({ url: process.env.REDIS_URL });
client.on("error", (err) => console.error("Redis error", err));

module.exports.hello = async () => {
  if (!client.isOpen) {
    await client.connect();
  }
  const response = await client.set("foo", "bar");
  return { response };
};
