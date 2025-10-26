import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TechnicalIndicators } from "@/services/technicalIndicators";
import { TrendingUp, TrendingDown } from "lucide-react";

interface TechnicalAnalysisPanelProps {
  indicators: TechnicalIndicators;
  signal: "BUY" | "SELL" | "HOLD";
  signalStrength: number;
}

export function TechnicalAnalysisPanel({
  indicators,
  signal,
  signalStrength,
}: TechnicalAnalysisPanelProps) {
  const getSignalColor = (sig: string) => {
    switch (sig) {
      case "BUY":
        return "text-green-600 bg-green-50 border-green-200";
      case "SELL":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
    }
  };

  const getRSIStatus = (rsi: number) => {
    if (rsi > 70) return { status: "Overbought", color: "text-red-600" };
    if (rsi < 30) return { status: "Oversold", color: "text-green-600" };
    return { status: "Neutral", color: "text-gray-600" };
  };

  const rsiStatus = getRSIStatus(indicators.rsi);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Trading Signal */}
      <Card className={`border-2 ${getSignalColor(signal)}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {signal === "BUY" ? (
              <TrendingUp className="w-5 h-5 text-green-600" />
            ) : (
              <TrendingDown className="w-5 h-5 text-red-600" />
            )}
            Trading Signal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="text-3xl font-bold">{signal}</div>
            <div className="text-sm text-muted-foreground">
              Signal Strength: {signalStrength}/3
            </div>
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`h-2 flex-1 rounded ${
                    i < signalStrength
                      ? signal === "BUY"
                        ? "bg-green-600"
                        : "bg-red-600"
                      : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* RSI */}
      <Card>
        <CardHeader>
          <CardTitle>RSI (14)</CardTitle>
          <CardDescription>Relative Strength Index</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="text-3xl font-bold">{indicators.rsi.toFixed(2)}</div>
            <div className={`text-sm font-medium ${rsiStatus.color}`}>
              {rsiStatus.status}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  indicators.rsi > 70
                    ? "bg-red-600"
                    : indicators.rsi < 30
                      ? "bg-green-600"
                      : "bg-yellow-600"
                }`}
                style={{ width: `${indicators.rsi}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* MACD */}
      <Card>
        <CardHeader>
          <CardTitle>MACD</CardTitle>
          <CardDescription>Moving Average Convergence Divergence</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="text-muted-foreground">Line</div>
                <div className="font-mono font-bold">
                  {indicators.macd.line.toFixed(4)}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Signal</div>
                <div className="font-mono font-bold">
                  {indicators.macd.signal.toFixed(4)}
                </div>
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-sm">Histogram</div>
              <div
                className={`text-lg font-bold ${
                  indicators.macd.histogram > 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {indicators.macd.histogram.toFixed(4)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Moving Averages */}
      <Card>
        <CardHeader>
          <CardTitle>Moving Averages</CardTitle>
          <CardDescription>MA7 vs MA25</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="text-muted-foreground text-sm">MA7</div>
                <div className="font-mono font-bold">
                  ${indicators.ma7.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground text-sm">MA25</div>
                <div className="font-mono font-bold">
                  ${indicators.ma25.toFixed(2)}
                </div>
              </div>
            </div>
            <div className="text-sm">
              {indicators.ma7 > indicators.ma25 ? (
                <span className="text-green-600 font-medium">
                  ↑ Bullish (MA7 &gt; MA25)
                </span>
              ) : (
                <span className="text-red-600 font-medium">
                  ↓ Bearish (MA7 &lt; MA25)
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bollinger Bands */}
      <Card>
        <CardHeader>
          <CardTitle>Bollinger Bands</CardTitle>
          <CardDescription>20-period, 2 std dev</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div>
                <div className="text-muted-foreground">Upper</div>
                <div className="font-mono font-bold">
                  ${indicators.bollingerBands.upper.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Middle</div>
                <div className="font-mono font-bold">
                  ${indicators.bollingerBands.middle.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Lower</div>
                <div className="font-mono font-bold">
                  ${indicators.bollingerBands.lower.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Volatility */}
      <Card>
        <CardHeader>
          <CardTitle>Volatility</CardTitle>
          <CardDescription>20-period Standard Deviation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="text-3xl font-bold">
              ${indicators.volatility.toFixed(2)}
            </div>
            <div className="text-sm text-muted-foreground">
              {indicators.volatility > 50
                ? "High volatility - Higher risk"
                : indicators.volatility > 20
                  ? "Moderate volatility"
                  : "Low volatility - Lower risk"}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

