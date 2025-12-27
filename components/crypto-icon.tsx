"use client";

import Image from "next/image";
import { useState } from "react";

interface CryptoIconProps {
  symbol: string;
  size?: number;
  className?: string;
}

export function CryptoIcon({ symbol, size = 24, className = "" }: CryptoIconProps) {
  const [error, setError] = useState(false);
  
  // Get base symbol (remove USDT, BUSD, etc.)
  const baseSymbol = symbol.replace(/USDT|BUSD|USDC|FDUSD|USD$/i, "").toUpperCase();
  
  // Try multiple icon sources
  const iconUrls = [
    `https://assets.coincap.io/assets/icons/${baseSymbol.toLowerCase()}@2x.png`,
    `https://cryptoicons.org/api/icon/${baseSymbol.toLowerCase()}/200`,
    `https://coin-images.coingecko.com/coins/images/${getCoinGeckoId(baseSymbol)}/small/${baseSymbol.toLowerCase()}.png`,
  ];

  if (error) {
    return (
      <div 
        className={`rounded-full bg-muted flex items-center justify-center ${className}`}
        style={{ width: size, height: size }}
      >
        <span className="text-xs font-semibold" style={{ fontSize: size * 0.4 }}>
          {baseSymbol.slice(0, 2)}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <Image
        src={iconUrls[0]}
        alt={baseSymbol}
        width={size}
        height={size}
        className="rounded-full"
        onError={() => setError(true)}
        unoptimized
      />
    </div>
  );
}

// Helper function to get CoinGecko IDs for popular coins
function getCoinGeckoId(symbol: string): string {
  const coinMap: Record<string, string> = {
    "BTC": "1",
    "ETH": "279",
    "BNB": "1839",
    "SOL": "4128",
    "XRP": "52",
    "ADA": "2010",
    "DOGE": "5",
    "DOT": "6636",
    "MATIC": "3890",
    "AVAX": "5805",
    "LINK": "1975",
    "UNI": "12504",
    "ATOM": "3794",
    "LTC": "2",
    "BCH": "1831",
    "ALGO": "4030",
    "VET": "3077",
    "FIL": "2300",
    "TRX": "1958",
  };
  return coinMap[symbol] || "1";
}

