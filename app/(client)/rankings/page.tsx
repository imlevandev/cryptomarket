"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Trophy, TrendingUpDown } from "lucide-react";
import { CryptoIcon } from "@/components/crypto-icon";
import Link from "next/link";

interface RankingData {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  priceChange: string;
  volume: string;
  quoteVolume: string;
  highPrice: string;
  lowPrice: string;
}

export default function RankingsPage() {
  const [rankings, setRankings] = useState<RankingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("gainers");

  useEffect(() => {
    const fetchRankings = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/rankings?type=${activeTab}`);
        if (response.ok) {
          const data = await response.json();
          setRankings(data);
        }
      } catch (error) {
        console.error("Error fetching rankings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRankings();
    const interval = setInterval(fetchRankings, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [activeTab]);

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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Market Rankings</h1>
          <p className="text-muted-foreground">Top performing cryptocurrencies by various metrics</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="gainers">
              <TrendingUp className="h-4 w-4 mr-2" />
              Top Gainers
            </TabsTrigger>
            <TabsTrigger value="losers">
              <TrendingDown className="h-4 w-4 mr-2" />
              Top Losers
            </TabsTrigger>
            <TabsTrigger value="volume">
              <TrendingUpDown className="h-4 w-4 mr-2" />
              Top Volume
            </TabsTrigger>
            <TabsTrigger value="price">
              <Trophy className="h-4 w-4 mr-2" />
              Top Price
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  {activeTab === "gainers" && "Top Gainers (24h)"}
                  {activeTab === "losers" && "Top Losers (24h)"}
                  {activeTab === "volume" && "Top Volume (24h)"}
                  {activeTab === "price" && "Highest Price"}
                </CardTitle>
                <CardDescription>
                  {activeTab === "gainers" && "Cryptocurrencies with the highest 24-hour price increase"}
                  {activeTab === "losers" && "Cryptocurrencies with the highest 24-hour price decrease"}
                  {activeTab === "volume" && "Cryptocurrencies with the highest 24-hour trading volume"}
                  {activeTab === "price" && "Cryptocurrencies with the highest current price"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-12 text-muted-foreground">Loading rankings...</div>
                ) : (
                  <div className="rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">#</TableHead>
                          <TableHead>Coin</TableHead>
                          <TableHead className="text-right">Price</TableHead>
                          <TableHead className="text-right">24h Change</TableHead>
                          <TableHead className="text-right">24h High</TableHead>
                          <TableHead className="text-right">24h Low</TableHead>
                          <TableHead className="text-right">24h Volume</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rankings.map((coin, index) => {
                          const changePercent = parseFloat(coin.priceChangePercent);
                          const isPositive = changePercent >= 0;
                          const baseSymbol = coin.symbol.replace("USDT", "");

                          return (
                            <TableRow 
                              key={coin.symbol}
                              className="cursor-pointer hover:bg-muted/50"
                            >
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <span className="text-muted-foreground font-medium">
                                    {index + 1}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Link href={`/price/${coin.symbol}`} className="flex items-center gap-3">
                                  <CryptoIcon symbol={coin.symbol} size={32} />
                                  <div>
                                    <div className="font-semibold">{baseSymbol}</div>
                                    <div className="text-sm text-muted-foreground">USDT</div>
                                  </div>
                                </Link>
                              </TableCell>
                              <TableCell className="text-right font-semibold">
                                ${formatNumber(coin.lastPrice)}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className={`flex items-center justify-end gap-1 ${isPositive ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
                                  {isPositive ? (
                                    <TrendingUp className="h-3 w-3" />
                                  ) : (
                                    <TrendingDown className="h-3 w-3" />
                                  )}
                                  <span>
                                    {isPositive ? "+" : ""}{formatNumber(coin.priceChangePercent)}%
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-right text-muted-foreground">
                                ${formatNumber(coin.highPrice)}
                              </TableCell>
                              <TableCell className="text-right text-muted-foreground">
                                ${formatNumber(coin.lowPrice)}
                              </TableCell>
                              <TableCell className="text-right text-muted-foreground">
                                {formatVolume(coin.quoteVolume)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

