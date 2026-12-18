const express = require('express');
const router = express.Router();
const {
  createFoundItem,
  getFoundItems,
  getFoundItem,
  updateFoundItem,
  deleteFoundItem,
  getMyFoundItems,
} = require('../controllers/foundController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createFoundItem);
router.get('/', getFoundItems);
router.get('/me', protect, getMyFoundItems);
router.get('/:id', getFoundItem);
router.put('/:id', protect, updateFoundItem);
router.delete('/:id', protect, deleteFoundItem);

module.exports = router;
