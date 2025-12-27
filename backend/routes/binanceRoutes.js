import express from 'express';
import binanceController from '../controllers/binanceController.js';

const router = express.Router();

// Ticker routes
router.get('/ticker', binanceController.getTickers);
router.get('/ticker/:symbol', binanceController.getTicker);

// Klines routes
router.get('/klines', binanceController.getKlines);

// Depth routes
router.get('/depth', binanceController.getDepth);

// Trades routes
router.get('/trades', binanceController.getTrades);

// Rankings routes
router.get('/rankings', binanceController.getRankings);

export default router;

