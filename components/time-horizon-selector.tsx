"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TimeHorizonSelectorProps {
  value: "all" | "short" | "medium" | "long";
  onChange: (value: "all" | "short" | "medium" | "long") => void;
}

export function TimeHorizonSelector({ value, onChange }: TimeHorizonSelectorProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select time horizon" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Time Horizons</SelectItem>
        <SelectItem value="short">Short Term (0-1 years)</SelectItem>
        <SelectItem value="medium">Medium Term (1-5 years)</SelectItem>
        <SelectItem value="long">Long Term (5+ years)</SelectItem>
      </SelectContent>
    </Select>
  );
}

