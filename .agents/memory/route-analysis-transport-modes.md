---
name: Route analysis transport modes + active model
description: server/services/routeAnalysis.ts is transport-mode-aware (air/sea/ground) AND uses claude-opus-4-5 — both the model choice and the mode-awareness are critical
---

## Active Anthropic model
**`claude-opus-4-5`** — confirmed working as of June 2026.
- `claude-3-7-sonnet-20250219` → 404 NOT FOUND on this API key
- `claude-sonnet-4-20250514` → 404 NOT FOUND on this API key
- Every model reference in server/anthropic.ts, server/services/routeAnalysis.ts, and server/services/multimodal-optimizer.ts must use `claude-opus-4-5`.

**Why:** The API key has restricted model access. Even "newer" model names like claude-3-7-sonnet-20250219 are not available on this key. If AI features break again with 404 errors, the first thing to test is whether the model name is still valid via direct API call.

**How to apply:** Before changing the model anywhere, run: `node --input-type=module -e "import Anthropic from '@anthropic-ai/sdk'; const c = new Anthropic(); const r = await c.messages.create({ model: 'NEW_MODEL', max_tokens: 10, messages: [{role:'user',content:'Hi'}] }); console.log('OK', r.content[0].text);" 2>&1`

## Transport mode awareness
validateRouteAnalysis, buildSystemPrompt, callClaudeStrict, and the cache key in analyzeRoute are all transport-mode-aware (ground/air/sea). Never change one without updating all four.

**Why:** Air freight routes have no road numbers (A1, E30, I-70) — the original ground-only validation rejected every Claude response for air/sea routes, causing 5xx errors shown as "Analysis failed" in the UI.

## How to apply
- `validateRouteAnalysis(text, transportMode)`: air → airport/cargo/AWB/km regex; sea → port/vessel/nautical regex; ground → road/highway regex
- `buildSystemPrompt(month, lang, transportMode)`: air → airport/AWB/rate/frequency sections; sea → seaport/BoL/BAF/transit sections; ground → existing highway/CMR/fuel sections
- `callClaudeStrict(…, transportMode)`: retry hint cites IATA codes (air), UN/LOCODE codes (sea), or road numbers (ground)
- Cache key: `route:{origin}:{dest}:{vehicleType}:{mode}:{lang}` — mode prevents air and ground queries for same O/D from sharing a cache entry
- Best-effort fallback: `bestAttemptText` tracks last Claude response; used if all validation attempts fail to prevent empty result

## Transport mode values (frontend)
`'air' | 'sea' | 'ground' | 'auto'` — 'auto' treated as ground in service
