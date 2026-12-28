import { deleteSessionCookie } from '#lib/server/auth/cookie.ts';
import { invalidateSession } from '#lib/server/auth/session.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ cookies, locals }) => {
	if (!locals.sessionId) {
		return new Response(null, { status: 400 });
	}

	await invalidateSession(locals.sessionId);
	deleteSessionCookie(cookies);

	return new Response(null, { status: 200 });
};
