"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface OrderBookProps {
  symbol: string;
}

interface OrderBookData {
  bids: Array<[string, string]>; // [price, quantity]
  asks: Array<[string, string]>; // [price, quantity]
}

export function OrderBook({ symbol }: OrderBookProps) {
  const [orderBook, setOrderBook] = useState<OrderBookData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrderBook = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/depth?symbol=${symbol}&limit=20`);
        if (response.ok) {
          const data = await response.json();
          setOrderBook({
            bids: data.bids.slice(0, 20).reverse(), // Reverse to show lowest first
            asks: data.asks.slice(0, 20),
          });
        }
      } catch (error) {
        console.error("Error fetching order book:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderBook();
    const interval = setInterval(fetchOrderBook, 1000); // Update every second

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

  const calculateTotal = (orders: Array<[string, string]>, index: number) => {
    return orders
      .slice(0, index + 1)
      .reduce((sum, [, qty]) => sum + parseFloat(qty), 0);
  };

  const maxTotal = orderBook
    ? Math.max(
        ...orderBook.asks.map((_, i) => calculateTotal(orderBook.asks, i)),
        ...orderBook.bids.map((_, i) => calculateTotal(orderBook.bids, i))
      )
    : 0;

  if (loading || !orderBook) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Order Book</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">Loading order book...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Order Book</CardTitle>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Price (USDT)</span>
          <span className="ml-auto">Amount</span>
          <span>Total</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {/* Sell Orders (Asks) */}
        <div className="space-y-0">
          {orderBook.asks.map(([price, qty], index) => {
            const total = calculateTotal(orderBook.asks, index);
            const percentage = (total / maxTotal) * 100;
            return (
              <div
                key={`ask-${index}`}
                className="relative flex items-center text-sm hover:bg-muted/50 cursor-pointer group"
              >
                <div
                  className="absolute right-0 h-full bg-[#f6465d]/10"
                  style={{ width: `${percentage}%` }}
                />
                <div className="relative flex items-center justify-between w-full px-3 py-1">
                  <span className="text-[#f6465d] font-medium w-24 text-right">
                    {formatNumber(price, 4)}
                  </span>
                  <span className="text-muted-foreground w-24 text-right">
                    {formatNumber(qty, 4)}
                  </span>
                  <span className="text-muted-foreground w-24 text-right">
                    {formatNumber(total, 4)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Current Price Indicator */}
        <div className="border-y py-2 px-3 bg-muted/30">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Spread</span>
            <span className="font-semibold">
              {orderBook.asks.length > 0 && orderBook.bids.length > 0
                ? formatNumber(
                    parseFloat(orderBook.asks[0][0]) - parseFloat(orderBook.bids[0][0]),
                    4
                  )
                : "0.00"}
            </span>
          </div>
        </div>

        {/* Buy Orders (Bids) */}
        <div className="space-y-0">
          {orderBook.bids.map(([price, qty], index) => {
            const total = calculateTotal(orderBook.bids, index);
            const percentage = (total / maxTotal) * 100;
            return (
              <div
                key={`bid-${index}`}
                className="relative flex items-center text-sm hover:bg-muted/50 cursor-pointer group"
              >
                <div
                  className="absolute right-0 h-full bg-[#0ecb81]/10"
                  style={{ width: `${percentage}%` }}
                />
                <div className="relative flex items-center justify-between w-full px-3 py-1">
                  <span className="text-[#0ecb81] font-medium w-24 text-right">
                    {formatNumber(price, 4)}
                  </span>
                  <span className="text-muted-foreground w-24 text-right">
                    {formatNumber(qty, 4)}
                  </span>
                  <span className="text-muted-foreground w-24 text-right">
                    {formatNumber(total, 4)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

