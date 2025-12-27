"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { InvestmentDialog } from "./investment-dialog";
import { InvestmentTable } from "./investment-table";
import { PerformanceChart } from "./performance-chart";
import { TimeHorizonSelector } from "./time-horizon-selector";
import { MarketTrends } from "./market-trends";

export interface Investment {
  id: string;
  symbol: string;
  name: string;
  shares: number;
  price: number;
  value: number;
  change: number;
  changePercent: number;
  timeHorizon: "short" | "medium" | "long";
}

const mockInvestments: Investment[] = [
  {
    id: "1",
    symbol: "AAPL",
    name: "Apple Inc.",
    shares: 50,
    price: 175.50,
    value: 8775,
    change: 2.30,
    changePercent: 1.33,
    timeHorizon: "long",
  },
  {
    id: "2",
    symbol: "MSFT",
    name: "Microsoft Corporation",
    shares: 30,
    price: 380.25,
    value: 11407.5,
    change: -1.20,
    changePercent: -0.31,
    timeHorizon: "long",
  },
  {
    id: "3",
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    shares: 25,
    price: 142.80,
    value: 3570,
    change: 0.95,
    changePercent: 0.67,
    timeHorizon: "medium",
  },
  {
    id: "4",
    symbol: "TSLA",
    name: "Tesla Inc.",
    shares: 15,
    price: 245.60,
    value: 3684,
    change: -3.40,
    changePercent: -1.37,
    timeHorizon: "short",
  },
  {
    id: "5",
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    shares: 20,
    price: 485.30,
    value: 9706,
    change: 8.50,
    changePercent: 1.78,
    timeHorizon: "long",
  },
];

export function InvestmentPortfolio() {
  const [investments, setInvestments] = useState<Investment[]>(mockInvestments);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTimeHorizon, setSelectedTimeHorizon] = useState<"all" | "short" | "medium" | "long">("all");

  const totalValue = investments.reduce((sum, inv) => sum + inv.value, 0);
  const totalChange = investments.reduce((sum, inv) => sum + (inv.change * inv.shares), 0);
  const totalChangePercent = totalValue > 0 ? (totalChange / (totalValue - totalChange)) * 100 : 0;

  const filteredInvestments = selectedTimeHorizon === "all" 
    ? investments 
    : investments.filter(inv => inv.timeHorizon === selectedTimeHorizon);

  const handleAddInvestment = (newInvestment: Omit<Investment, "id">) => {
    const investment: Investment = {
      ...newInvestment,
      id: Date.now().toString(),
    };
    setInvestments([...investments, investment]);
  };

  const handleUpdateInvestment = (id: string, updates: Partial<Investment>) => {
    setInvestments(investments.map(inv => 
      inv.id === id ? { ...inv, ...updates } : inv
    ));
  };

  const handleDeleteInvestment = (id: string) => {
    setInvestments(investments.filter(inv => inv.id !== id));
  };

  return (
    <div className="min-h-screen bg-background p-6 space-y-6 max-w-[1920px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Investment Portfolio</h1>
          <p className="text-muted-foreground mt-1">Manage your investments and track performance</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Investment
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Portfolio Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalChange >= 0 ? "+" : ""}${totalChange.toFixed(2)} ({totalChangePercent >= 0 ? "+" : ""}{totalChangePercent.toFixed(2)}%)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gain/Loss</CardTitle>
            {totalChange >= 0 ? (
              <TrendingUp className="h-4 w-4 text-foreground" />
            ) : (
              <TrendingDown className="h-4 w-4 text-foreground" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalChange >= 0 ? "text-foreground" : "text-foreground"}`}>
              {totalChange >= 0 ? "+" : ""}${totalChange.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalChangePercent >= 0 ? "+" : ""}{totalChangePercent.toFixed(2)}% overall
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Holdings</CardTitle>
            <Badge variant="outline">{investments.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{investments.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {filteredInvestments.length} visible
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Return</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {investments.length > 0 
                ? (investments.reduce((sum, inv) => sum + inv.changePercent, 0) / investments.length).toFixed(2)
                : "0.00"
              }%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Weighted average
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <CardTitle>Performance Chart</CardTitle>
                <CardDescription>Portfolio value over time (updates every 3 seconds)</CardDescription>
              </div>
              <TimeHorizonSelector 
                value={selectedTimeHorizon}
                onChange={setSelectedTimeHorizon}
              />
            </div>
          </CardHeader>
          <CardContent className="w-full">
            <PerformanceChart investments={filteredInvestments} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Time Horizon Distribution</CardTitle>
            <CardDescription>Investment allocation by time horizon</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(["short", "medium", "long"] as const).map((horizon) => {
                const horizonInvestments = investments.filter(inv => inv.timeHorizon === horizon);
                const horizonValue = horizonInvestments.reduce((sum, inv) => sum + inv.value, 0);
                const percentage = totalValue > 0 ? (horizonValue / totalValue) * 100 : 0;
                
                return (
                  <div key={horizon} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="capitalize font-medium">{horizon} Term</span>
                      <span className="text-muted-foreground">
                        ${horizonValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-foreground transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Investment Holdings</CardTitle>
          <CardDescription>Your current investment positions</CardDescription>
        </CardHeader>
        <CardContent>
          <InvestmentTable 
            investments={filteredInvestments}
            onUpdate={handleUpdateInvestment}
            onDelete={handleDeleteInvestment}
          />
        </CardContent>
      </Card>

      <MarketTrends />

      <InvestmentDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAdd={handleAddInvestment}
      />
    </div>
  );
}

