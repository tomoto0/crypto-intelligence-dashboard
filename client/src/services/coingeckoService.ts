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
 * Helper function to fetch with timeout and error handling
 */
async function fetchWithTimeout(url: string, timeout: number = 10000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      mode: "cors",
      cache: "no-cache",
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error("Fetch error:", error);
    throw error;
  }
}

/**
 * Generate realistic mock cryptocurrency data for testing/fallback
 */
function generateMockCryptoData(): CryptoData[] {
  return [
    {
      id: "bitcoin",
      symbol: "BTC",
      name: "Bitcoin",
      currentPrice: 110397,
      priceChange24h: 3947,
      priceChangePercent24h: 3.71,
      marketCap: 2.2e12,
      marketCapRank: 1,
      totalVolume: 4.08e10,
      high24h: 111500,
      low24h: 106500,
      circulatingSupply: 21e6,
      totalSupply: 21e6,
    },
    {
      id: "ethereum",
      symbol: "ETH",
      name: "Ethereum",
      currentPrice: 3859.38,
      priceChange24h: -145.62,
      priceChangePercent24h: -3.64,
      marketCap: 4.65e11,
      marketCapRank: 2,
      totalVolume: 2.07e10,
      high24h: 3950,
      low24h: 3750,
      circulatingSupply: 1.2e8,
      totalSupply: 1.2e8,
    },
  ];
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

    const url = `${COINGECKO_API_BASE}/coins/markets?${params}`;
    console.log("Fetching crypto data from:", url);

    try {
      const response = await fetchWithTimeout(url, 10000);
      
      if (!response.ok) {
        console.warn(`API Error: ${response.status} ${response.statusText}. Using mock data.`);
        return generateMockCryptoData();
      }

      const data = await response.json();
      console.log("Received crypto data:", data.length, "items");

      if (!Array.isArray(data) || data.length === 0) {
        console.warn("No crypto data received from API, using mock data");
        return generateMockCryptoData();
      }

      return data.map((item: any) => ({
        id: item.id,
        symbol: item.symbol.toUpperCase(),
        name: item.name,
        currentPrice: item.current_price || 0,
        priceChange24h: item.price_change_24h || 0,
        priceChangePercent24h: item.price_change_percentage_24h || 0,
        marketCap: item.market_cap || 0,
        marketCapRank: item.market_cap_rank || 0,
        totalVolume: item.total_volume || 0,
        high24h: item.high_24h || 0,
        low24h: item.low_24h || 0,
        circulatingSupply: item.circulating_supply || 0,
        totalSupply: item.total_supply || 0,
      }));
    } catch (fetchError) {
      console.error("Network error fetching crypto data:", fetchError);
      console.log("Returning mock data as fallback");
      return generateMockCryptoData();
    }
  } catch (error) {
    console.error("Error in fetchCryptoData:", error);
    return generateMockCryptoData();
  }
}

/**
 * Generate realistic mock candlestick data for testing/fallback
 */
function generateMockCandles(days: number, basePrice: number = 108000): CandleData[] {
  const candles: CandleData[] = [];
  const now = Date.now();
  let currentPrice = basePrice;

  for (let i = 0; i < days * 24; i++) {
    const timestamp = now - (days * 24 - i) * 3600000;
    
    // Generate realistic OHLC data
    const volatility = (Math.random() - 0.5) * 800;
    const open = currentPrice + volatility;
    
    const closeChange = (Math.random() - 0.5) * 1000;
    const close = open + closeChange;
    
    const high = Math.max(open, close) + Math.abs(Math.random() * 500);
    const low = Math.min(open, close) - Math.abs(Math.random() * 500);

    candles.push({
      timestamp,
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume: Math.random() * 1000000000,
    });

    currentPrice = close;
  }

  return candles;
}

/**
 * Fetch OHLC data from CoinGecko using market_chart endpoint
 * Falls back to mock data if API fails
 */
export async function fetchOHLCData(
  cryptoId: string = "bitcoin",
  days: number = 7
): Promise<CandleData[]> {
  try {
    // Try to fetch from market_chart endpoint (no authentication required)
    const params = new URLSearchParams({
      vs_currency: "usd",
      days: days.toString(),
    });

    const url = `${COINGECKO_API_BASE}/coins/${cryptoId}/market_chart?${params}`;
    console.log("Fetching OHLC data from:", url);

    try {
      const response = await fetchWithTimeout(url, 15000);

      // If response is not ok, log error and use mock data
      if (!response.ok) {
        console.warn(`API Error: ${response.status} ${response.statusText}. Using mock data.`);
        return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
      }

      const data = await response.json();
      const prices = data.prices || [];

      if (!prices || prices.length === 0) {
        console.warn("No price data received from API, using mock data");
        return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
      }

      console.log(`Received ${prices.length} price points from CoinGecko`);

      // Group prices into hourly candles
      const candleMap = new Map<number, number[]>();

      prices.forEach((price: any[]) => {
        const timestamp = price[0];
        const priceValue = price[1];
        
        // Round to nearest hour
        const hourTimestamp = Math.floor(timestamp / 3600000) * 3600000;

        if (!candleMap.has(hourTimestamp)) {
          candleMap.set(hourTimestamp, []);
        }
        candleMap.get(hourTimestamp)!.push(priceValue);
      });

      // Convert to candles
      const candles: CandleData[] = Array.from(candleMap.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([timestamp, priceList]) => {
          const open = priceList[0];
          const close = priceList[priceList.length - 1];
          const high = Math.max(...priceList);
          const low = Math.min(...priceList);

          return {
            timestamp,
            open: Math.round(open * 100) / 100,
            high: Math.round(high * 100) / 100,
            low: Math.round(low * 100) / 100,
            close: Math.round(close * 100) / 100,
            volume: 0,
          };
        });

      console.log(`Generated ${candles.length} candles from CoinGecko data`);
      
      // If we got too few candles, use mock data
      if (candles.length < 24) {
        console.warn(`Only ${candles.length} candles generated, using mock data`);
        return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
      }

      return candles;
    } catch (fetchError) {
      console.error("Network error fetching OHLC data:", fetchError);
      console.log("Returning mock data as fallback");
      return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
    }
  } catch (error) {
    console.error("Error in fetchOHLCData:", error);
    return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
  }
}

/**
 * Fetch global market data
 */
export async function fetchGlobalData(): Promise<any> {
  try {
    const url = `${COINGECKO_API_BASE}/global`;
    console.log("Fetching global data from:", url);

    try {
      const response = await fetchWithTimeout(url, 10000);
      
      if (!response.ok) {
        throw new Error("Failed to fetch global data");
      }

      const data = await response.json();
      return data.data;
    } catch (fetchError) {
      console.error("Network error fetching global data:", fetchError);
      throw fetchError;
    }
  } catch (error) {
    console.error("Error in fetchGlobalData:", error);
    throw error;
  }
}

