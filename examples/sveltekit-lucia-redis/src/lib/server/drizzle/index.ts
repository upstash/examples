import { client } from '#lib/server/planetscale/index.ts';
import { drizzle } from 'drizzle-orm/planetscale-serverless';
import * as schema from './schema.ts';

const db = drizzle({ client, schema, logger: import.meta.env.DEV });

export { db, schema };
