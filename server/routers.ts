import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";

const COINGECKO_API_BASE = "https://api.coingecko.com/api/v3";

// Simple in-memory cache for API responses
const apiCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

function getCachedData(key: string): any | null {
  const cached = apiCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) {
    return cached.data;
  }
  apiCache.delete(key);
  return null;
}

function setCachedData(key: string, data: any): void {
  apiCache.set(key, { data, timestamp: Date.now() });
}

// Helper function to get time ago string
function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
  return date.toLocaleDateString();
}

// Default crypto news when API fails
function getDefaultCryptoNews(cryptoName: string) {
  return [
    {
      id: "1",
      title: `${cryptoName} Market Analysis: Key Trends and Insights`,
      description: "Analyzing the latest market movements and technical indicators for cryptocurrency trading.",
      source: "CryptoNews",
      url: "https://www.coindesk.com",
      timestamp: "2 hours ago",
      image: undefined,
    },
    {
      id: "2",
      title: "Regulatory Updates Impact Cryptocurrency Markets",
      description: "New regulatory developments provide clarity for institutional cryptocurrency investments.",
      source: "Blockchain Today",
      url: "https://www.blockchain.com",
      timestamp: "4 hours ago",
      image: undefined,
    },
    {
      id: "3",
      title: "Security Best Practices for Crypto Investors",
      description: "Essential security measures to protect your cryptocurrency assets and investments.",
      source: "CryptoExchange News",
      url: "https://www.kraken.com",
      timestamp: "6 hours ago",
      image: undefined,
    },
  ];
}

