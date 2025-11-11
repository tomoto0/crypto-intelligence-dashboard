import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";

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
      image: "https://via.placeholder.com/300x200?text=Crypto+Analysis",
    },
    {
      id: "2",
      title: "Regulatory Updates Impact Cryptocurrency Markets",
      description: "New regulatory developments provide clarity for institutional cryptocurrency investments.",
      source: "Blockchain Today",
      url: "https://www.blockchain.com",
      timestamp: "4 hours ago",
      image: "https://via.placeholder.com/300x200?text=Regulation",
    },
    {
      id: "3",
      title: "Security Best Practices for Crypto Investors",
      description: "Essential security measures to protect your cryptocurrency assets and investments.",
      source: "CryptoExchange News",
      url: "https://www.kraken.com",
      timestamp: "6 hours ago",
      image: "https://via.placeholder.com/300x200?text=Security",
    },
  ];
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

  // News API routes
  news: router({
    getLatestNews: publicProcedure
      .input(z.object({
        cryptoName: z.string().default("Bitcoin"),
      }))
      .query(async ({ input }) => {
        try {
          // Try to fetch from CoinGecko news endpoint
          const query = input.cryptoName.toLowerCase();
          const coinGeckoUrl = `https://api.coingecko.com/api/v3/news?category=general&filter=english`;
          
          const response = await fetch(coinGeckoUrl, {
            headers: {
              "Accept": "application/json",
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            },
          });

          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
              return data.slice(0, 6).map((article: any, index: number) => ({
                id: `news-${index}`,
                title: article.title,
                description: article.description || "",
                source: article.source || "Crypto News",
                url: article.url || "#",
                timestamp: getTimeAgo(new Date(article.published_at || new Date())),
                image: article.image?.thumb || "https://via.placeholder.com/300x200?text=Crypto+News",
              }));
            }
          }

          // Fallback: Return default news
          return getDefaultCryptoNews(input.cryptoName);
        } catch (error) {
          console.error("Error fetching news:", error);
          return getDefaultCryptoNews(input.cryptoName);
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
