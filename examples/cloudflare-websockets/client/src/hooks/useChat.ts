import { useState, useEffect, useCallback, useRef } from 'react';

type ChatMessage = {
	userId: string;
	message: string;
	timestamp: number;
};
export function useChat(url: string) {
	const wsRef = useRef<WebSocket | null>(null);
	const [status, setStatus] = useState<
		'connecting' | 'connected' | 'disconnected'
	>('connecting');
	const [messages, setMessages] = useState<ChatMessage[]>([]);
	const [currentUserId] = useState(() => crypto.randomUUID());

	useEffect(() => {
		let reconnectTimeout: ReturnType<typeof setTimeout> | undefined;
		let closed = false;

		function connect() {
			const ws = new WebSocket(url);
			wsRef.current = ws;

			ws.onopen = () => {
				setStatus('connected');
				// Send userId when connection opens
				ws.send(
					JSON.stringify({
						type: 'init',
						userId: currentUserId,
					}),
				);
			};

			ws.onmessage = (event) => {
				const data = JSON.parse(event.data);

				switch (data.type) {
					case 'history': {
						const parsedMessages = data.messages;
						setMessages(parsedMessages);
						break;
					}
					default:
						setMessages((prevMessages) => {
							const exists = prevMessages.some(
								(msg) =>
									msg.timestamp === data.timestamp &&
									msg.userId === data.userId,
							);
							return exists ? prevMessages : [...prevMessages, data];
						});
				}
			};

			ws.onclose = () => {
				// Don't reconnect after the component is gone
				if (closed) return;
				setStatus('disconnected');
				reconnectTimeout = setTimeout(connect, 3000);
			};
		}

		connect();

		return () => {
			closed = true;
			clearTimeout(reconnectTimeout);
			wsRef.current?.close();
		};
	}, [url, currentUserId]);

	const sendMessage = useCallback((message: string) => {
		if (wsRef.current?.readyState === WebSocket.OPEN) {
			wsRef.current.send(
				JSON.stringify({
					type: 'message',
					content: message,
				}),
			);
		}
	}, []);

	return {
		messages,
		status,
		sendMessage,
		currentUserId,
	};
}
