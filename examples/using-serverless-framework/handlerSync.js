"use strict";

const Redis = require("ioredis");

// Created outside the handler so warm invocations reuse the connection
const client = new Redis(process.env.REDIS_URL);
client.on("error", (err) => console.error("Redis error", err));

// The Node.js 24 Lambda runtime no longer supports callback handlers.
// A handler that is not async has to return a promise.
module.exports.hello = () => {
  return client
    .set("foo", "bar")
    .then(() => client.get("foo"))
    .then((response) => ({ response }));
};
