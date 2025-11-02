import React, { useEffect, useRef } from "react";
import { CandleData } from "@/services/coingeckoService";

interface CandleChartProps {
  data: CandleData[];
  height?: number;
}

export function CandleChart({ data, height = 400 }: CandleChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas resolution
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Styling
    const padding = { top: 30, right: 30, bottom: 60, left: 60 };
    const chartWidth = rect.width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Calculate price range
    const allPrices = data.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);
    const priceRange = maxPrice - minPrice;
    const padding_price = priceRange * 0.05;

    // Calculate moving averages
    const calculateMA = (prices: number[], period: number): number[] => {
      const ma: number[] = [];
      for (let i = 0; i < prices.length; i++) {
        if (i < period - 1) {
          ma.push(0);
        } else {
          const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
          ma.push(sum / period);
        }
      }
      return ma;
    };

    const closePrices = data.map(d => d.close);
    const ma7 = calculateMA(closePrices, 7);
    const ma25 = calculateMA(closePrices, 25);

    // Helper functions
    const priceToY = (price: number): number => {
      return (
        padding.top +
        chartHeight -
        ((price - (minPrice - padding_price)) / (priceRange + padding_price * 2)) *
          chartHeight
      );
    };

    const indexToX = (index: number): number => {
      return padding.left + (index / (data.length - 1)) * chartWidth;
    };

    // Clear canvas
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, height);

    // Draw grid
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;

    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(rect.width - padding.right, y);
      ctx.stroke();

      // Y-axis labels
      const price =
        maxPrice - ((priceRange + padding_price * 2) / 5) * i;
      ctx.fillStyle = "#6b7280";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`$${price.toFixed(0)}`, padding.left - 10, y + 4);
    }

    // Vertical grid lines
    const gridInterval = Math.max(1, Math.floor(data.length / 8));
    for (let i = 0; i < data.length; i += gridInterval) {
      const x = indexToX(i);
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      // X-axis labels (date only)
      const date = new Date(data[i].timestamp);
      const dateStr = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      ctx.fillStyle = "#6b7280";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "center";
      ctx.save();
      ctx.translate(x, height - padding.bottom + 20);
      ctx.rotate(-Math.PI / 4);
      ctx.fillText(dateStr, 0, 0);
      ctx.restore();
    }

    // Draw candlesticks
    const candleWidth = Math.max(2, Math.min(8, chartWidth / data.length / 1.5));
    for (let i = 0; i < data.length; i++) {
      const candle = data[i];
      const x = indexToX(i);
      const openY = priceToY(candle.open);
      const closeY = priceToY(candle.close);
      const highY = priceToY(candle.high);
      const lowY = priceToY(candle.low);

      const isGreen = candle.close >= candle.open;
      const color = isGreen ? "#10b981" : "#ef4444";

      // Draw wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Draw body
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.abs(closeY - openY) || 1;
      ctx.fillStyle = color;
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
    }

    // Draw MA7
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    let firstMA7 = true;
    for (let i = 0; i < ma7.length; i++) {
      if (ma7[i] > 0) {
        const x = indexToX(i);
        const y = priceToY(ma7[i]);
        if (firstMA7) {
          ctx.moveTo(x, y);
          firstMA7 = false;
        } else {
          ctx.lineTo(x, y);
        }
      }
    }
    ctx.stroke();

    // Draw MA25
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    let firstMA25 = true;
    for (let i = 0; i < ma25.length; i++) {
      if (ma25[i] > 0) {
        const x = indexToX(i);
        const y = priceToY(ma25[i]);
        if (firstMA25) {
          ctx.moveTo(x, y);
          firstMA25 = false;
        } else {
          ctx.lineTo(x, y);
        }
      }
    }
    ctx.stroke();

    // Draw axes
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, height - padding.bottom);
    ctx.lineTo(rect.width - padding.right, height - padding.bottom);
    ctx.stroke();

    // Draw axis labels
    ctx.fillStyle = "#000000";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Date", rect.width / 2, height - 5);

    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillText("Price (USD)", 0, 0);
    ctx.restore();
  }, [data, height]);

  return (
    <div className="w-full bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
      <canvas
        ref={canvasRef}
        className="w-full h-full border border-slate-200 dark:border-slate-700 rounded"
        style={{ display: "block" }}
      />
      <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        <p>7-Day Price Chart (1-hour intervals) with Moving Averages</p>
        <div className="flex gap-4 mt-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span>Bullish (Close &gt; Open)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span>Bearish (Close &lt; Open)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-0.5 h-4 bg-blue-500"></div>
            <span>MA7</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-0.5 h-4 bg-orange-500"></div>
            <span>MA25</span>
          </div>
        </div>
      </div>
    </div>
  );
}

