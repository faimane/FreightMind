---
name: Anthropic model availability
description: Which Claude model IDs work on this project's API key
---

## Rule
Use `claude-3-7-sonnet-20250219` for all Anthropic API calls in this project.

**Why:** `claude-sonnet-4-20250514` returns HTTP 404 `not_found_error` on this API key.
All three retry attempts fail → AI features return empty results silently.
Discovered June 2026 when AI Route Brief showed "Analysis pending" on every route.

**How to apply:** Any new Anthropic `messages.create()` call must use `claude-3-7-sonnet-20250219`.
If upgrading models in future, test with a live API call before committing — 404s are silent failures.

## Files fixed
- server/services/routeAnalysis.ts — callClaude()
- server/anthropic.ts — two API call sites
