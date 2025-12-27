"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, ArrowLeft, ExternalLink } from "lucide-react";
import { CryptoIcon } from "@/components/crypto-icon";
import Link from "next/link";
import { CandlestickChart } from "@/components/candlestick-chart";

interface TickerData {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  priceChange: string;
  volume: string;
  quoteVolume: string;
  highPrice: string;
  lowPrice: string;
  openPrice: string;
  prevClosePrice: string;
  weightedAvgPrice: string;
  count: number;
}

export default function PricePage() {
  const params = useParams();
  const symbol = (params.symbol as string).toUpperCase();
  const baseSymbol = symbol.replace("USDT", "");
  
  const [tickerData, setTickerData] = useState<TickerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTicker = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/ticker/${symbol}`);
        
        if (response.ok) {
          const data = await response.json();
          setTickerData(data);
        } else {
          // Handle error response
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          console.error("Error fetching ticker:", errorData.error || `HTTP ${response.status}`);
          setTickerData(null);
        }
      } catch (error) {
        console.error("Error fetching ticker:", error);
        setTickerData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTicker();
    const interval = setInterval(fetchTicker, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [symbol]);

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
    if (n >= 1000000000) return `${(n / 1000000000).toFixed(2)}B`;
    if (n >= 1000000) return `${(n / 1000000).toFixed(2)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(2)}K`;
    return n.toFixed(2);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        </main>
      </div>
    );
  }

  if (!tickerData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="text-center py-12 text-muted-foreground">Coin not found</div>
        </main>
      </div>
    );
  }

  const changePercent = parseFloat(tickerData.priceChangePercent);
  const isPositive = changePercent >= 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Markets
            </Button>
          </Link>
          
          <div className="flex items-center gap-4 mb-4">
            <CryptoIcon symbol={symbol} size={48} />
            <div>
              <h1 className="text-3xl font-bold">{baseSymbol} / USDT</h1>
              <p className="text-muted-foreground">Price Information</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Price</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${formatNumber(tickerData.lastPrice)}</div>
              <div className={`flex items-center gap-1 mt-1 ${isPositive ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
                {isPositive ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                <span>
                  {isPositive ? "+" : ""}{formatNumber(tickerData.priceChangePercent)}%
                </span>
                <span className="text-muted-foreground">
                  ({isPositive ? "+" : ""}${formatNumber(tickerData.priceChange)})
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">24h High</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${formatNumber(tickerData.highPrice)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">24h Low</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${formatNumber(tickerData.lowPrice)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">24h Volume</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatVolume(tickerData.quoteVolume)} USDT</div>
              <div className="text-sm text-muted-foreground mt-1">
                {formatVolume(tickerData.volume)} {baseSymbol}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Price Chart</CardTitle>
                <Link href={`/trade/${symbol}`}>
                  <Button variant="outline" size="sm">
                    Trade
                    <ExternalLink className="h-3 w-3 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <CandlestickChart symbol={symbol} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Market Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Open Price</span>
                <span className="font-semibold">${formatNumber(tickerData.openPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Previous Close</span>
                <span className="font-semibold">${formatNumber(tickerData.prevClosePrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Weighted Avg Price</span>
                <span className="font-semibold">${formatNumber(tickerData.weightedAvgPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Trades</span>
                <span className="font-semibold">{tickerData.count.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

