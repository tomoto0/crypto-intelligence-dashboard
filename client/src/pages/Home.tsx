import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImprovedCandlestickChart } from "@/components/ImprovedCandlestickChart";
import { TechnicalAnalysisPanel } from "@/components/TechnicalAnalysisPanel";
import { AIAnalysisPanel } from "@/components/AIAnalysisPanel";
import { fetchCryptoData, fetchOHLCData, CryptoData, CandleData } from "@/services/coingeckoService";
import { calculateAllIndicators, generateTradingSignal } from "@/services/technicalIndicators";
import { Loader2, AlertCircle } from "lucide-react";
import { NewsPanel } from "@/components/NewsPanel";
import { ThemeToggle } from "@/components/ThemeToggle";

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

        // Fetch current crypto data
        const cryptoData = await fetchCryptoData(["bitcoin", "ethereum"]);
        const btc = cryptoData.find((c) => c.id === "bitcoin");
        const eth = cryptoData.find((c) => c.id === "ethereum");

        if (btc) setBtcData(btc);
        if (eth) setEthData(eth);

        // Fetch historical data
        const [btcHistory, ethHistory] = await Promise.all([
          fetchOHLCData("bitcoin", 7),
          fetchOHLCData("ethereum", 7),
        ]);

        setBtcCandles(btcHistory);
        setEthCandles(ethHistory);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
        console.error("Error loading data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    // Refresh data every 5 minutes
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {APP_LOGO && <img src={APP_LOGO} alt="Logo" className="w-8 h-8" />}
              <h1 className="text-2xl font-bold">{APP_TITLE}</h1>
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
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-800">{error}</span>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-2">Loading market data...</span>
          </div>
        ) : (
          <>
            {/* Crypto Tabs */}
            <Tabs value={activeCrypto} onValueChange={(v) => setActiveCrypto(v as "bitcoin" | "ethereum")} className="mb-8">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="bitcoin">Bitcoin (BTC)</TabsTrigger>
                <TabsTrigger value="ethereum">Ethereum (ETH)</TabsTrigger>
              </TabsList>

              {/* Bitcoin Tab */}
              <TabsContent value="bitcoin" className="space-y-6">
                {btcData && (
                  <>
                    {/* Price Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Current Price</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold">${btcData.currentPrice.toFixed(2)}</div>
                          <div className={`text-sm mt-2 ${btcData.priceChange24h >= 0 ? "text-green-600" : "text-red-600"}`}>
                            {btcData.priceChange24h >= 0 ? "↑" : "↓"} {Math.abs(btcData.priceChangePercent24h).toFixed(2)}% (24h)
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Market Cap</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold">${(btcData.marketCap / 1e9).toFixed(1)}B</div>
                          <div className="text-sm text-muted-foreground mt-2">Rank: #{btcData.marketCapRank}</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">24h Volume</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold">${(btcData.totalVolume / 1e9).toFixed(1)}B</div>
                          <div className="text-sm text-muted-foreground mt-2">Trading Activity</div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Chart */}
                    {btcCandles.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle>7-Day Price Chart (1h intervals)</CardTitle>
                          <CardDescription>Bitcoin price movement with moving averages</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ImprovedCandlestickChart
                            data={btcCandles}
                            height={400}
                            showMA7={true}
                            showMA25={true}
                            ma7Data={ma7Data}
                            ma25Data={ma25Data}
                          />
                        </CardContent>
                      </Card>
                    )}

                    {/* Analysis Sections */}
                    {indicators && tradingSignal && (
                      <>
                        <AIAnalysisPanel
                          cryptoName="Bitcoin"
                          currentPrice={btcData.currentPrice}
                          priceChange24h={btcData.priceChangePercent24h}
                          signal={tradingSignal.signal}
                          signalStrength={tradingSignal.strength}
                          analysis={tradingSignal.reason}
                        />
                        <TechnicalAnalysisPanel
                          indicators={indicators}
                          signal={tradingSignal.signal}
                          signalStrength={tradingSignal.strength}
                        />
                      </>
                    )}
                  </>
                )}
              </TabsContent>

              {/* Ethereum Tab */}
              <TabsContent value="ethereum" className="space-y-6">
                {ethData && (
                  <>
                    {/* Price Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Current Price</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold">${ethData.currentPrice.toFixed(2)}</div>
                          <div className={`text-sm mt-2 ${ethData.priceChange24h >= 0 ? "text-green-600" : "text-red-600"}`}>
                            {ethData.priceChange24h >= 0 ? "↑" : "↓"} {Math.abs(ethData.priceChangePercent24h).toFixed(2)}% (24h)
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Market Cap</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold">${(ethData.marketCap / 1e9).toFixed(1)}B</div>
                          <div className="text-sm text-muted-foreground mt-2">Rank: #{ethData.marketCapRank}</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">24h Volume</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold">${(ethData.totalVolume / 1e9).toFixed(1)}B</div>
                          <div className="text-sm text-muted-foreground mt-2">Trading Activity</div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Chart */}
                    {ethCandles.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle>7-Day Price Chart (1h intervals)</CardTitle>
                          <CardDescription>Ethereum price movement with moving averages</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ImprovedCandlestickChart
                            data={ethCandles}
                            height={400}
                            showMA7={true}
                            showMA25={true}
                            ma7Data={ma7Data}
                            ma25Data={ma25Data}
                          />
                        </CardContent>
                      </Card>
                    )}

                    {/* Analysis Sections */}
                    {indicators && tradingSignal && (
                      <>
                        <AIAnalysisPanel
                          cryptoName="Ethereum"
                          currentPrice={ethData.currentPrice}
                          priceChange24h={ethData.priceChangePercent24h}
                          signal={tradingSignal.signal}
                          signalStrength={tradingSignal.strength}
                          analysis={tradingSignal.reason}
                        />
                        <TechnicalAnalysisPanel
                          indicators={indicators}
                          signal={tradingSignal.signal}
                          signalStrength={tradingSignal.strength}
                        />
                      </>
                    )}
                  </>
                )}
              </TabsContent>
            </Tabs>

            {/* News Section */}
            <div className="mt-12 pt-8 border-t border-border">
              <h2 className="text-2xl font-bold mb-6">Market News & Updates</h2>
              <NewsPanel cryptoName={activeCrypto === "bitcoin" ? "Bitcoin" : "Ethereum"} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
