---
name: ContextualAIInsights page constraints
description: Non-obvious data-integrity constraints for the /contextual-insights "AI Recommendations" page
---

# /contextual-insights (client/src/components/ContextualAIInsights.tsx)

- The **air/sea (mixed-mode) analysis** section renders **hardcoded city→airport/port guesses**
  (e.g. New York→JFK, California→LAX, Netherlands→Rotterdam, China→Shanghai) plus
  **computed flight/sea distance & transit-time estimates** as *fallbacks* when the API/insight
  data is absent. These are **pre-existing**, not invented by any redesign.
  **Why:** A presentation-only redesign must NOT delete them — removing the fallbacks is a *logic*
  change and also drops "data shown before". An architect review may flag them as "fabricated data";
  that finding is out of scope for presentation-only work. Only change them if explicitly tasked with
  data-honesty fixes (replace with "unavailable" states), never silently during a restyle.

- **Weather is single-location** (weatherData has one location, not origin/dest). Do NOT fabricate
  per-segment or per-endpoint temperatures. The Route Synthesis timeline only shows weather that
  actually exists on each routeSegment.

- Page is **auth-gated** — cannot screenshot. Verify changes with `npm run build` (and `tsc --noEmit`).
