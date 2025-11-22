import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CandleChart } from "@/components/CandleChart";
import { TechnicalAnalysisPanel } from "@/components/TechnicalAnalysisPanel";
import { AIAnalysisPanel } from "@/components/AIAnalysisPanel";
import { NewsPanel } from "@/components/NewsPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { trpc } from "@/lib/trpc";
import { calculateAllIndicators, generateTradingSignal } from "@/services/technicalIndicators";
import { Loader2, AlertCircle, TrendingUp, DollarSign, BarChart3, Bitcoin, Zap } from "lucide-react";

interface CryptoData {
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

interface CandleData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export default function Home() {
  const [btcData, setBtcData] = useState<CryptoData | null>(null);
  const [ethData, setEthData] = useState<CryptoData | null>(null);
  const [btcCandles, setBtcCandles] = useState<CandleData[]>([]);
  const [ethCandles, setEthCandles] = useState<CandleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCrypto, setActiveCrypto] = useState<"bitcoin" | "ethereum">("bitcoin");
  const [chartPeriod, setChartPeriod] = useState<1 | 7 | 30>(7);

  // Fetch crypto data via tRPC
  const { data: cryptoDataList, isLoading: isCryptoLoading } = trpc.crypto.getCryptoData.useQuery(
    { ids: ["bitcoin", "ethereum"] },
    { refetchInterval: 300000 } // Refetch every 5 minutes
  );

  // Fetch OHLC data via tRPC
  const { data: btcCandleData, isLoading: isBtcCandlesLoading } = trpc.crypto.getOHLCData.useQuery(
    { cryptoId: "bitcoin", days: chartPeriod },
    { refetchInterval: 300000 }
  );

  const { data: ethCandleData, isLoading: isEthCandlesLoading } = trpc.crypto.getOHLCData.useQuery(
    { cryptoId: "ethereum", days: chartPeriod },
    { refetchInterval: 300000 }
  );

  // Update state when data arrives
  useEffect(() => {
    if (cryptoDataList && Array.isArray(cryptoDataList)) {
      const btc = cryptoDataList.find((c: any) => c.id === "bitcoin");
      const eth = cryptoDataList.find((c: any) => c.id === "ethereum");
      if (btc) setBtcData(btc);
      if (eth) setEthData(eth);
    }
  }, [cryptoDataList]);

  useEffect(() => {
    if (btcCandleData && Array.isArray(btcCandleData)) {
      setBtcCandles(btcCandleData);
    }
  }, [btcCandleData]);

  useEffect(() => {
    if (ethCandleData && Array.isArray(ethCandleData)) {
      setEthCandles(ethCandleData);
    }
  }, [ethCandleData]);

  // Update loading state
  useEffect(() => {
    setLoading(isCryptoLoading || isBtcCandlesLoading || isEthCandlesLoading);
  }, [isCryptoLoading, isBtcCandlesLoading, isEthCandlesLoading]);

