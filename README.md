# Sea Shore website

Public information site and callback workflow for Sea Shore. The stack is Astro and TypeScript on Cloudflare Workers, with Supabase PostgreSQL in London. The plan and its open decisions are in `docs/`.

## Toolchain

- Node 26.14.0 (pinned in `.nvmrc`)
- pnpm 12.26.0 (pinned via `packageManager`)
- Git 2.56+

```powershell
pnpm install
```

## Rules

- Use fictional data only until the privacy lead approves live intake.
- Never commit secrets. Keep local values in `.dev.vars` or `.env`, both of which are git-ignored.
- Public copy and photographs must be approved first. See `docs/backlog.md` and `docs/search-and-indexing.md`.
- `seashorehousing.co.uk` stays off this deployment until staging is accepted and the release is authorised. The steps are in `docs/domain-cutover.md`.
- To move this version to the client's own repository, follow `docs/handover.md`.

## Properties

Each home is a folder in `src/content/properties/` with a `details.md` file and its photos. To add or change a home or its photos, follow `docs/adding-properties.md`. Add photos with `pnpm add-photos <folder> <photo...>`, which strips their location data.

## Weekly room availability

IT admin updates `vacancies` in `src/data/site.ts` each week. Replace `null` with
`{ checked: 'YYYY-MM-DD', update: 'Verified public summary' }` using the date
you checked availability. Omit addresses and unpublished listings. Use `null`
for call-only enquiries without a date. Review Our homes in the private preview.
