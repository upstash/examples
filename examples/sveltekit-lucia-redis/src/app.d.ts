import type { SessionUser } from '#lib/server/auth/session.ts';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			sessionId: string | null;
			user: SessionUser | null;
		}
		interface PageData {
			user: SessionUser | null;
		}
		// interface Platform {}
	}
}

export {};
