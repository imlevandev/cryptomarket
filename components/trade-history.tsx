"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface TradeHistoryProps {
  symbol: string;
}

interface Trade {
  id: number;
  price: number;
  qty: number;
  quoteQty: number;
  time: string;
  isBuyerMaker: boolean;
}

export function TradeHistory({ symbol }: TradeHistoryProps) {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrades = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/binance/trades?symbol=${symbol}&limit=50`);
        if (response.ok) {
          const data = await response.json();
          setTrades(data);
        }
      } catch (error) {
        console.error("Error fetching trades:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrades();
    const interval = setInterval(fetchTrades, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, [symbol]);

  const formatNumber = (num: number, decimals: number = 2) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Recent Trades</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">Loading trades...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Recent Trades</CardTitle>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Price (USDT)</span>
          <span className="ml-auto">Amount</span>
          <span>Time</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[400px] overflow-y-auto">
          <Table>
            <TableBody>
              {trades.map((trade) => (
                <TableRow
                  key={trade.id}
                  className={`hover:bg-muted/50 ${
                    trade.isBuyerMaker ? "bg-[#f6465d]/5" : "bg-[#0ecb81]/5"
                  }`}
                >
                  <TableCell
                    className={`font-medium text-right ${
                      trade.isBuyerMaker ? "text-[#f6465d]" : "text-[#0ecb81]"
                    }`}
                  >
                    {formatNumber(trade.price, 4)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatNumber(trade.qty, 4)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-xs">
                    {trade.time}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

