import { setSessionCookie } from '#lib/server/auth/cookie.ts';
import { hashPassword } from '#lib/server/auth/password.ts';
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
		const passwordConfirmation = formData.get('passwordConfirmation');

		if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
			return fail(400, { error: 'All fields are required' });
		}

		if (password !== passwordConfirmation) {
			return fail(400, { error: 'Passwords do not match' });
		}

		try {
			const existingUser = await db.query.users.findFirst({
				where: eq(schema.users.email, email.toLowerCase())
			});

			if (existingUser) {
				return fail(400, { error: 'User with this email already exists' });
			}

			const user = { id: crypto.randomUUID(), email: email.toLowerCase() };
			await db.insert(schema.users).values({ ...user, passwordHash: await hashPassword(password) });

			setSessionCookie(cookies, await createSession(user));
		} catch (error) {
			console.error(error);

			return fail(500, { error: 'Something went wrong' });
		}

		redirect(302, APP_PATH);
	}
} satisfies Actions;
