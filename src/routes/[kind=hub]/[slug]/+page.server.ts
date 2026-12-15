import { readFileSync } from 'node:fs';
import { error } from '@sveltejs/kit';
import type { PageServerLoad, EntryGenerator } from './$types';
import type { Show } from '#lib/types.ts';
import { buildHubs } from '#lib/hubs.ts';

export const prerender = true;

const SNAPSHOT_PATH = process.env.ONSTAGE_SNAPSHOT ?? 'static/shows.json';
const SITE_URL = (process.env.ONSTAGE_SITE_URL ?? 'https://onstage.takalawang.dev').replace(
	/\/$/,
	'',
);

function loadShows(): Show[] {
	try {
		return (JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf-8')) as { shows: Show[] }).shows;
	} catch {
		return [];
	}
}

export const entries: EntryGenerator = () =>
	buildHubs(loadShows()).map(({ kind, slug }) => ({ kind, slug }));

export const load: PageServerLoad = async ({ params }) => {
	const hubs = buildHubs(loadShows());
	const hub = hubs.find((h) => h.kind === params.kind && h.slug === params.slug);
	if (!hub) throw error(404, '找不到這個分類');
	const shows = [...hub.shows].sort((a, b) =>
		(a.startDate ?? '9999').localeCompare(b.startDate ?? '9999'),
	);
	return {
		hub: { ...hub, shows },
		others: hubs.filter((h) => h !== hub).map(({ kind, slug, label }) => ({ kind, slug, label })),
		siteUrl: SITE_URL,
	};
};
