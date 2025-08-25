import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { 
  createRide, 
  getRides, 
  getMyRides, 
  bookRide, 
  cancelBooking, 
  deleteRide 
} from '../controllers/rideController.js';

const router = express.Router();


router.post('/', authenticateToken, createRide);

router.get('/', getRides);

router.get('/my-rides', authenticateToken, getMyRides);

router.post('/:id/book', authenticateToken, bookRide);

router.delete('/:id/book', authenticateToken, cancelBooking);

router.delete('/:id', authenticateToken, deleteRide);

export default router;
