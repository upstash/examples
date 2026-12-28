import {
	deleteSessionCookie,
	getSessionCookie,
	setSessionCookie
} from '#lib/server/auth/cookie.ts';
import { validateSessionToken } from '#lib/server/auth/session.ts';
import { APP_PATH, SIGNIN_PATH, SIGNUP_PATH } from '#lib/utils/constants.ts';
import { redirect } from '@sveltejs/kit';
import { sequence, type Handle } from '@sveltejs/kit/hooks';

/**
 * This hook validates the session cookie of the current request against Redis,
 * and makes the user easily accessible on the server through locals.
 */
const authHandle: Handle = async ({ event, resolve }) => {
	event.locals.sessionId = null;
	event.locals.user = null;

	const token = getSessionCookie(event.cookies);

	if (token) {
		const session = await validateSessionToken(token);

		if (session) {
			event.locals.sessionId = session.id;
			event.locals.user = session.user;
			// Extends the cookie, the same way validateSessionToken() extends the session in Redis.
			setSessionCookie(event.cookies, token);
		} else {
			deleteSessionCookie(event.cookies);
		}
	}

	return resolve(event);
};

/**
 * This hook is used to protect routes.
 */
const protectedRoutesHandle: Handle = async ({ event, resolve }) => {
	const routeId = event.route.id;

	// Redirect to the home page if the user is already logged in.
	if (event.locals.user && (routeId === SIGNIN_PATH || routeId === SIGNUP_PATH)) {
		redirect(302, '/');
	}

	// Redirect to the login page if the user is not logged in.
	if (!event.locals.user && routeId?.startsWith(APP_PATH)) {
		redirect(302, SIGNIN_PATH);
	}

	return resolve(event);
};

export const handle = sequence(authHandle, protectedRoutesHandle);
