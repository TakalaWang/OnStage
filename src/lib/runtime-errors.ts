import { kinds } from './error-kinds.js';

// Never serialize a raw Error, URL, request or component state.
function describe(error: unknown) {
	const kind = error instanceof Error && kinds.includes(error.name) ? error.name : 'Error';
	const frame =
		error instanceof Error
			? error.stack
					?.split('\n')
					.slice(1)
					.join('\n')
					.match(/\.m?js:(\d{1,8}:\d{1,8})\b/)
			: null;
	return { kind, position: frame?.[1] ?? 'unknown' };
}

export function trackServer(error: unknown, operation: string) {
	console.error(
		JSON.stringify({ event: 'runtime_error', side: 'server', operation, ...describe(error) }),
	);
}

const sent = new Set<string>();
export function trackClient(error: unknown) {
	const body = JSON.stringify(describe(error));
	if (sent.has(body) || sent.size >= 5) return;
	sent.add(body);
	void fetch('/api/errors', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body,
		credentials: 'omit',
		keepalive: true,
	}).catch(() => {});
}

export function listen() {
	window.addEventListener('error', (e) => trackClient(e.error));
	window.addEventListener('unhandledrejection', (e) => trackClient(e.reason));
}
