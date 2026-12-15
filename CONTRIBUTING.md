# Contributing

Thanks for helping! Bug reports, data fixes, new venues, new ticketing sources and UI improvements are all welcome. Issues and PRs can be written in 中文 or English.

## Reporting a problem

- **Wrong or missing show** → open a [資料有誤 issue](https://github.com/TakalaWang/OnStage/issues/new?template=data.yml) with the show's URL.
- **Something broken on the site** → [回報問題](https://github.com/TakalaWang/OnStage/issues/new?template=bug.yml).
- **Idea or a ticketing site we should cover** → [功能建議](https://github.com/TakalaWang/OnStage/issues/new?template=feature.yml).

You can also use the 意見回饋 button on the site, which opens a prefilled issue.

## Development setup

Requires **Node 24** and **pnpm** (`corepack enable` will provide it).

```bash
pnpm install
pnpm dev        # http://localhost:5173, uses the committed static/shows.json
```

You don't need to scrape to work on the UI: `static/shows.json` is refreshed twice a day by CI and committed. Run `pnpm scrape` only when you change a scraper.

Before opening a PR, make sure these pass (CI runs the same):

```bash
pnpm lint       # prettier --check + eslint (pnpm format fixes formatting)
pnpm check      # svelte-check
pnpm test       # vitest
pnpm build
```

## Where things live

| Path                                 | What                                                             |
| ------------------------------------ | ---------------------------------------------------------------- |
| `src/lib/server/scrapers/`           | One file per ticketing source, registered in `index.ts`          |
| `src/lib/server/scrapers/__tests__/` | Parser tests against saved HTML/JSON fixtures                    |
| `src/lib/server/output.ts`           | Writes `shows.json`, RSS feeds and `sitemap.xml`                 |
| `src/lib/venues.ts`                  | Venue → city + coordinates lookup (used for city filter and map) |
| `src/lib/hubs.ts`                    | Genre / city landing pages and related-show links                |
| `src/routes/`                        | SvelteKit pages, all prerendered by `adapter-static`             |

## Common contributions

### Adding a venue

When a show's venue can't be mapped to a city, the scheduled scrape adds it to the open [`venue-unmapped`](https://github.com/TakalaWang/OnStage/issues?q=is%3Aissue+is%3Aopen+label%3Avenue-unmapped) issue. To fix one, add an entry to `VENUES` in `src/lib/venues.ts` with its city, coordinates and any alternate spellings in `aliases`. This is a good first contribution.

### Fixing or adding a scraper

1. Add or edit a file in `src/lib/server/scrapers/` that returns `Show[]` (see `src/lib/types.ts`), and register it in `scrapers/index.ts`. A new source also needs an entry in `Source` / `SOURCE_LABELS` in `types.ts`.
2. Keep parsing in pure functions and test them against a saved fixture in `__tests__/fixtures/`, like the existing sources.
3. Be polite to the source site: low request volume, no logins, public pages only. Store factual fields only (title, dates, venue, price, link). Ticket links must go back to the official site.

### UI changes

Include a screenshot in the PR. Check both light and dark mode, and a phone-width screen.

## Pull requests

- Branch from `main` and keep each PR focused on one change.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:` …), as in the existing history.
- Don't commit changes to `static/shows.json`, `descriptions.json`, the feeds or `sitemap.xml`. CI regenerates them.

By contributing, you agree that your contributions are licensed under the [MIT License](./LICENSE) and that you'll follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Releases and diagnostics

Use Conventional Commits for squash titles. A `fix` increments the patch version, a `feat` the minor version and a breaking change the major version. Release Please maintains a version PR on main. Verified bot release PRs merge after CI. The resulting tag and GitHub Release are published automatically. Renovate may merge minor and patch updates after required checks. Major dependency upgrades and external contributions still need a maintainer.

Lighthouse CI audits the local production build of the homepage three times. The median must reach 75 for performance, 90 for accessibility and 90 for SEO. Download the Lighthouse artifact from the CI run within seven days.

Search Vercel runtime logs and the scrape workflow logs for `runtime_error`. Browser exceptions and rejected promises are grouped by error type and generated line/column, up to five distinct reports per page load. Treat browser events as untrusted. The reporter omits messages, URLs, raw stacks and user content. Server events include the operation. Run `node --test .github/check-errors.mjs` to verify the payload locally.
