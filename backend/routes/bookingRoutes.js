const express = require('express');
const router = express.Router();
const {
  createBooking,
  getUserBookings,
  getMechanicBookings,
  updateBooking,
  deleteBooking,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createBooking);
router.get('/user', protect, getUserBookings);
router.get('/mechanic', protect, authorize('mechanic', 'admin'), getMechanicBookings);
router.put('/:id', protect, updateBooking);
router.delete('/:id', protect, deleteBooking);

module.exports = router;
