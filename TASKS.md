# GitHub Profile README Generator — Implementation Task List

This document breaks the [PRD](./PRD.md) into small, sequential implementation tasks. Stack: **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, **GitHub REST API** (with optional GraphQL for pinned repos per PRD).

**Legend — Complexity:** Low = straightforward config or single file; Medium = multiple files or integration; High = cross-cutting logic, caching, or substantial UI.

---

## Phase 0 — Project initialization

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 0.1 | Initialize Next.js 15 application | Create the app with App Router, TypeScript, ESLint, Tailwind CSS, and `src/` directory using the official scaffold (`create-next-app`). Set Node version in `.nvmrc` or document in README. | None | Low |
| 0.2 | Configure TypeScript strict mode | Enable `strict` and related compiler options in `tsconfig.json`; add path alias `@/*` → `src/*` per PRD folder layout. | 0.1 | Low |
| 0.3 | Configure Tailwind CSS | Verify Tailwind v4/v3 setup, content paths for `src/`, and base styles in `globals.css`; define CSS variables placeholder for theming (light/dark). | 0.1 | Low |
| 0.4 | Initialize shadcn/ui | Run shadcn init (New York or Default style), set `components.json`, and confirm `src/components/ui` path. | 0.1, 0.3 | Low |
| 0.5 | Add core shadcn/ui primitives | Install Button, Input, Label, Card, Tabs, Dialog, Sheet, Toast/Sonner, Skeleton, Badge, Separator, ScrollArea, Tooltip, Dropdown Menu, and Alert for MVP flows. | 0.4 | Medium |
| 0.6 | Install application dependencies | Add Zustand, React Hook Form, Zod, react-markdown, remark-gfm, rehype-sanitize (or equivalent), and any clipboard/download utilities; pin versions in lockfile. | 0.1 | Low |
| 0.7 | Install dev and test dependencies | Add Vitest, Testing Library, Playwright, and ESLint/Prettier configs aligned with Next.js 15; add npm scripts for `test`, `test:e2e`, `lint`, `typecheck`. | 0.1 | Low |
| 0.8 | Create environment template | Add `.env.example` with `GITHUB_TOKEN`, optional Redis/KV vars, `NEXT_PUBLIC_APP_URL`, and `SENTRY_DSN`; document local setup in README (no secrets committed). | 0.1 | Low |
| 0.9 | Configure Next.js app metadata | Set `next.config.ts` (images remote patterns for avatars/badges later, security headers stub), root `layout.tsx` fonts (Inter + monospace), and default metadata/OG placeholders. | 0.1, 0.3 | Low |

---

## Phase 1 — Folder setup and foundations

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 1.1 | Scaffold PRD folder structure | Create empty directories and barrel placeholders: `src/app/generator`, `src/app/api`, `src/app/(legal)`, `src/components/{landing,generator,layout}`, `src/lib/{github,cache,markdown,templates,drafts}`, `src/hooks`, `src/stores`, `src/types`, `tests/{unit,e2e}`, `docs/`, `.github/workflows/`. | 0.1 | Low |
| 1.2 | Define GitHub and generator TypeScript types | Implement `src/types/github.ts` (user, repo, rate limit, errors) and `src/types/generator.ts` (`ProfileBundle`, `SectionConfig` discriminated union, `GeneratorDraft`, template IDs). | 1.1 | Medium |
| 1.3 | Add shared utilities | Implement `src/lib/utils.ts` (cn helper if not from shadcn), username regex validation per FR-U1, debounce helper, and safe JSON parse for drafts. | 1.1, 0.5 | Low |
| 1.4 | Externalize UI strings | Create `src/lib/i18n/strings.ts` (or similar) for English copy used on landing, errors, and setup guide (i18n-ready per PRD). | 1.1 | Low |
| 1.5 | Implement site layout shell | Build `src/components/layout/site-header.tsx`, `site-footer.tsx` (GitHub attribution FR-L1), and wire into `src/app/layout.tsx`. | 0.5, 1.1 | Medium |
| 1.6 | Add health API route | Implement `GET src/app/api/health/route.ts` returning JSON liveness for monitors. | 1.1 | Low |
| 1.7 | Set up CI workflow | Create `.github/workflows/ci.yml`: install (frozen lockfile), lint, typecheck, unit tests, build Next.js app. | 0.7, 1.1 | Medium |

---

