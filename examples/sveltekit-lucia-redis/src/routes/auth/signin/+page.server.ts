import { setSessionCookie } from '#lib/server/auth/cookie.ts';
import { verifyPassword } from '#lib/server/auth/password.ts';
import { createSession } from '#lib/server/auth/session.ts';
import { db, schema } from '#lib/server/drizzle/index.ts';
import { APP_PATH, defaultAuthFormValues } from '#lib/utils/constants.ts';
import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';

export const load = (() => {
	return { defaultAuthFormValues };
}) satisfies PageServerLoad;

export const actions = {
	default: async ({ request, cookies }) => {
		const formData = await request.formData();
		const email = formData.get('email');
		const password = formData.get('password');

		if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
			return fail(400, { error: 'All fields are required' });
		}

		try {
			const user = await db.query.users.findFirst({
				where: eq(schema.users.email, email.toLowerCase())
			});

			if (!user || !(await verifyPassword(password, user.passwordHash))) {
				return fail(400, { error: 'Incorrect email or password' });
			}

			setSessionCookie(cookies, await createSession({ id: user.id, email: user.email }));
		} catch (error) {
			console.error(error);

			return fail(500, { error: 'An unknown error occurred' });
		}

		redirect(302, APP_PATH);
	}
} satisfies Actions;
