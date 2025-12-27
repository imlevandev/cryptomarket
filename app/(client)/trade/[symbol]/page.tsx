"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, ArrowLeft } from "lucide-react";
import { CryptoIcon } from "@/components/crypto-icon";
import Link from "next/link";
import { CandlestickChart } from "@/components/candlestick-chart";
import { OrderBook } from "@/components/order-book";
import { TradeHistory } from "@/components/trade-history";
import { DepthChart } from "@/components/depth-chart";

interface TickerData {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  priceChange: string;
  volume: string;
  quoteVolume: string;
  highPrice: string;
  lowPrice: string;
  bidPrice: string;
  askPrice: string;
}

export default function TradePage() {
  const params = useParams();
  const symbol = (params.symbol as string).toUpperCase();
  const baseSymbol = symbol.replace("USDT", "");
  
  const [tickerData, setTickerData] = useState<TickerData | null>(null);
  const [orderType, setOrderType] = useState<"limit" | "market">("limit");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");

  useEffect(() => {
    const fetchTicker = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/ticker/${symbol}`);
        if (response.ok) {
          const data = await response.json();
          setTickerData(data);
          if (!price) {
            setPrice(data.lastPrice);
          }
        }
      } catch (error) {
        console.error("Error fetching ticker:", error);
      }
    };

    fetchTicker();
    const interval = setInterval(fetchTicker, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, [symbol, price]);

  const formatNumber = (num: string | number, decimals: number = 2) => {
    const n = typeof num === "string" ? parseFloat(num) : num;
    if (isNaN(n)) return "0.00";
    return n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  if (!tickerData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        </main>
      </div>
    );
  }

  const changePercent = parseFloat(tickerData.priceChangePercent);
  const isPositive = changePercent >= 0;
  const total = price && quantity ? (parseFloat(price) * parseFloat(quantity)).toFixed(2) : "0.00";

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
            <CryptoIcon symbol={symbol} size={40} />
            <div>
              <h1 className="text-2xl font-bold">{baseSymbol} / USDT</h1>
              <div className="flex items-center gap-2">
                <span className="text-xl font-semibold">${formatNumber(tickerData.lastPrice)}</span>
                <Badge className={isPositive ? "bg-[#0ecb81] text-white" : "bg-[#f6465d] text-white"}>
                  {isPositive ? "+" : ""}{formatNumber(tickerData.priceChangePercent)}%
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left Sidebar - Order Book */}
          <div className="lg:col-span-2 space-y-4">
            <OrderBook symbol={symbol} />
          </div>

          {/* Center - Chart and Trading */}
          <div className="lg:col-span-7 space-y-4">
            {/* Chart Section */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Trading Chart</CardTitle>
              </CardHeader>
              <CardContent>
                <CandlestickChart symbol={symbol} />
              </CardContent>
            </Card>

            {/* Market Stats */}
            <div className="grid grid-cols-4 gap-3">
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="text-xs text-muted-foreground mb-1">24h High</div>
                  <div className="text-base font-semibold text-[#0ecb81]">
                    ${formatNumber(tickerData.highPrice)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="text-xs text-muted-foreground mb-1">24h Low</div>
                  <div className="text-base font-semibold text-[#f6465d]">
                    ${formatNumber(tickerData.lowPrice)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="text-xs text-muted-foreground mb-1">24h Volume</div>
                  <div className="text-base font-semibold">
                    {formatNumber(parseFloat(tickerData.quoteVolume) / 1000000)}M
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="text-xs text-muted-foreground mb-1">Last Price</div>
                  <div className="text-base font-semibold">
                    ${formatNumber(tickerData.lastPrice)}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Depth Chart */}
            <DepthChart symbol={symbol} />
          </div>

          {/* Right Sidebar - Trading Panel and Trade History */}
          <div className="lg:col-span-3 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Place Order</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs value={orderType} onValueChange={(v) => setOrderType(v as "limit" | "market")}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="limit">Limit</TabsTrigger>
                    <TabsTrigger value="market">Market</TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={side === "buy" ? "default" : "outline"}
                    className={`${side === "buy" ? "bg-[#0ecb81] hover:bg-[#0ecb81]/90 text-white" : ""}`}
                    onClick={() => setSide("buy")}
                  >
                    Buy {baseSymbol}
                  </Button>
                  <Button
                    variant={side === "sell" ? "default" : "outline"}
                    className={`${side === "sell" ? "bg-[#f6465d] hover:bg-[#f6465d]/90 text-white" : ""}`}
                    onClick={() => setSide("sell")}
                  >
                    Sell {baseSymbol}
                  </Button>
                </div>

                {orderType === "limit" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="price" className="text-sm">Price (USDT)</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs"
                        onClick={() => setPrice(tickerData.lastPrice)}
                      >
                        Market
                      </Button>
                    </div>
                    <Input
                      id="price"
                      type="number"
                      step="0.0001"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="0.00"
                      className="text-sm"
                    />
                    <div className="flex gap-1 text-xs">
                      {[
                        parseFloat(tickerData.bidPrice) * 0.99,
                        parseFloat(tickerData.bidPrice),
                        parseFloat(tickerData.askPrice),
                        parseFloat(tickerData.askPrice) * 1.01,
                      ].map((p, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          size="sm"
                          className="h-6 text-xs flex-1"
                          onClick={() => setPrice(p.toFixed(4))}
                        >
                          {p.toFixed(4)}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="quantity" className="text-sm">Quantity ({baseSymbol})</Label>
                    <div className="flex gap-1">
                      {[25, 50, 75, 100].map((pct) => (
                        <Button
                          key={pct}
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs"
                          onClick={() => {
                            // Calculate quantity based on percentage of available balance
                            const estimatedBalance = 1000; // This would come from user's actual balance
                            const qty = (estimatedBalance * (pct / 100)) / parseFloat(price || tickerData.lastPrice);
                            setQuantity(qty.toFixed(4));
                          }}
                        >
                          {pct}%
                        </Button>
                      ))}
                    </div>
                  </div>
                  <Input
                    id="quantity"
                    type="number"
                    step="0.0001"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="0.00"
                    className="text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">Total (USDT)</Label>
                  <div className="p-3 bg-muted rounded-md font-semibold text-sm">
                    ${total}
                  </div>
                </div>

                <Button
                  className={`w-full ${side === "buy" ? "bg-[#0ecb81] hover:bg-[#0ecb81]/90 text-white" : "bg-[#f6465d] hover:bg-[#f6465d]/90 text-white"}`}
                  size="lg"
                >
                  {side === "buy" ? "Buy" : "Sell"} {baseSymbol}
                </Button>

                <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t">
                  <div className="flex justify-between">
                    <span>Available Balance:</span>
                    <span>0.00 USDT</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Fee:</span>
                    <span>0.00 USDT</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trade History */}
            <TradeHistory symbol={symbol} />
          </div>
        </div>
      </main>
    </div>
  );
}

