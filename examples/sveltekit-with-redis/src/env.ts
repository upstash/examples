import { defineEnvVars } from '@sveltejs/kit/env';

// Either pair works, so each variable is optional on its own.
const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
	UPSTASH_REDIS_REST_URL: { schema: optional },
	UPSTASH_REDIS_REST_TOKEN: { schema: optional },
	// Set by the Vercel & Upstash integration
	KV_REST_API_URL: { schema: optional },
	KV_REST_API_TOKEN: { schema: optional }
});
