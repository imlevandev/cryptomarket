"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  User, 
  Shield, 
  Star, 
  TrendingUp, 
  Wallet, 
  CheckCircle2, 
  XCircle,
  Crown,
  Eye,
  EyeOff,
  Settings,
  Heart
} from "lucide-react";
import { CryptoIcon } from "@/components/crypto-icon";
import Link from "next/link";

interface UserData {
  uid: string;
  email?: string;
  fullName?: string;
  phone?: string;
  vipLevel: number;
  isVerified: boolean;
  estimatedBalance: number;
  totalPnl: number;
  totalPnlPercent: number;
}

interface Holding {
  symbol: string;
  amount: number;
  value: number;
  price: number;
  change: number;
  changePercent: number;
}

interface NewListing {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  volume: number;
  listedAt: string;
}

export default function ProfilePage() {
  // Initialize userData from localStorage or use defaults
  const getInitialUserData = (): UserData => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          return {
            uid: user.uid || "12345678",
            email: user.email,
            fullName: user.fullName,
            phone: user.phone,
            vipLevel: user.vipLevel || 0,
            isVerified: user.isVerified || false,
            estimatedBalance: user.estimatedBalance || 0,
            totalPnl: 0,
            totalPnlPercent: 0,
          };
        } catch (error) {
          console.error("Error parsing user data from localStorage:", error);
        }
      }
    }
    return {
      uid: "12345678",
      vipLevel: 0,
      isVerified: false,
      estimatedBalance: 0,
      totalPnl: 0,
      totalPnlPercent: 0,
    };
  };

  const [userData, setUserData] = useState<UserData>(getInitialUserData());
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [newListings, setNewListings] = useState<NewListing[]>([]);
  const [topGainers, setTopGainers] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoriteCoinData, setFavoriteCoinData] = useState<Record<string, any>>({});
  const [showBalance, setShowBalance] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Update userData from localStorage when component mounts
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          setUserData(prev => ({
            ...prev,
            uid: user.uid || prev.uid,
            email: user.email || prev.email,
            fullName: user.fullName || prev.fullName,
            phone: user.phone || prev.phone,
            vipLevel: user.vipLevel !== undefined ? user.vipLevel : prev.vipLevel,
            isVerified: user.isVerified !== undefined ? user.isVerified : prev.isVerified,
            estimatedBalance: user.estimatedBalance !== undefined ? user.estimatedBalance : prev.estimatedBalance,
          }));
        } catch (error) {
          console.error("Error parsing user data from localStorage:", error);
        }
      }
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
        const uid = userData.uid;
        
        // Fetch user profile from backend
        let currentFavorites = favorites;
        try {
          const profileResponse = await fetch(`${apiBase}/user/profile/${uid}`);
          if (profileResponse.ok) {
            const profile = await profileResponse.json();
            setUserData(prev => ({
              ...prev,
              ...profile,
            }));
            currentFavorites = profile.favorites || [];
            setFavorites(currentFavorites);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
        }

        // Fetch user holdings from backend
        try {
          const holdingsResponse = await fetch(`${apiBase}/user/holdings/${uid}`);
          if (holdingsResponse.ok) {
            const holdingsData = await holdingsResponse.json();
            // Transform holdings data to match frontend format
            const transformedHoldings = await Promise.all(
              holdingsData.map(async (holding: any) => {
                try {
                  const tickerResponse = await fetch(`${apiBase}/binance/ticker/${holding.symbol}`);
                  if (tickerResponse.ok) {
                    const ticker = await tickerResponse.json();
                    return {
                      symbol: holding.symbol,
                      amount: holding.amount,
                      value: holding.amount * parseFloat(ticker.lastPrice),
                      price: parseFloat(ticker.lastPrice),
                      change: parseFloat(ticker.priceChange),
                      changePercent: parseFloat(ticker.priceChangePercent),
                    };
                  }
                } catch (error) {
                  console.error(`Error fetching ticker for ${holding.symbol}:`, error);
                }
                return null;
              })
            );
            setHoldings(transformedHoldings.filter((h): h is Holding => h !== null));
          }
        } catch (error) {
          console.error("Error fetching holdings:", error);
          // Fallback to mock data
          const mockHoldings: Holding[] = [
          {
            symbol: "BTCUSDT",
            amount: 0.5,
            value: 21500,
            price: 43000,
            change: 1200,
            changePercent: 2.87,
          },
          {
            symbol: "ETHUSDT",
            amount: 10,
            value: 25000,
            price: 2500,
            change: -50,
            changePercent: -1.96,
          },
          {
            symbol: "BNBUSDT",
            amount: 50,
            value: 15000,
            price: 300,
            change: 15,
            changePercent: 5.26,
          },
          {
            symbol: "SOLUSDT",
            amount: 100,
            value: 12000,
            price: 120,
            change: 8,
            changePercent: 7.14,
          },
          {
            symbol: "ADAUSDT",
            amount: 5000,
            value: 2500,
            price: 0.5,
            change: 0.02,
            changePercent: 4.17,
          },
        ];
        setHoldings(mockHoldings);
        }

        // Fetch new listings
        const response = await fetch(`${apiBase}/binance/rankings?type=volume`);
        if (response.ok) {
          const data = await response.json();
          const listings = data.slice(0, 10).map((item: any) => ({
            symbol: item.symbol,
            name: item.symbol.replace("USDT", ""),
            price: parseFloat(item.lastPrice),
            changePercent: parseFloat(item.priceChangePercent),
            volume: parseFloat(item.quoteVolume),
            listedAt: "Recently",
          }));
          setNewListings(listings);
        }

        // Fetch top gainers
        const gainersResponse = await fetch(`${apiBase}/binance/rankings?type=gainers`);
        if (gainersResponse.ok) {
          const data = await gainersResponse.json();
          setTopGainers(data.slice(0, 10));
        }

        // Fetch data for favorite coins that are not in topGainers or newListings
        if (currentFavorites.length > 0) {
          const allAvailableSymbols = new Set([
            ...topGainers.map((c: any) => c.symbol),
            ...newListings.map((c: any) => c.symbol),
          ]);
          
          const missingFavorites = currentFavorites.filter(symbol => !allAvailableSymbols.has(symbol));
          
          if (missingFavorites.length > 0) {
            const favoriteDataPromises = missingFavorites.map(async (symbol) => {
              try {
                const tickerResponse = await fetch(`${apiBase}/binance/ticker/${symbol}`);
                if (tickerResponse.ok) {
                  const ticker = await tickerResponse.json();
                  return {
                    symbol,
                    data: {
                      price: parseFloat(ticker.lastPrice || "0"),
                      changePercent: parseFloat(ticker.priceChangePercent || "0"),
                      volume: parseFloat(ticker.quoteVolume || "0"),
                    },
                  };
                }
              } catch (error) {
                console.error(`Error fetching ticker for favorite ${symbol}:`, error);
              }
              return null;
            });

            const favoriteDataResults = await Promise.all(favoriteDataPromises);
            const newFavoriteCoinData: Record<string, any> = {};
            favoriteDataResults.forEach((result) => {
              if (result) {
                newFavoriteCoinData[result.symbol] = result.data;
              }
            });
            
            if (Object.keys(newFavoriteCoinData).length > 0) {
              setFavoriteCoinData(prev => ({ ...prev, ...newFavoriteCoinData }));
            }
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (userData.uid) {
      fetchData();
      const interval = setInterval(fetchData, 30000);
      return () => clearInterval(interval);
    }
  }, [userData.uid]);

  const formatNumber = (num: number | undefined | null, decimals: number = 2) => {
    if (num === undefined || num === null || isNaN(num)) {
      return "0.00";
    }
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  const formatVolume = (num: number) => {
    if (num >= 1000000000) return `$${(num / 1000000000).toFixed(2)}B`;
    if (num >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  const toggleFavorite = async (symbol: string) => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const uid = userData.uid;
    
    try {
      const response = await fetch(`${apiBase}/user/favorites/${uid}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symbol }),
      });
      
      if (response.ok) {
        const updatedFavorites = await response.json();
        setFavorites(updatedFavorites);
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      // Fallback to local state update
      setFavorites(prev => 
        prev.includes(symbol) 
          ? prev.filter(s => s !== symbol)
          : [...prev, symbol]
      );
    }
  };

  const totalValue = holdings.reduce((sum, h) => sum + h.value, 0);
  const totalPnl = holdings.reduce((sum, h) => sum + (h.change * h.amount), 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">My Account</h1>
          <p className="text-muted-foreground">Manage your holdings and trading preferences</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - User Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* User Profile Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Profile</CardTitle>
                  <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-foreground flex items-center justify-center">
                    <User className="h-8 w-8 text-background" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{userData.fullName || "User"}</span>
                      {userData.isVerified && (
                        <Badge className="bg-[#0ecb81] text-white">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    {userData.email && (
                      <div className="text-sm text-muted-foreground mt-1">{userData.email}</div>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <Crown className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm text-muted-foreground">VIP {userData.vipLevel}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">UID</span>
                    <span className="font-mono font-semibold">{userData.uid}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Account Status</span>
                    <Badge variant={userData.isVerified ? "default" : "outline"}>
                      {userData.isVerified ? "Verified" : "Unverified"}
                    </Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">VIP Level</span>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Crown
                          key={i}
                          className={`h-3 w-3 ${
                            i < userData.vipLevel ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {!userData.isVerified && (
                  <Button className="w-full" variant="outline">
                    <Shield className="h-4 w-4 mr-2" />
                    Verify Account
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Estimated Balance */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Estimated Balance</CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowBalance(!showBalance)}
                  >
                    {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold">
                      {showBalance ? `$${formatNumber(userData.estimatedBalance)}` : "****"}
                    </div>
                    <div className={`flex items-center gap-1 mt-1 text-sm ${userData.totalPnl >= 0 ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
                      <TrendingUp className="h-3 w-3" />
                      <span>
                        {userData.totalPnl >= 0 ? "+" : ""}${formatNumber(userData.totalPnl)} ({userData.totalPnlPercent >= 0 ? "+" : ""}{formatNumber(userData.totalPnlPercent)}%)
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Available</div>
                      <div className="font-semibold">
                        {showBalance ? `$${formatNumber(userData.estimatedBalance * 0.7)}` : "****"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">In Orders</div>
                      <div className="font-semibold">
                        {showBalance ? `$${formatNumber(userData.estimatedBalance * 0.3)}` : "****"}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="holdings" className="space-y-4">
              <TabsList>
                <TabsTrigger value="holdings">Current Holdings</TabsTrigger>
                <TabsTrigger value="new-listings">New Listings</TabsTrigger>
                <TabsTrigger value="favorites">Favorites</TabsTrigger>
                <TabsTrigger value="top-gainers">Top Gainers</TabsTrigger>
              </TabsList>

              <TabsContent value="holdings" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Market Position</CardTitle>
                        <CardDescription>Your current cryptocurrency holdings</CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Total Value</div>
                        <div className="text-xl font-bold">${formatNumber(totalValue)}</div>
                        <div className={`text-sm ${totalPnl >= 0 ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
                          {totalPnl >= 0 ? "+" : ""}${formatNumber(totalPnl)}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Asset</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">Value</TableHead>
                            <TableHead className="text-right">24h Change</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {holdings.map((holding) => {
                            const baseSymbol = holding.symbol.replace("USDT", "");
                            const isPositive = holding.changePercent >= 0;
                            return (
                              <TableRow key={holding.symbol}>
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <CryptoIcon symbol={holding.symbol} size={32} />
                                    <div>
                                      <div className="font-semibold">{baseSymbol}</div>
                                      <div className="text-sm text-muted-foreground">USDT</div>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right font-medium">
                                  {formatNumber(holding.amount, 4)}
                                </TableCell>
                                <TableCell className="text-right">
                                  ${formatNumber(holding.price)}
                                </TableCell>
                                <TableCell className="text-right font-semibold">
                                  ${formatNumber(holding.value)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className={`flex items-center justify-end gap-1 ${isPositive ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
                                    {isPositive ? (
                                      <TrendingUp className="h-3 w-3" />
                                    ) : (
                                      <TrendingUp className="h-3 w-3 rotate-180" />
                                    )}
                                    <span>
                                      {isPositive ? "+" : ""}{formatNumber(holding.changePercent)}%
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <Link href={`/trade/${holding.symbol}`}>
                                      <Button variant="ghost" size="sm">Trade</Button>
                                    </Link>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => toggleFavorite(holding.symbol)}
                                    >
                                      <Heart
                                        className={`h-4 w-4 ${
                                          favorites.includes(holding.symbol)
                                            ? "fill-[#f6465d] text-[#f6465d]"
                                            : ""
                                        }`}
                                      />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="new-listings" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Popular New Listings</CardTitle>
                    <CardDescription>Recently listed cryptocurrencies with high trading volume</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Coin</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">24h Change</TableHead>
                            <TableHead className="text-right">24h Volume</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {newListings.map((listing) => {
                            const isPositive = listing.changePercent >= 0;
                            return (
                              <TableRow key={listing.symbol}>
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <CryptoIcon symbol={listing.symbol} size={24} />
                                    <div>
                                      <div className="font-semibold">{listing.name}</div>
                                      <div className="text-xs text-muted-foreground">{listing.listedAt}</div>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right font-semibold">
                                  ${formatNumber(listing.price)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className={`flex items-center justify-end gap-1 ${isPositive ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
                                    {isPositive ? (
                                      <TrendingUp className="h-3 w-3" />
                                    ) : (
                                      <TrendingUp className="h-3 w-3 rotate-180" />
                                    )}
                                    <span>
                                      {isPositive ? "+" : ""}{formatNumber(listing.changePercent)}%
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right text-muted-foreground">
                                  {formatVolume(listing.volume)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <Link href={`/price/${listing.symbol}`}>
                                      <Button variant="ghost" size="sm">View</Button>
                                    </Link>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => toggleFavorite(listing.symbol)}
                                    >
                                      <Heart
                                        className={`h-4 w-4 ${
                                          favorites.includes(listing.symbol)
                                            ? "fill-[#f6465d] text-[#f6465d]"
                                            : ""
                                        }`}
                                      />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="favorites" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Favorites</CardTitle>
                    <CardDescription>Your favorite cryptocurrencies</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {favorites.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No favorites yet</p>
                        <p className="text-sm mt-2">Click the heart icon on any coin to add it to favorites</p>
                      </div>
                    ) : (
                      <div className="rounded-md border overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Coin</TableHead>
                              <TableHead className="text-right">Price</TableHead>
                              <TableHead className="text-right">24h Change</TableHead>
                              <TableHead className="text-right">24h Volume</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {favorites.map((symbol) => {
                              // Find coin data from top gainers or new listings
                              const coinData = [...topGainers, ...newListings].find(
                                (c: any) => c.symbol === symbol
                              );
                              
                              // If not found in topGainers/newListings, try favoriteCoinData
                              const favoriteData = favoriteCoinData[symbol];
                              
                              // Handle different data structures from topGainers vs newListings
                              // If coinData not found, try favoriteCoinData, otherwise use placeholder values
                              const price = coinData 
                                ? (coinData.price ?? parseFloat(coinData.lastPrice || "0"))
                                : favoriteData?.price;
                              const changePercent = coinData 
                                ? (coinData.changePercent ?? parseFloat(coinData.priceChangePercent || "0"))
                                : favoriteData?.changePercent;
                              const volume = coinData 
                                ? (coinData.volume ?? parseFloat(coinData.quoteVolume || "0"))
                                : favoriteData?.volume;
                              const isPositive = changePercent !== undefined ? changePercent >= 0 : true;
                              const baseSymbol = symbol.replace("USDT", "");
                              const hasData = coinData !== undefined || favoriteData !== undefined;
                              
                              return (
                                <TableRow key={symbol}>
                                  <TableCell>
                                    <div className="flex items-center gap-3">
                                      <CryptoIcon symbol={symbol} size={24} />
                                      <div>
                                        <div className="font-semibold">{baseSymbol}</div>
                                        {!hasData && (
                                          <div className="text-xs text-muted-foreground">Data not available</div>
                                        )}
                                      </div>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right font-semibold">
                                    {hasData ? (
                                      `${formatNumber(price)}`
                                    ) : (
                                      <span className="text-muted-foreground">-</span>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {hasData ? (
                                      <div className={`flex items-center justify-end gap-1 ${isPositive ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
                                        {isPositive ? (
                                          <TrendingUp className="h-3 w-3" />
                                        ) : (
                                          <TrendingUp className="h-3 w-3 rotate-180" />
                                        )}
                                        <span>
                                          {isPositive ? "+" : ""}{formatNumber(changePercent)}%
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="text-muted-foreground">-</span>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-right text-muted-foreground">
                                    {hasData ? formatVolume(volume || 0) : <span className="text-muted-foreground">-</span>}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <Link href={`/trade/${symbol}`}>
                                        <Button variant="ghost" size="sm">Trade</Button>
                                      </Link>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => toggleFavorite(symbol)}
                                      >
                                        <Heart className="h-4 w-4 fill-[#f6465d] text-[#f6465d]" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="top-gainers" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Top Price Increases (24h)</CardTitle>
                    <CardDescription>Cryptocurrencies with the highest 24-hour price increases</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Coin</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">24h Change</TableHead>
                            <TableHead className="text-right">24h Volume</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {topGainers.map((coin, index) => {
                            const baseSymbol = coin.symbol.replace("USDT", "");
                            const changePercent = parseFloat(coin.priceChangePercent);
                            return (
                              <TableRow key={coin.symbol}>
                                <TableCell>
                                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-semibold">
                                    {index + 1}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <CryptoIcon symbol={coin.symbol} size={24} />
                                    <div className="font-semibold">{baseSymbol}</div>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right font-semibold">
                                  ${formatNumber(parseFloat(coin.lastPrice))}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-1 text-[#0ecb81]">
                                    <TrendingUp className="h-3 w-3" />
                                    <span>+{formatNumber(changePercent)}%</span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right text-muted-foreground">
                                  {formatVolume(parseFloat(coin.quoteVolume))}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <Link href={`/price/${coin.symbol}`}>
                                      <Button variant="ghost" size="sm">View</Button>
                                    </Link>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => toggleFavorite(coin.symbol)}
                                    >
                                      <Heart
                                        className={`h-4 w-4 ${
                                          favorites.includes(coin.symbol)
                                            ? "fill-[#f6465d] text-[#f6465d]"
                                            : ""
                                        }`}
                                      />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
}

