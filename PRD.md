# Product Requirements Document (PRD)

## GitHub Profile README Generator

| Field | Value |
| --- | --- |
| **Document version** | 1.0 |
| **Status** | Draft |
| **Last updated** | July 22, 2026 |
| **Owner** | Product / Engineering |

---

## 1. Project overview

The **GitHub Profile README Generator** is a web application that helps developers create, customize, and publish a polished **profile README** for their GitHub account. Users enter a GitHub username to pull public profile and repository signals, then compose README content through guided sections, live preview, and export—without requiring deep Markdown expertise.

The product targets the common workflow: create a repository named after the username, enable it as the profile README repo, and maintain `README.md` at the root. The generator reduces time-to-first-publish, improves visual consistency, and lowers the barrier for developers who want a professional GitHub presence.

**Success definition (MVP):** A user can go from “GitHub username only” to a copy-ready or downloadable `README.md` (and optional one-click guidance to create the profile repo) in under 10 minutes, with accurate public data and a preview that matches GitHub rendering closely enough for confidence.

---

## 2. Problem statement

### 2.1 User pain

- **Blank page syndrome:** Profile READMEs require Markdown, badges, shields, stats widgets, and layout patterns that are scattered across blogs and gists.
- **Stale or inconsistent profiles:** Manual updates fall behind actual skills, projects, and activity.
- **GitHub-specific rules:** Profile READMEs only work when a public repo matches `username/username` with root `README.md`—easy to misconfigure.
- **Preview mismatch:** Editors and generic Markdown previews do not match GitHub’s HTML sanitization, emoji, or badge behavior.
- **Rate limits and API complexity:** Building fetch logic, caching, and fallbacks is repetitive for every side project.

### 2.2 Opportunity

A focused generator that **hydrates from public GitHub data**, offers **opinionated templates**, and provides **live preview + export** fills a clear gap between “badge generators” (single widgets) and “full portfolio sites” (heavy lift).

### 2.3 Out of scope for the problem we solve

We are not replacing GitHub Pages portfolios, nor acting as a GitHub account manager. We accelerate README authoring and publishing guidance.

---

## 3. Goals and non-goals

### 3.1 Goals

| ID | Goal |
| --- | --- |
| G1 | Enable README creation starting from **GitHub username** with minimal friction (no login required for MVP preview/generate). |
| G2 | Provide **templates** and **section builders** (header, stats, tech stack, projects, social links) with sensible defaults from public API data. |
| G3 | Deliver **accurate-enough live preview** and **one-click copy / download** of final Markdown. |
| G4 | Document and optionally assist **profile repo setup** (`username/username`, public, root README). |
| G5 | Ship a **production-ready** codebase: observability, security, performance budgets, and deployable CI/CD. |
| G6 | Respect **GitHub API limits** and **terms of use**; fail gracefully when data is unavailable. |

### 3.2 Non-goals (MVP and near-term)

| ID | Non-goal | Rationale |
| --- | --- | --- |
| NG1 | Storing or editing private repository content | Scope, trust, and compliance. |
| NG2 | Writing to GitHub on behalf of users without explicit OAuth consent | Security and permission model; defer to Phase 2+ as optional. |
| NG3 | Full WYSIWYG document editor parity with Notion | Markdown-first; section forms are sufficient for MVP. |
| NG4 | Social network beyond GitHub (LinkedIn scraping, etc.) | Legal/ToS risk; user-entered links only. |
| NG5 | Mobile-native apps | Responsive web is sufficient. |
| NG6 | Monetization / paywalls in MVP | Focus on adoption and quality. |

---

## 4. Target users

### 4.1 Primary personas

| Persona | Description | Needs |
| --- | --- | --- |
| **New graduate / job seeker** | Wants a credible GitHub profile quickly | Templates, project highlights, skills, contact links |
| **Working developer** | Has repos but no profile README | Auto-pull top repos/languages, minimal editing |
| **Open-source maintainer** | Wants badges, stats, sponsorship links | Stats widgets, shields, consistent branding |
| **Bootcamp / educator** | Recommends tool to cohort | Simple UX, copy-paste workflow, setup checklist |

### 4.2 Secondary personas

