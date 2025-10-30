import React from "react";
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";
import { CandleData } from "@/services/coingeckoService";

interface CandleChartProps {
  data: CandleData[];
  ma7Data?: number[];
  ma25Data?: number[];
  height?: number;
}

interface ChartDataPoint {
  timestamp: number;
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma7: number;
  ma25: number;
}

export function CandleChart({
  data,
  ma7Data = [],
  ma25Data = [],
  height = 400,
}: CandleChartProps) {
  const chartData: ChartDataPoint[] = React.useMemo(() => {
    return data.map((candle, index) => {
      const date = new Date(candle.timestamp);
      const time = date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });

      return {
        timestamp: candle.timestamp,
        time,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
        volume: candle.volume,
        ma7: ma7Data[index] || 0,
        ma25: ma25Data[index] || 0,
      };
    });
  }, [data, ma7Data, ma25Data]);

  const CustomTooltip = (props: any) => {
    const { active, payload } = props;

    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700 rounded shadow-lg">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {data.time}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            O: ${data.open.toFixed(2)}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            H: ${data.high.toFixed(2)}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            L: ${data.low.toFixed(2)}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            C: ${data.close.toFixed(2)}
          </p>
          {data.ma7 > 0 && (
            <p className="text-xs text-blue-600 dark:text-blue-400">
              MA7: ${data.ma7.toFixed(2)}
            </p>
          )}
          {data.ma25 > 0 && (
            <p className="text-xs text-orange-600 dark:text-orange-400">
              MA25: ${data.ma25.toFixed(2)}
            </p>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="w-full bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 60, bottom: 60 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#e5e7eb"
            vertical={true}
          />
          <XAxis
            dataKey="time"
            angle={-45}
            textAnchor="end"
            height={80}
            tick={{ fontSize: 11, fill: "#6b7280" }}
            interval={Math.floor(Math.max(0, chartData.length / 8))}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#6b7280" }}
            label={{ value: "Price (USD)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: "20px" }}
            height={30}
          />

          {/* Candlesticks as reference dots */}
          {chartData.map((point, index) => {
            const isGreen = point.close >= point.open;
            const color = isGreen ? "#10b981" : "#ef4444";

            return (
              <g key={`candle-${index}`}>
                {/* Wick line */}
                <line
                  x1={`${(index / chartData.length) * 100}%`}
                  y1={`${((point.high - Math.min(...chartData.map(d => d.low))) / (Math.max(...chartData.map(d => d.high)) - Math.min(...chartData.map(d => d.low)))) * 100}%`}
                  x2={`${(index / chartData.length) * 100}%`}
                  y2={`${((point.low - Math.min(...chartData.map(d => d.low))) / (Math.max(...chartData.map(d => d.high)) - Math.min(...chartData.map(d => d.low)))) * 100}%`}
                  stroke={color}
                  strokeWidth={1}
                />
              </g>
            );
          })}

          {/* MA7 Line */}
          {ma7Data.length > 0 && (
            <Line
              type="monotone"
              dataKey="ma7"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              name="MA7"
            />
          )}

          {/* MA25 Line */}
          {ma25Data.length > 0 && (
            <Line
              type="monotone"
              dataKey="ma25"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              name="MA25"
            />
          )}

          {/* High-Low Range as area */}
          <Line
            type="monotone"
            dataKey="high"
            stroke="transparent"
            strokeWidth={0}
            dot={false}
            isAnimationActive={false}
            name="High"
          />
          <Line
            type="monotone"
            dataKey="low"
            stroke="transparent"
            strokeWidth={0}
            dot={false}
            isAnimationActive={false}
            name="Low"
          />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        <p>7-Day Price Chart (1-hour intervals) with Moving Averages</p>
        <div className="flex gap-4 mt-2">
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

