import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "remix-cloudflare-workers",
    entrypoint: "./workers/app.js",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    // Read from .env in development. See the README for production.
    env: {
      UPSTASH_REDIS_REST_URL: bindings.secret(),
      UPSTASH_REDIS_REST_TOKEN: bindings.secret(),
    },
  },
});
