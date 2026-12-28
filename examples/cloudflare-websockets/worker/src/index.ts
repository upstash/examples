import { DurableObject } from "cloudflare:workers";
import { Redis } from "@upstash/redis/cloudflare";

type ChatMessage = {
	userId: string;
	message: string;
	timestamp: number;
};

const MAX_MESSAGE_LENGTH = 1000;

/**
 * Holds the WebSocket connections of the chat, and broadcasts each message to them.
 *
 * It uses the WebSocket Hibernation API: Cloudflare can evict the object from memory while nobody sends
 * a message, and keeps the connections open.
 */
export class ChatRoom extends DurableObject<Env> {
	redis: Redis;

	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);

		if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
			throw new Error("Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. See .env.example.");
		}

		this.redis = Redis.fromEnv(env);
	}

	async fetch() {
		const { 0: client, 1: server } = new WebSocketPair();
		this.ctx.acceptWebSocket(server);

		return new Response(null, { status: 101, webSocket: client });
	}

	async webSocketMessage(socket: WebSocket, event: string | ArrayBuffer) {
		try {
			const data = JSON.parse(event as string);

			if (data.type === "init" && typeof data.userId === "string") {
				// Store the client's userId on the connection. It survives hibernation.
				socket.serializeAttachment(data.userId.slice(0, 36));

				// Send message history after receiving userId
				const messages = await this.redis.zrange<ChatMessage[]>("chat:messages", -20, -1);
				if (messages.length > 0) {
					socket.send(JSON.stringify({ type: "history", messages }));
				}
				return;
			}

			if (data.type === "message" && typeof data.content === "string") {
				const userId: string | null = socket.deserializeAttachment();
				if (!userId) return;

				const message: ChatMessage = {
					userId,
					message: data.content.slice(0, MAX_MESSAGE_LENGTH),
					timestamp: Date.now(),
				};

				// Store in sorted set, and keep the last 100 messages
				await this.redis
					.pipeline()
					.zadd("chat:messages", { score: message.timestamp, member: message })
					.zremrangebyrank("chat:messages", 0, -101)
					.exec();

				// Broadcast to all connections, including the sender
				for (const session of this.ctx.getWebSockets()) {
					if (session.readyState === WebSocket.OPEN) {
						session.send(JSON.stringify(message));
					}
				}
			}
		} catch (error) {
			console.error("Error handling message:", error);
		}
	}

	webSocketClose(socket: WebSocket) {
		// Complete the closing handshake, so that the client sees a clean close
		socket.close();
	}
}

export default {
	async fetch(request, env) {
		if (request.headers.get("Upgrade") !== "websocket") {
			return new Response("Expected Websocket", { status: 426 });
		}

		return env.CHAT.getByName("default").fetch(request);
	},
} satisfies ExportedHandler<Env>;
