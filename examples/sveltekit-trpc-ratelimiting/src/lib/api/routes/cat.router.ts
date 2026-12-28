import publicProcedure from '#lib/api/procedures/publicProcedure.ts';
import { router } from '#lib/api/trpc.ts';
import { TRPCError } from '@trpc/server';
import { ZCatSchema } from './cat.schema.ts';
import cats from './cats.json';
import highfiveRatelimitMiddleware from '../middlewares/ratelimitMidleware.ts';
import { redis } from '#lib/config/upstash.ts';

const getHighfiveKey = (id: string) => `highfive:${id}`;

export const catRouter = router({
	get: publicProcedure.input(ZCatSchema).query(async ({ input }) => {
		const cat = cats.find((cat) => cat.id === input.id);

		if (!cat) {
			throw new TRPCError({
				code: 'NOT_FOUND',
				message: 'Cat not found'
			});
		}

		return cat;
	}),

	getMany: publicProcedure.query(async () => {
		const allCats = await Promise.all(
			cats.map(async (cat) => {
				const identifier = getHighfiveKey(cat.id);
				const result = await redis.get<number | null>(identifier);

				return {
					...cat,
					highfives: result
				};
			})
		);

		return allCats;
	}),

	highfive: publicProcedure
		.use(highfiveRatelimitMiddleware)
		.input(ZCatSchema)
		.mutation(async ({ input }) => {
			const cat = cats.find((cat) => cat.id === input.id);

			if (!cat) {
				throw new TRPCError({
					code: 'NOT_FOUND',
					message: 'Cat not found'
				});
			}

			const identifier = getHighfiveKey(input.id);
			const result = await redis.incr(identifier);

			return {
				...cat,
				highfives: result
			};
		})
});
