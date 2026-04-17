import express from 'express';
import axios from 'axios';
import * as XLSX from 'xlsx';

const router = express.Router();

interface FuelPriceData {
  us_diesel_per_gallon: number;
  eu_diesel_per_liter: number;
  uk_diesel_per_liter: number;
  au_diesel_per_liter: number;
  last_updated: string;
  source: 'live' | 'partial' | 'fallback';
  sources_detail?: {
    us: string;
    eu: string;
    uk: string;
    au: string;
  };
}

interface FuelCacheEntry {
  data: FuelPriceData;
  expiresAt: number;
}

const FALLBACK_PRICES = {
  us_diesel_per_gallon: 5.40,
  eu_diesel_per_liter: 1.65,
  uk_diesel_per_liter: 1.55,
  au_diesel_per_liter: 2.10,
};

const CACHE_DURATION_MS = 6 * 60 * 60 * 1000;
let fuelPriceCache: FuelCacheEntry | null = null;

const USER_AGENT = 'Mozilla/5.0 (compatible; FreightMind/1.0; +https://freightmind.app)';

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

async function fetchEUDieselPrice(): Promise<number | null> {
  try {
    const pageResponse = await axios.get(
      'https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en',
      { timeout: 12000, headers: { 'User-Agent': USER_AGENT } }
    );
    const pageHtml: string = pageResponse.data;

    const xlsxMatch = pageHtml.match(
      /href="((?:https:\/\/energy\.ec\.europa\.eu)?\/document\/download\/[a-f0-9-]+_en[^"]*(?:with%20Taxes|with_Taxes|prices_with)[^"]*\.xlsx)"/i
    ) || pageHtml.match(
      /href="((?:https:\/\/energy\.ec\.europa\.eu)?\/document\/download\/[a-f0-9-]+_en[^"]*\.xlsx)"/i
    );
    if (!xlsxMatch) {
      console.warn('[FuelPrices] EU: XLSX URL not found on Oil Bulletin page');
      return null;
    }

    const rawUrl = xlsxMatch[1];
    const xlsxUrl = rawUrl.startsWith('http')
      ? rawUrl
      : `https://energy.ec.europa.eu${rawUrl}`;
    const xlsxResponse = await axios.get(xlsxUrl, {
      responseType: 'arraybuffer',
      timeout: 15000,
      headers: { 'User-Agent': USER_AGENT }
    });

    const workbook = XLSX.read(Buffer.from(xlsxResponse.data), { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null });

    let headerRowIdx = -1;
    let dieselColIdx = -1;
    let countryColIdx = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!row) continue;
      for (let j = 0; j < row.length; j++) {
        const cell = String(row[j] ?? '').toLowerCase();
        if (cell.includes('diesel') || cell.includes('gas oil')) {
          headerRowIdx = i;
          dieselColIdx = j;
          break;
        }
      }
      if (headerRowIdx >= 0) break;
    }

    if (headerRowIdx < 0 || dieselColIdx < 0) {
      console.warn('[FuelPrices] EU: Could not find diesel column in Oil Bulletin XLSX');
      return null;
    }

    const isEUAggregateRow = (cell: string): boolean => {
      const c = cell.toLowerCase().trim();
      return (
        c.includes('eur27') ||
        c.includes('eu-27') ||
        c.includes('european union') ||
        c === 'eu'
      );
    };

    for (let i = headerRowIdx + 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row) continue;
      const countryCell = String(row[countryColIdx] ?? '').trim();
      if (!isEUAggregateRow(countryCell)) continue;
      {
        const rawPrice = row[dieselColIdx];
        if (rawPrice == null) continue;
        const price = typeof rawPrice === 'number' ? rawPrice : parseFloat(String(rawPrice));
        if (!isNaN(price) && price > 0) {
          const eurPerLiter = price > 10 ? price / 1000 : price;
          if (eurPerLiter > 0.5 && eurPerLiter < 5) {
            console.log(`[FuelPrices] EU diesel: €${eurPerLiter.toFixed(4)}/L (raw: ${rawPrice})`);
            return eurPerLiter;
          }
        }
      }
    }

    console.warn('[FuelPrices] EU: Could not find EU average row in Oil Bulletin XLSX');
    return null;
  } catch (err: any) {
    console.warn('[FuelPrices] EU Oil Bulletin fetch failed:', err?.message || err);
    return null;
  }
}