## Phase 2 — Theme system

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 2.1 | Define design tokens in CSS | Extend `globals.css` with light/dark CSS variables (background, foreground, accent, muted, border, ring) matching shadcn theming; 4px spacing scale documented in comments. | 0.3, 0.4 | Medium |
| 2.2 | Implement theme provider | Add `next-themes` (or equivalent) `ThemeProvider` in root layout; default system theme with light/dark toggle in header. | 2.1, 1.5 | Medium |
| 2.3 | Theme-aware shadcn components | Verify all installed shadcn components use CSS variables; fix any hard-coded colors in custom layout components. | 2.1, 0.5 | Low |
| 2.4 | Preview theme context (optional MVP+) | Add generator-level state for “preview as GitHub light/dark” (Phase 1.1 nice-to-have) separate from app UI theme; stub component API for later wiring to preview pane. | 2.2, 1.2 | Medium |

---

## Phase 3 — GitHub API integration (client and BFF)

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 3.1 | GitHub error taxonomy | Implement `src/lib/github/errors.ts` mapping HTTP status to typed errors (404 user, 404 repo, 403/429 rate limit, network). | 1.2 | Medium |
| 3.2 | GitHub REST client core | Implement `src/lib/github/client.ts` and `rest.ts`: fixed base URL, required headers (`Accept`, `Api-Version`), server-only token from env, no SSRF (username validation only). | 3.1, 0.8 | High |
| 3.3 | REST: fetch public user | `GET /users/{username}` mapper in `mappers.ts` → `GitHubUserPublic`. | 3.2 | Medium |
| 3.4 | REST: fetch public repositories | `GET /users/{username}/repos` with sort/pagination; map to `RepoSummary[]` (top-N by stars/updated per FR-R1). | 3.2 | Medium |
| 3.5 | REST: profile repo detection | `GET /repos/{u}/{u}` and `GET /repos/{u}/{u}/readme` for FR-PR1; map to `profileRepo: { exists, hasReadme }`. | 3.2 | Medium |
| 3.6 | REST: rate limit helper | `GET /rate_limit` for server monitoring/logging (no token in logs NFR-SEC1). | 3.2 | Low |
| 3.7 | GraphQL client (pinned repos) | Implement `src/lib/github/graphql.ts` for pinned repositories; fallback to REST list when GraphQL fails (PRD §13.2). | 3.2 | High |
| 3.8 | Language stats aggregation | Compute language breakdown from repo language data or heuristic (FR-R2) in `mappers.ts` or dedicated helper. | 3.4 | Medium |
| 3.9 | Profile bundle aggregator | Implement `getProfileBundle(username)` composing user, repos, languages, profileRepo, pinned repos into `ProfileBundle`. | 3.3–3.8 | High |
| 3.10 | Cache layer abstraction | Implement `src/lib/cache/redis.ts` (Upstash/Vercel KV) with TTL keys from PRD §10.5; in-memory fallback for local dev. | 1.1, 0.8 | High |
| 3.11 | Wire cache into aggregator | Read-through cache for user, repos, profile repo check; negative caching for 404. | 3.9, 3.10 | Medium |
| 3.12 | IP rate limiting for BFF | Implement `src/lib/rate-limit.ts` and apply to profile route (e.g. 30 req/min per IP NFR-SEC2). | 1.1 | Medium |
| 3.13 | BFF route: GET /api/profile/[username] | Implement `src/app/api/profile/[username]/route.ts` calling aggregator, rate limit, and returning JSON errors with appropriate status codes. | 3.9, 3.11, 3.12 | High |
| 3.14 | Unit tests: GitHub mappers | Tests in `tests/unit/github.mappers.test.ts` with fixture JSON for user/repos/profile repo edge cases. | 3.3–3.8, 0.7 | Medium |

---

## Phase 4 — Landing and username intake

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 4.1 | Landing page hero and features | Build `src/app/page.tsx` and `src/components/landing/*`: hero, feature bullets, example preview placeholders per PRD §14.3. | 1.5, 0.5, 2.2 | Medium |
| 4.2 | Username intake form | Form with React Hook Form + Zod validation (FR-U1); submit navigates to `/generator?username=`. | 4.1, 0.6, 1.3 | Medium |
| 4.3 | Query param sync for username | Read `?username=` on load (PRD §7.3); pre-fill intake and optional auto-fetch on generator entry. | 4.2 | Low |
| 4.4 | Loading and error UI for profile fetch | Skeleton/spinner within 500 ms (FR-U3); inline errors for 404, rate limit, network with actionable copy. | 3.13, 0.5, 1.4 | Medium |

---

