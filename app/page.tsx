import { Header } from "@/components/header";
import { BinanceMarkets } from "@/components/binance-markets";
import { MarketOverview } from "@/components/market-overview";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <MarketOverview />
        <BinanceMarkets />
      </main>
    </div>
  );
}