async function fetchUKDieselPrice(): Promise<number | null> {
  try {
    const pageResponse = await axios.get(
      'https://www.gov.uk/government/statistics/weekly-road-fuel-prices',
      { timeout: 12000, headers: { 'User-Agent': USER_AGENT } }
    );
    const pageHtml: string = pageResponse.data;

    const csvMatch = pageHtml.match(
      /href="(https:\/\/assets\.publishing\.service\.gov\.uk\/media\/[a-f0-9]+\/[^"]+\.csv)"/i
    );
    if (!csvMatch) {
      console.warn('[FuelPrices] UK: CSV URL not found on GOV.UK page');
      return null;
    }

    const csvUrl = csvMatch[1];
    const csvResponse = await axios.get(csvUrl, {
      timeout: 12000,
      headers: { 'User-Agent': USER_AGENT }
    });
    const csvText: string = csvResponse.data;

    const lines = csvText
      .split('\n')
      .map((l: string) => l.trim())
      .filter((l: string) => l.length > 0);

    let headerIdx = -1;
    let dieselColIdx = -1;

    for (let i = 0; i < lines.length; i++) {
      const lower = lines[i].toLowerCase();
      if (lower.includes('date') && (lower.includes('diesel') || lower.includes('ulsd'))) {
        headerIdx = i;
        const cols = lines[i].split(',');
        for (let j = 0; j < cols.length; j++) {
          const col = cols[j].toLowerCase();
          if (col.includes('ulsd') || (col.includes('diesel') && col.includes('pump'))) {
            dieselColIdx = j;
            break;
          }
        }
        break;
      }
    }

    if (headerIdx < 0 || dieselColIdx < 0) {
      console.warn('[FuelPrices] UK: Could not parse CSV header');
      return null;
    }

    for (let i = lines.length - 1; i > headerIdx; i--) {
      const cols = lines[i].split(',');
      if (cols.length <= dieselColIdx) continue;
      const rawPrice = cols[dieselColIdx].trim();
      const pencePerLitre = parseFloat(rawPrice);
      if (!isNaN(pencePerLitre) && pencePerLitre > 50 && pencePerLitre < 300) {
        const gbpPerLitre = pencePerLitre / 100;
        console.log(`[FuelPrices] UK diesel: £${gbpPerLitre.toFixed(4)}/L (${pencePerLitre}p/L)`);
        return gbpPerLitre;
      }
    }

    console.warn('[FuelPrices] UK: No valid diesel price found in CSV');
    return null;
  } catch (err: any) {
    console.warn('[FuelPrices] UK GOV fuel price fetch failed:', err?.message || err);
    return null;
  }
}

async function fetchAUDieselPrice(): Promise<number | null> {
  try {
    const response = await axios.get(
      'https://www.globalpetrolprices.com/Australia/diesel_prices/',
      {
        timeout: 12000,
        headers: {
          'User-Agent': USER_AGENT,
          'Accept': 'text/html,application/xhtml+xml',
        }
      }
    );
    const html: string = response.data;

    const latestUpdateMatch = html.match(
      /AUD\s*([0-9]+(?:\.[0-9]+)?)\s*per\s*liter\s*or\s*USD/i
    );
    if (latestUpdateMatch) {
      const price = parseFloat(latestUpdateMatch[1]);
      if (!isNaN(price) && price > 0.5 && price < 10) {
        console.log(`[FuelPrices] AU diesel: AUD ${price.toFixed(4)}/L (current price)`);
        return price;
      }
    }

    const audMatches = html.match(
      /AUD\s*([0-9]+(?:\.[0-9]+)?)\s*per\s*liter/gi
    );
    if (audMatches && audMatches.length > 0) {
      for (const match of audMatches) {
        const numMatch = match.match(/([0-9]+(?:\.[0-9]+)?)/);
        if (!numMatch) continue;
        const price = parseFloat(numMatch[1]);
        if (!isNaN(price) && price > 0.5 && price < 10) {
          console.log(`[FuelPrices] AU diesel: AUD ${price.toFixed(4)}/L (fallback pattern)`);
          return price;
        }
      }
    }

    console.warn('[FuelPrices] AU: Could not extract price from GlobalPetrolPrices page');
    return null;
  } catch (err: any) {
    console.warn('[FuelPrices] AU GlobalPetrolPrices fetch failed:', err?.message || err);
    return null;
  }
}

async function getFuelPrices(): Promise<FuelPriceData> {
  const now = Date.now();
  if (fuelPriceCache && now < fuelPriceCache.expiresAt) {
    return fuelPriceCache.data;
  }

  const [usPrice, euPrice, ukPrice, auPrice] = await Promise.allSettled([
    fetchEIADieselPrice(),
    fetchEUDieselPrice(),
    fetchUKDieselPrice(),
    fetchAUDieselPrice(),
  ]);

  const us = usPrice.status === 'fulfilled' ? usPrice.value : null;
  const eu = euPrice.status === 'fulfilled' ? euPrice.value : null;
  const uk = ukPrice.status === 'fulfilled' ? ukPrice.value : null;
  const au = auPrice.status === 'fulfilled' ? auPrice.value : null;

  const liveCount = [us, eu, uk, au].filter(v => v !== null).length;
  const source: 'live' | 'partial' | 'fallback' =
    liveCount === 4 ? 'live' : liveCount > 0 ? 'partial' : 'fallback';

  const result: FuelPriceData = {
    us_diesel_per_gallon: us ?? FALLBACK_PRICES.us_diesel_per_gallon,
    eu_diesel_per_liter: eu ?? FALLBACK_PRICES.eu_diesel_per_liter,
    uk_diesel_per_liter: uk ?? FALLBACK_PRICES.uk_diesel_per_liter,
    au_diesel_per_liter: au ?? FALLBACK_PRICES.au_diesel_per_liter,
    last_updated: new Date().toISOString(),
    source,
    sources_detail: {
      us: us !== null ? 'EIA API' : 'fallback',
      eu: eu !== null ? 'EU Oil Bulletin' : 'fallback',
      uk: uk !== null ? 'UK GOV DESNZ' : 'fallback',
      au: au !== null ? 'GlobalPetrolPrices' : 'fallback',
    },
  };

  fuelPriceCache = { data: result, expiresAt: now + CACHE_DURATION_MS };
  console.log(`[FuelPrices] Updated: US=${result.us_diesel_per_gallon}, EU=${result.eu_diesel_per_liter}, UK=${result.uk_diesel_per_liter}, AU=${result.au_diesel_per_liter} (source: ${source})`);
  return result;
}

router.get('/', async (_req, res) => {
  try {
    const prices = await getFuelPrices();
    res.json(prices);
  } catch (err: any) {
    console.error('[FuelPrices] Unexpected error:', err?.message || err);
    res.json({
      ...FALLBACK_PRICES,
      last_updated: new Date().toISOString(),
      source: 'fallback',
    });
  }
});

export default router;
