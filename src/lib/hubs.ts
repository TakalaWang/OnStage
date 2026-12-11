import type { Show } from './types';
import { GENRE_SLUG } from './genres';

export const CITY_SLUG: Record<string, string> = {
	臺北市: 'taipei',
	新北市: 'new-taipei',
	基隆市: 'keelung',
	桃園市: 'taoyuan',
	新竹市: 'hsinchu-city',
	新竹縣: 'hsinchu-county',
	苗栗縣: 'miaoli',
	臺中市: 'taichung',
	彰化縣: 'changhua',
	南投縣: 'nantou',
	雲林縣: 'yunlin',
	嘉義市: 'chiayi-city',
	嘉義縣: 'chiayi-county',
	臺南市: 'tainan',
	高雄市: 'kaohsiung',
	屏東縣: 'pingtung',
	宜蘭縣: 'yilan',
	花蓮縣: 'hualien',
	臺東縣: 'taitung',
	澎湖縣: 'penghu',
	金門縣: 'kinmen',
	連江縣: 'lienchiang',
};

// ponytail: fixed threshold so a city with 1–2 shows doesn't get a thin page; tune if Search Console flags hubs as thin.
const MIN_SHOWS = 3;

export type HubKind = 'genre' | 'city';

export interface Hub {
	kind: HubKind;
	slug: string;
	label: string;
	shows: Show[];
}

export function hubPath(kind: HubKind, slug: string): string {
	return `/${kind}/${slug}`;
}

export function hubTitle(h: Pick<Hub, 'kind' | 'label'>): string {
	return h.kind === 'genre' ? `${h.label}演出` : `${h.label}戲劇演出`;
}

/** All genre and city hubs with enough shows to be worth a page, biggest first. */
export function buildHubs(shows: Show[]): Hub[] {
	const make = (kind: HubKind, map: Record<string, string>, key: (s: Show) => string | null) =>
		Object.entries(map)
			.map(([label, slug]) => ({ kind, slug, label, shows: shows.filter((s) => key(s) === label) }))
			.filter((h) => h.shows.length >= MIN_SHOWS)
			.sort((a, b) => b.shows.length - a.shows.length);
	return [
		...make('genre', GENRE_SLUG, (s) => s.category),
		...make('city', CITY_SLUG, (s) => s.city),
	];
}

const norm = (v: string | null) => v?.trim().toLowerCase() || null;

/** Up to `n` other shows sharing venue / city / genre with `show`, closest match first. */
export function relatedShows(show: Show, shows: Show[], n = 6): Show[] {
	const venue = norm(show.venue);
	return shows
		.filter((s) => s.id !== show.id)
		.map((s) => ({
			s,
			score:
				(venue && norm(s.venue) === venue ? 3 : 0) +
				(show.city && s.city === show.city ? 1 : 0) +
				(show.category && s.category === show.category ? 1 : 0),
		}))
		.filter((x) => x.score > 0)
		.sort(
			(a, b) =>
				b.score - a.score || (a.s.startDate ?? '9999').localeCompare(b.s.startDate ?? '9999'),
		)
		.slice(0, n)
		.map((x) => x.s);
}
