import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { CandleData } from "@/services/coingeckoService";

interface CandlestickChartProps {
  data: CandleData[];
  height?: number;
  showMA7?: boolean;
  showMA25?: boolean;
  ma7Data?: number[];
  ma25Data?: number[];
}

interface ChartDataPoint {
  timestamp: number;
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  range: number;
  ma7?: number;
  ma25?: number;
}

export function CandlestickChart({
  data,
  height = 400,
  showMA7 = true,
  showMA25 = true,
  ma7Data = [],
  ma25Data = [],
}: CandlestickChartProps) {
  // Transform data for Recharts
  const chartData: ChartDataPoint[] = data.map((candle, index) => {
    const date = new Date(candle.timestamp);
    const timeStr = date.toLocaleTimeString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    return {
      timestamp: candle.timestamp,
      time: timeStr,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
      volume: candle.volume,
      range: candle.high - candle.low,
      ma7: ma7Data[index],
      ma25: ma25Data[index],
    };
  });

  const CustomCandleShape = (props: any) => {
    const { x, y, width, height: h, payload } = props;

    if (!payload) return null;

    const { open, close, high, low } = payload;
    const yScale = props.yAxis.scale;

    const openY = yScale(open);
    const closeY = yScale(close);
    const highY = yScale(high);
    const lowY = yScale(low);

    const wickX = x + width / 2;
    const bodyWidth = Math.max(width * 0.6, 2);
    const bodyX = x + (width - bodyWidth) / 2;

    const isGreen = close >= open;
    const color = isGreen ? "#10b981" : "#ef4444";

    return (
      <g>
        {/* Wick */}
        <line
          x1={wickX}
          y1={highY}
          x2={wickX}
          y2={lowY}
          stroke={color}
          strokeWidth={1}
        />
        {/* Body */}
        <rect
          x={bodyX}
          y={Math.min(openY, closeY)}
          width={bodyWidth}
          height={Math.abs(closeY - openY) || 1}
          fill={color}
          stroke={color}
          strokeWidth={1}
        />
      </g>
    );
  };

  return (
    <div className="w-full bg-card rounded-lg p-4 border border-border">
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 12 }}
            label={{ value: "Price (USD)", angle: -90, position: "insideLeft" }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 12 }}
            label={{ value: "Volume", angle: 90, position: "insideRight" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1f2937",
              border: "1px solid #374151",
              borderRadius: "8px",
              color: "#f3f4f6",
            }}
            formatter={(value: any) => {
              if (typeof value === "number") {
                return value.toFixed(2);
              }
              return value;
            }}
          />
          <Legend />

          {/* Candlestick bars */}
          <Bar
            yAxisId="left"
            dataKey="close"
            shape={<CustomCandleShape yAxis={{ scale: () => 0 }} />}
            isAnimationActive={false}
          />

          {/* Volume bars */}
          <Bar
            yAxisId="right"
            dataKey="volume"
            fill="#8884d8"
            opacity={0.3}
            name="Volume"
          />

          {/* Moving Averages */}
          {showMA7 && (
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="ma7"
              stroke="#3b82f6"
              dot={false}
              strokeWidth={2}
              name="MA7"
              isAnimationActive={false}
            />
          )}
          {showMA25 && (
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="ma25"
              stroke="#f59e0b"
              dot={false}
              strokeWidth={2}
              name="MA25"
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

