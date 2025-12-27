"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { TrendingUp, TrendingDown, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  data: { time: string; price: number; volume: number }[];
}

const mockMarketData: MarketData[] = [
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    price: 175.50,
    change: 2.30,
    changePercent: 1.33,
    volume: 45234567,
    marketCap: 2800000000000,
    data: [],
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    price: 380.25,
    change: -1.20,
    changePercent: -0.31,
    volume: 23456789,
    marketCap: 2850000000000,
    data: [],
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    price: 142.80,
    change: 0.95,
    changePercent: 0.67,
    volume: 18923456,
    marketCap: 1800000000000,
    data: [],
  },
  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    price: 245.60,
    change: -3.40,
    changePercent: -1.37,
    volume: 67890123,
    marketCap: 780000000000,
    data: [],
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    price: 485.30,
    change: 8.50,
    changePercent: 1.78,
    volume: 34567890,
    marketCap: 1200000000000,
    data: [],
  },
  {
    symbol: "AMZN",
    name: "Amazon.com Inc.",
    price: 152.40,
    change: 1.20,
    changePercent: 0.79,
    volume: 45678901,
    marketCap: 1600000000000,
    data: [],
  },
];

function generateTimeSeriesData(basePrice: number, hours: number = 24): { time: string; price: number; volume: number }[] {
  const data = [];
  const now = new Date();
  
  for (let i = hours - 1; i >= 0; i--) {
    const time = new Date(now);
    time.setHours(time.getHours() - i);
    
    // Generate realistic price movement
    const variation = (Math.random() - 0.5) * 0.02;
    const price = basePrice * (1 + variation * (hours - i) / hours);
    const volume = Math.floor(Math.random() * 5000000) + 1000000;
    
    data.push({
      time: time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      price: Math.round(price * 100) / 100,
      volume: volume,
    });
  }
  
  return data;
}

export function MarketTrends() {
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState<"1H" | "24H" | "7D" | "30D">("24H");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Initialize market data with time series
    const initialized = mockMarketData.map(stock => ({
      ...stock,
      data: generateTimeSeriesData(stock.price, selectedTimeframe === "1H" ? 12 : selectedTimeframe === "24H" ? 24 : selectedTimeframe === "7D" ? 7 * 24 : 30 * 24),
    }));
    setMarketData(initialized);
  }, []);

  useEffect(() => {
    // Update time series data periodically to simulate real-time updates
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      setMarketData(prev => prev.map(stock => {
        const lastPrice = stock.data[stock.data.length - 1]?.price || stock.price;
        const variation = (Math.random() - 0.5) * 0.005;
        const newPrice = lastPrice * (1 + variation);
        const newVolume = Math.floor(Math.random() * 5000000) + 1000000;
        
        const newDataPoint = {
          time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
          price: Math.round(newPrice * 100) / 100,
          volume: newVolume,
        };

        const updatedData = [...stock.data.slice(1), newDataPoint];
        const priceChange = newPrice - stock.price;
        const changePercent = (priceChange / stock.price) * 100;

        return {
          ...stock,
          price: newPrice,
          change: priceChange,
          changePercent: changePercent,
          data: updatedData,
        };
      }));
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Regenerate data when timeframe changes
    setMarketData(prev => prev.map(stock => ({
      ...stock,
      data: generateTimeSeriesData(stock.price, selectedTimeframe === "1H" ? 12 : selectedTimeframe === "24H" ? 24 : selectedTimeframe === "7D" ? 7 * 24 : 30 * 24),
    })));
  }, [selectedTimeframe]);

  const topGainers = useMemo(() => {
    return [...marketData].sort((a, b) => b.changePercent - a.changePercent).slice(0, 3);
  }, [marketData]);

  const topLosers = useMemo(() => {
    return [...marketData].sort((a, b) => a.changePercent - b.changePercent).slice(0, 3);
  }, [marketData]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Market Trends
              </CardTitle>
              <CardDescription>Real-time market data and price movements</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Timeframe:</span>
              <Tabs value={selectedTimeframe} onValueChange={(v) => setSelectedTimeframe(v as "1H" | "24H" | "7D" | "30D")}>
                <TabsList>
                  <TabsTrigger value="1H">1H</TabsTrigger>
                  <TabsTrigger value="24H">24H</TabsTrigger>
                  <TabsTrigger value="7D">7D</TabsTrigger>
                  <TabsTrigger value="30D">30D</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground">Top Gainers</h3>
              <div className="space-y-3">
                {topGainers.map((stock) => (
                  <div key={stock.symbol} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{stock.symbol}</span>
                        <Badge variant="outline" className="bg-foreground text-background">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          {stock.changePercent.toFixed(2)}%
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{stock.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Vol: {(stock.volume / 1000000).toFixed(1)}M
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${stock.price.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        {stock.change >= 0 ? "+" : ""}${stock.change.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground">Top Losers</h3>
              <div className="space-y-3">
                {topLosers.map((stock) => (
                  <div key={stock.symbol} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{stock.symbol}</span>
                        <Badge variant="outline" className="bg-foreground text-background">
                          <TrendingDown className="h-3 w-3 mr-1" />
                          {stock.changePercent.toFixed(2)}%
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{stock.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Vol: {(stock.volume / 1000000).toFixed(1)}M
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${stock.price.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        {stock.change >= 0 ? "+" : ""}${stock.change.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {marketData.map((stock) => (
          <Card key={stock.symbol}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{stock.symbol}</CardTitle>
                  <CardDescription className="text-xs">{stock.name}</CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold">${stock.price.toFixed(2)}</p>
                  <div className={`flex items-center gap-1 text-sm ${stock.change >= 0 ? "text-foreground" : "text-foreground"}`}>
                    {stock.change >= 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span>
                      {stock.change >= 0 ? "+" : ""}${stock.change.toFixed(2)} ({stock.changePercent >= 0 ? "+" : ""}{stock.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={stock.data}>
                  <defs>
                    <linearGradient id={`color${stock.symbol}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--foreground))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--foreground))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                  <XAxis 
                    dataKey="time" 
                    stroke="currentColor"
                    style={{ fontSize: "10px" }}
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis 
                    stroke="currentColor"
                    style={{ fontSize: "10px" }}
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    domain={['dataMin - 1', 'dataMax + 1']}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number | undefined) => {
                      if (value === undefined) return "$0.00";
                      return `$${value.toFixed(2)}`;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke="hsl(var(--foreground))"
                    strokeWidth={2}
                    fill={`url(#color${stock.symbol})`}
                  />
                </AreaChart>
              </ResponsiveContainer>
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>Market Cap: ${(stock.marketCap / 1000000000).toFixed(1)}B</span>
                <span>Vol: {(stock.volume / 1000000).toFixed(1)}M</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

