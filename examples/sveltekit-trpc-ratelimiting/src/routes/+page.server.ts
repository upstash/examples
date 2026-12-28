import { trpcLoad } from '#lib/api/trpc-load.ts';
import type { PageServerLoad } from './$types';

export const load = (async (events) => {
	return {
		cats: await trpcLoad(events, (t) => t.public.cat.getMany())
	};
}) satisfies PageServerLoad;
