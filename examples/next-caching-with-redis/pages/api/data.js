import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL, {
  // connect on the first command, so that `next build` does not open a connection
  lazyConnect: true,
});

export default async function handler(req, res) {
  let start = Date.now();
  const cache = JSON.parse(await redis.get("cache"));

  const result = {};

  if (cache) {
    console.log("loading from cache");
    result.data = cache;
    result.type = "redis";
    result.latency = Date.now() - start;

    return res.status(200).json(result);
  } else {
    console.log("loading from api");
    start = Date.now();

    const response = await fetch("https://disease.sh/v3/covid-19/countries?sort=cases");
    if (!response.ok) {
      return res.status(502).json({ error: `disease.sh returned ${response.status}` });
    }

    const data = await response.json();
    result.data = data.slice(0, 10).map(({ country, cases, deaths }) => ({ country, cases, deaths }));
    result.type = "api";
    result.latency = Date.now() - start;
    await redis.set("cache", JSON.stringify(result.data), "EX", 60);
    return res.status(200).json(result);
  }
}
