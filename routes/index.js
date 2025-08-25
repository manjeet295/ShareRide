import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './authRoutes.js';
import rideRoutes from './rideRoutes.js';
import { getMyRides } from '../controllers/rideController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'home.html'));
});

router.use('/', authRoutes);

router.use('/rides', rideRoutes);

router.get('/my-rides', authenticateToken, getMyRides);

export default router;