- **Developer advocates / content creators** — shareable preview links (future).
- **Teams** — org-branded templates (future roadmap).

### 4.3 Assumptions

- Users have a GitHub account and intend to create or already have the profile repository pattern available.
- Users accept that only **public** data is used without authentication.

---

## 5. Core features

### 5.1 Username intake and validation

- Input field for GitHub username with format validation.
- Fetch public user profile; handle 404, rate limit, and network errors with clear messaging.
- Optional: detect whether `username/username` repo exists and whether root `README.md` is present (public API).

### 5.2 Data hydration (public GitHub)

- Display name, bio, avatar URL, location, company, blog, Twitter/X handle (if public).
- Public repo list (pinned repos if available via GraphQL; fallback REST).
- Top languages (from repo language stats or heuristic from recent public repos).
- Follower/following/public repo counts (for stats sections).

### 5.3 Template gallery

- At least **3–5** distinct templates (e.g., Minimal, Developer Stats, Card Grid, Animated Header-lite, OSS Maintainer).
- Template selection resets layout presets but preserves hydrated user data where applicable.

### 5.4 Section builder

Modular sections users can add, reorder, toggle, and configure:

| Section | Configurable elements |
| --- | --- |
| Header | Greeting, tagline, avatar display (Markdown/img), typing effect (optional static fallback) |
| About | Bio text, pronouns (user-entered), “currently learning” |
| Stats | GitHub stats card URLs, streak, top languages (via reputable third-party image services or self-hosted later) |
| Tech stack | Icons/badges from curated set + search |
| Featured projects | Select from fetched repos; title, description override, topics |
| Activity | Optional placeholder or link to GitHub activity (no private data) |
| Social / contact | Email (user-entered), LinkedIn, portfolio, Mastodon, etc. |
| Footer | Quote, visitor badge (optional), “last updated” |

### 5.5 Live Markdown preview

- Split or tabbed view: **Editor (sections)** | **Markdown source** | **Preview**.
- Preview renderer aligned with GitHub Flavored Markdown subset used in READMEs (headings, lists, tables, alerts where supported, HTML limitations documented).

### 5.6 Export and publish assistance

- **Copy to clipboard** full Markdown.
- **Download** `README.md`.
- **Setup guide** modal: step-by-step to create `username/username`, add README, pin profile (links to official GitHub docs).
- Optional Phase 2: **Open in GitHub** (create gist or deep link to new file) without server-side write.

### 5.7 Persistence (client-first MVP)

- Save draft in **localStorage** keyed by username + template id.
- Optional: export/import draft JSON for backup.

### 5.8 Accessibility and i18n readiness

- Keyboard navigable section builder; ARIA labels on controls.
- Copy in English for MVP; strings externalized for future locales.

---

## 6. Nice-to-have features

| Feature | Value | Phase |
| --- | --- | --- |
| GitHub OAuth login | Higher rate limits, private repo selection (with consent), direct commit to profile repo | Phase 2 |
| Shareable preview URL | `/preview/:draftId` with short-lived server cache | Phase 2 |
| Custom themes (colors/fonts) | Brand differentiation | Phase 2 |
| AI-assisted bio/project blurbs | Faster writing; requires disclosure and opt-in | Phase 3 |
| Analytics dashboard (aggregate) | Product insight; privacy-preserving | Phase 2 |
| Plugin marketplace (custom widgets) | Ecosystem | Phase 3 |
| Dark/light preview toggle matching GitHub | UX polish | Phase 1.1 |
| Import existing README from profile repo | Migration path | Phase 2 |
| Pinned README sections from `profile/README` community patterns | Inspiration gallery | Phase 2 |
| Self-hosted stats (no third-party img) | Privacy-conscious users | Phase 3 |

---

## 7. User flow

### 7.1 Happy path (MVP)

```mermaid
flowchart TD
  A[Landing page] --> B[Enter GitHub username]
  B --> C{Valid public user?}
  C -->|No| D[Show error + retry]
  C -->|Yes| E[Load profile + repos]
  E --> F[Choose template]
  F --> G[Customize sections in builder]
  G --> H[Preview Markdown]
  H --> I{Export}
  I --> J[Copy / Download README.md]
  J --> K[Setup guide: create username/username repo]
  K --> L[User pastes/commits on GitHub]
```

