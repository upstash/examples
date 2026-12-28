"use strict";

const Redis = require("ioredis");

if (!process.env.REDIS_URL) {
  throw new Error("Set REDIS_URL. See .env.example.");
}

// Created once per Lambda instance, and reused by the invocations it handles
const client = new Redis(process.env.REDIS_URL);

const headers = {
  "Access-Control-Allow-Origin": "*",
};

module.exports.query = async (event) => {
  if (!event.queryStringParameters || !event.queryStringParameters.term) {
    return {
      statusCode: 400,
      headers: headers,
      body: JSON.stringify({
        message: "Invalid parameters. Term needed as query param.",
      }),
    };
  }
  const term = event.queryStringParameters.term.toUpperCase();
  const res = [];
  const rank = await client.zrank("terms", term);
  if (rank != null) {
    const temp = await client.zrange("terms", rank, rank + 100);
    for (const el of temp) {
      if (!el.startsWith(term)) {
        break;
      }
      if (el.endsWith("*")) {
        res.push(el.substring(0, el.length - 1));
      }
    }
  }
  return {
    statusCode: 200,
    headers: headers,
    body: JSON.stringify({
      message: `Query:${event.queryStringParameters.term}`,
      result: res,
    }),
  };
};
