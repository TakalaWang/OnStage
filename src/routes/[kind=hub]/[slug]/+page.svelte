<script lang="ts">
	import { SOURCE_LABELS } from '#lib/types.ts';
	import { fmtDateRange, fmtPrice } from '#lib/format.ts';
	import { eventPath } from '#lib/slug.ts';
	import { hubPath, hubTitle } from '#lib/hubs.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const hub = $derived(data.hub);
	const title = $derived(hubTitle(hub));
	const canonical = $derived(`${data.siteUrl}${hubPath(hub.kind, hub.slug)}`);

	function tally(values: (string | null)[], top = 5): string {
		const counts: Record<string, number> = {};
		for (const v of values) if (v) counts[v.trim()] = (counts[v.trim()] ?? 0) + 1;
		return Object.entries(counts)
			.sort((a, b) => b[1] - a[1])
			.slice(0, top)
			.map(([k, n]) => `${k} ${n} 檔`)
			.join('、');
	}

	const intro = $derived.by(() => {
		const n = hub.shows.length;
		const sources = [...new Set(hub.shows.map((s) => SOURCE_LABELS[s.source]))].join('、');
		const breakdown =
			hub.kind === 'genre'
				? `分布在${tally(hub.shows.map((s) => s.city))}`
				: `包括${tally(hub.shows.map((s) => s.category))}`;
		const where = hub.kind === 'genre' ? `${hub.label}演出` : `在${hub.label}的戲劇演出`;
		return `目前收錄 ${n} 檔${where}，${breakdown}。資料整合自 ${sources}，每天更新兩次，點進各演出可看場次、票價與購票連結。`;
	});

	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'ItemList',
			name: title,
			url: canonical,
			itemListElement: hub.shows.map((s, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				url: `${data.siteUrl}${eventPath(s.id)}`,
				name: s.title,
			})),
		}).replace(/</g, '\\u003c'),
	);
</script>

<svelte:head>
	<title>{title}｜幕間 OnStage TW</title>
	<meta name="description" content={intro} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={`${title}｜幕間 OnStage TW`} />
	<meta property="og:description" content={intro} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={`${data.siteUrl}/og.png`} />
	{@html `<script type="application/ld+json">${jsonLd}</` + `script>`}
</svelte:head>

<header class="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
	<a href="/" class="flex items-center gap-2 text-lg font-bold">
		幕間 <span class="font-display text-base font-normal text-gray-400 italic">OnStage TW</span>
	</a>
	<a
		href="/"
		class="hover:border-curtain-400 hover:text-curtain-600 rounded-full border border-gray-200 px-3 py-1.5 text-sm text-gray-600 transition dark:border-white/15 dark:text-gray-300"
	>
		← 所有演出
	</a>
</header>

<main class="mx-auto max-w-3xl px-4 pb-16 sm:px-5">
	<h1 class="font-display text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-gray-100">
		{title}
	</h1>
	<p class="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{intro}</p>

	<ul class="mt-6 space-y-2">
		{#each hub.shows as s (s.id)}
			<li>
				<a
					href={eventPath(s.id)}
					class="border-curtain-100 hover:border-curtain-400 block rounded-2xl border bg-white p-4 transition dark:border-white/10 dark:bg-[#1e1716]"
				>
					<span class="font-medium text-gray-900 dark:text-gray-100">{s.title}</span>
					<span class="mt-1 block text-xs text-gray-500">
						{fmtDateRange(s)}
						{#if s.venue}· {s.venue}{/if}
						{#if hub.kind === 'genre' && s.city}· {s.city}{/if}
						{#if hub.kind === 'city' && s.category}· {s.category}{/if}
						{#if fmtPrice(s)}· {fmtPrice(s)}{/if}
						· {SOURCE_LABELS[s.source]}
					</span>
				</a>
			</li>
		{/each}
	</ul>

	{#if data.others.length}
		<nav aria-label="其他分類" class="mt-10">
			<h2 class="text-base font-semibold text-gray-800 dark:text-gray-100">其他分類</h2>
			<p class="mt-3 flex flex-wrap gap-2 text-sm">
				{#each data.others as o (o.kind + o.slug)}
					<a
						href={hubPath(o.kind, o.slug)}
						class="hover:border-curtain-400 hover:text-curtain-600 rounded-full border border-gray-300 px-3 py-1 text-gray-600 transition dark:border-white/15 dark:text-gray-300"
					>
						{hubTitle(o)}
					</a>
				{/each}
			</p>
		</nav>
	{/if}
</main>
