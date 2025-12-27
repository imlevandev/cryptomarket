import binanceService from '../services/binanceService.js';
import MarketData from '../models/MarketData.js';

class BinanceController {
  // Get all tickers
  async getTickers(req, res) {
    try {
      const data = await binanceService.getTicker();
      const usdtPairs = data
        .filter(item => item.symbol.endsWith('USDT'))
        .sort((a, b) => parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume))
        .slice(0, 100);

      res.json(usdtPairs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get ticker for specific symbol
  async getTicker(req, res) {
    try {
      const { symbol } = req.params;
      
      if (!symbol) {
        return res.status(400).json({ error: 'Symbol is required' });
      }

      const data = await binanceService.getTicker(symbol.toUpperCase());
      
      // Check if data is valid
      if (!data || !data.symbol) {
        return res.status(404).json({ error: `Ticker data not found for symbol: ${symbol}` });
      }
      
      // Save to database (don't fail the request if this fails)
      try {
        await this.saveMarketData(data);
      } catch (dbError) {
        console.error('Error saving market data to database:', dbError.message);
        // Continue even if database save fails
      }
      
      res.json(data);
    } catch (error) {
      console.error('Error in getTicker:', error.message);
      
      // Handle Binance API errors
      if (error.response) {
        // Binance API returned an error
        const statusCode = error.response.status;
        const errorMessage = error.response.data?.msg || error.message;
        
        if (statusCode === 400) {
          return res.status(400).json({ error: `Invalid symbol: ${errorMessage}` });
        } else if (statusCode === 404) {
          return res.status(404).json({ error: `Symbol not found: ${req.params.symbol}` });
        } else {
          return res.status(500).json({ error: `Binance API error: ${errorMessage}` });
        }
      }
      
      res.status(500).json({ error: error.message || 'Internal server error' });
    }
  }

  // Get klines (candlestick data)
  async getKlines(req, res) {
    try {
      const { symbol, interval = '1h', limit = 24 } = req.query;
      
      if (!symbol) {
        return res.status(400).json({ error: 'Symbol is required' });
      }

      const data = await binanceService.getKlines(symbol.toUpperCase(), interval, limit);
      
      const formattedData = data.map(kline => ({
        time: new Date(kline[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        open: parseFloat(kline[1]),
        high: parseFloat(kline[2]),
        low: parseFloat(kline[3]),
        close: parseFloat(kline[4]),
        volume: parseFloat(kline[5]),
      }));

      res.json(formattedData);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get order book depth
  async getDepth(req, res) {
    try {
      const { symbol, limit = 20 } = req.query;
      
      if (!symbol) {
        return res.status(400).json({ error: 'Symbol is required' });
      }

      const data = await binanceService.getDepth(symbol.toUpperCase(), limit);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get recent trades
  async getTrades(req, res) {
    try {
      const { symbol, limit = 50 } = req.query;
      
      if (!symbol) {
        return res.status(400).json({ error: 'Symbol is required' });
      }

      const data = await binanceService.getTrades(symbol.toUpperCase(), limit);
      
      const formattedTrades = data.map(trade => ({
        id: trade.id,
        price: parseFloat(trade.price),
        qty: parseFloat(trade.qty),
        quoteQty: parseFloat(trade.quoteQty),
        time: new Date(trade.time).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        }),
        isBuyerMaker: trade.isBuyerMaker,
      }));

      res.json(formattedTrades);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get rankings
  async getRankings(req, res) {
    try {
      const { type = 'price' } = req.query;
      const data = await binanceService.getTicker();
      
      let usdtPairs = data.filter(item => item.symbol.endsWith('USDT'));
      
      switch (type) {
        case 'price':
          usdtPairs = usdtPairs.sort((a, b) => 
            parseFloat(b.lastPrice) - parseFloat(a.lastPrice)
          );
          break;
        case 'volume':
          usdtPairs = usdtPairs.sort((a, b) => 
            parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume)
          );
          break;
        case 'gainers':
          usdtPairs = usdtPairs.sort((a, b) => 
            parseFloat(b.priceChangePercent) - parseFloat(a.priceChangePercent)
          );
          break;
        case 'losers':
          usdtPairs = usdtPairs.sort((a, b) => 
            parseFloat(a.priceChangePercent) - parseFloat(b.priceChangePercent)
          );
          break;
      }
      
      res.json(usdtPairs.slice(0, 100));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Helper method to save market data to database
  async saveMarketData(tickerData) {
    try {
      // Validate required fields
      if (!tickerData || !tickerData.symbol || !tickerData.lastPrice) {
        console.warn('Invalid ticker data, skipping database save');
        return;
      }

      // Parse and validate numeric values
      const lastPrice = parseFloat(tickerData.lastPrice);
      if (isNaN(lastPrice) || lastPrice <= 0) {
        console.warn('Invalid price data, skipping database save');
        return;
      }

      await MarketData.create({
        symbol: tickerData.symbol,
        price: lastPrice,
        priceChange: parseFloat(tickerData.priceChange) || 0,
        priceChangePercent: parseFloat(tickerData.priceChangePercent) || 0,
        volume: parseFloat(tickerData.volume) || 0,
        quoteVolume: parseFloat(tickerData.quoteVolume) || 0,
        highPrice: parseFloat(tickerData.highPrice) || null,
        lowPrice: parseFloat(tickerData.lowPrice) || null,
        lastPrice: lastPrice,
        timestamp: new Date(),
      });
    } catch (error) {
      // Log error but don't throw - database save failure shouldn't break the API
      console.error('Error saving market data:', error.message);
      // If it's a validation error, log more details
      if (error.name === 'ValidationError') {
        console.error('Validation errors:', error.errors);
      }
    }
  }
}

export default new BinanceController();

