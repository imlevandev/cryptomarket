import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol") || "BTCUSDT";
    const interval = searchParams.get("interval") || "1h";
    const limit = searchParams.get("limit") || "24";

    const response = await fetch(
      `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`,
      {
        next: { revalidate: 10 }, // Cache for 10 seconds
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch klines data from Binance");
    }

    const data = await response.json();
    
    // Transform klines data to a more usable format
    const formattedData = data.map((kline: any[]) => ({
      time: new Date(kline[0]).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      open: parseFloat(kline[1]),
      high: parseFloat(kline[2]),
      low: parseFloat(kline[3]),
      close: parseFloat(kline[4]),
      volume: parseFloat(kline[5]),
    }));

    return NextResponse.json(formattedData);
  } catch (error) {
    console.error("Error fetching klines data:", error);
    return NextResponse.json(
      { error: "Failed to fetch klines data" },
      { status: 500 }
    );
  }
}

