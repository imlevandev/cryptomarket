import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "price"; // price, volume, gainers, losers
    
    // Fetch all ticker data
    const response = await fetch("https://api.binance.com/api/v3/ticker/24hr", {
      next: { revalidate: 10 }, // Cache for 10 seconds
    });

    if (!response.ok) {
      throw new Error("Failed to fetch data from Binance");
    }

    const data = await response.json();
    
    // Filter USDT pairs
    let usdtPairs = data.filter((item: any) => item.symbol.endsWith("USDT"));
    
    // Sort based on type
    switch (type) {
      case "price":
        usdtPairs = usdtPairs.sort((a: any, b: any) => 
          parseFloat(b.lastPrice) - parseFloat(a.lastPrice)
        );
        break;
      case "volume":
        usdtPairs = usdtPairs.sort((a: any, b: any) => 
          parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume)
        );
        break;
      case "gainers":
        usdtPairs = usdtPairs.sort((a: any, b: any) => 
          parseFloat(b.priceChangePercent) - parseFloat(a.priceChangePercent)
        );
        break;
      case "losers":
        usdtPairs = usdtPairs.sort((a: any, b: any) => 
          parseFloat(a.priceChangePercent) - parseFloat(b.priceChangePercent)
        );
        break;
    }
    
    // Return top 100
    return NextResponse.json(usdtPairs.slice(0, 100));
  } catch (error) {
    console.error("Error fetching rankings:", error);
    return NextResponse.json(
      { error: "Failed to fetch rankings data" },
      { status: 500 }
    );
  }
}

