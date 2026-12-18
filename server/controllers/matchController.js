const asyncHandler = require('express-async-handler');
const Match = require('../models/Match');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');

// @desc    Get matches for current user (as owner of lost item)
// @route   GET /api/matches
// @access  Private
exports.getMatches = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = {};

  const lostItems = await LostItem.find({ reporter: req.user.id }).select('_id');
  const lostIds = lostItems.map((i) => i._id);

  if (lostIds.length > 0) {
    query.lostItem = { $in: lostIds };
  } else {
    query.lostItem = { $in: [] };
  }

  if (status) query.status = status;

  const matches = await Match.find(query)
    .populate('lostItem', 'itemName category images dateLost status')
    .populate('foundItem', 'itemName category images foundDate status')
    .sort({ score: -1, createdAt: -1 });

  res.json({ success: true, count: matches.length, matches });
});

// @desc    Run matching engine manually (admin or user)
// @route   POST /api/matches/run
// @access  Private
exports.runMatching = asyncHandler(async (req, res) => {
  const lostItems = await LostItem.find({ status: 'active' }).limit(200);
  let newMatches = 0;

  for (const lost of lostItems) {
    const foundItems = await FoundItem.find({ status: 'active' });
    for (const found of foundItems) {
      const result = require('../services/matchingService').computeScore(
        lost.toObject(),
        found.toObject(),
      );
      if (result.score >= 40) {
        const existing = await Match.findOne({
          lostItem: lost._id,
          foundItem: found._id,
        });
        if (!existing) {
          await Match.create({
            lostItem: lost._id,
            foundItem: found._id,
            score: result.score,
            reasons: result.reasons,
          });
          newMatches++;
        }
      }
    }
  }

  res.json({
    success: true,
    message: `Matching complete. ${newMatches} new matches found.`,
    newMatches,
  });
});

// @desc    Get single match
// @route   GET /api/matches/:id
// @access  Private
exports.getMatch = asyncHandler(async (req, res) => {
  const match = await Match.findById(req.params.id)
    .populate('lostItem', 'itemName category images reporter status')
    .populate('foundItem', 'itemName category images finder status');

  if (!match) {
    res.status(404);
    throw new Error('Match not found');
  }

  const lostItem = await LostItem.findById(match.lostItem._id).select('reporter');
  const foundItem = await FoundItem.findById(match.foundItem._id).select('finder');

  const isOwner = String(lostItem.reporter) === String(req.user.id);
  const isFinder = String(foundItem.finder) === String(req.user.id);

  if (!isOwner && !isFinder && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this match');
  }

  res.json({ success: true, match });
});

// @desc    Dismiss a match
// @route   PATCH /api/matches/:id/dismiss
// @access  Private
exports.dismissMatch = asyncHandler(async (req, res) => {
  const match = await Match.findById(req.params.id);
  if (!match) {
    res.status(404);
    throw new Error('Match not found');
  }

  const lostItem = await LostItem.findById(match.lostItem).select('reporter');
  const isOwner = String(lostItem.reporter) === String(req.user.id);
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to dismiss this match');
  }

  match.status = 'dismissed';
  await match.save();

  res.json({ success: true, message: 'Match dismissed', match });
});
