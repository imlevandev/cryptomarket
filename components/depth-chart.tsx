"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DepthChartProps {
  symbol: string;
}

interface DepthData {
  bids: Array<[string, string]>;
  asks: Array<[string, string]>;
}

export function DepthChart({ symbol }: DepthChartProps) {
  const [depthData, setDepthData] = useState<DepthData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDepth = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/depth?symbol=${symbol}&limit=50`);
        if (response.ok) {
          const data = await response.json();
          setDepthData({
            bids: data.bids,
            asks: data.asks,
          });
        }
      } catch (error) {
        console.error("Error fetching depth:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDepth();
    const interval = setInterval(fetchDepth, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, [symbol]);

  const formatNumber = (num: number) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    });
  };

  if (loading || !depthData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Market Depth</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">Loading depth chart...</div>
        </CardContent>
      </Card>
    );
  }

  // Transform data for chart
  const chartData: Array<{ price: number; bidVolume: number; askVolume: number }> = [];

  // Process asks (sell orders) - from lowest to highest
  const asks = depthData.asks.map(([price, qty]) => ({
    price: parseFloat(price),
    volume: parseFloat(qty),
  }));

  // Process bids (buy orders) - from highest to lowest
  const bids = depthData.bids
    .map(([price, qty]) => ({
      price: parseFloat(price),
      volume: parseFloat(qty),
    }))
    .reverse();

  // Combine and create cumulative volumes
  const allPrices = new Set<number>();
  asks.forEach((a) => allPrices.add(a.price));
  bids.forEach((b) => allPrices.add(b.price));

  const sortedPrices = Array.from(allPrices).sort((a, b) => a - b);

  let cumulativeBid = 0;
  let cumulativeAsk = 0;

  sortedPrices.forEach((price) => {
    const bid = bids.find((b) => b.price === price);
    const ask = asks.find((a) => a.price === price);

    if (bid) cumulativeBid += bid.volume;
    if (ask) cumulativeAsk += ask.volume;

    chartData.push({
      price,
      bidVolume: cumulativeBid,
      askVolume: cumulativeAsk,
    });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Market Depth</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorBid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ecb81" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0ecb81" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorAsk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f6465d" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f6465d" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
            <XAxis
              dataKey="price"
              stroke="currentColor"
              style={{ fontSize: "12px" }}
              tick={{ fill: "hsl(var(--muted-foreground))" }}
              tickFormatter={(value) => formatNumber(value)}
            />
            <YAxis
              stroke="currentColor"
              style={{ fontSize: "12px" }}
              tick={{ fill: "hsl(var(--muted-foreground))" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: number | undefined) => {
                if (value === undefined) return "0.00";
                return formatNumber(value);
              }}
            />
            <Area
              type="monotone"
              dataKey="bidVolume"
              stroke="#0ecb81"
              strokeWidth={2}
              fill="url(#colorBid)"
              name="Buy Orders"
            />
            <Area
              type="monotone"
              dataKey="askVolume"
              stroke="#f6465d"
              strokeWidth={2}
              fill="url(#colorAsk)"
              name="Sell Orders"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