### 7.2 Edge flows

- **User not found:** Inline validation, suggest checking spelling.
- **No public repos:** Empty state for projects; encourage manual links.
- **Profile repo missing:** Setup guide emphasized; optional “I’ve created it” checklist.
- **Rate limited:** Show cached partial data or retry-after message; suggest OAuth (future) or wait.

### 7.3 Entry points

- Direct URL with query `?username=octocat` for shareable intake.
- Template deep link `?template=minimal&username=octocat` (future).

---

## 8. Functional requirements

Requirements use **SHALL** for MVP unless marked *(Phase 2)*.

### 8.1 Authentication and accounts

| ID | Requirement |
| --- | --- |
| FR-A1 | The system SHALL NOT require login for MVP core flow. |
| FR-A2 | *(Phase 2)* The system SHALL support GitHub OAuth for optional authenticated features. |

### 8.2 Username and profile fetch

| ID | Requirement |
| --- | --- |
| FR-U1 | The system SHALL accept a GitHub username matching `[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}`. |
| FR-U2 | The system SHALL retrieve public user metadata via GitHub API. |
| FR-U3 | The system SHALL display loading and error states within 500 ms of UI feedback (skeleton/spinner). |
| FR-U4 | The system SHALL cache successful profile responses server-side or at CDN edge per rate-limit policy (see NFR). |

### 8.3 Repositories and languages

| ID | Requirement |
| --- | --- |
| FR-R1 | The system SHALL list public repositories for section pickers (paginated or top-N by stars/updated). |
| FR-R2 | The system SHALL compute or fetch language breakdown for stats sections. |
| FR-R3 | The system SHALL allow manual override of project title, description, and URL. |

### 8.4 Templates and sections

| ID | Requirement |
| --- | --- |
| FR-T1 | The system SHALL provide at least three templates. |
| FR-T2 | The system SHALL allow reordering, enabling, and disabling sections. |
| FR-T3 | The system SHALL regenerate Markdown when any section configuration changes (debounced ≤ 300 ms). |
| FR-T4 | The system SHALL preserve user edits when switching templates where field mapping exists; otherwise confirm data loss. |

### 8.5 Preview and export

| ID | Requirement |
| --- | --- |
| FR-P1 | The system SHALL render preview from generated Markdown. |
| FR-P2 | The system SHALL provide copy-to-clipboard with success/failure toast. |
| FR-P3 | The system SHALL download a file named `README.md` with UTF-8 encoding. |
| FR-P4 | The system SHALL include a setup guide referencing official GitHub profile README documentation. |

### 8.6 Draft persistence

| ID | Requirement |
| --- | --- |
| FR-D1 | The system SHALL autosave draft state to localStorage on change (debounced). |
| FR-D2 | The system SHALL restore draft on return for the same browser profile. |

### 8.7 Profile repo detection

| ID | Requirement |
| --- | --- |
| FR-PR1 | The system SHALL attempt to detect public repo `{username}/{username}` and report status (exists / missing / no README). |

### 8.8 Legal and attribution

| ID | Requirement |
| --- | --- |
| FR-L1 | The system SHALL display GitHub trademark attribution and link to GitHub Terms where required. |
| FR-L2 | Generated README MAY include optional “generated with …” footer (user-toggle, off by default). |

---

## 9. Non-functional requirements

### 9.1 Performance

| ID | Requirement |
| --- | --- |
| NFR-P1 | Largest Contentful Paint (LCP) < 2.5 s on 4G for landing page (P75). |
| NFR-P2 | Time to interactive preview after successful API fetch < 1 s on desktop (P75). |
| NFR-P3 | API aggregation endpoint p95 latency < 800 ms (warm cache) / < 2 s (cold). |

### 9.2 Availability and reliability

| ID | Requirement |
| --- | --- |
| NFR-R1 | Target 99.5% uptime for MVP (single region). |
| NFR-R2 | Graceful degradation when GitHub API unavailable (cached data + message). |

### 9.3 Scalability

