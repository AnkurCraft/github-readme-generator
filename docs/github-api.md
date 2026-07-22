# GitHub API usage

This app uses the GitHub REST API v3 (and optional GraphQL for pinned repos). Endpoint list and headers are specified in [PRD.md](../PRD.md) §13.

Server routes must never expose `GITHUB_TOKEN` to the client.

Implementation notes will be added in Phase 3 (see [TASKS.md](../TASKS.md)).
