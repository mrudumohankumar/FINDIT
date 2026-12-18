const asyncHandler = require('express-async-handler');
const FoundItem = require('../models/FoundItem');
const User = require('../models/User');
const Match = require('../models/Match');
const Notification = require('../models/Notification');
const { computeScore } = require('../services/matchingService');
const { notifyUser } = require('../sockets/socketHandler');

let LostItemModel;
const _getLostItemModel = () => {
  if (!LostItemModel) LostItemModel = require('../models/LostItem');
  return LostItemModel;
};

// @desc    Create found item report
// @route   POST /api/found
// @access  Private
exports.createFoundItem = asyncHandler(async (req, res) => {
  const {
    itemName, category, description, brand, color,
    distinguishingFeatures, foundLocation, foundDate, foundTime,
    images, contactPreference, visibilitySettings,
  } = req.body;

  const foundItem = await FoundItem.create({
    finder: req.user.id,
    itemName, category, description, brand, color,
    distinguishingFeatures: distinguishingFeatures || '',
    foundLocation, foundDate, foundTime: foundTime || '',
    images: Array.isArray(images) ? images : [],
    contactPreference: contactPreference || 'in-app',
    visibilitySettings: visibilitySettings || { showEmail: false, showPhone: false, showLocation: true },
  });

  await _generateMatchesForFound(foundItem);

  res.status(201).json({
    success: true,
    message: 'Found item report created successfully',
    foundItem,
  });
});

// @desc    Get all found items (with filters)
// @route   GET /api/found
// @access  Public
exports.getFoundItems = asyncHandler(async (req, res) => {
  const { status, category, search, page = 1, limit = 20 } = req.query;
  const query = {};

  if (status) query.status = status;
  else query.status = 'active';

  if (category) query.category = category;

  if (search) {
    query.$text = { $search: search };
  }

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;
  const skip = (pageNum - 1) * limitNum;

  const items = await FoundItem.find(query)
    .populate('finder', 'fullName avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const total = await FoundItem.countDocuments(query);

  res.json({
    success: true,
    count: items.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    foundItems: items,
  });
});

// @desc    Get single found item
// @route   GET /api/found/:id
// @access  Public
exports.getFoundItem = asyncHandler(async (req, res) => {
  const item = await FoundItem.findById(req.params.id)
    .populate('finder', 'fullName avatar email phone');

  if (!item) {
    res.status(404);
    throw new Error('Found item not found');
  }

  res.json({ success: true, foundItem: item });
});

// @desc    Update found item
// @route   PUT /api/found/:id
// @access  Private (owner or admin)
exports.updateFoundItem = asyncHandler(async (req, res) => {
  let item = await FoundItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Found item not found');
  }

  if (String(item.finder) !== String(req.user.id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this report');
  }

  item = await FoundItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, foundItem: item });
});

// @desc    Delete found item
// @route   DELETE /api/found/:id
// @access  Private (owner or admin)
exports.deleteFoundItem = asyncHandler(async (req, res) => {
  const item = await FoundItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Found item not found');
  }

  if (String(item.finder) !== String(req.user.id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this report');
  }

  await item.deleteOne();
  res.json({ success: true, message: 'Found item deleted' });
});

// @desc    Get found items for current user
// @route   GET /api/found/me
// @access  Private
exports.getMyFoundItems = asyncHandler(async (req, res) => {
  const items = await FoundItem.find({ finder: req.user.id })
    .sort({ createdAt: -1 });
  res.json({ success: true, foundItems: items });
});

// Generate matches between a found item and lost items
async function _generateMatchesForFound(foundItem) {
  const LostItem = _getLostItemModel();
  const lostItems = await LostItem.find({ status: 'active' });
  const matches = [];

  for (const lost of lostItems) {
    const result = computeScore(
      lost.toObject ? lost.toObject() : lost,
      foundItem.toObject ? foundItem.toObject() : foundItem,
    );

    if (result.score >= 40) {
      const existing = await Match.findOne({
        lostItem: lost._id,
        foundItem: foundItem._id,
      });
      if (existing) continue;

      const match = await Match.create({
        lostItem: lost._id,
        foundItem: foundItem._id,
        score: result.score,
        reasons: result.reasons,
      });
      matches.push(match);

      try {
        const owner = await User.findById(lost.reporter);
        if (owner) {
          await Notification.create({
            user: owner._id,
            type: 'match',
            title: 'Possible match found!',
            message: `Your lost item "${lost.itemName}" may have been found. Match score: ${result.score}%`,
            relatedId: match._id,
          });
          notifyUser(owner._id, {
            type: 'match',
            title: 'Possible match found!',
            message: `Match score: ${result.score}%`,
            relatedId: match._id,
          });
        }
      } catch (e) {
        console.error('Match notification error:', e.message);
      }
    }
  }
  return matches;
}