## Phase 5 — Generator shell and state

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 5.1 | Generator page route | Create `src/app/generator/page.tsx` as client boundary; load profile bundle via BFF on username; redirect if missing username. | 4.3, 3.13 | Medium |
| 5.2 | Zustand generator store | Implement `src/stores/generator-store.ts`: username, templateId, sections[], profileBundle, markdown output, actions for CRUD/reorder sections. | 1.2, 0.6 | High |
| 5.3 | Debounced markdown regeneration hook | `useDebouncedMarkdown` (≤300 ms FR-T3) subscribing to section changes and updating store markdown field. | 5.2 | Medium |
| 5.4 | Generator layout (desktop) | Three-column layout: section list | section editor | preview/source tabs; sticky export actions (PRD §14.3). | 5.1, 0.5 | High |
| 5.5 | Generator layout (mobile/tablet) | Tabbed or stacked layout: Sections / Edit / Preview; ensure copy/download reachable (NFR-C2). | 5.4 | Medium |
| 5.6 | Profile repo status banner | Show exists / missing / no README from bundle; link toward setup guide (FR-PR1). | 5.1, 3.5 | Low |

---

## Phase 6 — Template system

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 6.1 | Template registry | Implement `src/lib/templates/registry.ts` with metadata (id, name, description, preview thumbnail path). | 1.2 | Medium |
| 6.2 | Template definitions (≥3) | Add `src/lib/templates/definitions/` for Minimal, Developer Stats, Card Grid (plus OSS Maintainer / Animated Header-lite to reach 3–5 per PRD §5.3). Each defines default section order, enabled flags, and default field values from `ProfileBundle`. | 6.1, 1.2 | High |
| 6.3 | Apply template to store | Action: select template resets layout presets, hydrates from bundle; preserve mapped user edits (FR-T4); confirm dialog on data loss. | 6.2, 5.2 | Medium |
| 6.4 | Template picker UI | Build `src/components/generator/template-picker/` grid/cards with selection state and preview images. | 6.1, 0.5, 5.4 | Medium |
| 6.5 | Template deep link (optional) | Support `?template=minimal&username=` query on generator (PRD §7.3 future); apply after bundle load. | 6.3, 4.3 | Low |

---

## Phase 7 — Section builder UI

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 7.1 | Section list panel | List sections with enable/disable toggles, reorder (drag-and-drop + move up/down keyboard alternative FR accessibility). | 5.2, 0.5 | High |
| 7.2 | Section editor router | Map `SectionConfig` type to dedicated editor subcomponents under `section-editor/`. | 5.2 | Medium |
| 7.3 | Header section editor | Greeting, tagline, avatar Markdown options, optional typing effect static fallback. | 7.2 | Medium |
| 7.4 | About section editor | Bio, pronouns, “currently learning” fields with defaults from GitHub bio. | 7.2 | Low |
| 7.5 | Stats section editor | GitHub stats card URLs, streak, top languages widgets; toggles and privacy notice for third-party images (PRD §13.3). | 7.2 | Medium |
| 7.6 | Tech stack section editor | Curated badge/icon set + search; generate shields/simple-icons URLs. | 7.2 | Medium |
| 7.7 | Featured projects editor | Pick from fetched repos; override title, description, URL (FR-R3); empty state when no public repos. | 7.2, 3.4 | Medium |
| 7.8 | Activity section editor | Placeholder or link-only configuration (no private data). | 7.2 | Low |
| 7.9 | Social / contact editor | User-entered email, LinkedIn, portfolio, Mastodon, etc. | 7.2 | Low |
| 7.10 | Footer section editor | Quote, optional visitor badge, “last updated”, optional “generated with” toggle (FR-L2, off by default). | 7.2 | Low |
| 7.11 | Accessibility pass for builder | ARIA labels, focus management, `aria-live="polite"` on preview updates (debounced), WCAG contrast check on forms. | 7.1–7.10 | Medium |

---

## Phase 8 — README generation engine

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 8.1 | Section Markdown compilers | Implement `src/lib/markdown/sections/*.ts` — one pure function per section type emitting Markdown strings. | 1.2 | High |
| 8.2 | Markdown compile orchestrator | `src/lib/markdown/compile.ts`: order sections by config, skip disabled, join with consistent spacing; deterministic output. | 8.1 | Medium |
| 8.3 | Template-specific compile hooks | Optional per-template wrappers (e.g. different header styles) without duplicating section logic. | 8.2, 6.2 | Medium |
| 8.4 | Wire compile to store | Connect debounced hook to `compile()`; expose raw Markdown string for preview and export. | 8.2, 5.3 | Low |
| 8.5 | Unit tests: Markdown compile | Snapshot or assertion tests in `tests/unit/markdown.compile.test.ts` for each section and full templates. | 8.2, 0.7 | Medium |

---

