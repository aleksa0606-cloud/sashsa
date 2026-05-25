import express from 'express';
import { getRooms, createBooking, getUserBookings, createReview, getUserReviews } from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';
import { validateBooking } from '../middleware/validation.js';

const router = express.Router();

router.use(protect);

router.get('/rooms', getRooms);
router.post('/bookings', validateBooking, createBooking);
router.get('/bookings', getUserBookings);
router.post('/reviews', createReview);
router.get('/reviews', getUserReviews);

export default router;