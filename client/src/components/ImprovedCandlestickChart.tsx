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
  Cell,
} from "recharts";
import { CandleData } from "@/services/coingeckoService";

interface ImprovedCandlestickChartProps {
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
  ma7?: number;
  ma25?: number;
  isGreen: boolean;
}

/**
 * Custom candlestick shape renderer for Recharts
 */
const CandleShape = (props: any) => {
  const { x, y, width, payload } = props;

  if (!payload || typeof payload.open === "undefined") {
    return null;
  }

  const { open, close, high, low, isGreen } = payload;

  // Get the yAxis scale function
  const yScale = props.yAxis?.scale;
  if (!yScale) return null;

  // Calculate pixel positions
  const openY = yScale(open);
  const closeY = yScale(close);
  const highY = yScale(high);
  const lowY = yScale(low);

  // Wick position (center of the bar)
  const wickX = x + width / 2;

  // Body dimensions
  const bodyWidth = Math.max(width * 0.6, 2);
  const bodyX = x + (width - bodyWidth) / 2;
  const bodyTop = Math.min(openY, closeY);
  const bodyHeight = Math.abs(closeY - openY) || 1;

  // Colors
  const wickColor = isGreen ? "#10b981" : "#ef4444";
  const bodyColor = isGreen ? "#10b981" : "#ef4444";

  return (
    <g>
      {/* Wick (high-low line) */}
      <line
        x1={wickX}
        y1={highY}
        x2={wickX}
        y2={lowY}
        stroke={wickColor}
        strokeWidth={1}
        opacity={0.8}
      />
      {/* Body (open-close rectangle) */}
      <rect
        x={bodyX}
        y={bodyTop}
        width={bodyWidth}
        height={bodyHeight}
        fill={bodyColor}
        stroke={bodyColor}
        strokeWidth={1}
        opacity={0.9}
      />
    </g>
  );
};

export function ImprovedCandlestickChart({
  data,
  height = 400,
  showMA7 = true,
  showMA25 = true,
  ma7Data = [],
  ma25Data = [],
}: ImprovedCandlestickChartProps) {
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

    const isGreen = candle.close >= candle.open;

    return {
      timestamp: candle.timestamp,
      time: timeStr,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
      volume: candle.volume,
      ma7: ma7Data[index],
      ma25: ma25Data[index],
      isGreen,
    };
  });

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded p-3 shadow-lg">
          <p className="text-sm font-semibold text-foreground">{data.time}</p>
          <p className="text-xs text-muted-foreground">
            <span className="text-foreground font-medium">O:</span> ${data.open.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground">
            <span className="text-foreground font-medium">H:</span> ${data.high.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground">
            <span className="text-foreground font-medium">L:</span> ${data.low.toFixed(2)}
          </p>
          <p className={`text-xs font-medium ${data.isGreen ? "text-green-600" : "text-red-600"}`}>
            <span>C:</span> ${data.close.toFixed(2)}
          </p>
          {data.volume > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-foreground font-medium">V:</span> ${(data.volume / 1e9).toFixed(2)}B
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-card rounded-lg p-4 border border-border">
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
            stroke="#6b7280"
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 12 }}
            label={{ value: "Price (USD)", angle: -90, position: "insideLeft" }}
            stroke="#6b7280"
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 12 }}
            label={{ value: "Volume", angle: 90, position: "insideRight" }}
            stroke="#6b7280"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="line" />

          {/* Volume bars */}
          {data.some((d) => d.volume > 0) && (
            <Bar
              yAxisId="right"
              dataKey="volume"
              fill="#8884d8"
              opacity={0.3}
              name="Volume"
              radius={[2, 2, 0, 0]}
            />
          )}

          {/* Candlestick bars */}
          <Bar
            yAxisId="left"
            dataKey="close"
            shape={<CandleShape />}
            isAnimationActive={false}
            name="Price"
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
              name="MA7 (7-hour)"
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
              name="MA25 (25-hour)"
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-600 rounded-sm"></div>
          <span className="text-muted-foreground">Bullish (Close &gt; Open)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-600 rounded-sm"></div>
          <span className="text-muted-foreground">Bearish (Close &lt; Open)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-0.5 w-4 bg-blue-500"></div>
          <span className="text-muted-foreground">MA7</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-0.5 w-4 bg-amber-500"></div>
          <span className="text-muted-foreground">MA25</span>
        </div>
      </div>
    </div>
  );
}

