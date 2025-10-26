/**
 * Technical Indicators Calculator
 * Calculates various technical analysis indicators
 */

export interface TechnicalIndicators {
  rsi: number;
  macd: {
    line: number;
    signal: number;
    histogram: number;
  };
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  };
  ma7: number;
  ma25: number;
  volatility: number;
}

/**
 * Calculate RSI (Relative Strength Index)
 */
export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = prices.length - period; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;
  if (avgGain === 0) return 0;

  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  return Math.round(rsi * 100) / 100;
}

/**
 * Calculate Moving Average
 */
export function calculateMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];

  const sum = prices.slice(-period).reduce((a, b) => a + b, 0);
  return Math.round((sum / period) * 100) / 100;
}

/**
 * Calculate EMA (Exponential Moving Average)
 */
export function calculateEMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];

  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * multiplier + ema * (1 - multiplier);
  }

  return Math.round(ema * 100) / 100;
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(
  prices: number[]
): { line: number; signal: number; histogram: number } {
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  const macdLine = ema12 - ema26;

  // Calculate signal line (9-period EMA of MACD)
  const macdValues = [];
  for (let i = 26; i < prices.length; i++) {
    const e12 = calculateEMA(prices.slice(0, i + 1), 12);
    const e26 = calculateEMA(prices.slice(0, i + 1), 26);
    macdValues.push(e12 - e26);
  }

  const signalLine =
    macdValues.length >= 9
      ? calculateEMA(macdValues, 9)
      : calculateEMA(macdValues, Math.min(9, macdValues.length));

  const histogram = macdLine - signalLine;

  return {
    line: Math.round(macdLine * 100) / 100,
    signal: Math.round(signalLine * 100) / 100,
    histogram: Math.round(histogram * 100) / 100,
  };
}

/**
 * Calculate Bollinger Bands
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDev: number = 2
): { upper: number; middle: number; lower: number } {
  if (prices.length < period) {
    const lastPrice = prices[prices.length - 1];
    return {
      upper: lastPrice,
      middle: lastPrice,
      lower: lastPrice,
    };
  }

  const recentPrices = prices.slice(-period);
  const middle =
    recentPrices.reduce((a, b) => a + b, 0) / period;

  const variance =
    recentPrices.reduce((sum, price) => sum + Math.pow(price - middle, 2), 0) /
    period;
  const standardDeviation = Math.sqrt(variance);

  return {
    upper: Math.round((middle + stdDev * standardDeviation) * 100) / 100,
    middle: Math.round(middle * 100) / 100,
    lower: Math.round((middle - stdDev * standardDeviation) * 100) / 100,
  };
}

/**
 * Calculate Volatility (Standard Deviation)
 */
export function calculateVolatility(prices: number[], period: number = 20): number {
  if (prices.length < period) return 0;

  const recentPrices = prices.slice(-period);
  const mean = recentPrices.reduce((a, b) => a + b, 0) / period;
  const variance =
    recentPrices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) /
    period;
  const volatility = Math.sqrt(variance);

  return Math.round(volatility * 100) / 100;
}

/**
 * Calculate all technical indicators
 */
export function calculateAllIndicators(prices: number[]): TechnicalIndicators {
  return {
    rsi: calculateRSI(prices, 14),
    macd: calculateMACD(prices),
    bollingerBands: calculateBollingerBands(prices, 20, 2),
    ma7: calculateMA(prices, 7),
    ma25: calculateMA(prices, 25),
    volatility: calculateVolatility(prices, 20),
  };
}

/**
 * Generate trading signal based on indicators
 */
export function generateTradingSignal(indicators: TechnicalIndicators): {
  signal: "BUY" | "SELL" | "HOLD";
  strength: number;
  reason: string;
} {
  let buySignals = 0;
  let sellSignals = 0;
  let reasons: string[] = [];

  // RSI signals
  if (indicators.rsi < 30) {
    buySignals++;
    reasons.push("RSI oversold");
  } else if (indicators.rsi > 70) {
    sellSignals++;
    reasons.push("RSI overbought");
  }

  // MACD signals
  if (indicators.macd.histogram > 0 && indicators.macd.line > indicators.macd.signal) {
    buySignals++;
    reasons.push("MACD bullish crossover");
  } else if (indicators.macd.histogram < 0 && indicators.macd.line < indicators.macd.signal) {
    sellSignals++;
    reasons.push("MACD bearish crossover");
  }

  // Moving Average signals
  if (indicators.ma7 > indicators.ma25) {
    buySignals++;
    reasons.push("MA7 > MA25 (bullish trend)");
  } else if (indicators.ma7 < indicators.ma25) {
    sellSignals++;
    reasons.push("MA7 < MA25 (bearish trend)");
  }

  const strength = Math.max(buySignals, sellSignals);
  let signal: "BUY" | "SELL" | "HOLD" = "HOLD";

  if (buySignals > sellSignals) {
    signal = "BUY";
  } else if (sellSignals > buySignals) {
    signal = "SELL";
  }

  return {
    signal,
    strength,
    reason: reasons.join(", ") || "No clear signal",
  };
}

