# ADR-002: Astro on Cloudflare Workers, technical trial result (B-03)

Date: 8 December 2026 · Status: **Accepted for local build**. Staging proof is pending a Cloudflare account (D-13).

## Decision

Build the public site with Astro using `output: 'static'`, so pages are pre-rendered by default. Routes that need the server opt in with `export const prerender = false`. Deploy with `@astrojs/cloudflare` to Workers and Static Assets.

## Pinned versions

| Package | Version | Note |
|---------|---------|------|
| Node | 26.14.0 | Astro 6/7 need 22.12+ (Cloudflare docs) |
| pnpm | 12.26.0 | Build scripts allowed only for `esbuild` and `workerd` (`pnpm-workspace.yaml`) |
| astro | 7.4.14 | |
| @astrojs/cloudflare | 14.4.10 | Peer: astro ^7.4, wrangler ^4.125 |
| wrangler | 4.171.1 | |
| typescript | 6.0.3 | 7.x is outside the `@astrojs/check` 0.9.12 peer range |
| vitest | 5.1.2 | |

## Configuration findings

- **Wrangler config:** `main` is `@astrojs/cloudflare/entrypoints/server` (adapter v13+). Static assets come from `./dist`, served through `dist/client`, with `not_found_handling: "404-page"`. `workers_dev: false` and `preview_urls: false` are set so production alternate URLs cannot bypass hostname controls. No routes or custom domains are configured.
- **Sessions:** by default the adapter turns on Astro sessions and injects an ID-less `SESSION` KV binding, which `wrangler deploy` would auto-provision. `session: false` removes it. This was verified: `kv_namespaces` is empty in `dist/server/wrangler.json`. The staff app will need its own session decision.
- **Images:** `imageService: 'compile'` optimises images at build time, so no Images binding is needed.
- **Node compatibility:** `compatibility_flags` is empty. Wrangler's "install @types/node" message is generic and can be ignored for now.
- **Trailing slashes:** `trailingSlash: 'always'` applies to endpoints too. Without the slash, a POST gets a 308 redirect and a GET a 301. Forms must post to the slash form, for example `/api/spike-callback/`.
- **404 canonical:** the layout outputs a canonical **or** `noindex`, never both. Without this, the 404 page declared `/404/` as its canonical.
- **Telemetry:** Astro telemetry is on by default. CI should set `ASTRO_TELEMETRY_DISABLED=1`.

## Evidence (local workerd via `astro preview`, fictional data)

Commands: `pnpm test` → 11/11 passed. `pnpm build`, which includes `wrangler types` and `astro check`, gives 0 errors, 0 warnings and pre-renders `/index.html` and `/404.html`. A `workerd.exe` process served the preview.

| Request | Result |
|---------|--------|
| `GET /` | 200, pre-rendered HTML, `lang="en-GB"`, title pattern applied |
| `GET /no-such-page/` | 404 with the custom page, `noindex`, no canonical |
| `GET /api/spike-callback/` | 405, `Allow: POST`, `no-store` |
| `POST` valid fictional form | 200 `{"ok":true,"reference":"SSH-XXXX-XXXX",...}`, `no-store`, `X-Robots-Tag: noindex` |
| `POST` invalid form | 400 with one instruction per failing field |
| `POST` JSON | 415 |
| `POST` multipart with a file | 400 `files_not_accepted` |
| Server log scan | None of the fictional values (name, phone, email text, file name) appear. Only event names, field names and request type are logged |

## Follow-ups for B-10/B-11 (not done in the trial)

1. Done: the endpoint now reads the body with a hard byte cap and accepts urlencoded forms only (multipart gets 415).
2. The response is JSON. The real form needs a no-JavaScript HTML response with a GOV.UK-style error summary, which re-renders the form or uses POST-redirect-GET.
3. Turnstile server-side verification, a per-endpoint rate limit and persistence with an idempotent submission key are not built yet.
4. The submission key is a fixed placeholder on the trial page. The real form must generate one per page view, on the server.
5. Repeat these checks in Access-protected staging once a Cloudflare account exists (D-13).
