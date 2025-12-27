import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol") || "BTCUSDT";
    const limit = searchParams.get("limit") || "50";

    const response = await fetch(
      `https://api.binance.com/api/v3/trades?symbol=${symbol}&limit=${limit}`,
      {
        next: { revalidate: 2 }, // Cache for 2 seconds
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch trades data from Binance");
    }

    const data = await response.json();
    
    // Transform trades data
    const formattedTrades = data.map((trade: any) => ({
      id: trade.id,
      price: parseFloat(trade.price),
      qty: parseFloat(trade.qty),
      quoteQty: parseFloat(trade.quoteQty),
      time: new Date(trade.time).toLocaleTimeString("en-US", { 
        hour: "2-digit", 
        minute: "2-digit", 
        second: "2-digit" 
      }),
      isBuyerMaker: trade.isBuyerMaker,
    }));

    return NextResponse.json(formattedTrades);
  } catch (error) {
    console.error("Error fetching trades:", error);
    return NextResponse.json(
      { error: "Failed to fetch trades data" },
      { status: 500 }
    );
  }
}

