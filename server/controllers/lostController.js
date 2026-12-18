const asyncHandler = require('express-async-handler');
const LostItem = require('../models/LostItem');
const User = require('../models/User');
const Match = require('../models/Match');
const Notification = require('../models/Notification');
const { computeScore } = require('../services/matchingService');
const { notifyUser } = require('../sockets/socketHandler');

let FoundItemModel;
const _getFoundItemModel = () => {
  if (!FoundItemModel) FoundItemModel = require('../models/FoundItem');
  return FoundItemModel;
};

// @desc    Create lost item report
// @route   POST /api/lost
// @access  Private
exports.createLostItem = asyncHandler(async (req, res) => {
  const {
    itemName, category, description, brand, color,
    distinguishingFeatures, location, dateLost, approximateTime,
    locationNotes, contactPreference, visibilitySettings,
  } = req.body;

  const images = Array.isArray(req.body.images) ? req.body.images : [];

  const lostItem = await LostItem.create({
    reporter: req.user.id,
    itemName, category, description, brand, color,
    distinguishingFeatures: distinguishingFeatures || '',
    location, dateLost, approximateTime: approximateTime || '',
    locationNotes: locationNotes || '', images,
    contactPreference: contactPreference || 'in-app',
    visibilitySettings: visibilitySettings || { showEmail: false, showPhone: false, showLocation: true },
  });

  await _generateMatchesForLost(lostItem);

  res.status(201).json({
    success: true,
    message: 'Lost item report created successfully',
    lostItem,
  });
});

// @desc    Get all lost items (with filters)
// @route   GET /api/lost
// @access  Public
exports.getLostItems = asyncHandler(async (req, res) => {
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

  const items = await LostItem.find(query)
    .populate('reporter', 'fullName avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const total = await LostItem.countDocuments(query);

  res.json({
    success: true,
    count: items.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    lostItems: items,
  });
});

// @desc    Get single lost item
// @route   GET /api/lost/:id
// @access  Public
exports.getLostItem = asyncHandler(async (req, res) => {
  const item = await LostItem.findById(req.params.id)
    .populate('reporter', 'fullName avatar email phone');

  if (!item) {
    res.status(404);
    throw new Error('Lost item not found');
  }

  res.json({ success: true, lostItem: item });
});

// @desc    Update lost item
// @route   PUT /api/lost/:id
// @access  Private (owner or admin)
exports.updateLostItem = asyncHandler(async (req, res) => {
  let item = await LostItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Lost item not found');
  }

  if (String(item.reporter) !== String(req.user.id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this report');
  }

  item = await LostItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, lostItem: item });
});

// @desc    Delete lost item
// @route   DELETE /api/lost/:id
// @access  Private (owner or admin)
exports.deleteLostItem = asyncHandler(async (req, res) => {
  const item = await LostItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Lost item not found');
  }

  if (String(item.reporter) !== String(req.user.id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this report');
  }

  await item.deleteOne();
  res.json({ success: true, message: 'Lost item deleted' });
});

// @desc    Get lost items for current user
// @route   GET /api/lost/me
// @access  Private
exports.getMyLostItems = asyncHandler(async (req, res) => {
  const items = await LostItem.find({ reporter: req.user.id })
    .sort({ createdAt: -1 });
  res.json({ success: true, lostItems: items });
});

// Generate matches between a lost item and found items
async function _generateMatchesForLost(lostItem) {
  const FoundItem = _getFoundItemModel();
  const foundItems = await FoundItem.find({ status: 'active' });
  const matches = [];

  for (const found of foundItems) {
    const result = computeScore(
      lostItem.toObject ? lostItem.toObject() : lostItem,
      found.toObject ? found.toObject() : found,
    );

    if (result.score >= 40) {
      const existing = await Match.findOne({
        lostItem: lostItem._id,
        foundItem: found._id,
      });
      if (existing) continue;

      const match = await Match.create({
        lostItem: lostItem._id,
        foundItem: found._id,
        score: result.score,
        reasons: result.reasons,
      });
      matches.push(match);

      try {
        const owner = await User.findById(lostItem.reporter);
        if (owner) {
          await Notification.create({
            user: owner._id,
            type: 'match',
            title: 'Possible match found!',
            message: `We found a possible match for your lost item "${lostItem.itemName}". Match score: ${result.score}%`,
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