| ID | Requirement |
| --- | --- |
| NFR-S1 | Support 100 concurrent generator sessions without error rate > 1% under nominal GitHub limits (with caching). |
| NFR-S2 | Stateless app tier; horizontal scale behind load balancer / serverless concurrency. |

### 9.4 Security

| ID | Requirement |
| --- | --- |
| NFR-SEC1 | No storage of GitHub tokens in logs; secrets in environment / vault only. |
| NFR-SEC2 | Rate limit per IP on API routes to prevent abuse. |
| NFR-SEC3 | CSP, HTTPS only, secure headers (HSTS, X-Frame-Options, etc.). |
| NFR-SEC4 | Sanitize user-generated Markdown in preview to prevent XSS (allowlist aligned with preview engine). |

### 9.5 Privacy

| ID | Requirement |
| --- | --- |
| NFR-PV1 | No selling of user data; minimal analytics with consent banner where legally required. |
| NFR-PV2 | Privacy policy describing GitHub API usage and localStorage behavior. |

### 9.6 Maintainability

| ID | Requirement |
| --- | --- |
| NFR-M1 | TypeScript strict mode; unit tests for Markdown generation and API mappers. |
| NFR-M2 | E2E test for happy path (username → export). |
| NFR-M3 | Lint/format in CI; conventional commits optional. |

### 9.7 Compatibility

| ID | Requirement |
| --- | --- |
| NFR-C1 | Latest two versions of Chrome, Firefox, Safari, Edge. |
| NFR-C2 | Responsive layout: mobile usable for preview and copy; builder optimized for tablet+. |

---

## 10. Technical architecture

### 10.1 High-level diagram

```mermaid
flowchart LR
  subgraph Client
    UI[Next.js App Router UI]
    LS[localStorage Drafts]
    UI --> LS
  end

  subgraph Edge
    CDN[CDN / Static Assets]
  end

  subgraph Backend
    BFF[API Routes / BFF]
    Cache[(Redis or KV Cache)]
    BFF --> Cache
  end

  subgraph External
    GH_REST[GitHub REST API]
    GH_GQL[GitHub GraphQL API]
    IMG[Stats Badge Services optional]
  end

  UI --> CDN
  UI --> BFF
  BFF --> GH_REST
  BFF --> GH_GQL
  UI --> IMG
```

### 10.2 Architectural principles

- **BFF (Backend for Frontend):** Browser never holds GitHub PAT; server aggregates GitHub calls and applies caching/rate-limit strategy.
- **Client-first drafts:** Reduce server storage and GDPR scope for MVP.
- **Pure Markdown generation:** Section config → AST or template strings → Markdown string (testable, deterministic).
- **Preview isolation:** Render Markdown in sandboxed component; document differences vs GitHub.

### 10.3 Key components

| Component | Responsibility |
| --- | --- |
| **Intake & validation** | Username parse, query param sync |
| **GitHub client** | REST + GraphQL wrappers, typed models, error taxonomy |
| **Aggregator service** | `getProfileBundle(username)` → unified DTO |
| **Template engine** | Map DTO + user overrides → section models |
| **Markdown compiler** | Section models → ordered Markdown |
| **Preview renderer** | GFM render pipeline |
| **Export module** | Clipboard, download, optional JSON draft export |

### 10.4 Data model (conceptual)

```typescript
// Illustrative — not implementation
interface ProfileBundle {
  user: GitHubUserPublic;
  repos: RepoSummary[];
  languages: LanguageStat[];
  profileRepo?: { exists: boolean; hasReadme: boolean };
}

interface GeneratorDraft {
  username: string;
  templateId: string;
  sections: SectionConfig[]; // discriminated union by section type
  updatedAt: string;
}
```

### 10.5 Caching strategy

| Resource | TTL | Key |
| --- | --- | --- |
| User profile | 15–60 min | `gh:user:{login}` |
| Repo list | 15–60 min | `gh:repos:{login}` |
| Profile repo check | 60 min | `gh:profilerepo:{login}` |
| Negative cache (404) | 5–15 min | same |

Invalidate on user-triggered “Refresh from GitHub” (rate-limited).

### 10.6 Rate limiting (application)

- Per-IP: e.g., 30 profile bundle requests / minute.
- Global GitHub token pool *(if using single PAT server-side)* with queue or circuit breaker.

