const hdr = require("hdr-histogram-js");
const Redis = require("ioredis");

// Created outside the handlers so warm invocations reuse the connection
const client = new Redis(process.env.REDIS_URL);
client.on("error", (err) => console.error("Redis error", err));

const headers = {
  "Content-Type": "application/json",
};
const SIZE = 10000;

module.exports.get = async (event) => {
  const name = event.queryStringParameters?.name;
  if (!name) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        message: "Invalid parameters. Name is needed.",
      }),
    };
  }
  const data = await client.lrange(name, 0, SIZE - 1);
  const histogram = hdr.build();
  for (const item of data) {
    histogram.recordValue(Number(item));
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      histogram,
    }),
  };
};

module.exports.record = async (event) => {
  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    body = undefined;
  }
  const { name, values } = body ?? {};
  const valid =
    name && Array.isArray(values) && values.length > 0 && values.every((value) => Number.isFinite(value) && value >= 0);
  if (!valid) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        message: "Invalid parameters. Name and an array of non-negative numbers are needed.",
      }),
    };
  }
  await client.lpush(name, ...values);
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      message: "Success",
      name,
    }),
  };
};