## Phase 9 — Markdown preview

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 9.1 | Preview renderer component | Build `src/components/generator/markdown-preview/` using react-markdown + remark-gfm; GitHub-like prose styles (Tailwind typography plugin optional). | 0.6, 5.4 | Medium |
| 9.2 | Markdown sanitization | Implement `src/lib/markdown/sanitize.ts` and rehype pipeline to prevent XSS (NFR-SEC4); document HTML limitations vs GitHub. | 9.1 | High |
| 9.3 | Markdown source tab | Read-only monospace view of generated Markdown with line wrap; sync scroll optional. | 5.4, 8.4 | Low |
| 9.4 | Preview vs GitHub disclaimer | Short doc link/tooltip explaining preview may differ from GitHub sanitization. | 9.1, 1.4 | Low |
| 9.5 | Connect preview theme (if 2.4) | Apply preview light/dark class to preview container when preview theme context is enabled. | 2.4, 9.1 | Low |

---

## Phase 10 — Draft persistence

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 10.1 | localStorage draft module | `src/lib/drafts/local-storage.ts`: key `username + templateId`, serialize `GeneratorDraft`, debounced autosave (FR-D1). | 1.2, 5.2 | Medium |
| 10.2 | Restore draft on load | On generator mount, merge draft with fresh bundle where appropriate (FR-D2). | 10.1, 5.1 | Medium |
| 10.3 | Export/import draft JSON | Optional UI to download/upload draft backup (PRD §5.7). | 10.1 | Low |

---

## Phase 11 — Copy, download, and setup guide

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 11.1 | Export panel component | Sticky `export-panel` with Copy, Download, Setup guide buttons. | 5.4, 8.4 | Medium |
| 11.2 | Copy to clipboard | Implement clipboard write with success/failure toast (FR-P2); fallback for unsupported browsers. | 11.1, 0.5 | Low |
| 11.3 | Download README.md | Blob download UTF-8 `README.md` (FR-P3). | 11.1 | Low |
| 11.4 | Setup guide modal | Dialog with step-by-step profile repo creation (`username/username`, public, root README) linking official GitHub docs (FR-P4). | 11.1, 0.5, 1.4 | Medium |
| 11.5 | Refresh from GitHub | Rate-limited button to re-fetch bundle and invalidate cache for current username (PRD §10.5). | 3.13, 5.1 | Medium |

---

## Phase 12 — Error handling and resilience

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 12.1 | Global error boundary | App Router `error.tsx` and `global-error.tsx` with user-friendly recovery. | 1.1 | Medium |
| 12.2 | API error response contract | Consistent JSON shape `{ error: { code, message, retryAfter? } }` from BFF for client handling. | 3.13, 3.1 | Medium |
| 12.3 | Client error mapping | Map API codes to toasts/inline messages (404 user, 429 rate limit with retry-after, partial cache message NFR-R2). | 12.2, 4.4 | Medium |
| 12.4 | Empty and edge states | No public repos, missing profile repo, GraphQL fallback messaging. | 5.6, 7.7 | Low |
| 12.5 | Template switch confirmation | Dialog when switching templates would drop unmapped edits (FR-T4). | 6.3 | Low |

---

## Phase 13 — Responsive design and polish

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 13.1 | Landing responsive layout | Hero, form, and feature grid from mobile to desktop breakpoints. | 4.1 | Medium |
| 13.2 | Generator responsive refinement | Validate three-column → tabs transition; test sticky actions on small viewports. | 5.5 | Medium |
| 13.3 | Touch targets and spacing | Minimum 44px targets on mobile; 4px grid padding in panels (PRD §14.2). | 13.2 | Low |
| 13.4 | Public assets | Add `favicon.ico`, `og-image.png`, update metadata for SEO (PRD §16.5). | 0.9 | Low |
| 13.5 | Legal pages | `src/app/(legal)/privacy/page.tsx` and `terms/page.tsx` covering API usage and localStorage (NFR-PV2). | 1.1, 1.5 | Medium |

---

## Phase 14 — Security and production headers

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 14.1 | Security headers in Next config | CSP (script-src self, img-src allowlist for GitHub/avatars/badges), HSTS, X-Frame-Options, etc. (NFR-SEC3). | 0.9 | High |
| 14.2 | Server-only secrets audit | Ensure no `NEXT_PUBLIC_` for tokens; grep CI check optional. | 0.8 | Low |
| 14.3 | Dependabot and npm audit in CI | Add workflow step or Dependabot config for supply chain (PRD §15). | 1.7 | Low |

---

