import { listen, trackClient } from '#lib/runtime-errors.ts';
export const init = listen;
export function handleError({ error }: { error: unknown }) {
	trackClient(error);
}
