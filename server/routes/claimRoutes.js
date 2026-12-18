const express = require('express');
const router = express.Router();
const {
  createClaim,
  getClaims,
  updateClaimStatus,
} = require('../controllers/claimController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createClaim);
router.get('/', protect, getClaims);
router.patch('/:id/status', protect, updateClaimStatus);

module.exports = router;
