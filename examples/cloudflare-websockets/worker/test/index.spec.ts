import { exports } from "cloudflare:workers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** The members of the sorted set in the fake Redis below. */
let stored: string[] = [];

function run([command, , , member]: string[]) {
	if (command === "zrange") return { result: stored };
	if (command === "zadd") return { result: stored.push(member) };
	return { result: 0 };
}

beforeEach(() => {
	stored = [];

	vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) => {
		const body: string[] | string[][] = JSON.parse(init?.body as string);

		// A pipeline is an array of commands
		return Response.json(Array.isArray(body[0]) ? body.map((command) => run(command as string[])) : run(body as string[]));
	});
});

afterEach(() => {
	vi.restoreAllMocks();
});

async function connect() {
	const response = await exports.default.fetch("https://example.com", { headers: { Upgrade: "websocket" } });
	const socket = response.webSocket!;
	socket.accept();
	return socket;
}

const nextMessage = (socket: WebSocket) =>
	new Promise<any>((resolve) => {
		socket.addEventListener("message", (event) => resolve(JSON.parse(event.data as string)), { once: true });
	});

describe("chat worker", () => {
	it("rejects requests that are not WebSockets", async () => {
		const response = await exports.default.fetch("https://example.com");
		expect(response.status).toBe(426);
	});

	it("stores a message and broadcasts it to every client", async () => {
		const [alice, bob] = [await connect(), await connect()];
		alice.send(JSON.stringify({ type: "init", userId: "alice" }));

		const received = Promise.all([nextMessage(alice), nextMessage(bob)]);
		alice.send(JSON.stringify({ type: "message", content: "Hello" }));

		for (const message of await received) {
			expect(message).toMatchObject({ userId: "alice", message: "Hello" });
		}
		expect(stored).toHaveLength(1);

		alice.close();
		bob.close();
	});

	it("sends the history to a new client", async () => {
		const message = { userId: "alice", message: "Hello", timestamp: 1 };
		stored = [JSON.stringify(message)];

		const bob = await connect();
		const received = nextMessage(bob);
		bob.send(JSON.stringify({ type: "init", userId: "bob" }));

		expect(await received).toEqual({ type: "history", messages: [message] });
		bob.close();
	});
});
