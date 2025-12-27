import express from 'express';
import userController from '../controllers/userController.js';

const router = express.Router();

// User profile routes
router.get('/profile/:uid', userController.getProfile);
router.post('/profile', userController.createOrUpdateUser);

// Holdings routes
router.get('/holdings/:uid', userController.getHoldings);
router.post('/holdings/:uid', userController.addHolding);

// Favorites routes
router.get('/favorites/:uid', userController.getFavorites);
router.post('/favorites/:uid', userController.toggleFavorite);

export default router;

