const express = require('express');
const router = express.Router();
const {
  createLostItem,
  getLostItems,
  getLostItem,
  updateLostItem,
  deleteLostItem,
  getMyLostItems,
} = require('../controllers/lostController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createLostItem);
router.get('/', getLostItems);
router.get('/me', protect, getMyLostItems);
router.get('/:id', getLostItem);
router.put('/:id', protect, updateLostItem);
router.delete('/:id', protect, deleteLostItem);

module.exports = router;
