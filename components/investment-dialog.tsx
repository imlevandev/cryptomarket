"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Investment } from "./investment-portfolio";

interface InvestmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (investment: Omit<Investment, "id">) => void;
  onUpdate?: (id: string, investment: Omit<Investment, "id">) => void;
  initialData?: Investment;
}

export function InvestmentDialog({
  open,
  onOpenChange,
  onAdd,
  onUpdate,
  initialData,
}: InvestmentDialogProps) {
  const [symbol, setSymbol] = useState("");
  const [name, setName] = useState("");
  const [shares, setShares] = useState("");
  const [price, setPrice] = useState("");
  const [timeHorizon, setTimeHorizon] = useState<"short" | "medium" | "long">("medium");

  useEffect(() => {
    if (initialData) {
      setSymbol(initialData.symbol);
      setName(initialData.name);
      setShares(initialData.shares.toString());
      setPrice(initialData.price.toString());
      setTimeHorizon(initialData.timeHorizon);
    } else {
      setSymbol("");
      setName("");
      setShares("");
      setPrice("");
      setTimeHorizon("medium");
    }
  }, [initialData, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sharesNum = parseFloat(shares);
    const priceNum = parseFloat(price);
    const value = sharesNum * priceNum;
    
    // Calculate a mock change (in real app, this would come from API)
    const change = priceNum * 0.01; // Mock 1% change
    const changePercent = 1.0; // Mock 1% change

    const investmentData = {
      symbol: symbol.toUpperCase(),
      name,
      shares: sharesNum,
      price: priceNum,
      value,
      change,
      changePercent,
      timeHorizon,
    };

    if (initialData && onUpdate) {
      onUpdate(initialData.id, investmentData);
    } else {
      onAdd(investmentData);
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Investment" : "Add New Investment"}</DialogTitle>
          <DialogDescription>
            {initialData 
              ? "Update your investment details." 
              : "Add a new investment to your portfolio."
            }
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="symbol">Symbol</Label>
              <Input
                id="symbol"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder="AAPL"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="name">Company Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Apple Inc."
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="shares">Shares</Label>
              <Input
                id="shares"
                type="number"
                step="0.01"
                value={shares}
                onChange={(e) => setShares(e.target.value)}
                placeholder="100"
                required
                min="0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="price">Price per Share</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="175.50"
                required
                min="0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="timeHorizon">Time Horizon</Label>
              <Select value={timeHorizon} onValueChange={(value: "short" | "medium" | "long") => setTimeHorizon(value)}>
                <SelectTrigger id="timeHorizon">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short Term (0-1 years)</SelectItem>
                  <SelectItem value="medium">Medium Term (1-5 years)</SelectItem>
                  <SelectItem value="long">Long Term (5+ years)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {initialData ? "Update" : "Add"} Investment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