---

## 11. Recommended tech stack

| Layer | Recommendation | Alternatives |
| --- | --- | --- |
| **Framework** | **Next.js 15+** (App Router, React 19) | Remix, Astro + island |
| **Language** | **TypeScript** | — |
| **Styling** | **Tailwind CSS** + **shadcn/ui** | Chakra, Mantine |
| **State** | React state + **Zustand** (draft/sections) | Redux Toolkit (heavier) |
| **Forms** | **React Hook Form** + **Zod** | Formik |
| **Markdown preview** | **react-markdown** + **remark-gfm** | MDX (if needed later) |
| **Markdown generation** | Template functions + optional **remark** pipeline | Handlebars |
| **API** | Next.js Route Handlers | Separate Fastify service |
| **Cache** | **Upstash Redis** or **Vercel KV** | In-memory (dev only) |
| **Auth (Phase 2)** | **Auth.js** GitHub provider | Clerk |
| **Testing** | **Vitest** + **Testing Library** + **Playwright** | Jest, Cypress |
| **CI/CD** | GitHub Actions | — |
| **Hosting** | **Vercel** (primary) | Cloudflare Pages, AWS Amplify |
| **Observability** | Vercel Analytics + **Sentry** | Datadog |
| **Env management** | `.env.local` + platform secrets | Doppler |

**Server-side GitHub auth for MVP:** Unauthenticated GitHub API (60 req/hr/IP) is insufficient at scale; use a **GitHub App** or **fine-grained PAT** stored server-side for production aggregation, plus aggressive caching.

---

## 12. Folder structure

Recommended monorepo-style layout within a single Next.js app (expand to Turborepo if splitting packages later):

```
github-readme-generator/
├── PRD.md
├── README.md
├── package.json
├── tsconfig.json
├── next.config.ts
├── .env.example
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy-preview.yml
├── public/
│   ├── favicon.ico
│   └── og-image.png
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                 # Landing + username intake
│   │   ├── generator/
│   │   │   └── page.tsx             # Main builder
│   │   ├── api/
│   │   │   ├── profile/[username]/
│   │   │   │   └── route.ts         # BFF: profile bundle
│   │   │   └── health/
│   │   │       └── route.ts
│   │   └── (legal)/
│   │       ├── privacy/page.tsx
│   │       └── terms/page.tsx
│   ├── components/
│   │   ├── ui/                      # shadcn primitives
│   │   ├── landing/
│   │   ├── generator/
│   │   │   ├── section-editor/
│   │   │   ├── template-picker/
│   │   │   ├── markdown-preview/
│   │   │   └── export-panel/
│   │   └── layout/
│   ├── lib/
│   │   ├── github/
│   │   │   ├── client.ts
│   │   │   ├── rest.ts
│   │   │   ├── graphql.ts
│   │   │   ├── mappers.ts
│   │   │   └── errors.ts
│   │   ├── cache/
│   │   │   └── redis.ts
│   │   ├── markdown/
│   │   │   ├── compile.ts
│   │   │   ├── sections/
│   │   │   └── sanitize.ts
│   │   ├── templates/
│   │   │   ├── registry.ts
│   │   │   └── definitions/
│   │   ├── drafts/
│   │   │   └── local-storage.ts
│   │   ├── rate-limit.ts
│   │   └── utils.ts
│   ├── hooks/
│   ├── stores/
│   │   └── generator-store.ts
│   └── types/
│       ├── github.ts
│       └── generator.ts
├── tests/
│   ├── unit/
│   │   ├── markdown.compile.test.ts
│   │   └── github.mappers.test.ts
│   └── e2e/
│       └── generator.spec.ts
└── docs/
    ├── architecture.md
    └── github-api.md
```

---

## 13. API integrations

### 13.1 GitHub REST API v3

| Use case | Endpoint | Notes |
| --- | --- | --- |
| User profile | `GET /users/{username}` | Public fields only |
| Repositories | `GET /users/{username}/repos?sort=updated&per_page=100` | Paginate if needed |
| Profile repo | `GET /repos/{username}/{username}` | 404 → missing |
| README check | `GET /repos/{username}/{username}/readme` | Accept header; 404 → no readme |
| Rate limit status | `GET /rate_limit` | Monitor server token |

