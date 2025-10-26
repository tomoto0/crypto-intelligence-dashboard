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
 * Fetch historical price data for the past 7 days (1-hour intervals)
 * Note: CoinGecko free tier returns daily data, so we'll fetch 7 days of data
 */
export async function fetchHistoricalData(
  cryptoId: string = "bitcoin",
  days: number = 7
): Promise<CandleData[]> {
  try {
    const params = new URLSearchParams({
      vs_currency: "usd",
      days: days.toString(),
      interval: "hourly",
    });

    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/${cryptoId}/market_chart?${params}`
    );
    if (!response.ok) throw new Error("Failed to fetch historical data");

    const data = await response.json();
    const prices = data.prices || [];
    const volumes = data.total_volumes || [];

    // Convert to candlestick format (simplified - using price as OHLC)
    // For a more accurate implementation, you'd need to aggregate intraday data
    const candles: CandleData[] = prices.map((price: any[], index: number) => {
      const timestamp = price[0];
      const priceValue = price[1];
      const volume = volumes[index]?.[1] || 0;

      return {
        timestamp,
        open: priceValue,
        high: priceValue,
        low: priceValue,
        close: priceValue,
        volume,
      };
    });

    return candles;
  } catch (error) {
    console.error("Error fetching historical data:", error);
    throw error;
  }
}

/**
 * Fetch OHLC data from CoinGecko (available for pro users)
 * For free tier, we'll use market_chart data
 */
export async function fetchOHLCData(
  cryptoId: string = "bitcoin",
  days: number = 7
): Promise<CandleData[]> {
  try {
    // CoinGecko free API doesn't provide true OHLC data
    // We'll fetch market_chart and create synthetic OHLC candles
    const params = new URLSearchParams({
      vs_currency: "usd",
      days: days.toString(),
    });

    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/${cryptoId}/market_chart?${params}`
    );
    if (!response.ok) throw new Error("Failed to fetch OHLC data");

    const data = await response.json();
    const prices = data.prices || [];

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
          volume: 0, // Volume data not available in free tier
        };
      });

    return candles;
  } catch (error) {
    console.error("Error fetching OHLC data:", error);
    throw error;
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

