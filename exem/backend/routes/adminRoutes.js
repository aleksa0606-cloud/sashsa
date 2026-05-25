import express from 'express';
import { getAllBookings, updateBookingStatus, getStats } from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/bookings', getAllBookings);
router.put('/bookings/:id', updateBookingStatus);
router.get('/stats', getStats);

export default router;