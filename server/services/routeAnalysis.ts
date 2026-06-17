import Anthropic from '@anthropic-ai/sdk';
import { db } from '@db';
import { routeAnalysisCache } from '@shared/schema';
import { eq, and, gt } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const FORBIDDEN_PHRASES = [
  'consider checking',
  'it may be wise',
  'plan accordingly',
  'be aware of potential',
  'keep in mind',
  "don't forget to",
  'make sure to check',
  'you should check',
  'be sure to',
];

function normalizeLocation(loc: string): string {
  return loc.toLowerCase().trim().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').slice(0, 80);
}

function validateRouteAnalysis(analysis: string, transportMode: string = 'ground'): { valid: boolean; reasons: string[] } {
  const lower = analysis.toLowerCase();
  const reasons: string[] = [];

  for (const phrase of FORBIDDEN_PHRASES) {
    if (lower.includes(phrase)) {
      reasons.push('Generic phrase detected: "' + phrase + '"');
    }
  }

  const mode = transportMode === 'air' ? 'air' : transportMode === 'sea' ? 'sea' : 'ground';

  let hasSpecifics: boolean;
  if (mode === 'air') {
    hasSpecifics = /\b([A-Z]{3}\b|airport|terminal|cargo|AWB|airway|airspace|IATA|ICAO|ULD|carrier|airline|freight|\d+\s*(?:kg|km|nm|hrs?|hours?))\b/i.test(analysis);
  } else if (mode === 'sea') {
    hasSpecifics = /\b(port|harbour|harbor|terminal|RoRo|container|nautical|knots|MARPOL|IMO|vessel|shipping|seaport|\d+\s*(?:nm|km|days?))\b/i.test(analysis);
  } else {
    hasSpecifics = /\b(A\d+|I-\d+|E\d+|N\d+|M\d+|US-\d+|SR-\d+|B\d+|route\s+\d+|highway|autoroute|autobahn|motorway|freeway|tunnel|pass|corridor|km\s*\d+|\d+\s*km)\b/i.test(analysis);
  }

  if (!hasSpecifics) {
    const modeHint = mode === 'air' ? 'airport codes, freight rates, or flight distances'
      : mode === 'sea' ? 'port names, nautical distances, or vessel types'
      : 'road/highway references or km distances';
    reasons.push('No specific ' + modeHint + ' found');
  }

  const numberCount = (analysis.match(/\d+[.,]?\d*/g) || []).length;
  if (numberCount < 5) {
    reasons.push('Only ' + numberCount + ' numbers found — too generic (need ≥5)');
  }

  return { valid: reasons.length === 0, reasons };
}

export interface RouteAnalysisInput {
  origin: string;
  destination: string;
  vehicleType?: string;
  weight?: number;
  hazmat?: boolean;
  cargoType?: string;
  elevationData?: {
    totalElevationGain?: number;
    totalElevationLoss?: number;
    maxElevation?: number;
    minElevation?: number;
    terrainMultiplier?: number;
    routeProfile?: string;
    totalDistance?: number;
  } | null;
  weatherOrigin?: {
    temperature?: number;
    description?: string;
    windSpeed?: number;
    humidity?: number;
    riskLevel?: string;
  } | null;
  weatherDest?: {
    temperature?: number;
    description?: string;
    windSpeed?: number;
    humidity?: number;
    riskLevel?: string;
  } | null;
  fuelPrices?: {
    us_diesel_per_gallon?: number;
    eu_diesel_per_liter?: number;
    uk_diesel_per_liter?: number;
    source?: string;
  } | null;
  distanceKm?: number;
  transportMode?: string;
  language?: string;
}

export interface RouteAnalysisResult {
  origin: string;
  destination: string;
  vehicleType: string;
  analysis: string;
  generatedAt: string;
  distanceKm?: number;
  elevationData?: any;
  cached: boolean;
  error?: string;
  validationFailed?: boolean;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English', fr: 'French', de: 'German', es: 'Spanish',
  ar: 'Arabic', zh: 'Chinese', tr: 'Turkish', nl: 'Dutch',
};

