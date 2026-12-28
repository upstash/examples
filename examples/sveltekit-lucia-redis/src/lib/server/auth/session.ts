/**
 * Sessions, stored in Upstash Redis.
 *
 * The `lucia` package is deprecated. Its maintainer recommends owning the session code instead of
 * installing it, and publishes a single file replacement. This file is based on it:
 * https://github.com/lucia-auth/lucia/blob/main/code/auth_session.ts
 *
 * The expiration is handled by Redis: a session is a key with a TTL.
 */
import { redis } from '#lib/server/upstash/index.ts';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const SESSION_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 10; // 10 days
const SESSION_REFRESH_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export type SessionUser = { id: string; email: string };

type Session = {
	id: string;
	user: SessionUser;
	/** Only a hash is stored: someone who can read the database can't use the sessions in it. */
	secretHash: string;
	tokenLastVerifiedAt: number;
	createdAt: number;
};

const sessionKey = (id: string) => `session:${id}`;
const hashSecret = (secret: string) => createHash('sha256').update(secret).digest('hex');

/**
 * Creates a session after the user signs in, and returns the token to put in the session cookie.
 */
export async function createSession(user: SessionUser): Promise<string> {
	const id = randomBytes(16).toString('base64url');
	const secret = randomBytes(32).toString('base64url');
	const now = Date.now();

	const session: Session = {
		id,
		user,
		secretHash: hashSecret(secret),
		tokenLastVerifiedAt: now,
		createdAt: now
	};

	await redis.set(sessionKey(id), session, { ex: SESSION_EXPIRES_IN_SECONDS });

	return `${id}.${secret}`;
}

export async function validateSessionToken(token: string): Promise<Session | null> {
	const [id, secret, ...rest] = token.split('.');
	if (!id || !secret || rest.length > 0) {
		return null;
	}

	const session = await redis.get<Session>(sessionKey(id));
	if (!session) {
		return null;
	}

	if (!timingSafeEqual(Buffer.from(hashSecret(secret)), Buffer.from(session.secretHash))) {
		return null;
	}

	// Extend the session of an active user, at most once per hour.
	if (Date.now() - session.tokenLastVerifiedAt >= SESSION_REFRESH_INTERVAL_MS) {
		session.tokenLastVerifiedAt = Date.now();
		// `xx` only updates existing keys, so a concurrent sign out is not undone.
		await redis.set(sessionKey(id), session, { ex: SESSION_EXPIRES_IN_SECONDS, xx: true });
	}

	return session;
}

export async function invalidateSession(id: string) {
	await redis.del(sessionKey(id));
}
