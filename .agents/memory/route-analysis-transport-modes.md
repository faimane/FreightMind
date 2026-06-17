---
name: Route analysis transport modes
description: server/services/routeAnalysis.ts is transport-mode-aware; air/sea/ground each need different validation regex, system prompt sections, and retry guidance
---

## The rule
`validateRouteAnalysis`, `buildSystemPrompt`, `callClaudeStrict`, and the cache key in `analyzeRoute` are all transport-mode-aware (ground/air/sea). Never add a single-regex or single-template change without updating all four.

**Why:** Air freight routes have no road numbers (A1, E30, I-70) — the original ground-only validation rejected every Claude response for air/sea routes, causing 5xx errors shown as "Analysis failed" in the UI.

## How to apply
- `validateRouteAnalysis(text, transportMode)`: air → airport/cargo/AWB/km regex; sea → port/vessel/nautical regex; ground → road/highway regex
- `buildSystemPrompt(month, lang, transportMode)`: air → airport/AWB/rate/frequency sections; sea → seaport/BoL/BAF/transit sections; ground → existing highway/CMR/fuel sections
- `callClaudeStrict(…, transportMode)`: retry hint cites IATA codes (air), UN/LOCODE codes (sea), or road numbers (ground)
- Cache key: `route:{origin}:{dest}:{vehicleType}:{mode}:{lang}` — mode prevents air and ground queries for same O/D from sharing a cache entry
- Best-effort fallback: `bestAttemptText` tracks last Claude response; used if all validation attempts fail to prevent empty result

## Transport mode values (frontend)
`'air' | 'sea' | 'ground' | 'auto'` — 'auto' treated as ground in service
