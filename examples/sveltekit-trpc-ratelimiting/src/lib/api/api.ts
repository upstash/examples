/**
 * This is the client-side entrypoint for the tRPC API.
 */
import type { AppRouter } from '#lib/api/root.ts';
import type { inferRouterInputs, inferRouterOutputs } from '@trpc/server';
import superjson from 'superjson';
import { createTRPCClient, createTRPCQueryOptions, type TRPCClientInit } from 'trpc-sveltekit';

/**
 * TanStack Query options (query, mutation and keys) for every procedure.
 */
export function api(init?: TRPCClientInit) {
	return createTRPCQueryOptions(createTRPCClient<AppRouter>({ init, transformer: superjson }));
}

/**
 * Inference helper for inputs
 * @example type HelloInput = RouterInputs['example']['hello']
 **/
export type RouterInputs = inferRouterInputs<AppRouter>;
/**
 * Inference helper for outputs
 * @example type HelloOutput = RouterOutputs['example']['hello']
 **/
export type RouterOutputs = inferRouterOutputs<AppRouter>;
