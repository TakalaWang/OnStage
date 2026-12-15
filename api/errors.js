import { kinds } from '../src/lib/error-kinds.js';

/** @param {Request} request */
export async function POST(request) {
	const size = Number(request.headers.get('content-length'));
	if (
		request.headers.get('origin') !== new URL(request.url).origin ||
		request.headers.get('content-type') !== 'application/json' ||
		!(size > 0 && size <= 160)
	)
		return new Response(null, { status: 403 });
	const data = await request.json().catch(() => null);
	if (
		!kinds.includes(data?.kind) ||
		typeof data.position !== 'string' ||
		!/^(unknown|\d{1,8}:\d{1,8})$/.test(data.position)
	)
		return new Response(null, { status: 400 });
	console.error(
		JSON.stringify({
			event: 'runtime_error',
			side: 'client',
			kind: data.kind,
			position: data.position,
		}),
	);
	return new Response(null, { status: 204 });
}
