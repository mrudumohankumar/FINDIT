const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Claim = require('../models/Claim');
const Match = require('../models/Match');
const Notification = require('../models/Notification');

// @desc    Admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (admin)
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalLost = await LostItem.countDocuments();
  const totalFound = await FoundItem.countDocuments();
  const recovered = await LostItem.countDocuments({ status: 'recovered' });
  const totalClaims = await Claim.countDocuments();
  const totalMatches = await Match.countDocuments();

  const monthlyActivity = await LostItem.aggregate([
    { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  const popularCategories = await LostItem.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 8 },
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalReports: totalLost + totalFound,
      totalLost,
      totalFound,
      recoveryRate: totalLost > 0 ? Math.round((recovered / totalLost) * 100) : 0,
      totalClaims,
      totalMatches,
    },
    monthlyActivity,
    popularCategories,
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin)
exports.getUsers = asyncHandler(async (req, res) => {
  const { role, page = 1, limit = 50 } = req.query;
  const query = {};
  if (role) query.role = role;

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 50;
  const skip = (pageNum - 1) * limitNum;

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const total = await User.countDocuments(query);

  res.json({ success: true, users, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

// @desc    Suspend/activate user
// @route   PATCH /api/admin/users/:id/suspend
// @access  Private (admin)
exports.suspendUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isSuspended = !user.isSuspended;
  await user.save();

  res.json({ success: true, user: { id: user._id, isSuspended: user.isSuspended } });
});

// @desc    Get all reports (lost + found)
// @route   GET /api/admin/reports
// @access  Private (admin)
exports.getReports = asyncHandler(async (req, res) => {
  const { type, status, page = 1, limit = 50 } = req.query;
  const query = {};

  if (status) query.status = status;

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 50;
  const skip = (pageNum - 1) * limitNum;

  let lostItems = [];
  let foundItems = [];

  if (!type || type === 'lost') {
    lostItems = await LostItem.find(query)
      .populate('reporter', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
  }
  if (!type || type === 'found') {
    foundItems = await FoundItem.find(query)
      .populate('finder', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
  }

  res.json({
    success: true,
    lostItems,
    foundItems,
  });
});

// @desc    Update report status
// @route   PATCH /api/admin/reports/:id/status
// @access  Private (admin)
exports.updateReportStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['active', 'matched', 'recovered', 'closed', 'archived', 'claimed', 'returned'];

  if (!status || !validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Valid status required');
  }

  let item = await LostItem.findById(req.params.id);
  let model = 'LostItem';

  if (!item) {
    item = await FoundItem.findById(req.params.id);
    model = 'FoundItem';
  }

  if (!item) {
    res.status(404);
    throw new Error('Report not found');
  }

  item.status = status;
  await item.save();

  res.json({ success: true, model, item });
});