function buildSystemPrompt(currentMonth: string, language?: string, transportMode?: string): string {
  const langCode = language || 'en';
  const langName = LANGUAGE_NAMES[langCode] || 'English';
  const langInstruction = langCode !== 'en'
    ? `\nOUTPUT LANGUAGE: ${langName.toUpperCase()} — write the entire analysis in ${langName}. All section headings and content must be in ${langName}.\n`
    : '';

  const mode = transportMode === 'air' ? 'air' : transportMode === 'sea' ? 'sea' : 'ground';

  const rule1 = mode === 'air'
    ? 'Every recommendation must cite specific airport codes (e.g., CDG, MUC, FRA), terminal names, carrier names, freight rates (USD/kg), or IATA/ICAO regulations for THIS specific route.'
    : mode === 'sea'
    ? 'Every recommendation must cite specific port names (e.g., Rotterdam, Hamburg, Singapore), UN/LOCODE codes, nautical distances (nm), vessel types, or IMO/MARPOL regulations for THIS specific route.'
    : 'Every recommendation must cite specific road names (e.g., I-70, A1, E30), cities, passes, tunnels, regulations, or prices for THIS specific route.';

  const sections = mode === 'air'
    ? `Infrastructure:: Named airports (IATA codes), cargo terminal operator, handling agent, ULD/pallet compatibility, and known slot or capacity restrictions. 3-5 sentences.
Regulatory:: Air Waybill (AWB) requirements, IATA DGR classification if hazmat, customs clearance process at destination, and any prohibited-cargo restrictions for this lane. 3-5 sentences.
Fuel Strategy:: Indicative airfreight rate for this city pair (USD/kg or EUR/kg), current fuel surcharge level, and whether routing via a hub airport reduces cost. 3-5 sentences.
Optimal Timing:: Direct flight frequency or connection routing on this city pair, standard transit time in hours, and capacity constraints in peak seasons. 3-5 sentences.`
    : mode === 'sea'
    ? `Infrastructure:: Named seaports (UN/LOCODE), terminal operators, vessel type in service (container/RoRo/bulk), and current port congestion or berth-waiting status. 3-5 sentences.
Regulatory:: Bill of Lading type (OBL vs SeaWaybill), customs entry requirements, ISPS code compliance, MARPOL restrictions, and any embargo/sanctions checks for this lane. 3-5 sentences.
Fuel Strategy:: Voyage distance in nautical miles, standard transit time in days, and current Bunker Adjustment Factor (BAF) applied by carriers on this lane. 3-5 sentences.
Optimal Timing:: Typical sailing frequency, seasonal weather risks (cyclones, ice, monsoon) affecting this corridor, and recommended booking lead time. 3-5 sentences.`
    : `Infrastructure:: Named highways, critical passes/tunnels, height/weight/hazmat restrictions on this corridor. 3-5 sentences.
Regulatory:: Exact documentation for this crossing (EUR.1, TIR, CMR, ECMT, ATA carnet as applicable), FTAs, cabotage rules, HOS regime. 3-5 sentences.
Fuel Strategy:: Best refuel countries/border zones with price arbitrage, total fuel cost estimate, terrain penalty %. 3-5 sentences.
Optimal Timing:: Specific congestion windows on named roads with local timezone, best departure time window. 3-5 sentences.`;

  return `You are FreightMind's route analysis expert. You produce surgical, route-specific recommendations for freight dispatchers — NEVER generic advice.
${langInstruction}

RULES:
1. ${rule1}
2. If you would say "check weather" or "plan for traffic" without specifics, DELETE that sentence.
3. Cite distance, elevation, fuel cost, regulatory docs with numbers, not vague adjectives.
4. If the origin/destination is cross-border, name the exact documents required (EUR.1, TIR, CMR, ECMT, ATA carnet).
5. If there's a known bottleneck, name the location and the peak time window in local timezone.
6. If terrain affects fuel economy, quantify the % penalty vs flat route.
7. Output must be 4-6 paragraphs max — dense with corridor-specific facts, zero filler.
8. Current month for seasonal context: ${currentMonth}.

FORBIDDEN PHRASES — never output these:
- "Consider checking..."
- "It may be wise to..."
- "Plan accordingly..."
- "Be aware of potential..."
- "Keep in mind..."
- "Don't forget to..."
- "Make sure to check..."
- "You should check..."
- Generic weather or traffic warnings without naming a specific road or location.

OUTPUT FORMAT — use exactly these four section headers with double colons (::), in this order:
${sections}

CRITICAL FORMAT RULES:
- Use plain prose only — no markdown, no bullet points, no numbered lists, no bold text.
- Each section label must be on its own line followed immediately by :: and then the text.
- If you cannot be specific about a section, omit that section entirely. Do not hallucinate names or codes.`;
}

