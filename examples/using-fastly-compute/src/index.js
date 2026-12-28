/// <reference types="@fastly/js-compute" />
import { SecretStore } from "fastly:secret-store";
import { Redis } from "@upstash/redis/fastly";

addEventListener("fetch", (event) => event.respondWith(handleRequest(event.request)));

async function getSecret(name) {
  const secret = await new SecretStore("upstash").get(name);
  if (!secret) {
    throw new Error(`${name} is missing from the "upstash" secret store`);
  }
  return secret.plaintext();
}

async function handleRequest(request) {
  if (new URL(request.url).pathname !== "/") {
    return new Response("Not found", { status: 404 });
  }

  const redis = new Redis({
    url: await getSecret("UPSTASH_REDIS_REST_URL"),
    token: await getSecret("UPSTASH_REDIS_REST_TOKEN"),
    // The name of the backend in fastly.toml
    backend: "upstash-db",
  });

  const count = await redis.incr("count");
  return new Response(`Fastly with Upstash! Count: ${count}`);
}
