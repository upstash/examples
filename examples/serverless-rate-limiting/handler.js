const { Ratelimit } = require("@upstash/ratelimit");
const { Redis } = require("@upstash/redis");

const ratelimit = new Ratelimit({
  // Reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
  redis: Redis.fromEnv(),
  limiter: Ratelimit.fixedWindow(1, "5 s"),
});

module.exports.hello = async (event) => {
  const clientIp = event.requestContext.http.sourceIp;
  const { success, reset } = await ratelimit.limit(clientIp);
  if (!success) {
    const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    return {
      statusCode: 429,
      headers: { "Retry-After": String(retryAfter) },
      body: JSON.stringify({
        message: `Sorry, you are rate limited. Wait for ${retryAfter} seconds`,
        client: clientIp,
      }),
    };
  }

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: "hello!",
      client: clientIp,
    }),
  };
};
