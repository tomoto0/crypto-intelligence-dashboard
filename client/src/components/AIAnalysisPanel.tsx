import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, AlertCircle, CheckCircle, TrendingUp } from "lucide-react";

interface AIAnalysisPanelProps {
  cryptoName: string;
  currentPrice: number;
  priceChange24h: number;
  signal: "BUY" | "SELL" | "HOLD";
  signalStrength: number;
  analysis: string;
}

export function AIAnalysisPanel({
  cryptoName,
  currentPrice,
  priceChange24h,
  signal,
  signalStrength,
  analysis,
}: AIAnalysisPanelProps) {
  const getSignalIcon = (sig: string) => {
    switch (sig) {
      case "BUY":
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case "SELL":
        return <AlertCircle className="w-6 h-6 text-red-600" />;
      default:
        return <TrendingUp className="w-6 h-6 text-yellow-600" />;
    }
  };

  const getSignalBgColor = (sig: string) => {
    switch (sig) {
      case "BUY":
        return "bg-green-50 border-green-200";
      case "SELL":
        return "bg-red-50 border-red-200";
      default:
        return "bg-yellow-50 border-yellow-200";
    }
  };

  const generateAIInsight = (): string => {
    const insights = [
      `${cryptoName} is currently trading at $${currentPrice.toFixed(2)}. `,
      priceChange24h > 0
        ? `The 24-hour price change shows a positive momentum of +${priceChange24h.toFixed(2)}%. `
        : `The 24-hour price change shows a decline of ${priceChange24h.toFixed(2)}%. `,
      signal === "BUY"
        ? `Based on technical analysis, this is an optimal entry point. The convergence of multiple bullish indicators suggests strong upward potential.`
        : signal === "SELL"
          ? `Technical indicators suggest caution. Consider taking profits or waiting for better entry points.`
          : `The market is in consolidation. Wait for clearer signals before making trading decisions.`,
    ];

    return insights.join("");
  };

  return (
    <div className="space-y-4">
      {/* Main AI Analysis Card */}
      <Card className={`border-2 ${getSignalBgColor(signal)}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <CardTitle>AI Analysis</CardTitle>
            </div>
            {getSignalIcon(signal)}
          </div>
          <CardDescription>
            Powered by advanced technical analysis and machine learning
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Price Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-muted-foreground">Current Price</div>
              <div className="text-2xl font-bold">${currentPrice.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">24h Change</div>
              <div
                className={`text-2xl font-bold ${
                  priceChange24h >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {priceChange24h >= 0 ? "+" : ""}
                {priceChange24h.toFixed(2)}%
              </div>
            </div>
          </div>

          {/* Signal Strength */}
          <div>
            <div className="text-sm font-medium mb-2">Signal Confidence</div>
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`h-3 flex-1 rounded ${
                    i < signalStrength
                      ? signal === "BUY"
                        ? "bg-green-600"
                        : signal === "SELL"
                          ? "bg-red-600"
                          : "bg-yellow-600"
                      : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {signalStrength === 3
                ? "Strong signal"
                : signalStrength === 2
                  ? "Moderate signal"
                  : "Weak signal"}
            </div>
          </div>

          {/* AI Insight */}
          <div className="bg-background rounded p-3 border border-border">
            <p className="text-sm text-foreground leading-relaxed">
              {generateAIInsight()}
            </p>
          </div>

          {/* Recommendations */}
          <div className="space-y-2">
            <div className="text-sm font-medium">Recommendations</div>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {signal === "BUY" && (
                <>
                  <li>✓ Consider accumulating on dips</li>
                  <li>✓ Set stop loss below recent support</li>
                  <li>✓ Target resistance levels for profit taking</li>
                </>
              )}
              {signal === "SELL" && (
                <>
                  <li>✗ Consider reducing positions</li>
                  <li>✗ Watch for breakdown of support levels</li>
                  <li>✗ Wait for reversal signals before buying</li>
                </>
              )}
              {signal === "HOLD" && (
                <>
                  <li>○ Monitor key support and resistance</li>
                  <li>○ Wait for clearer directional signals</li>
                  <li>○ Keep position size manageable</li>
                </>
              )}
            </ul>
          </div>

          {/* Risk Warning */}
          <div className="bg-yellow-50 border border-yellow-200 rounded p-2 text-xs text-yellow-800">
            <strong>Disclaimer:</strong> This analysis is for informational purposes only.
            Always conduct your own research and consult with a financial advisor before
            making trading decisions.
          </div>
        </CardContent>
      </Card>

      {/* Market Conditions Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Market Conditions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Trend</div>
              <div className="font-semibold">
                {signal === "BUY" ? "Bullish ↑" : signal === "SELL" ? "Bearish ↓" : "Neutral →"}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Momentum</div>
              <div className="font-semibold">
                {priceChange24h > 2 ? "Strong" : priceChange24h > 0 ? "Positive" : "Negative"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

