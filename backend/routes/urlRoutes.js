import express from 'express';
import {
  createURL,
  getURLs,
  getURL,
  updateURL,
  deleteURL,
  getQRCode,
  getDashboardStats
} from '../controllers/urlController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/create', authenticateToken, createURL);
router.get('/all', authenticateToken, getURLs);
router.get('/stats', authenticateToken, getDashboardStats);
router.get('/:id', authenticateToken, getURL);
router.put('/:id', authenticateToken, updateURL);
router.delete('/:id', authenticateToken, deleteURL);
router.get('/:id/qrcode', authenticateToken, getQRCode);

export default router;
