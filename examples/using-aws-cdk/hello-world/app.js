const Redis = require("ioredis");

// Created outside the handler so warm invocations reuse the connection
const client = new Redis(process.env.REDIS_URL);
client.on("error", (err) => console.error("Redis error", err));

exports.lambdaHandler = async (event) => {
  await client.set("message", event?.queryStringParameters?.greet ?? "World!");
  const message = await client.get("message");
  return {
    statusCode: 200,
    body: JSON.stringify({
      message: `Hello ${message}`,
    }),
  };
};
