import { readFileSync } from 'node:fs';
import { error } from '@sveltejs/kit';
import type { PageServerLoad, EntryGenerator } from './$types';
import type { Show } from '#lib/types.ts';
import { eventSlug } from '#lib/slug.ts';
import { buildHubs, relatedShows } from '#lib/hubs.ts';

export const prerender = true;

const SNAPSHOT_PATH = process.env.ONSTAGE_SNAPSHOT ?? 'static/shows.json';
const DESC_PATH = process.env.ONSTAGE_DESCRIPTIONS ?? 'static/descriptions.json';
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

export const entries: EntryGenerator = () => loadShows().map((s) => ({ id: eventSlug(s.id) }));

export const load: PageServerLoad = async ({ params }) => {
	const all = loadShows();
	const show = all.find((s) => eventSlug(s.id) === params.id);
	if (!show) throw error(404, '找不到這個演出');

	let description = show.description;
	if (!description) {
		try {
			const map = JSON.parse(readFileSync(DESC_PATH, 'utf-8')) as Record<string, string>;
			description = map[show.id] ?? null;
		} catch {}
	}

	const hubs = buildHubs(all).filter(
		(h) =>
			(h.kind === 'genre' && h.label === show.category) ||
			(h.kind === 'city' && h.label === show.city),
	);
	return {
		show: { ...show, description },
		siteUrl: SITE_URL,
		related: relatedShows(show, all),
		hubs: hubs.map(({ kind, slug, label }) => ({ kind, slug, label })),
	};
};
