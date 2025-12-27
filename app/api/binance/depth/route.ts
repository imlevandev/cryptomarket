import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol") || "BTCUSDT";
    const limit = searchParams.get("limit") || "20";

    const response = await fetch(
      `https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=${limit}`,
      {
        next: { revalidate: 1 }, // Cache for 1 second
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch depth data from Binance");
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching depth:", error);
    return NextResponse.json(
      { error: "Failed to fetch depth data" },
      { status: 500 }
    );
  }
}

