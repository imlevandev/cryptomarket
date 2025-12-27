"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Edit, Trash2 } from "lucide-react";
import { Investment } from "./investment-portfolio";
import { InvestmentDialog } from "./investment-dialog";
import { useState } from "react";

interface InvestmentTableProps {
  investments: Investment[];
  onUpdate: (id: string, updates: Partial<Investment>) => void;
  onDelete: (id: string) => void;
}

export function InvestmentTable({ investments, onUpdate, onDelete }: InvestmentTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleEdit = (investment: Investment) => {
    setEditingId(investment.id);
  };

  const handleUpdate = (id: string, updates: Partial<Investment>) => {
    onUpdate(id, updates);
    setEditingId(null);
  };

  const getTimeHorizonColor = (horizon: string) => {
    switch (horizon) {
      case "short":
        return "bg-muted";
      case "medium":
        return "bg-secondary";
      case "long":
        return "bg-foreground text-background";
      default:
        return "bg-muted";
    }
  };

  if (investments.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No investments found. Add your first investment to get started.
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Shares</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Change</TableHead>
              <TableHead>Time Horizon</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {investments.map((investment) => (
              <TableRow key={investment.id}>
                <TableCell className="font-medium">{investment.symbol}</TableCell>
                <TableCell>{investment.name}</TableCell>
                <TableCell>{investment.shares}</TableCell>
                <TableCell>${investment.price.toFixed(2)}</TableCell>
                <TableCell>${investment.value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {investment.change >= 0 ? (
                      <TrendingUp className="h-3 w-3 text-foreground" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-foreground" />
                    )}
                    <span className={investment.change >= 0 ? "text-foreground" : "text-foreground"}>
                      {investment.change >= 0 ? "+" : ""}${investment.change.toFixed(2)} ({investment.changePercent >= 0 ? "+" : ""}{investment.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={getTimeHorizonColor(investment.timeHorizon)}>
                    {investment.timeHorizon}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(investment)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(investment.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingId && (
        <InvestmentDialog
          open={true}
          onOpenChange={(open) => !open && setEditingId(null)}
          onAdd={() => {}}
          onUpdate={(id, investment) => {
            handleUpdate(id, investment);
          }}
          initialData={investments.find(inv => inv.id === editingId)}
        />
      )}
    </>
  );
}

