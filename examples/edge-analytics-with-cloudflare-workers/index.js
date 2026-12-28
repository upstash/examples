const Redis = require("ioredis");

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is not set");
}

const redis = new Redis(process.env.REDIS_URL);
redis.on("error", (err) => console.error("Redis error", err.message));

// Dates are in UTC, like the ones the worker writes
const date = process.argv[2] || new Date().toISOString().slice(0, 10);

async function main() {
  console.log("EDGE analytics with CloudFlare Workers and Upstash Redis.");
  const logs = await redis.lrange(date, 0, -1);
  if (logs.length === 0) {
    console.log(`Could not find any access logs for the date: ${date}`);
    return;
  }

  let pageViews = 0;
  const users = new Set();
  const countries = new Map();
  const pages = new Map();
  for (const log of logs) {
    const { url, accept, country, ip } = JSON.parse(log);
    if (accept?.startsWith("text")) pageViews++;
    if (ip) users.add(ip);
    if (country) increment(countries, country);
    increment(pages, url);
  }

  console.log(`\nDATE: ${date}`);
  console.log(`\nPAGE VIEWS: ${pageViews}`);
  console.log(`\nUNIQUE VISITORS: ${users.size}`);
  logMap("TOP COUNTRIES", countries);
  logMap("TOP PAGES", pages);
}

function increment(map, key) {
  map.set(key, (map.get(key) ?? 0) + 1);
}

function logMap(title, map) {
  console.log(`\n${title}`);
  console.log("----------------");
  for (const [key, count] of [...map].sort((a, b) => b[1] - a[1])) {
    console.log(`${key} : ${count}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => redis.disconnect());
