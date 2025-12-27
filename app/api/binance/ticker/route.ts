import { NextResponse } from "next/server";

export async function GET() {
  try {
    const response = await fetch("https://api.binance.com/api/v3/ticker/24hr", {
      next: { revalidate: 5 }, // Cache for 5 seconds
    });

    if (!response.ok) {
      throw new Error("Failed to fetch data from Binance");
    }

    const data = await response.json();
    
    // Filter USDT pairs and sort by volume
    const usdtPairs = data
      .filter((item: any) => item.symbol.endsWith("USDT"))
      .sort((a: any, b: any) => parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume))
      .slice(0, 100); // Top 100 by volume

    return NextResponse.json(usdtPairs);
  } catch (error) {
    console.error("Error fetching Binance data:", error);
    return NextResponse.json(
      { error: "Failed to fetch market data" },
      { status: 500 }
    );
  }
}

