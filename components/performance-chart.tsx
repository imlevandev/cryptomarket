"use client";

import { useMemo, useState, useEffect } from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Investment } from "./investment-portfolio";

interface PerformanceChartProps {
  investments: Investment[];
}

export function PerformanceChart({ investments }: PerformanceChartProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [chartData, setChartData] = useState<{ date: string; value: number }[]>([]);

  useEffect(() => {
    // Generate initial 30 days of historical data
    const days = 30;
    const data = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Calculate portfolio value for this day
      // Simulate price changes over time
      const dayMultiplier = 1 + (Math.random() - 0.5) * 0.02 * (days - i) / days;
      const portfolioValue = investments.reduce((sum, inv) => {
        const adjustedPrice = inv.price * dayMultiplier;
        return sum + (inv.shares * adjustedPrice);
      }, 0);

      data.push({
        date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        value: Math.round(portfolioValue * 100) / 100,
      });
    }

    setChartData(data);
  }, [investments]);

  useEffect(() => {
    // Update chart data in real-time every 3 seconds
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      setChartData(prev => {
        if (prev.length === 0) return prev;
        
        const lastValue = prev[prev.length - 1].value;
        const variation = (Math.random() - 0.5) * 0.01;
        const newValue = lastValue * (1 + variation);
        
        const newDataPoint = {
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          value: Math.round(newValue * 100) / 100,
        };

        // Keep only last 30 data points
        return [...prev.slice(1), newDataPoint];
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  if (investments.length === 0) {
    return (
      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
        No data available. Add investments to see performance chart.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="colorPortfolio" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--foreground))" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="hsl(var(--foreground))" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
        <XAxis 
          dataKey="date" 
          stroke="currentColor"
          style={{ fontSize: "12px" }}
          tick={{ fill: "hsl(var(--muted-foreground))" }}
        />
        <YAxis 
          stroke="currentColor"
          style={{ fontSize: "12px" }}
          tick={{ fill: "hsl(var(--muted-foreground))" }}
          tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
          formatter={(value: number | undefined) => {
            if (value === undefined) return ["$0.00", "Portfolio Value"];
            return [`$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, "Portfolio Value"];
          }}
        />
        <Legend />
        <Area
          type="monotone"
          dataKey="value"
          stroke="hsl(var(--foreground))"
          strokeWidth={2}
          fill="url(#colorPortfolio)"
          name="Portfolio Value"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

