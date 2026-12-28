import perfMiddleware from '../middlewares/perfMiddleware.ts';
import { tRPCContext } from '../trpc.ts';

const publicProcedure = tRPCContext.procedure.use(perfMiddleware);

export default publicProcedure;
