import { router } from '#lib/api/trpc.ts';
import { catRouter } from './cat.router.ts';

export const publicViewerRouter = router({
	cat: catRouter
});
