const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  toggleFavorite,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/favorites/:mechanicId', protect, toggleFavorite);

module.exports = router;
