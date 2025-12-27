// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const API_ENDPOINTS = {
  // Binance endpoints
  TICKER: `${API_BASE_URL}/binance/ticker`,
  TICKER_SYMBOL: (symbol: string) => `${API_BASE_URL}/binance/ticker/${symbol}`,
  KLINES: `${API_BASE_URL}/binance/klines`,
  DEPTH: `${API_BASE_URL}/binance/depth`,
  TRADES: `${API_BASE_URL}/binance/trades`,
  RANKINGS: `${API_BASE_URL}/binance/rankings`,
  
  // User endpoints
  USER_PROFILE: (uid: string) => `${API_BASE_URL}/user/profile/${uid}`,
  USER_HOLDINGS: (uid: string) => `${API_BASE_URL}/user/holdings/${uid}`,
  USER_FAVORITES: (uid: string) => `${API_BASE_URL}/user/favorites/${uid}`,
};

