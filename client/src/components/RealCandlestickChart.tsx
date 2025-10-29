import React, { useMemo } from "react";
import { CandleData } from "@/services/coingeckoService";

interface RealCandlestickChartProps {
  data: CandleData[];
  height?: number;
  showMA7?: boolean;
  showMA25?: boolean;
  ma7Data?: number[];
  ma25Data?: number[];
}

export function RealCandlestickChart({
  data,
  height = 400,
  showMA7 = true,
  showMA25 = true,
  ma7Data = [],
  ma25Data = [],
}: RealCandlestickChartProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const { minPrice, maxPrice, priceRange } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;

    data.forEach((candle) => {
      min = Math.min(min, candle.low);
      max = Math.max(max, candle.high);
    });

    if (ma7Data.length > 0) {
      ma7Data.forEach((price) => {
        if (price > 0) {
          min = Math.min(min, price);
          max = Math.max(max, price);
        }
      });
    }

    if (ma25Data.length > 0) {
      ma25Data.forEach((price) => {
        if (price > 0) {
          min = Math.min(min, price);
          max = Math.max(max, price);
        }
      });
    }

    const range = max - min;
    const padding = range * 0.1;

    return {
      minPrice: min - padding,
      maxPrice: max + padding,
      priceRange: range + padding * 2,
    };
  }, [data, ma7Data, ma25Data]);

  React.useEffect(() => {
    if (!canvasRef.current || data.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const chartHeight = canvas.height;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartAreaHeight = chartHeight - padding * 2;

    // Clear canvas
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, chartHeight);

    // Draw grid
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;

    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartAreaHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();

      // Price labels
      const price = maxPrice - (priceRange / 5) * i;
      ctx.fillStyle = "#6b7280";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`$${price.toFixed(0)}`, padding - 10, y + 4);
    }

    // Vertical grid lines
    const candleWidth = chartWidth / data.length;
    const spacing = Math.max(1, Math.floor(data.length / 10));

    for (let i = 0; i < data.length; i += spacing) {
      const x = padding + (candleWidth * i + candleWidth / 2);
      ctx.strokeStyle = "#e5e7eb";
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, chartHeight - padding);
      ctx.stroke();

      // Time labels
      const date = new Date(data[i].timestamp);
      const timeStr = date.toLocaleTimeString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      ctx.fillStyle = "#6b7280";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(timeStr, x, chartHeight - padding + 20);
    }

    // Draw candlesticks
    data.forEach((candle, index) => {
      const x = padding + candleWidth * index + candleWidth / 2;
      const bodyWidth = Math.max(candleWidth * 0.6, 2);

      // Calculate Y positions
      const openY =
        padding +
        chartAreaHeight -
        ((candle.open - minPrice) / priceRange) * chartAreaHeight;
      const closeY =
        padding +
        chartAreaHeight -
        ((candle.close - minPrice) / priceRange) * chartAreaHeight;
      const highY =
        padding +
        chartAreaHeight -
        ((candle.high - minPrice) / priceRange) * chartAreaHeight;
      const lowY =
        padding +
        chartAreaHeight -
        ((candle.low - minPrice) / priceRange) * chartAreaHeight;

      const isGreen = candle.close >= candle.open;
      const bodyColor = isGreen ? "#10b981" : "#ef4444";
      const wickColor = isGreen ? "#10b981" : "#ef4444";

      // Draw wick
      ctx.strokeStyle = wickColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Draw body
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.abs(closeY - openY) || 1;

      ctx.fillStyle = bodyColor;
      ctx.fillRect(x - bodyWidth / 2, bodyTop, bodyWidth, bodyHeight);

      // Draw body outline
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(x - bodyWidth / 2, bodyTop, bodyWidth, bodyHeight);
    });

    // Draw MA7
    if (showMA7 && ma7Data.length > 0) {
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2;
      ctx.beginPath();

      ma7Data.forEach((price, index) => {
        if (price > 0) {
          const x = padding + candleWidth * index + candleWidth / 2;
          const y =
            padding +
            chartAreaHeight -
            ((price - minPrice) / priceRange) * chartAreaHeight;

          if (index === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
      });

      ctx.stroke();
    }

    // Draw MA25
    if (showMA25 && ma25Data.length > 0) {
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.beginPath();

      ma25Data.forEach((price, index) => {
        if (price > 0) {
          const x = padding + candleWidth * index + candleWidth / 2;
          const y =
            padding +
            chartAreaHeight -
            ((price - minPrice) / priceRange) * chartAreaHeight;

          if (index === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
      });

      ctx.stroke();
    }

    // Draw legend
    const legendY = 20;
    const legendX = width - 200;

    // Bullish
    ctx.fillStyle = "#10b981";
    ctx.fillRect(legendX, legendY, 12, 12);
    ctx.fillStyle = "#1f2937";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Bullish (Close > Open)", legendX + 16, legendY + 10);

    // Bearish
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(legendX, legendY + 18, 12, 12);
    ctx.fillStyle = "#1f2937";
    ctx.fillText("Bearish (Close < Open)", legendX + 16, legendY + 28);

    // MA7
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(legendX, legendY + 42);
    ctx.lineTo(legendX + 12, legendY + 42);
    ctx.stroke();
    ctx.fillStyle = "#1f2937";
    ctx.fillText("MA7", legendX + 16, legendY + 46);

    // MA25
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(legendX, legendY + 60);
    ctx.lineTo(legendX + 12, legendY + 60);
    ctx.stroke();
    ctx.fillStyle = "#1f2937";
    ctx.fillText("MA25", legendX + 16, legendY + 64);
  }, [data, minPrice, maxPrice, priceRange, showMA7, showMA25, ma7Data, ma25Data]);

  return (
    <div className="w-full bg-card rounded-lg p-4 border border-border">
      <canvas
        ref={canvasRef}
        width={800}
        height={height}
        className="w-full border border-border rounded"
      />
      <div className="mt-4 text-xs text-muted-foreground">
        <p>7-Day Price Chart (1-hour intervals) with Moving Averages</p>
      </div>
    </div>
  );
}