// Generate mock crypto data
function generateMockCryptoData() {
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

// Generate mock candles
function generateMockCandles(days: number, basePrice: number = 108000) {
  const candles = [];
  const now = Date.now();
  let currentPrice = basePrice;

  for (let i = 0; i < days * 24; i++) {
    const timestamp = now - (days * 24 - i) * 3600000;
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

// Helper to fetch news from CoinGecko
async function fetchCoinGeckoNews() {
  try {
    const url = `https://api.coingecko.com/api/v3/news?category=general&filter=english&page=1`;
    
    const response = await fetch(url, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      console.warn(`CoinGecko news API error: ${response.status}`);
      return null;
    }

    const responseData = await response.json();
    
    // CoinGecko API returns { data: [...] } structure
    const newsArray = responseData.data || responseData;
    
    if (!Array.isArray(newsArray) || newsArray.length === 0) {
      console.warn("CoinGecko news API returned empty data");
      return null;
    }

    // Filter and map news articles
    return newsArray.slice(0, 6).map((article: any, index: number) => {
      let timestamp = new Date();
      if (article.crawled_at) {
        timestamp = new Date(article.crawled_at * 1000);
      } else if (article.published_at) {
        timestamp = new Date(article.published_at);
      } else if (article.updated_at) {
        timestamp = new Date(article.updated_at);
      }

      return {
        id: `news-${article.id || index}`,
        title: article.title || "Untitled",
        description: article.description || article.summary || "",
        source: article.news_site || article.source || "Crypto News",
        url: article.url || "#",
        timestamp: getTimeAgo(timestamp),
        image: article.thumb_2x || article.image?.thumb || article.image_url || undefined,
      };
    });
  } catch (error) {
    console.error("Error fetching CoinGecko news:", error);
    return null;
  }
}

// Helper to fetch OHLC from market_chart endpoint
async function fetchMarketChartOHLC(cryptoId: string, days: number) {
  try {
    const cacheKey = `market-chart-${cryptoId}-${days}`;
    const cached = getCachedData(cacheKey);
    if (cached) {
      console.log(`Using cached market_chart data for ${cryptoId}`);
      return cached;
    }

    const params = new URLSearchParams({
      vs_currency: "usd",
      days: days.toString(),
    });

    const url = `${COINGECKO_API_BASE}/coins/${cryptoId}/market_chart?${params}`;
    const response = await fetch(url, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0",
      },
    });

    if (!response.ok) {
      console.warn(`CoinGecko market_chart API error: ${response.status}. Using mock data.`);
      return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
    }

    const data = await response.json();
    const prices = data.prices || [];

    if (!prices || prices.length === 0) {
      return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
    }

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
    const candles = Array.from(candleMap.entries())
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

    if (candles.length < 24) {
      return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
    }

    setCachedData(cacheKey, candles);
    return candles;
  } catch (error) {
    console.error("Error fetching market_chart OHLC data:", error);
    return generateMockCandles(days, cryptoId === "ethereum" ? 3500 : 108000);
  }
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Crypto data API routes
  crypto: router({
    getCryptoData: publicProcedure
      .input(z.object({
        ids: z.array(z.string()).default(["bitcoin", "ethereum"]),
      }))
      .query(async ({ input }) => {
        try {
          const cacheKey = `crypto-data-${input.ids.join(",")}`;
          const cached = getCachedData(cacheKey);
          if (cached) {
            console.log("Using cached crypto data");
            return cached;
          }

          const params = new URLSearchParams({
            ids: input.ids.join(","),
            vs_currency: "usd",
            order: "market_cap_desc",
            per_page: "250",
            sparkline: "false",
            locale: "en",
          });

          const url = `${COINGECKO_API_BASE}/coins/markets?${params}`;
          const response = await fetch(url, {
            headers: {
              "Accept": "application/json",
              "User-Agent": "Mozilla/5.0",
            },
          });

          if (!response.ok) {
            console.warn(`CoinGecko API error: ${response.status}. Using mock data.`);
            return generateMockCryptoData();
          }

          const data = await response.json();
          if (!Array.isArray(data) || data.length === 0) {
            return generateMockCryptoData();
          }

          const result = data.map((item: any) => ({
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
          
          setCachedData(cacheKey, result);
          return result;
        } catch (error) {
          console.error("Error fetching crypto data:", error);
          return generateMockCryptoData();
        }
      }),

    getOHLCData: publicProcedure
      .input(z.object({
        cryptoId: z.string().default("bitcoin"),
        days: z.number().default(7),
      }))
      .query(async ({ input }) => {
        try {
          const cacheKey = `ohlc-${input.cryptoId}-${input.days}`;
          const cached = getCachedData(cacheKey);
          if (cached) {
            console.log(`Using cached OHLC data for ${input.cryptoId}`);
            return cached;
          }

          // Use CoinGecko OHLC endpoint for actual candle data
          const params = new URLSearchParams({
            vs_currency: "usd",
            days: input.days.toString(),
          });

          const url = `${COINGECKO_API_BASE}/coins/${input.cryptoId}/ohlc?${params}`;
          const response = await fetch(url, {
            headers: {
              "Accept": "application/json",
              "User-Agent": "Mozilla/5.0",
            },
          });

          if (!response.ok) {
            console.warn(`CoinGecko OHLC API error: ${response.status}. Retrying with market_chart...`);
            // Fallback to market_chart endpoint
            return await fetchMarketChartOHLC(input.cryptoId, input.days);
          }

          const data = await response.json();
          
          if (!Array.isArray(data) || data.length === 0) {
            return await fetchMarketChartOHLC(input.cryptoId, input.days);
          }

          // OHLC endpoint returns: [timestamp, open, high, low, close]
          const result = data.map((candle: any[]) => ({
            timestamp: candle[0],
            open: Math.round(candle[1] * 100) / 100,
            high: Math.round(candle[2] * 100) / 100,
            low: Math.round(candle[3] * 100) / 100,
            close: Math.round(candle[4] * 100) / 100,
            volume: 0,
          }));
          
          setCachedData(cacheKey, result);
          return result;
        } catch (error) {
          console.error("Error fetching OHLC data:", error);
          return await fetchMarketChartOHLC(input.cryptoId, input.days);
        }
      }),
  }),

  // News API routes
  news: router({
    getLatestNews: publicProcedure
      .input(z.object({
        cryptoName: z.string().default("Bitcoin"),
      }))
      .query(async ({ input }) => {
        try {
          const cacheKey = `news-${input.cryptoName}`;
          const cached = getCachedData(cacheKey);
          if (cached) {
            console.log(`Using cached news data for ${input.cryptoName}`);
            return cached;
          }

          // Try CoinGecko news API
          let newsArticles = await fetchCoinGeckoNews();
          
          if (!newsArticles || newsArticles.length === 0) {
            console.warn("CoinGecko news API failed, using default news");
            newsArticles = getDefaultCryptoNews(input.cryptoName);
          }

          setCachedData(cacheKey, newsArticles);
          return newsArticles;
        } catch (error) {
          console.error("Error fetching news:", error);
          return getDefaultCryptoNews(input.cryptoName);
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