## Phase 15 — Testing

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 15.1 | Vitest configuration | Configure Vitest with path aliases and jsdom for component tests if needed. | 0.7 | Low |
| 15.2 | Unit tests: username validation | Tests for FR-U1 regex edge cases in `utils`. | 1.3, 15.1 | Low |
| 15.3 | Unit tests: rate limit helper | Mock Redis/IP identifier behavior. | 3.12, 15.1 | Medium |
| 15.4 | Integration test: profile API route | Mock GitHub fetch/cache; assert 200/404/429 responses. | 3.13, 15.1 | High |
| 15.5 | Component tests: intake form | Testing Library tests for validation and submit navigation. | 4.2, 15.1 | Medium |
| 15.6 | Playwright E2E happy path | `tests/e2e/generator.spec.ts`: username → template → edit → copy/download (mock API or recorded user). | 11.2, 11.3, 0.7 | High |
| 15.7 | CI: run E2E on PR (optional) | Add Playwright job against preview URL or local server in CI. | 15.6, 1.7 | Medium |

---

## Phase 16 — Observability and performance

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 16.1 | Sentry integration (optional) | Client and server Sentry with PII-safe configuration. | 0.8, 5.1 | Medium |
| 16.2 | Vercel Analytics or privacy-conscious analytics | Wire per OQ4; consent banner if required. | 13.5 | Medium |
| 16.3 | Lighthouse performance pass | Optimize LCP on landing (NFR-P1), bundle size for generator route; document results. | 13.1, 5.4 | Medium |
| 16.4 | API latency logging | Structured logs for p95 monitoring on profile route (no tokens in logs). | 3.13 | Low |

---

## Phase 17 — Deployment

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 17.1 | Vercel project setup | Connect repo; configure production and preview environments. | 1.7 | Low |
| 17.2 | Configure platform secrets | Set `GITHUB_TOKEN`, Redis/KV, `NEXT_PUBLIC_APP_URL`, optional `SENTRY_DSN` in Vercel. | 0.8, 17.1 | Low |
| 17.3 | Deploy preview workflow | `.github/workflows/deploy-preview.yml` or rely on Vercel Git integration; document PR preview URLs. | 1.7, 17.1 | Medium |
| 17.4 | Production deploy and smoke test | Deploy `main`; verify health, profile fetch, and export on production URL. | 17.2, 1.6, 11.2 | Medium |
| 17.5 | Custom domain and HTTPS | Attach domain; verify HSTS and canonical URLs, sitemap, `robots.txt`. | 17.4 | Medium |
| 17.6 | Operations runbook | Document token rotation, cache flush, rollback via Vercel (PRD §16.4). | 17.4 | Low |
| 17.7 | Root README for contributors | Project overview, scripts, architecture pointer to `docs/architecture.md`. | 1.1 | Low |

---

## Phase 18 — Documentation (post-scaffold)

| # | Task name | Description | Dependencies | Complexity |
| --- | --- | --- | --- | --- |
| 18.1 | Architecture doc | `docs/architecture.md` summarizing BFF, cache, compile pipeline (align with PRD §10). | 3.13, 8.2 | Medium |
| 18.2 | GitHub API doc | `docs/github-api.md` listing endpoints, headers, and error handling used by the app. | 3.2 | Low |

---

## Suggested execution order (critical path)

```text
0.1 → 0.2–0.9 → 1.1–1.7 → 2.1–2.3 → 3.1–3.14 → 4.1–4.4 → 5.1–5.6
→ 6.1–6.4 → 7.1–7.11 → 8.1–8.5 → 9.1–9.4 → 10.1–10.2 → 11.1–11.4
→ 12.1–12.5 → 13.1–13.5 → 14.1–14.3 → 15.1–15.6 → 16.1–16.3 → 17.1–17.7
```

Parallelizable after Phase 1: **Phase 2 (theme)** can proceed alongside **Phase 3 (GitHub)** once types exist. **Phase 18** can be written incrementally after the corresponding features land.

---

## MVP exit checklist (maps to PRD §18)

- [ ] Tasks 0.x–1.7, 17.4: Green CI and deployed preview URL  
- [ ] Tasks 3.x, 15.4: Profile BFF stable for 404/429  
- [ ] Tasks 6.x, 7.x, 8.x, 9.x, 10.x: Generator with ≥3 templates, live preview, localStorage  
- [ ] Tasks 11.x, 12.x, 13.x, 15.6: Copy/download, setup guide, responsive + E2E happy path  
- [ ] Tasks 14.x, 16.x, 17.x: Security headers, performance spot-check, production deploy  

---

*Generated from PRD v1.0. No application code is included in this document.*
