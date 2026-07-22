# Architecture

High-level architecture is defined in [PRD.md](../PRD.md) §10.

## Layers

- **UI (`src/app`, `src/components`)** — Next.js App Router pages and React components.
- **BFF (`src/app/api`)** — Route handlers that aggregate GitHub data, cache, and rate-limit.
- **Domain (`src/lib`)** — GitHub client, Markdown compiler, templates, drafts, cache.
- **State (`src/stores`, `src/hooks`)** — Client generator state (Zustand) and hooks.

Implementation details will be added as features land. See [TASKS.md](../TASKS.md).