function buildUserPrompt(input: RouteAnalysisInput & { currentMonth: string }): string {
  const { origin, destination, vehicleType = 'heavy_truck', weight = 20000, hazmat = false, currentMonth } = input;

  const elevationStr = input.elevationData
    ? `Elevation gain: ${input.elevationData.totalElevationGain ?? 'N/A'}m, loss: ${input.elevationData.totalElevationLoss ?? 'N/A'}m, max altitude: ${input.elevationData.maxElevation ?? 'unknown'}m, terrain multiplier: ${input.elevationData.terrainMultiplier ? `${input.elevationData.terrainMultiplier}x` : 'unknown'} fuel vs flat route`
    : 'Elevation data unavailable — use your knowledge of this corridor';

  const distanceStr = input.distanceKm ? `${input.distanceKm} km` : 'Estimate from your knowledge';

  const fuelStr = input.fuelPrices
    ? `US: $${input.fuelPrices.us_diesel_per_gallon ?? 'N/A'}/gal, EU: €${input.fuelPrices.eu_diesel_per_liter ?? 'N/A'}/L, UK: £${input.fuelPrices.uk_diesel_per_liter ?? 'N/A'}/L`
    : 'Use current market estimates';

  const weatherLines: string[] = [];
  if (input.weatherOrigin) {
    weatherLines.push(`Origin (${origin}): ${input.weatherOrigin.description ?? 'N/A'}, ${input.weatherOrigin.temperature ?? '?'}°C, wind ${input.weatherOrigin.windSpeed ?? '?'} km/h, risk: ${input.weatherOrigin.riskLevel ?? 'unknown'}`);
  }
  if (input.weatherDest) {
    weatherLines.push(`Destination (${destination}): ${input.weatherDest.description ?? 'N/A'}, ${input.weatherDest.temperature ?? '?'}°C, wind ${input.weatherDest.windSpeed ?? '?'} km/h, risk: ${input.weatherDest.riskLevel ?? 'unknown'}`);
  }
  const weatherStr = weatherLines.length > 0 ? weatherLines.join(' | ') : 'Not available — use seasonal norms for this corridor';

  const modeStr = input.transportMode === 'sea' ? 'Maritime/RoRo' : input.transportMode === 'air' ? 'Air freight' : vehicleType.replace(/_/g, ' ');

  const citationInstruction = input.transportMode === 'air'
    ? 'Cite specific airport IATA codes, terminal names, freight rates (USD/kg), IATA DGR categories, and numeric data.'
    : input.transportMode === 'sea'
    ? 'Cite specific port names, UN/LOCODE codes, nautical distances (nm), vessel types, BAF rates, and numeric data.'
    : 'Cite specific roads, tunnels, border posts, document codes, and prices with numbers.';

  return `Route: ${origin} → ${destination}
Distance: ${distanceStr}
${elevationStr}
Vehicle / Mode: ${modeStr}, ${weight}kg${hazmat ? ', HAZMAT' : ', non-hazmat'}
Current fuel prices: ${fuelStr}
Current weather: ${weatherStr}
Season / month: ${currentMonth}

Produce surgical route-specific analysis for this freight corridor.
${citationInstruction}
No generic advice. Every sentence must contain a named location, regulation code, or figure.`;
}

