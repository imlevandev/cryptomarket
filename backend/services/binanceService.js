import axios from 'axios';

const BINANCE_API_BASE = process.env.BINANCE_API_BASE || 'https://api.binance.com/api/v3';

class BinanceService {
  async getTicker(symbol = null) {
    try {
      const url = symbol 
        ? `${BINANCE_API_BASE}/ticker/24hr?symbol=${symbol}`
        : `${BINANCE_API_BASE}/ticker/24hr`;
      const response = await axios.get(url);
      
      // If symbol is provided, response.data should be a single object
      // If no symbol, response.data is an array
      if (symbol && Array.isArray(response.data)) {
        throw new Error(`Invalid response format for symbol ${symbol}`);
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching ticker:', error.message);
      if (error.response) {
        // Re-throw with more context
        const errorMsg = error.response.data?.msg || error.message;
        error.message = errorMsg;
      }
      throw error;
    }
  }

  async getKlines(symbol, interval = '1h', limit = 24) {
    try {
      const url = `${BINANCE_API_BASE}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching klines:', error.message);
      throw error;
    }
  }

  async getDepth(symbol, limit = 20) {
    try {
      const url = `${BINANCE_API_BASE}/depth?symbol=${symbol}&limit=${limit}`;
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching depth:', error.message);
      throw error;
    }
  }

  async getTrades(symbol, limit = 50) {
    try {
      const url = `${BINANCE_API_BASE}/trades?symbol=${symbol}&limit=${limit}`;
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching trades:', error.message);
      throw error;
    }
  }

  async getExchangeInfo() {
    try {
      const url = `${BINANCE_API_BASE}/exchangeInfo`;
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching exchange info:', error.message);
      throw error;
    }
  }
}

export default new BinanceService();

