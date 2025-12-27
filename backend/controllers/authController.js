import Auth from '../models/Auth.js';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

class AuthController {
  // Register new user
  async register(req, res) {
    try {
      const { email, password, fullName, phone } = req.body;

      // Check if user already exists
      const existingUser = await Auth.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists with this email' });
      }

      // Create new auth record
      const auth = new Auth({
        email,
        password,
        fullName,
        phone,
      });

      await auth.save();

      // Create corresponding user profile
      const user = new User({
        uid: auth.uid,
        email: auth.email,
        vipLevel: 0,
        isVerified: false,
        estimatedBalance: 0,
      });

      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { userId: auth._id, uid: auth.uid, email: auth.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        token,
        user: {
          uid: auth.uid,
          email: auth.email,
          fullName: auth.fullName,
          phone: auth.phone,
          isVerified: auth.isVerified,
          vipLevel: auth.vipLevel,
        },
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Login user
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find user
      const auth = await Auth.findOne({ email });
      if (!auth) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Check password
      const isMatch = await auth.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Get user profile
      const user = await User.findOne({ uid: auth.uid });

      // Generate JWT token
      const token = jwt.sign(
        { userId: auth._id, uid: auth.uid, email: auth.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        token,
        user: {
          uid: auth.uid,
          email: auth.email,
          fullName: auth.fullName,
          phone: auth.phone,
          isVerified: auth.isVerified,
          vipLevel: auth.vipLevel,
          estimatedBalance: user?.estimatedBalance || 0,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Verify token
  async verifyToken(req, res) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({ error: 'No token provided' });
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      const auth = await Auth.findById(decoded.userId);
      
      if (!auth) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      res.json({
        valid: true,
        user: {
          uid: auth.uid,
          email: auth.email,
          fullName: auth.fullName,
        },
      });
    } catch (error) {
      res.status(401).json({ error: 'Invalid token' });
    }
  }
}

export default new AuthController();

