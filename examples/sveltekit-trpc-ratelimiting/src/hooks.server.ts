import { createContext } from '#lib/api/createContext.ts';
import { appRouter } from '#lib/api/root.ts';
import { createTRPCHandle } from 'trpc-sveltekit';

export const handle = createTRPCHandle({
	router: appRouter,
	createContext,
	/**
	 * NOTE: responseMeta only handles requests made from the client.
	 * Server side queries are handled directly in the SvelteKit load() function.
	 * Thus if you want to set headers for server side queries, you need to do it there.
	 */
	responseMeta({ errors }) {
		const rateLimitError = errors.find((error) => error.code === 'TOO_MANY_REQUESTS');

		if (!rateLimitError) {
			return {};
		}

		// The rate limit middleware puts these values in the error message
		const { limit, remaining }: { limit: number; remaining: number } = JSON.parse(
			rateLimitError.message
		);

		return {
			headers: {
				'X-RateLimit-Limit': limit.toString(),
				'X-RateLimit-Remaining': remaining.toString()
			}
		};
	}
});
