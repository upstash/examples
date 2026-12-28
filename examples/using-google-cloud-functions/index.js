const functions = require("@google-cloud/functions-framework");
const Redis = require("ioredis");

// Created outside the function so warm instances reuse the connection
const client = new Redis(process.env.REDIS_URL);
client.on("error", (err) => console.error("Redis error", err));

/**
 * HTTP Cloud Run function.
 * It is executed when you make an HTTP request to the deployed function's endpoint.
 *
 * @param {Object} req Request context. More info: https://expressjs.com/en/api.html#req
 * @param {Object} res Response context. More info: https://expressjs.com/en/api.html#res
 */
functions.http("helloGET", async (req, res) => {
  const count = await client.incr("counter");
  res.send(`Page view:${count}`);
});
