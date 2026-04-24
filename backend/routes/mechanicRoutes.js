const express = require('express');
const router = express.Router();
const {
  getMechanics,
  getMechanic,
  createMechanic,
  updateMechanic,
  deleteMechanic,
  getMyMechanicProfile,
} = require('../controllers/mechanicController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getMechanics);
router.get('/me/profile', protect, getMyMechanicProfile);
router.get('/:id', getMechanic);
router.post('/', protect, createMechanic);
router.put('/:id', protect, updateMechanic);
router.delete('/:id', protect, deleteMechanic);

module.exports = router;
