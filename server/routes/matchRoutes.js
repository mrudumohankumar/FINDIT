const express = require('express');
const router = express.Router();
const {
  getMatches,
  runMatching,
  getMatch,
  dismissMatch,
} = require('../controllers/matchController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getMatches);
router.post('/run', protect, runMatching);
router.get('/:id', protect, getMatch);
router.patch('/:id/dismiss', protect, dismissMatch);

module.exports = router;
