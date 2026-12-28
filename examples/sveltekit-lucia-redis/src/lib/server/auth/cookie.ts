import { dev } from '$app/env';
import type { Cookies } from '@sveltejs/kit';
import { SESSION_EXPIRES_IN_SECONDS } from './session.ts';

const COOKIE_NAME = 'auth_session';

export const getSessionCookie = (cookies: Cookies) => cookies.get(COOKIE_NAME);

export function setSessionCookie(cookies: Cookies, token: string) {
	cookies.set(COOKIE_NAME, token, {
		path: '/',
		httpOnly: true,
		secure: !dev,
		sameSite: 'lax',
		maxAge: SESSION_EXPIRES_IN_SECONDS
	});
}

export function deleteSessionCookie(cookies: Cookies) {
	cookies.delete(COOKIE_NAME, { path: '/' });
}
