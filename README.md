# GitHub Profile README Generator

Web app to build GitHub profile READMEs from public GitHub data, with templates, live preview, and export. See [PRD.md](./PRD.md) and [TASKS.md](./TASKS.md).

## Prerequisites

- Node.js **20.9+** (see `.nvmrc`)
- npm

## Setup

```bash
cp .env.example .env.local
# Add GITHUB_TOKEN for server-side GitHub API (optional for initial UI work)

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript `tsc --noEmit` |
| `npm run format` | Prettier write |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright E2E |

## Project layout

Source lives under `src/` per the PRD: App Router routes in `src/app`, UI in `src/components`, domain logic in `src/lib`, shared types in `src/types`.

## Health check

`GET /api/health` returns JSON liveness for monitors.
## Local setup

1. Copy the environment template:

```bash
cp .env.example .env.local
```

2. Fill in `.env.local`:

- `GITHUB_TOKEN` — a GitHub Personal Access Token (no scopes needed for public data). Raises the API rate limit from 60/hr to 5,000/hr.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — optional locally; omit to use the in-memory cache fallback.
- `SENTRY_DSN` — optional, only needed for error tracking.
- `NEXT_PUBLIC_APP_URL` — defaults to `http://localhost:3000`, fine for local development.

3. Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

`.env.local` is gitignored and should never be committed. Only `.env.example` is tracked in Git.