import User from '../models/User.js';

class UserController {
  // Get user profile
  async getProfile(req, res) {
    try {
      const { uid } = req.params;
      const user = await User.findOne({ uid });
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Create or update user
  async createOrUpdateUser(req, res) {
    try {
      const { uid, email, vipLevel, isVerified, estimatedBalance } = req.body;
      
      const user = await User.findOneAndUpdate(
        { uid },
        {
          uid,
          email,
          vipLevel,
          isVerified,
          estimatedBalance,
        },
        { upsert: true, new: true }
      );
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get user holdings
  async getHoldings(req, res) {
    try {
      const { uid } = req.params;
      const user = await User.findOne({ uid });
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json(user.holdings || []);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Add holding
  async addHolding(req, res) {
    try {
      const { uid } = req.params;
      const { symbol, amount, averagePrice } = req.body;
      
      const user = await User.findOne({ uid });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const existingHolding = user.holdings.find(h => h.symbol === symbol);
      
      if (existingHolding) {
        // Update existing holding
        existingHolding.amount += amount;
        existingHolding.averagePrice = 
          (existingHolding.averagePrice * (existingHolding.amount - amount) + averagePrice * amount) / 
          existingHolding.amount;
      } else {
        // Add new holding
        user.holdings.push({
          symbol,
          amount,
          averagePrice,
          purchaseDate: new Date(),
        });
      }
      
      await user.save();
      res.json(user.holdings);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get favorites
  async getFavorites(req, res) {
    try {
      const { uid } = req.params;
      const user = await User.findOne({ uid });
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json(user.favorites || []);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Toggle favorite
  async toggleFavorite(req, res) {
    try {
      const { uid } = req.params;
      const { symbol } = req.body;
      
      const user = await User.findOne({ uid });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const index = user.favorites.indexOf(symbol);
      if (index > -1) {
        user.favorites.splice(index, 1);
      } else {
        user.favorites.push(symbol);
      }
      
      await user.save();
      res.json(user.favorites);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new UserController();

