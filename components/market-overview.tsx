"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Trophy, TrendingUpDown } from "lucide-react";
import { CryptoIcon } from "./crypto-icon";
import Link from "next/link";

interface TopCoin {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  priceChange: string;
  volume: string;
  quoteVolume: string;
}

export function MarketOverview() {
  const [topGainers, setTopGainers] = useState<TopCoin[]>([]);
  const [topLosers, setTopLosers] = useState<TopCoin[]>([]);
  const [topVolume, setTopVolume] = useState<TopCoin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
        const [gainersRes, losersRes, volumeRes] = await Promise.all([
          fetch(`${apiBase}/binance/rankings?type=gainers`),
          fetch(`${apiBase}/binance/rankings?type=losers`),
          fetch(`${apiBase}/binance/rankings?type=volume`),
        ]);

        if (gainersRes.ok) {
          const data = await gainersRes.json();
          setTopGainers(data.slice(0, 5));
        }
        if (losersRes.ok) {
          const data = await losersRes.json();
          setTopLosers(data.slice(0, 5));
        }
        if (volumeRes.ok) {
          const data = await volumeRes.json();
          setTopVolume(data.slice(0, 5));
        }
      } catch (error) {
        console.error("Error fetching overview data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, []);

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
      <div className="mb-6 text-center py-8 text-muted-foreground">Loading market overview...</div>
    );
  }

  return (
    <div className="mb-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Market Overview</h2>
        <p className="text-muted-foreground">Top performing cryptocurrencies and market trends</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Top Gainers */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#0ecb81]" />
              <CardTitle>Top Gainers (24h)</CardTitle>
            </div>
            <CardDescription>Highest price increases</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topGainers.map((coin, index) => {
                const baseSymbol = coin.symbol.replace("USDT", "");
                return (
                  <Link
                    key={coin.symbol}
                    href={`/price/${coin.symbol}`}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-semibold">
                        {index + 1}
                      </div>
                      <CryptoIcon symbol={coin.symbol} size={24} />
                      <div>
                        <div className="font-semibold text-sm">{baseSymbol}</div>
                        <div className="text-xs text-muted-foreground">${formatNumber(coin.lastPrice)}</div>
                      </div>
                    </div>
                    <Badge className="bg-[#0ecb81] text-white">
                      +{formatNumber(coin.priceChangePercent)}%
                    </Badge>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Losers */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-[#f6465d]" />
              <CardTitle>Top Losers (24h)</CardTitle>
            </div>
            <CardDescription>Highest price decreases</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topLosers.map((coin, index) => {
                const baseSymbol = coin.symbol.replace("USDT", "");
                return (
                  <Link
                    key={coin.symbol}
                    href={`/price/${coin.symbol}`}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-semibold">
                        {index + 1}
                      </div>
                      <CryptoIcon symbol={coin.symbol} size={24} />
                      <div>
                        <div className="font-semibold text-sm">{baseSymbol}</div>
                        <div className="text-xs text-muted-foreground">${formatNumber(coin.lastPrice)}</div>
                      </div>
                    </div>
                    <Badge className="bg-[#f6465d] text-white">
                      {formatNumber(coin.priceChangePercent)}%
                    </Badge>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Volume */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUpDown className="h-5 w-5" />
              <CardTitle>Top Volume (24h)</CardTitle>
            </div>
            <CardDescription>Highest trading volume</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topVolume.map((coin, index) => {
                const baseSymbol = coin.symbol.replace("USDT", "");
                const changePercent = parseFloat(coin.priceChangePercent);
                const isPositive = changePercent >= 0;
                return (
                  <Link
                    key={coin.symbol}
                    href={`/price/${coin.symbol}`}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-semibold">
                        {index + 1}
                      </div>
                      <CryptoIcon symbol={coin.symbol} size={24} />
                      <div>
                        <div className="font-semibold text-sm">{baseSymbol}</div>
                        <div className="text-xs text-muted-foreground">{formatVolume(coin.quoteVolume)}</div>
                      </div>
                    </div>
                    <Badge className={isPositive ? "bg-[#0ecb81] text-white" : "bg-[#f6465d] text-white"}>
                      {isPositive ? "+" : ""}{formatNumber(coin.priceChangePercent)}%
                    </Badge>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

