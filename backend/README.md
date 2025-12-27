# CryptoMarket Backend API

Node.js MVC backend for CryptoMarket trading platform.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file with your MongoDB connection string:
```
PORT=3001
MONGODB_URI=mongodb+srv://test1:MicbqcJxFFKXkldt@doancluster.infs2xs.mongodb.net/cryptomarket?retryWrites=true&w=majority
BINANCE_API_BASE=https://api.binance.com/api/v3
```

3. Run the server:
```bash
npm run dev
```

## API Endpoints

### Binance Data
- `GET /api/binance/ticker` - Get all tickers
- `GET /api/binance/ticker/:symbol` - Get ticker for specific symbol
- `GET /api/binance/klines?symbol=BTCUSDT&interval=1h&limit=24` - Get candlestick data
- `GET /api/binance/depth?symbol=BTCUSDT&limit=20` - Get order book depth
- `GET /api/binance/trades?symbol=BTCUSDT&limit=50` - Get recent trades
- `GET /api/binance/rankings?type=gainers` - Get rankings (gainers, losers, volume, price)

### User Data
- `GET /api/user/profile/:uid` - Get user profile
- `POST /api/user/profile` - Create or update user
- `GET /api/user/holdings/:uid` - Get user holdings
- `POST /api/user/holdings/:uid` - Add holding
- `GET /api/user/favorites/:uid` - Get favorites
- `POST /api/user/favorites/:uid` - Toggle favorite

