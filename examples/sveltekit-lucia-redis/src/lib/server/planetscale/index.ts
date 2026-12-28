import { DATABASE_HOST, DATABASE_PASSWORD, DATABASE_USERNAME } from '$app/env/private';
import { Client } from '@planetscale/database';

export const client = new Client({
	host: DATABASE_HOST,
	username: DATABASE_USERNAME,
	password: DATABASE_PASSWORD
});