async function callClaude(systemPrompt: string, userPrompt: string): Promise<string> {
  const response = await anthropic.messages.create({
    model: 'claude-3-7-sonnet-20250219',
    max_tokens: 2000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const content = response.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude');
  return content.text;
}

async function callClaudeStrict(systemPrompt: string, userPrompt: string, failedReasons: string[], transportMode: string = 'ground'): Promise<string> {
  const specificity = transportMode === 'air'
    ? 'cite specific airport IATA codes, freight rates (USD/kg), transit times in hours, and numeric data'
    : transportMode === 'sea'
    ? 'cite specific port UN/LOCODE codes, nautical distances, transit times in days, and numeric freight rates'
    : 'cite actual road numbers, measured distances in km, and numeric costs';
  const strictAddition = '\n\nPREVIOUS ATTEMPT FAILED VALIDATION. Reasons:\n' +
    failedReasons.map(r => '- ' + r).join('\n') +
    '\n\nYou MUST fix these issues. Be more specific: ' + specificity + '.';
  return callClaude(systemPrompt, userPrompt + strictAddition);
}

export async function analyzeRoute(input: RouteAnalysisInput): Promise<RouteAnalysisResult> {
  const { origin, destination, vehicleType = 'heavy_truck', language } = input;
  const langCode = language || 'en';

  const modeForCache = input.transportMode === 'air' ? 'air' : input.transportMode === 'sea' ? 'sea' : 'ground';
  const cacheKey = `route:${normalizeLocation(origin)}:${normalizeLocation(destination)}:${vehicleType}:${modeForCache}:${langCode}`;
  const now = new Date();

  try {
    const cached = await db.query.routeAnalysisCache.findFirst({
      where: and(
        eq(routeAnalysisCache.cacheKey, cacheKey),
        gt(routeAnalysisCache.expiresAt, now)
      ),
    });

    if (cached?.analysis && (cached.analysis as any)?.analysis) {
      console.log(`[RouteAnalysis] Cache hit for ${origin} → ${destination}`);
      return { ...(cached.analysis as any), cached: true };
    }
  } catch (cacheErr) {
    console.warn('[RouteAnalysis] Cache lookup failed:', cacheErr);
  }

  console.log(`[RouteAnalysis] Generating analysis for ${origin} → ${destination}`);

  const currentMonth = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const systemPrompt = buildSystemPrompt(currentMonth, langCode, input.transportMode);
  const userPrompt = buildUserPrompt({ ...input, currentMonth });

  const effectiveMode = input.transportMode === 'air' ? 'air' : input.transportMode === 'sea' ? 'sea' : 'ground';
  let analysisText: string | null = null;
  let bestAttemptText = '';
  let lastReasons: string[] = [];
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const text = attempt === 1
        ? await callClaude(systemPrompt, userPrompt)
        : await callClaudeStrict(systemPrompt, userPrompt, lastReasons, effectiveMode);

      if (text) bestAttemptText = text;

      const validation = validateRouteAnalysis(text, effectiveMode);

      if (validation.valid) {
        analysisText = text;
        console.log(`[RouteAnalysis] Valid analysis on attempt ${attempt} (${effectiveMode})`);
        break;
      } else {
        lastReasons = validation.reasons;
        console.warn(`[RouteAnalysis] Attempt ${attempt} (${effectiveMode}) failed validation:`, validation.reasons);
      }
    } catch (err) {
      console.error(`[RouteAnalysis] Attempt ${attempt} Claude call failed:`, err);
      if (attempt >= maxAttempts) throw err;
    }
  }

  // Safety net: if validation failed but Claude returned usable text, use it rather than showing nothing
  if (!analysisText && bestAttemptText) {
    console.warn(`[RouteAnalysis] All validation attempts failed (${effectiveMode}) — using best-effort text`);
    analysisText = bestAttemptText;
  }

  if (!analysisText) {
    console.warn('[RouteAnalysis] All attempts failed — no usable text returned');
    return {
      origin,
      destination,
      vehicleType,
      analysis: '',
      generatedAt: now.toISOString(),
      cached: false,
      validationFailed: true,
      error: 'Route analysis could not be generated after ' + maxAttempts + ' attempts.',
    };
  }

  const result: RouteAnalysisResult = {
    origin,
    destination,
    vehicleType,
    analysis: analysisText,
    generatedAt: now.toISOString(),
    distanceKm: input.distanceKm,
    elevationData: input.elevationData,
    cached: false,
  };

  const expiresAt = new Date(now.getTime() + 6 * 60 * 60 * 1000);

  try {
    await db.insert(routeAnalysisCache).values({
      cacheKey,
      origin,
      destination,
      vehicleType,
      analysis: result as any,
      fuelPrices: input.fuelPrices as any,
      expiresAt,
    }).onConflictDoUpdate({
      target: routeAnalysisCache.cacheKey,
      set: {
        analysis: result as any,
        fuelPrices: input.fuelPrices as any,
        createdAt: now,
        expiresAt,
      },
    });
  } catch (cacheWriteErr) {
    console.warn('[RouteAnalysis] Failed to write cache:', cacheWriteErr);
  }

  return result;
}
