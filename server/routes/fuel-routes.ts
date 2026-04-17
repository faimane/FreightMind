import express from 'express';
import axios from 'axios';

const router = express.Router();

interface FuelPriceData {
  us_diesel_per_gallon: number;
  eu_diesel_per_liter: number;
  uk_diesel_per_liter: number;
  au_diesel_per_liter: number;
  last_updated: string;
  source: 'EIA' | 'fallback';
}

interface FuelCacheEntry {
  data: FuelPriceData;
  expiresAt: number;
}

const FALLBACK_PRICES: FuelPriceData = {
  us_diesel_per_gallon: 5.40,
  eu_diesel_per_liter: 1.65,
  uk_diesel_per_liter: 1.55,
  au_diesel_per_liter: 2.10,
  last_updated: new Date().toISOString(),
  source: 'fallback'
};

const CACHE_DURATION_MS = 6 * 60 * 60 * 1000; // 6 hours
let fuelPriceCache: FuelCacheEntry | null = null;

async function fetchEIADieselPrice(): Promise<number | null> {
  const apiKey = process.env.EIA_API_KEY;
  if (!apiKey) return null;

  try {
    const url = 'https://api.eia.gov/v2/petroleum/pri/gnd/data/';
    const response = await axios.get(url, {
      params: {
        api_key: apiKey,
        'data[]': 'value',
        'facets[series][]': 'EMD_EPD2D_PTE_NUS_DPG',
        frequency: 'weekly',
        'sort[0][column]': 'period',
        'sort[0][direction]': 'desc',
        offset: 0,
        length: 1
      },
      timeout: 8000
    });

    const data = response.data;
    const records = data?.response?.data;
    if (records && records.length > 0 && records[0].value != null) {
      const price = parseFloat(records[0].value);
      if (!isNaN(price) && price > 0) return price;
    }
    return null;
  } catch (err: any) {
    console.warn('[FuelPrices] EIA API fetch failed:', err?.message || err);
    return null;
  }
}

async function getFuelPrices(): Promise<FuelPriceData> {
  const now = Date.now();
  if (fuelPriceCache && now < fuelPriceCache.expiresAt) {
    return fuelPriceCache.data;
  }

  const usPrice = await fetchEIADieselPrice();

  const result: FuelPriceData = {
    us_diesel_per_gallon: usPrice ?? FALLBACK_PRICES.us_diesel_per_gallon,
    eu_diesel_per_liter: FALLBACK_PRICES.eu_diesel_per_liter,
    uk_diesel_per_liter: FALLBACK_PRICES.uk_diesel_per_liter,
    au_diesel_per_liter: FALLBACK_PRICES.au_diesel_per_liter,
    last_updated: new Date().toISOString(),
    source: usPrice != null ? 'EIA' : 'fallback'
  };

  fuelPriceCache = { data: result, expiresAt: now + CACHE_DURATION_MS };
  return result;
}

router.get('/', async (_req, res) => {
  try {
    const prices = await getFuelPrices();
    res.json(prices);
  } catch (err: any) {
    console.error('[FuelPrices] Unexpected error:', err?.message || err);
    res.json({ ...FALLBACK_PRICES, last_updated: new Date().toISOString() });
  }
});

export default router;
