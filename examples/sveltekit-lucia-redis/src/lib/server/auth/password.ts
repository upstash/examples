import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify<string, Buffer, number, ScryptOptions, Buffer>(scrypt);

const KEY_LENGTH = 64;
// Parameters recommended by OWASP. They need 128 * N * r = 128 MB of memory.
const OPTIONS: ScryptOptions = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

export async function hashPassword(password: string): Promise<string> {
	const salt = randomBytes(16);
	const key = await scryptAsync(password.normalize('NFKC'), salt, KEY_LENGTH, OPTIONS);

	return `${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
	const [salt, key] = passwordHash.split(':').map((part) => Buffer.from(part, 'hex'));
	const candidate = await scryptAsync(password.normalize('NFKC'), salt, KEY_LENGTH, OPTIONS);

	return timingSafeEqual(candidate, key);
}
