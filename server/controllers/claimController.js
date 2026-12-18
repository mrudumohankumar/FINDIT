const asyncHandler = require('express-async-handler');
const Claim = require('../models/Claim');
const FoundItem = require('../models/FoundItem');

// @desc    Create a claim for a found item
// @route   POST /api/claims
// @access  Private
exports.createClaim = asyncHandler(async (req, res) => {
  const { item, reason, identifyingInfo, evidence } = req.body;

  if (!item || !reason) {
    res.status(400);
    throw new Error('Item and reason are required');
  }

  const foundItem = await FoundItem.findById(item);
  if (!foundItem) {
    res.status(404);
    throw new Error('Found item not found');
  }

  // Prevent duplicate claim by same user on same item
  const existing = await Claim.findOne({ item, claimant: req.user.id });
  if (existing) {
    res.status(400);
    throw new Error('You have already claimed this item');
  }

  const claim = await Claim.create({
    item,
    claimant: req.user.id,
    finder: foundItem.finder,
    reason,
    identifyingInfo: identifyingInfo || '',
    evidence: Array.isArray(evidence) ? evidence : [],
  });

  res.status(201).json({ success: true, claim });
});

// @desc    Get claims
// @route   GET /api/claims
// @access  Private
exports.getClaims = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = {};

  if (req.user.role === 'admin') {
    if (status) query.status = status;
  } else {
    // Regular users see claims where they are claimant or finder
    query.$or = [{ claimant: req.user.id }, { finder: req.user.id }];
    if (status) query.status = status;
  }

  const claims = await Claim.find(query)
    .populate('item', 'itemName category status')
    .populate('claimant', 'fullName avatar')
    .populate('finder', 'fullName avatar')
    .populate('reviewedBy', 'fullName')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: claims.length, claims });
});

// @desc    Update claim status
// @route   PATCH /api/claims/:id/status
// @access  Private (finder or admin)
exports.updateClaimStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'under-review', 'approved', 'rejected', 'completed'];

  if (!status || !validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Valid status is required');
  }

  const claim = await Claim.findById(req.params.id);
  if (!claim) {
    res.status(404);
    throw new Error('Claim not found');
  }

  const foundItem = await FoundItem.findById(claim.item).select('finder');
  const isFinder = String(foundItem.finder) === String(req.user.id);
  if (!isFinder && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this claim');
  }

  claim.status = status;
  if (status === 'approved' || status === 'rejected') {
    claim.reviewedBy = req.user.id;
    claim.reviewedAt = new Date();
  }
  await claim.save();

  res.json({ success: true, claim });
});
