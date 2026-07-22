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
