import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [
		cloudflareTest({
			wrangler: { configPath: "./wrangler.jsonc" },
			// The tests don't use a real database
			miniflare: {
				bindings: {
					UPSTASH_REDIS_REST_URL: "https://redis.example.com",
					UPSTASH_REDIS_REST_TOKEN: "test",
				},
			},
		}),
	],
});
