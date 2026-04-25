import { Router, Request, Response } from 'express';
import { analyzeRoute } from '../services/routeAnalysis';
import { getWeatherByLocationName } from '../services/weather';

const router = Router();

router.post('/api/ai/route-analysis', async (req: Request, res: Response) => {
  try {
    const {
      origin,
      destination,
      vehicleType = 'heavy_truck',
      weight,
      hazmat = false,
      cargoType,
      elevationData,
      weatherOrigin,
      weatherDest,
      fuelPrices,
      distanceKm,
      transportMode,
      language,
    } = req.body;

    if (!origin || !destination) {
      return res.status(400).json({ error: 'origin and destination are required' });
    }

    const originStr = String(origin).trim();
    const destStr = String(destination).trim();

    if (originStr.length < 3 || destStr.length < 3) {
      return res.status(400).json({ error: 'origin and destination must be at least 3 characters' });
    }

    let resolvedWeatherOrigin = weatherOrigin || null;
    let resolvedWeatherDest = weatherDest || null;

    if (!resolvedWeatherOrigin || !resolvedWeatherDest) {
      const [wo, wd] = await Promise.all([
        resolvedWeatherOrigin ? Promise.resolve(resolvedWeatherOrigin) : getWeatherByLocationName(originStr).catch(() => null),
        resolvedWeatherDest ? Promise.resolve(resolvedWeatherDest) : getWeatherByLocationName(destStr).catch(() => null),
      ]);
      resolvedWeatherOrigin = wo;
      resolvedWeatherDest = wd;
    }

    const result = await analyzeRoute({
      origin: originStr,
      destination: destStr,
      vehicleType: vehicleType || 'heavy_truck',
      weight: weight ? Number(weight) : undefined,
      hazmat: Boolean(hazmat),
      cargoType: cargoType || undefined,
      elevationData: elevationData || null,
      weatherOrigin: resolvedWeatherOrigin,
      weatherDest: resolvedWeatherDest,
      fuelPrices: fuelPrices || null,
      distanceKm: distanceKm ? Number(distanceKm) : undefined,
      transportMode: transportMode || 'ground',
      language: language || 'en',
    });

    return res.json(result);
  } catch (err: any) {
    console.error('[RouteAnalysis API] Error:', err);
    return res.status(500).json({
      error: 'Route analysis failed',
      message: err.message || 'Internal server error',
    });
  }
});

router.get('/api/ai/route-analysis/cache-status', async (_req: Request, res: Response) => {
  try {
    const { db } = await import('@db');
    const { routeAnalysisCache } = await import('@shared/schema');
    const { sql } = await import('drizzle-orm');
    const now = new Date();

    const result = await db.execute(
      sql`SELECT COUNT(*) as total,
          COUNT(CASE WHEN expires_at > ${now} THEN 1 END) as active
          FROM route_analysis_cache`
    );

    return res.json({
      total: Number((result.rows[0] as any)?.total ?? 0),
      active: Number((result.rows[0] as any)?.active ?? 0),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
