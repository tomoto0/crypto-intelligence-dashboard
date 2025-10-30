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
    if (data.length === 0) {
      return { minPrice: 0, maxPrice: 100, priceRange: 100 };
    }

    let min = Infinity;
    let max = -Infinity;

    // Find min/max from candles
    data.forEach((candle) => {
      if (candle.low > 0) min = Math.min(min, candle.low);
      if (candle.high > 0) max = Math.max(max, candle.high);
    });

    // Find min/max from moving averages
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

    if (min === Infinity || max === -Infinity) {
      return { minPrice: 0, maxPrice: 100, priceRange: 100 };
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
    const paddingLeft = 60;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 60;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartAreaHeight = chartHeight - paddingTop - paddingBottom;

    // Clear canvas with white background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, chartHeight);

    // Draw grid lines and price labels
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#6b7280";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "right";

    for (let i = 0; i <= 5; i++) {
      const y = paddingTop + (chartAreaHeight / 5) * i;
      
      // Grid line
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y);
      ctx.lineTo(width - paddingRight, y);
      ctx.stroke();

      // Price label
      const price = maxPrice - (priceRange / 5) * i;
      ctx.fillText(`$${price.toFixed(0)}`, paddingLeft - 10, y + 4);
    }

    // Draw candlesticks
    const candleWidth = chartWidth / data.length;
    const wickWidth = Math.max(1, candleWidth * 0.3);

    data.forEach((candle, index) => {
      if (candle.open <= 0 || candle.close <= 0 || candle.high <= 0 || candle.low <= 0) {
        return;
      }

      const x = paddingLeft + candleWidth * index + candleWidth / 2;

      // Calculate Y positions
      const openY =
        paddingTop +
        chartAreaHeight -
        ((candle.open - minPrice) / priceRange) * chartAreaHeight;
      const closeY =
        paddingTop +
        chartAreaHeight -
        ((candle.close - minPrice) / priceRange) * chartAreaHeight;
      const highY =
        paddingTop +
        chartAreaHeight -
        ((candle.high - minPrice) / priceRange) * chartAreaHeight;
      const lowY =
        paddingTop +
        chartAreaHeight -
        ((candle.low - minPrice) / priceRange) * chartAreaHeight;

      const isGreen = candle.close >= candle.open;
      const bodyColor = isGreen ? "#10b981" : "#ef4444";
      const wickColor = isGreen ? "#10b981" : "#ef4444";

      // Draw wick (high-low line)
      ctx.strokeStyle = wickColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Draw body (open-close rectangle)
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.abs(closeY - openY) || 2;
      const bodyLeft = x - wickWidth / 2;

      ctx.fillStyle = bodyColor;
      ctx.fillRect(bodyLeft, bodyTop, wickWidth, bodyHeight);

      // Draw body outline
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(bodyLeft, bodyTop, wickWidth, bodyHeight);
    });

    // Draw MA7 line
    if (showMA7 && ma7Data.length > 0) {
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2;
      ctx.beginPath();

      let firstPoint = true;
      ma7Data.forEach((price, index) => {
        if (price > 0) {
          const x = paddingLeft + candleWidth * index + candleWidth / 2;
          const y =
            paddingTop +
            chartAreaHeight -
            ((price - minPrice) / priceRange) * chartAreaHeight;

          if (firstPoint) {
            ctx.moveTo(x, y);
            firstPoint = false;
          } else {
            ctx.lineTo(x, y);
          }
        }
      });

      ctx.stroke();
    }

    // Draw MA25 line
    if (showMA25 && ma25Data.length > 0) {
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.beginPath();

      let firstPoint = true;
      ma25Data.forEach((price, index) => {
        if (price > 0) {
          const x = paddingLeft + candleWidth * index + candleWidth / 2;
          const y =
            paddingTop +
            chartAreaHeight -
            ((price - minPrice) / priceRange) * chartAreaHeight;

          if (firstPoint) {
            ctx.moveTo(x, y);
            firstPoint = false;
          } else {
            ctx.lineTo(x, y);
          }
        }
      });

      ctx.stroke();
    }

    // Draw time labels
    ctx.fillStyle = "#6b7280";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";

    const spacing = Math.max(1, Math.floor(data.length / 8));
    for (let i = 0; i < data.length; i += spacing) {
      const x = paddingLeft + candleWidth * i + candleWidth / 2;
      const date = new Date(data[i].timestamp);
      const timeStr = date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      ctx.fillText(timeStr, x, chartHeight - paddingBottom + 20);
    }

    // Draw legend
    const legendY = 15;
    const legendX = width - 200;

    ctx.font = "12px sans-serif";
    ctx.textAlign = "left";

    // Bullish
    ctx.fillStyle = "#10b981";
    ctx.fillRect(legendX, legendY, 12, 12);
    ctx.fillStyle = "#1f2937";
    ctx.fillText("Bullish", legendX + 16, legendY + 10);

    // Bearish
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(legendX + 80, legendY, 12, 12);
    ctx.fillStyle = "#1f2937";
    ctx.fillText("Bearish", legendX + 96, legendY + 10);

    // MA7
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(legendX, legendY + 28);
    ctx.lineTo(legendX + 12, legendY + 28);
    ctx.stroke();
    ctx.fillStyle = "#1f2937";
    ctx.fillText("MA7", legendX + 16, legendY + 32);

    // MA25
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(legendX + 80, legendY + 28);
    ctx.lineTo(legendX + 92, legendY + 28);
    ctx.stroke();
    ctx.fillStyle = "#1f2937";
    ctx.fillText("MA25", legendX + 96, legendY + 32);
  }, [data, minPrice, maxPrice, priceRange, showMA7, showMA25, ma7Data, ma25Data]);

  return (
    <div className="w-full bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
      <canvas
        ref={canvasRef}
        width={800}
        height={height}
        className="w-full border border-slate-200 dark:border-slate-700 rounded bg-white"
      />
      <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        <p>7-Day Price Chart (1-hour intervals) with Moving Averages</p>
      </div>
    </div>
  );
}

