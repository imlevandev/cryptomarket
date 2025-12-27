"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TrendingUp, TrendingDown, Search, ArrowUpDown } from "lucide-react";
import { CryptoIcon } from "./crypto-icon";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface BinanceTicker {
  symbol: string;
  price: string;
  priceChange: string;
  priceChangePercent: string;
  weightedAvgPrice: string;
  prevClosePrice: string;
  lastPrice: string;
  lastQty: string;
  bidPrice: string;
  bidQty: string;
  askPrice: string;
  askQty: string;
  openPrice: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  quoteVolume: string;
  openTime: number;
  closeTime: number;
  firstId: number;
  lastId: number;
  count: number;
}

type SortField = "symbol" | "price" | "change" | "volume" | null;
type SortDirection = "asc" | "desc";

export function BinanceMarkets() {
  const [tickers, setTickers] = useState<BinanceTicker[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [klinesData, setKlinesData] = useState<any[]>([]);

  useEffect(() => {
    const fetchTickers = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/ticker`);
        if (response.ok) {
          const data = await response.json();
          setTickers(data);
        }
      } catch (error) {
        console.error("Error fetching tickers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTickers();
    const interval = setInterval(fetchTickers, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedSymbol) {
      const fetchKlines = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/klines?symbol=${selectedSymbol}&interval=1h&limit=24`
          );
          if (response.ok) {
            const data = await response.json();
            setKlinesData(data);
          }
        } catch (error) {
          console.error("Error fetching klines:", error);
        }
      };

      fetchKlines();
      const interval = setInterval(fetchKlines, 10000); // Update every 10 seconds

      return () => clearInterval(interval);
    }
  }, [selectedSymbol]);

  const filteredTickers = useMemo(() => {
    let filtered = tickers.filter((ticker) =>
      ticker.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        switch (sortField) {
          case "symbol":
            const symbolCompare = a.symbol.localeCompare(b.symbol);
            return sortDirection === "asc" ? symbolCompare : -symbolCompare;
          case "price":
            const priceA = parseFloat(a.lastPrice);
            const priceB = parseFloat(b.lastPrice);
            return sortDirection === "asc" ? priceA - priceB : priceB - priceA;
          case "change":
            const changeA = parseFloat(a.priceChangePercent);
            const changeB = parseFloat(b.priceChangePercent);
            return sortDirection === "asc" ? changeA - changeB : changeB - changeA;
          case "volume":
            const volumeA = parseFloat(a.quoteVolume);
            const volumeB = parseFloat(b.quoteVolume);
            return sortDirection === "asc" ? volumeA - volumeB : volumeB - volumeA;
          default:
            return 0;
        }
      });
    }

    return filtered;
  }, [tickers, searchQuery, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const formatNumber = (num: string | number, decimals: number = 2) => {
    const n = typeof num === "string" ? parseFloat(num) : num;
    if (isNaN(n)) return "0.00";
    return n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  const formatVolume = (num: string) => {
    const n = parseFloat(num);
    if (n >= 1000000000) return `$${(n / 1000000000).toFixed(2)}B`;
    if (n >= 1000000) return `$${(n / 1000000).toFixed(2)}M`;
    if (n >= 1000) return `$${(n / 1000).toFixed(2)}K`;
    return `$${n.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading market data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <CardTitle>Markets Overview</CardTitle>
              <CardDescription>Real-time cryptocurrency market data from Binance</CardDescription>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search markets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("symbol")}
                  >
                    <div className="flex items-center gap-2">
                      Pair
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("price")}
                  >
                    <div className="flex items-center justify-end gap-2">
                      Last Price
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("change")}
                  >
                    <div className="flex items-center justify-end gap-2">
                      24h Change
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead className="text-right">24h High</TableHead>
                  <TableHead className="text-right">24h Low</TableHead>
                  <TableHead 
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("volume")}
                  >
                    <div className="flex items-center justify-end gap-2">
                      24h Volume
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTickers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No markets found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTickers.map((ticker) => {
                    const changePercent = parseFloat(ticker.priceChangePercent);
                    const isPositive = changePercent >= 0;
                    const baseSymbol = ticker.symbol.replace("USDT", "");

                    return (
                      <TableRow
                        key={ticker.symbol}
                        className="cursor-pointer hover:bg-muted/50"
                      >
                        <TableCell className="font-medium">
                          <Link href={`/price/${ticker.symbol}`} className="flex items-center gap-2 hover:underline">
                            <CryptoIcon symbol={ticker.symbol} size={24} />
                            <span className="font-semibold">{baseSymbol}</span>
                            <span className="text-muted-foreground">/</span>
                            <span className="text-muted-foreground">USDT</span>
                          </Link>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          ${formatNumber(ticker.lastPrice)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className={`flex items-center justify-end gap-1 ${isPositive ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
                            {isPositive ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            <span>
                              {isPositive ? "+" : ""}{formatNumber(ticker.priceChangePercent)}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          ${formatNumber(ticker.highPrice)}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          ${formatNumber(ticker.lowPrice)}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {formatVolume(ticker.quoteVolume)}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {selectedSymbol && klinesData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{selectedSymbol.replace("USDT", "")} / USDT Chart</CardTitle>
            <CardDescription>24-hour price movement</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={klinesData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--foreground))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--foreground))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis 
                  dataKey="time" 
                  stroke="currentColor"
                  style={{ fontSize: "12px" }}
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis 
                  stroke="currentColor"
                  style={{ fontSize: "12px" }}
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(value) => `$${formatNumber(value)}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number | undefined) => {
                    if (value === undefined) return "$0.00";
                    return `$${formatNumber(value)}`;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="close"
                  stroke="hsl(var(--foreground))"
                  strokeWidth={2}
                  fill="url(#colorPrice)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

