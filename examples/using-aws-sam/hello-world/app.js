const Redis = require("ioredis");

// Created outside the handler so warm invocations reuse the connection
const client = new Redis(process.env.REDIS_URL);
client.on("error", (err) => console.error("Redis error", err));

exports.lambdaHandler = async () => {
  await client.set("hello", "world");
  const res = await client.get("hello");
  return {
    statusCode: 200,
    body: JSON.stringify({
      message: `hello ${res}`,
    }),
  };
};
