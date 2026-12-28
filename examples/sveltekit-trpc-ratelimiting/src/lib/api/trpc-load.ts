import { createContext } from '#lib/api/createContext.ts';
import { appRouter } from '#lib/api/root.ts';
import { createCallerFactory } from '#lib/api/trpc.ts';
import { type RequestEvent, error } from '@sveltejs/kit';
import { TRPCError } from '@trpc/server';
import { getHTTPStatusCodeFromError } from '@trpc/server/http';

const createCaller = createCallerFactory(appRouter);

/**
 * Calls tRPC procedures from a SvelteKit load() function, and turns tRPC errors into SvelteKit errors.
 */
export async function trpcLoad<T>(
	event: RequestEvent,
	method: (caller: ReturnType<typeof createCaller>) => Promise<T>
): Promise<T> {
	try {
		return await method(createCaller(await createContext(event)));
	} catch (e) {
		if (e instanceof TRPCError) {
			if (e.code !== 'NOT_FOUND') {
				console.error('TRPCError', e);
			}

			error(getHTTPStatusCodeFromError(e), e.code);
		}

		console.error('Unknown error', e);
		error(500, 'Unknown error');
	}
}