**Headers:** `Accept: application/vnd.github+json`, `X-GitHub-Api-Version: 2022-11-28`, optional `Authorization: Bearer` server-side.

### 13.2 GitHub GraphQL API v4

| Use case | Query focus | Notes |
| --- | --- | --- |
| Pinned repositories | `user(login)` pinnedItems | Richer than REST for profile |
| Language stats | repository languages | Aggregate client-side or server-side |
| Contribution calendar | Optional Phase 2 | Requires careful UX (no misleading private activity) |

GraphQL preferred where it reduces round trips; REST fallback on error.

### 13.3 Third-party image / stats services (optional sections)

| Service type | Purpose | Risk mitigation |
| --- | --- | --- |
| GitHub readme stats (community) | Stats cards | Document privacy; allow disable; link to source |
| Shields.io | Tech badges | Static URLs only |
| Simple Icons CDN | Tech icons | Allowlist domains in CSP `img-src` |

Users MUST be informed that third-party images leak username to those services.

### 13.4 Internal API (BFF)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/profile/[username]` | Returns `ProfileBundle` JSON |
| GET | `/api/health` | Liveness for monitors |

*(Phase 2)* POST `/api/draft`, OAuth routes, webhook none required for MVP.

---

## 14. UI/UX guidelines

### 14.1 Design principles

- **Clarity over novelty:** GitHub-adjacent aesthetic without impersonating GitHub branding.
- **Progressive disclosure:** Simple landing → advanced section settings collapsed by default.
- **Immediate feedback:** Skeleton loaders, optimistic UI for local edits, clear error recovery.

### 14.2 Visual language

- **Typography:** System UI or Inter for UI; monospace (JetBrains Mono / ui-monospace) for Markdown pane.
- **Color:** Neutral grays, single accent (e.g., GitHub-adjacent green or distinct brand violet)—support light/dark via CSS variables.
- **Spacing:** 4px grid; generous padding in builder panels.

### 14.3 Layout

- **Landing:** Hero, username field, CTA “Generate”, feature bullets, example previews.
- **Generator:** Three-column on desktop (sections list | editor | preview); tabs on mobile.
- **Sticky actions:** Copy, Download, Setup guide always reachable.

### 14.4 Content and microcopy

- Explain profile repo rule in plain language with link to docs.
- Errors: actionable (“GitHub rate limit—try again in X minutes” or “Refresh”).
- Empty states: illustrations optional; always one primary action.

### 14.5 Accessibility (WCAG 2.1 AA target)

- Color contrast ≥ 4.5:1 for body text.
- Focus rings visible; drag-and-drop has keyboard alternative (move up/down buttons).
- Screen reader labels for section toggles and preview updates (`aria-live="polite"` on preview change debounced).

---

## 15. Security considerations

| Area | Threat | Mitigation |
| --- | --- | --- |
| **Secrets** | PAT leakage | Server-only env; never `NEXT_PUBLIC_`; rotate tokens |
| **SSRF** | Malicious username URLs if fetching arbitrary URLs | Only call fixed GitHub API hosts; validate username regex |
| **XSS** | User Markdown/HTML in preview | Sanitize; disable raw HTML or allowlist; CSP `script-src 'self'` |
| **Abuse** | Scraping via our API | IP rate limits, CAPTCHA on anomaly (Phase 2) |
| **OAuth (Phase 2)** | Over-scoped tokens | Minimal scopes; PKCE; short-lived sessions |
| **Dependencies** | Supply chain | Dependabot, lockfile, CI audit |
| **CORS** | Open API misuse | Same-origin for browser; API only from our frontend origin |
| **Logging** | PII in logs | Log username sparingly; hash IP for rate limit keys where possible |

**Compliance:** GitHub API Terms of Service; display independent product disclaimer. GDPR: minimal processing for MVP (no account storage).

---

## 16. Deployment plan

### 16.1 Environments

| Environment | Purpose | GitHub API token |
| --- | --- | --- |
| **Local** | Dev | Personal PAT in `.env.local` |
| **Preview** | PR deployments | Shared low-quota token + cache |
| **Production** | Live users | GitHub App installation or dedicated PAT + Redis |

