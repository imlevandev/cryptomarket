"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, Menu, TrendingUp, Wallet, BarChart3, User } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  
  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Navigation */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-foreground flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-background" />
              </div>
              <span className="text-xl font-bold">CryptoMarket</span>
            </div>
            
            <nav className="hidden md:flex items-center gap-1">
              <Link 
                href="/" 
                className={`px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors ${
                  isActive("/") ? "text-foreground bg-muted" : "text-muted-foreground"
                }`}
              >
                Markets
              </Link>
              <Link 
                href="/rankings" 
                className={`px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors ${
                  isActive("/rankings") ? "text-foreground bg-muted" : "text-muted-foreground"
                }`}
              >
                Rankings
              </Link>
              <Link 
                href="/profile" 
                className={`px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors ${
                  isActive("/profile") ? "text-foreground bg-muted" : "text-muted-foreground"
                }`}
              >
                Holdings
              </Link>
              <a 
                href="#" 
                className={`px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors ${
                  isActive("/analytics") ? "text-foreground bg-muted" : "text-muted-foreground"
                }`}
              >
                Analytics
              </a>
            </nav>
          </div>

          {/* Search Bar */}
          <div className="hidden lg:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search markets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-full"
              />
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-4">
            <ThemeToggle />
            
            <Button variant="ghost" size="icon" className="hidden md:flex">
              <BarChart3 className="h-5 w-5" />
            </Button>
            
            <Button variant="ghost" size="icon" className="hidden md:flex">
              <Wallet className="h-5 w-5" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <Link href="/profile">
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                </Link>
                <DropdownMenuItem>Settings</DropdownMenuItem>
                <Link href="/login">
                  <DropdownMenuItem>Login</DropdownMenuItem>
                </Link>
                <DropdownMenuItem>Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

