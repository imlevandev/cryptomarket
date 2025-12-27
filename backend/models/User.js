import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  vipLevel: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  estimatedBalance: {
    type: Number,
    default: 0,
  },
  favorites: [{
    type: String,
  }],
  holdings: [{
    symbol: String,
    amount: Number,
    averagePrice: Number,
    purchaseDate: Date,
  }],
}, {
  timestamps: true,
});

export default mongoose.model('User', userSchema);