### 16.2 CI pipeline

1. Install dependencies (frozen lockfile).
2. Lint, typecheck, unit tests.
3. Build Next.js app.
4. Playwright smoke on preview URL (optional on PR).
5. Deploy preview on PR; deploy production on merge to `main`.

### 16.3 Configuration

- `GITHUB_TOKEN` (server)
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (or equivalent)
- `SENTRY_DSN` (optional)
- `NEXT_PUBLIC_APP_URL`

### 16.4 Rollout

- **Soft launch:** README + Show HN / dev communities.
- **Monitor:** Error rate, GitHub 403/429 rates, p95 latency.
- **Rollback:** Vercel instant rollback to previous deployment.

### 16.5 Domain and SEO

- Custom domain with HTTPS.
- OG tags, sitemap, `robots.txt`, canonical URLs for landing and generator.

---

## 17. Future roadmap

| Horizon | Themes |
| --- | --- |
| **Q3 2026** | MVP launch, templates v1, caching, setup guide |
| **Q4 2026** | OAuth publish flow, import existing README, share links |
| **H1 2027** | Custom themes, analytics, template contributions (PR-based) |
| **H2 2027** | AI copy assist, self-hosted stats option, team templates |

---

## 18. Milestones for implementation

### Milestone 0 — Foundation (Week 1)

- [ ] Repository scaffold (Next.js, TS, Tailwind, shadcn).
- [ ] CI: lint, test, build.
- [ ] Environment docs (`.env.example`).
- [ ] Health route and basic landing page.

**Exit criteria:** Deployed preview URL; green CI.

### Milestone 1 — GitHub integration (Week 2)

- [ ] GitHub client (REST + GraphQL pin support).
- [ ] `/api/profile/[username]` with caching and error mapping.
- [ ] Rate limiting middleware.
- [ ] Unit tests for mappers.

**Exit criteria:** Postman/curl fetch returns stable JSON for public users; handles 404/429.

### Milestone 2 — Generator core (Weeks 3–4)

- [ ] Template registry (≥3 templates).
- [ ] Section builder UI + Zustand store.
- [ ] Markdown compiler with snapshot tests.
- [ ] Live preview (GFM).
- [ ] localStorage draft persistence.

**Exit criteria:** User can customize and see preview update; tests cover Markdown output.

### Milestone 3 — Export and polish (Week 5)

- [ ] Copy, download, setup guide modal.
- [ ] Profile repo detection banner.
- [ ] Responsive layout + a11y pass.
- [ ] E2E happy path test.

**Exit criteria:** Complete happy path without login; README matches preview structurally.

### Milestone 4 — Production hardening (Week 6)

- [ ] Sentry, analytics (privacy-conscious).
- [ ] CSP and security headers.
- [ ] Privacy/terms pages.
- [ ] Performance budget check (Lighthouse).
- [ ] Production deploy + runbook (token rotation, cache flush).

**Exit criteria:** NFR targets met on staging; launch checklist signed off.

### Milestone 5 — Post-MVP (ongoing)

- [ ] Dark mode preview parity.
- [ ] OAuth and direct commit flow (Phase 2 spec).
- [ ] Additional templates from community feedback.

---

## 19. Open questions

| # | Question | Owner | Target date |
| --- | --- | --- | --- |
| OQ1 | GitHub App vs fine-grained PAT for production? | Engineering | M1 |
| OQ2 | Allow third-party stats images by default or opt-in only? | Product | M2 |
| OQ3 | Brand name and domain | Product | M0 |
| OQ4 | Analytics provider and cookie consent scope (EU) | Legal/Product | M4 |

---

## 20. Appendix

### 20.1 References

- [GitHub: Managing your profile README](https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme)
- [GitHub REST API documentation](https://docs.github.com/en/rest)
- [GitHub GraphQL API documentation](https://docs.github.com/en/graphql)

### 20.2 Glossary

| Term | Definition |
| --- | --- |
| **Profile README** | Content of `README.md` in public repo `username/username`, shown on GitHub profile |
| **BFF** | Backend for Frontend; API tailored to UI needs |
| **GFM** | GitHub Flavored Markdown |

---

*End of document.*