  const currentData = activeCrypto === "bitcoin" ? btcData : ethData;
  const currentCandles = activeCrypto === "bitcoin" ? btcCandles : ethCandles;
  const closePrices = currentCandles.map(c => c.close);
  const indicators = closePrices.length > 0 ? calculateAllIndicators(closePrices) : null;
  const signal = indicators ? generateTradingSignal(indicators) : null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const formatPercent = (percent: number) => {
    return `${percent > 0 ? "+" : ""}${percent.toFixed(2)}%`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Bitcoin className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{APP_TITLE}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Real-time Market Intelligence</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 dark:text-amber-200">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="ml-3 text-slate-600 dark:text-slate-400">Loading market data...</span>
          </div>
        )}

        {!loading && (
          <>
            {/* Price Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {/* Bitcoin Card */}
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Bitcoin className="w-5 h-5" />
                      Bitcoin (BTC)
                    </CardTitle>
                    <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-3xl font-bold text-slate-900 dark:text-white">
                      {btcData ? formatPrice(btcData.currentPrice) : "$--"}
                    </div>
                    <div className={`text-sm font-semibold ${btcData && btcData.priceChangePercent24h >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                      {btcData ? formatPercent(btcData.priceChangePercent24h) : "--"} (24h)
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Market Cap: {btcData ? formatPrice(btcData.marketCap) : "$--"}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Ethereum Card */}
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Zap className="w-5 h-5" />
                      Ethereum (ETH)
                    </CardTitle>
                    <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-3xl font-bold text-slate-900 dark:text-white">
                      {ethData ? formatPrice(ethData.currentPrice) : "$--"}
                    </div>
                    <div className={`text-sm font-semibold ${ethData && ethData.priceChangePercent24h >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                      {ethData ? formatPercent(ethData.priceChangePercent24h) : "--"} (24h)
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Market Cap: {ethData ? formatPrice(ethData.marketCap) : "$--"}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 24h Volume Card */}
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      24h Volume
                    </CardTitle>
                    <DollarSign className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-3xl font-bold text-slate-900 dark:text-white">
                      {currentData ? formatPrice(currentData.totalVolume) : "$--"}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Trading Activity
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {activeCrypto === "bitcoin" ? "Bitcoin" : "Ethereum"} 24h volume
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs for Chart and Analysis */}
            <Tabs value={activeCrypto} onValueChange={(value) => setActiveCrypto(value as "bitcoin" | "ethereum")} className="mb-8">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="bitcoin" className="flex items-center gap-2">
                  <Bitcoin className="w-4 h-4" />
                  Bitcoin
                </TabsTrigger>
                <TabsTrigger value="ethereum" className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Ethereum
                </TabsTrigger>
              </TabsList>

              <TabsContent value="bitcoin" className="space-y-6">
                {/* Chart Period Selector */}
                <div className="flex gap-2 justify-start">
                  <Button
                    variant={chartPeriod === 1 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setChartPeriod(1)}
                    className="px-4"
                  >
                    1D
                  </Button>
                  <Button
                    variant={chartPeriod === 7 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setChartPeriod(7)}
                    className="px-4"
                  >
                    1W
                  </Button>
                  <Button
                    variant={chartPeriod === 30 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setChartPeriod(30)}
                    className="px-4"
                  >
                    1M
                  </Button>
                </div>

                {/* Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>
                      {chartPeriod === 1 ? "1-Day" : chartPeriod === 7 ? "7-Day" : "30-Day"} Price Chart
                    </CardTitle>
                    <CardDescription>
                      {activeCrypto === "bitcoin" ? "Bitcoin" : "Ethereum"} price movement with moving averages
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {btcCandles.length > 0 ? (
                      <CandleChart data={btcCandles} />
                    ) : (
                      <div className="h-96 flex items-center justify-center text-slate-500">
                        Loading chart data...
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* AI Analysis */}
                {signal && indicators && btcData && (
                  <AIAnalysisPanel 
                    cryptoName="Bitcoin"
                    currentPrice={btcData.currentPrice}
                    priceChange24h={btcData.priceChange24h}
                    signal={signal.signal}
                    signalStrength={signal.strength}
                    analysis={signal.reason}
                  />
                )}

                {/* Technical Analysis */}
                {indicators && signal && (
                  <TechnicalAnalysisPanel indicators={indicators} signal={signal.signal} signalStrength={signal.strength} />
                )}
              </TabsContent>

              <TabsContent value="ethereum" className="space-y-6">
                {/* Chart Period Selector */}
                <div className="flex gap-2 justify-start">
                  <Button
                    variant={chartPeriod === 1 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setChartPeriod(1)}
                    className="px-4"
                  >
                    1D
                  </Button>
                  <Button
                    variant={chartPeriod === 7 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setChartPeriod(7)}
                    className="px-4"
                  >
                    1W
                  </Button>
                  <Button
                    variant={chartPeriod === 30 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setChartPeriod(30)}
                    className="px-4"
                  >
                    1M
                  </Button>
                </div>

                {/* Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>
                      {chartPeriod === 1 ? "1-Day" : chartPeriod === 7 ? "7-Day" : "30-Day"} Price Chart
                    </CardTitle>
                    <CardDescription>
                      {activeCrypto === "bitcoin" ? "Bitcoin" : "Ethereum"} price movement with moving averages
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {ethCandles.length > 0 ? (
                      <CandleChart data={ethCandles} />
                    ) : (
                      <div className="h-96 flex items-center justify-center text-slate-500">
                        Loading chart data...
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* AI Analysis */}
                {signal && indicators && ethData && (
                  <AIAnalysisPanel 
                    cryptoName="Ethereum"
                    currentPrice={ethData.currentPrice}
                    priceChange24h={ethData.priceChange24h}
                    signal={signal.signal}
                    signalStrength={signal.strength}
                    analysis={signal.reason}
                  />
                )}

                {/* Technical Analysis */}
                {indicators && signal && (
                  <TechnicalAnalysisPanel indicators={indicators} signal={signal.signal} signalStrength={signal.strength} />
                )}
              </TabsContent>
            </Tabs>

            {/* News Panel */}
            <NewsPanel cryptoName={activeCrypto === "bitcoin" ? "Bitcoin" : "Ethereum"} />
          </>
        )}
      </main>
    </div>
  );
}
