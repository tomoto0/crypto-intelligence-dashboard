import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CandleChart } from "@/components/CandleChart";
import { TechnicalAnalysisPanel } from "@/components/TechnicalAnalysisPanel";
import { AIAnalysisPanel } from "@/components/AIAnalysisPanel";
import { NewsPanel } from "@/components/NewsPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { fetchCryptoData, fetchOHLCData, CryptoData, CandleData } from "@/services/coingeckoService";
import { calculateAllIndicators, generateTradingSignal } from "@/services/technicalIndicators";
import { Loader2, AlertCircle, TrendingUp, DollarSign, BarChart3 } from "lucide-react";

export default function Home() {
  const [btcData, setBtcData] = useState<CryptoData | null>(null);
  const [ethData, setEthData] = useState<CryptoData | null>(null);
  const [btcCandles, setBtcCandles] = useState<CandleData[]>([]);
  const [ethCandles, setEthCandles] = useState<CandleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCrypto, setActiveCrypto] = useState<"bitcoin" | "ethereum">("bitcoin");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch current crypto data with timeout
        try {
          const cryptoData = await Promise.race([
            fetchCryptoData(["bitcoin", "ethereum"]),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error("API timeout")), 8000)
            ),
          ]) as CryptoData[];
          const btc = cryptoData.find((c) => c.id === "bitcoin");
          const eth = cryptoData.find((c) => c.id === "ethereum");

          if (btc) setBtcData(btc);
          if (eth) setEthData(eth);
        } catch (apiErr) {
          console.warn("Failed to fetch current data:", apiErr);
          // Use fallback data
          setBtcData({
            id: "bitcoin",
            symbol: "BTC",
            name: "Bitcoin",
            currentPrice: 108000,
            priceChange24h: -4000,
            priceChangePercent24h: -3.6,
            marketCap: 2.15e12,
            marketCapRank: 1,
            totalVolume: 81e9,
            high24h: 112000,
            low24h: 107000,
            circulatingSupply: 21e6,
            totalSupply: 21e6,
          });
          setEthData({
            id: "ethereum",
            symbol: "ETH",
            name: "Ethereum",
            currentPrice: 3500,
            priceChange24h: -150,
            priceChangePercent24h: -4.1,
            marketCap: 420e9,
            marketCapRank: 2,
            totalVolume: 20e9,
            high24h: 3650,
            low24h: 3450,
            circulatingSupply: 120e6,
            totalSupply: 120e6,
          });
        }

        // Fetch historical data with timeout
        try {
          const [btcHistory, ethHistory] = await Promise.race([
            Promise.all([
              fetchOHLCData("bitcoin", 7),
              fetchOHLCData("ethereum", 7),
            ]),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error("API timeout")), 10000)
            ),
          ]) as [CandleData[], CandleData[]];

          setBtcCandles(btcHistory);
          setEthCandles(ethHistory);
        } catch (histErr) {
          console.warn("Failed to fetch historical data:", histErr);
          // Historical data will use mock data from fetchOHLCData fallback
          const btcHistory = await fetchOHLCData("bitcoin", 7);
          const ethHistory = await fetchOHLCData("ethereum", 7);
          setBtcCandles(btcHistory);
          setEthCandles(ethHistory);
        }
      } catch (err) {
        console.error("Error loading data:", err);
        setError("Unable to load market data. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const currentCrypto = activeCrypto === "bitcoin" ? btcData : ethData;
  const currentCandles = activeCrypto === "bitcoin" ? btcCandles : ethCandles;

  const closePrices = currentCandles.map((c) => c.close);
  const indicators = closePrices.length > 0 ? calculateAllIndicators(closePrices) : null;
  const tradingSignal = indicators ? generateTradingSignal(indicators) : null;

  // Calculate moving averages for chart
  const ma7Data = currentCandles.map((_, index) => {
    const prices = closePrices.slice(Math.max(0, index - 6), index + 1);
    return prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
  });

  const ma25Data = currentCandles.map((_, index) => {
    const prices = closePrices.slice(Math.max(0, index - 24), index + 1);
    return prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
  });

  const cryptoName = activeCrypto === "bitcoin" ? "Bitcoin" : "Ethereum";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {APP_LOGO && <img src={APP_LOGO} alt="Logo" className="w-8 h-8" />}
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{APP_TITLE}</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">Real-time Market Intelligence</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="outline">Sign In</Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
            <CardContent className="pt-6 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              <span className="text-red-800 dark:text-red-300">{error}</span>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400" />
            <span className="ml-3 text-lg text-slate-600 dark:text-slate-400">Loading market data...</span>
          </div>
        ) : (
          <>
            {/* Crypto Tabs */}
            <Tabs
              value={activeCrypto}
              onValueChange={(v) => setActiveCrypto(v as "bitcoin" | "ethereum")}
              className="mb-8"
            >
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="bitcoin" className="text-base">
                  ₿ Bitcoin (BTC)
                </TabsTrigger>
                <TabsTrigger value="ethereum" className="text-base">
                  Ξ Ethereum (ETH)
                </TabsTrigger>
              </TabsList>

              {/* Bitcoin Tab */}
              <TabsContent value="bitcoin" className="space-y-6">
                {btcData && (
                  <>
                    {/* Price Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                              Current Price
                            </CardTitle>
                            <DollarSign className="w-4 h-4 text-blue-600" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-4xl font-bold text-slate-900 dark:text-white">
                            ${btcData.currentPrice.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                          </div>
                          <p className={`text-sm mt-2 ${btcData.priceChangePercent24h >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                            {btcData.priceChangePercent24h >= 0 ? "↑" : "↓"} {Math.abs(btcData.priceChangePercent24h).toFixed(2)}% (24h)
                          </p>
                        </CardContent>
                      </Card>

                      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                              Market Cap
                            </CardTitle>
                            <TrendingUp className="w-4 h-4 text-purple-600" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-slate-900 dark:text-white">
                            ${(btcData.marketCap / 1e12).toFixed(2)}T
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Rank: #{btcData.marketCapRank}</p>
                        </CardContent>
                      </Card>

                      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                              24h Volume
                            </CardTitle>
                            <BarChart3 className="w-4 h-4 text-orange-600" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-slate-900 dark:text-white">
                            ${(btcData.totalVolume / 1e9).toFixed(1)}B
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Trading Activity</p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Chart */}
                    {btcCandles.length > 0 && (
                      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                        <CardHeader>
                          <CardTitle>7-Day Price Chart (1h intervals)</CardTitle>
                          <CardDescription>Bitcoin price movement with moving averages</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <CandleChart
                            data={btcCandles}
                            height={400}
                            ma7Data={ma7Data}
                            ma25Data={ma25Data}
                          />
                        </CardContent>
                      </Card>
                    )}

                    {/* AI Analysis */}
                    {tradingSignal && (
                      <AIAnalysisPanel
                        cryptoName="Bitcoin"
                        signal={tradingSignal.signal}
                        signalStrength={tradingSignal.strength}
                        analysis={tradingSignal.reason}
                        currentPrice={btcData.currentPrice}
                        priceChange24h={btcData.priceChangePercent24h}
                      />
                    )}

                    {/* Technical Analysis */}
                    {indicators && tradingSignal && (
                      <TechnicalAnalysisPanel 
                        indicators={indicators} 
                        signal={tradingSignal.signal}
                        signalStrength={tradingSignal.strength}
                      />
                    )}
                  </>
                )}
              </TabsContent>

              {/* Ethereum Tab */}
              <TabsContent value="ethereum" className="space-y-6">
                {ethData && (
                  <>
                    {/* Price Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                              Current Price
                            </CardTitle>
                            <DollarSign className="w-4 h-4 text-blue-600" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-4xl font-bold text-slate-900 dark:text-white">
                            ${ethData.currentPrice.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                          </div>
                          <p className={`text-sm mt-2 ${ethData.priceChangePercent24h >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                            {ethData.priceChangePercent24h >= 0 ? "↑" : "↓"} {Math.abs(ethData.priceChangePercent24h).toFixed(2)}% (24h)
                          </p>
                        </CardContent>
                      </Card>

                      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                              Market Cap
                            </CardTitle>
                            <TrendingUp className="w-4 h-4 text-purple-600" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-slate-900 dark:text-white">
                            ${(ethData.marketCap / 1e9).toFixed(1)}B
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Rank: #{ethData.marketCapRank}</p>
                        </CardContent>
                      </Card>

                      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                              24h Volume
                            </CardTitle>
                            <BarChart3 className="w-4 h-4 text-orange-600" />
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-slate-900 dark:text-white">
                            ${(ethData.totalVolume / 1e9).toFixed(1)}B
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Trading Activity</p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Chart */}
                    {ethCandles.length > 0 && (
                      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                        <CardHeader>
                          <CardTitle>7-Day Price Chart (1h intervals)</CardTitle>
                          <CardDescription>Ethereum price movement with moving averages</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <CandleChart
                            data={ethCandles}
                            height={400}
                            ma7Data={ma7Data}
                            ma25Data={ma25Data}
                          />
                        </CardContent>
                      </Card>
                    )}

                    {/* AI Analysis */}
                    {tradingSignal && (
                      <AIAnalysisPanel
                        cryptoName="Ethereum"
                        signal={tradingSignal.signal}
                        signalStrength={tradingSignal.strength}
                        analysis={tradingSignal.reason}
                        currentPrice={ethData.currentPrice}
                        priceChange24h={ethData.priceChangePercent24h}
                      />
                    )}

                    {/* Technical Analysis */}
                    {indicators && tradingSignal && (
                      <TechnicalAnalysisPanel 
                        indicators={indicators} 
                        signal={tradingSignal.signal}
                        signalStrength={tradingSignal.strength}
                      />
                    )}
                  </>
                )}
              </TabsContent>
            </Tabs>

            {/* News Section */}
            <NewsPanel cryptoName={cryptoName} />
          </>
        )}
      </main>
    </div>
  );
}

