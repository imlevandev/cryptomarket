"use client";

import { useState, useEffect, useMemo, useRef } from "react";

interface CandlestickChartProps {
  symbol: string;
  interval?: string;
}

interface KlineData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface CandlestickData extends KlineData {
  isBullish: boolean;
  bodyTop: number;
  bodyBottom: number;
}

export function CandlestickChart({ symbol, interval = "1h" }: CandlestickChartProps) {
  const [klines, setKlines] = useState<KlineData[]>([]);
  const [selectedInterval, setSelectedInterval] = useState(interval);
  const [loading, setLoading] = useState(true);
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(800);
  const chartHeight = 500;

  const intervals = [
    { value: "1m", label: "1m" },
    { value: "5m", label: "5m" },
    { value: "15m", label: "15m" },
    { value: "1h", label: "1h" },
    { value: "4h", label: "4h" },
    { value: "1d", label: "1d" },
    { value: "1w", label: "1w" },
  ];

  useEffect(() => {
    const fetchKlines = async () => {
      try {
        const limit = selectedInterval === "1m" ? 100 : selectedInterval === "5m" ? 100 : selectedInterval === "15m" ? 100 : selectedInterval === "1h" ? 24 : selectedInterval === "4h" ? 30 : selectedInterval === "1d" ? 30 : 12;
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/klines?symbol=${symbol}&interval=${selectedInterval}&limit=${limit}`
        );
        if (response.ok) {
          const data = await response.json();
          setKlines(data);
        }
      } catch (error) {
        console.error("Error fetching klines:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchKlines();
    const intervalId = setInterval(fetchKlines, 10000);

    return () => clearInterval(intervalId);
  }, [symbol, selectedInterval]);

  useEffect(() => {
    const updateWidth = () => {
      if (chartRef.current) {
        setChartWidth(chartRef.current.offsetWidth);
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const { chartData, priceRange, volumeRange } = useMemo(() => {
    if (klines.length === 0) {
      return { chartData: [], priceRange: { min: 0, max: 0 }, volumeRange: { min: 0, max: 0 } };
    }

    const prices = klines.flatMap(k => [k.high, k.low, k.open, k.close]);
    const volumes = klines.map(k => k.volume);
    
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const minVolume = 0;
    const maxVolume = Math.max(...volumes);

    const data: CandlestickData[] = klines.map((kline) => ({
      ...kline,
      isBullish: kline.close >= kline.open,
      bodyTop: Math.max(kline.open, kline.close),
      bodyBottom: Math.min(kline.open, kline.close),
    }));

    return {
      chartData: data,
      priceRange: { min: minPrice, max: maxPrice },
      volumeRange: { min: minVolume, max: maxVolume },
    };
  }, [klines]);

  const formatNumber = (num: number) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    });
  };

  // Calculate positions for rendering
  const margin = { top: 20, right: 60, bottom: 60, left: 80 };
  const priceChartHeight = chartHeight * 0.7;
  const volumeChartHeight = chartHeight * 0.3;
  const priceChartY = margin.top;
  const volumeChartY = margin.top + priceChartHeight + 10;

  const priceRangeSize = priceRange.max - priceRange.min;
  const volumeRangeSize = volumeRange.max - volumeRange.min;

  const scalePrice = (price: number) => {
    if (priceRangeSize === 0) return priceChartHeight / 2;
    return priceChartHeight - ((price - priceRange.min) / priceRangeSize) * priceChartHeight;
  };

  const scaleVolume = (volume: number) => {
    if (volumeRangeSize === 0) return 0;
    return (volume / volumeRangeSize) * volumeChartHeight;
  };

  const scaleX = (index: number) => {
    const availableWidth = chartWidth - margin.left - margin.right;
    return (index / (chartData.length - 1 || 1)) * availableWidth + margin.left;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[500px] text-muted-foreground">
        Loading chart data...
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-[500px] text-muted-foreground">
        No chart data available
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {intervals.map((int) => (
            <button
              key={int.value}
              onClick={() => setSelectedInterval(int.value)}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                selectedInterval === int.value
                  ? "bg-foreground text-background"
                  : "bg-muted hover:bg-muted/80"
              }`}
            >
              {int.label}
            </button>
          ))}
        </div>
      </div>

      <div 
        ref={chartRef}
        className="w-full border rounded-lg bg-card overflow-hidden"
        style={{ height: `${chartHeight}px` }}
      >
        <svg
          width="100%"
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = priceChartY + ratio * priceChartHeight;
            return (
              <line
                key={`grid-${ratio}`}
                x1={margin.left}
                y1={y}
                x2={chartWidth - margin.right}
                y2={y}
                stroke="currentColor"
                strokeDasharray="3 3"
                opacity={0.1}
              />
            );
          })}

          {/* Price axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const price = priceRange.min + (1 - ratio) * priceRangeSize;
            const y = priceChartY + ratio * priceChartHeight;
            return (
              <g key={`price-label-${ratio}`}>
                <text
                  x={margin.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="hsl(var(--muted-foreground))"
                >
                  ${formatNumber(price)}
                </text>
              </g>
            );
          })}

          {/* Volume axis labels */}
          {[0, 0.5, 1].map((ratio) => {
            const volume = ratio * volumeRangeSize;
            const y = volumeChartY + (1 - ratio) * volumeChartHeight;
            return (
              <g key={`volume-label-${ratio}`}>
                <text
                  x={chartWidth - margin.right + 10}
                  y={y + 4}
                  textAnchor="start"
                  fontSize="12"
                  fill="hsl(var(--muted-foreground))"
                >
                  {volume >= 1000000 ? `${(volume / 1000000).toFixed(1)}M` : volume >= 1000 ? `${(volume / 1000).toFixed(1)}K` : volume.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Time axis labels */}
          {chartData.map((data, index) => {
            if (index % Math.ceil(chartData.length / 8) !== 0 && index !== chartData.length - 1) return null;
            const x = scaleX(index);
            return (
              <text
                key={`time-${index}`}
                x={x}
                y={chartHeight - margin.bottom + 20}
                textAnchor="middle"
                fontSize="12"
                fill="hsl(var(--muted-foreground))"
                transform={`rotate(-45 ${x} ${chartHeight - margin.bottom + 20})`}
              >
                {data.time}
              </text>
            );
          })}

          {/* Candlesticks */}
          {chartData.map((data, index) => {
            const x = scaleX(index);
            const candleWidth = Math.max((chartWidth - margin.left - margin.right) / chartData.length * 0.6, 4);
            const candleX = x - candleWidth / 2;

            const highY = priceChartY + scalePrice(data.high);
            const lowY = priceChartY + scalePrice(data.low);
            const bodyTopY = priceChartY + scalePrice(data.bodyTop);
            const bodyBottomY = priceChartY + scalePrice(data.bodyBottom);
            const bodyHeight = Math.max(Math.abs(bodyTopY - bodyBottomY), 1);

            const color = data.isBullish ? "#0ecb81" : "#f6465d";
            const centerX = x;

            return (
              <g key={`candle-${index}`}>
                {/* Upper wick */}
                <line
                  x1={centerX}
                  y1={highY}
                  x2={centerX}
                  y2={bodyTopY}
                  stroke={color}
                  strokeWidth={1.5}
                />
                {/* Body */}
                <rect
                  x={candleX}
                  y={Math.min(bodyTopY, bodyBottomY)}
                  width={candleWidth}
                  height={bodyHeight}
                  fill={color}
                  stroke={color}
                  strokeWidth={1}
                />
                {/* Lower wick */}
                <line
                  x1={centerX}
                  y1={bodyBottomY}
                  x2={centerX}
                  y2={lowY}
                  stroke={color}
                  strokeWidth={1.5}
                />
              </g>
            );
          })}

          {/* Volume bars */}
          {chartData.map((data, index) => {
            const x = scaleX(index);
            const barWidth = (chartWidth - margin.left - margin.right) / chartData.length * 0.8;
            const barX = x - barWidth / 2;
            const barHeight = scaleVolume(data.volume);
            const color = data.isBullish ? "#0ecb81" : "#f6465d";

            return (
              <rect
                key={`volume-${index}`}
                x={barX}
                y={volumeChartY + volumeChartHeight - barHeight}
                width={barWidth}
                height={barHeight}
                fill={color}
                opacity={0.4}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
