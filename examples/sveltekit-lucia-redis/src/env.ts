import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	UPSTASH_REDIS_REST_URL: {},
	UPSTASH_REDIS_REST_TOKEN: {},
	DATABASE_HOST: {},
	DATABASE_USERNAME: {},
	DATABASE_PASSWORD: {}
});
