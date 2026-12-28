import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) => {
	return Response.json(locals.user);
};
