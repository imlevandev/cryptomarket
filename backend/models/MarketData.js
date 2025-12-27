import mongoose from 'mongoose';

const marketDataSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: true,
    index: true,
  },
  price: {
    type: Number,
    required: true,
  },
  priceChange: {
    type: Number,
    default: 0,
  },
  priceChangePercent: {
    type: Number,
    default: 0,
  },
  volume: {
    type: Number,
    default: 0,
  },
  quoteVolume: {
    type: Number,
    default: 0,
  },
  highPrice: {
    type: Number,
  },
  lowPrice: {
    type: Number,
  },
  lastPrice: {
    type: Number,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
}, {
  timestamps: true,
});

// Index for efficient queries
marketDataSchema.index({ symbol: 1, timestamp: -1 });

export default mongoose.model('MarketData', marketDataSchema);

