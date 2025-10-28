/**
 * CoinGecko API Service
 * Fetches cryptocurrency market data and historical price data
 */

const COINGECKO_API_BASE = "https://api.coingecko.com/api/v3";

export interface CandleData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  priceChangePercent24h: number;
  marketCap: number;
  marketCapRank: number;
  totalVolume: number;
  high24h: number;
  low24h: number;
  circulatingSupply: number;
  totalSupply: number;
}

/**
 * Fetch current cryptocurrency data
 */
export async function fetchCryptoData(
  cryptoIds: string[] = ["bitcoin", "ethereum"]
): Promise<CryptoData[]> {
  try {
    const params = new URLSearchParams({
      ids: cryptoIds.join(","),
      vs_currency: "usd",
      order: "market_cap_desc",
      per_page: "250",
      sparkline: "false",
      locale: "en",
    });

    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/markets?${params}`
    );
    if (!response.ok) throw new Error("Failed to fetch crypto data");

    const data = await response.json();
    return data.map((item: any) => ({
      id: item.id,
      symbol: item.symbol.toUpperCase(),
      name: item.name,
      currentPrice: item.current_price,
      priceChange24h: item.price_change_24h,
      priceChangePercent24h: item.price_change_percentage_24h,
      marketCap: item.market_cap,
      marketCapRank: item.market_cap_rank,
      totalVolume: item.total_volume,
      high24h: item.high_24h,
      low24h: item.low_24h,
      circulatingSupply: item.circulating_supply,
      totalSupply: item.total_supply,
    }));
  } catch (error) {
    console.error("Error fetching crypto data:", error);
    throw error;
  }
}

/**
 * Generate mock candlestick data for testing/fallback
 */
function generateMockCandles(days: number, basePrice: number = 115000): CandleData[] {
  const candles: CandleData[] = [];
  const now = Date.now();
  let currentPrice = basePrice;

  for (let i = 0; i < days * 24; i++) {
    const timestamp = now - (days * 24 - i) * 3600000;
    const volatility = (Math.random() - 0.5) * 500;
    const open = currentPrice + volatility;
    const close = open + (Math.random() - 0.5) * 800;
    const high = Math.max(open, close) + Math.random() * 400;
    const low = Math.min(open, close) - Math.random() * 400;

    candles.push({
      timestamp,
      open,
      high,
      low,
      close,
      volume: Math.random() * 1e9,
    });

    currentPrice = close;
  }

  return candles;
}

/**
 * Fetch OHLC data from CoinGecko
 * For free tier, we'll use market_chart data and create synthetic OHLC candles
 */
export async function fetchOHLCData(
  cryptoId: string = "bitcoin",
  days: number = 7
): Promise<CandleData[]> {
  try {
    const params = new URLSearchParams({
      vs_currency: "usd",
      days: days.toString(),
    });

    const url = `${COINGECKO_API_BASE}/coins/${cryptoId}/market_chart?${params}`;
    console.log("Fetching OHLC data from:", url);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error(`API Error: ${response.status} ${response.statusText}`);
      throw new Error(`Failed to fetch OHLC data: ${response.status}`);
    }

    const data = await response.json();
    const prices = data.prices || [];

    if (!prices || prices.length === 0) {
      console.warn("No price data received from API, using mock data");
      return generateMockCandles(days);
    }

    console.log(`Received ${prices.length} price points`);

    // Group prices into hourly candles
    const candleMap = new Map<number, number[]>();

    prices.forEach((price: any[]) => {
      const timestamp = price[0];
      const priceValue = price[1];
      const hourTimestamp = Math.floor(timestamp / 3600000) * 3600000;

      if (!candleMap.has(hourTimestamp)) {
        candleMap.set(hourTimestamp, []);
      }
      candleMap.get(hourTimestamp)!.push(priceValue);
    });

    // Convert to candles
    const candles: CandleData[] = Array.from(candleMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([timestamp, prices]) => {
        const open = prices[0];
        const close = prices[prices.length - 1];
        const high = Math.max(...prices);
        const low = Math.min(...prices);

        return {
          timestamp,
          open,
          high,
          low,
          close,
          volume: 0,
        };
      });

    console.log(`Generated ${candles.length} candles`);
    return candles;
  } catch (error) {
    console.error("Error fetching OHLC data:", error);
    console.log("Returning mock data as fallback");
    return generateMockCandles(days);
  }
}

/**
 * Fetch global market data
 */
export async function fetchGlobalData(): Promise<any> {
  try {
    const response = await fetch(`${COINGECKO_API_BASE}/global`);
    if (!response.ok) throw new Error("Failed to fetch global data");

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching global data:", error);
    throw error;
  }
}

