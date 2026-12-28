import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "vite-cloudflare-redis",
    compatibilityDate: "2026-12-01",
    entrypoint: "./worker/index.ts",
    // Cloudflare serves the built app itself and only runs the Worker for the API.
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      UPSTASH_REDIS_REST_URL: bindings.secret(),
      UPSTASH_REDIS_REST_TOKEN: bindings.secret(),
    },
  },
});
