const asyncHandler = require('express-async-handler');
const Notification = require('../models/Notification');

// @desc    Get notifications for current user
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly } = req.query;
  const query = { user: req.user.id };

  if (unreadOnly === 'true') {
    query.read = false;
  }

  const notifications = await Notification.find(query).sort({ createdAt: -1 });
  const unreadCount = await Notification.countDocuments({
    user: req.user.id,
    read: false,
  });

  res.json({ success: true, notifications, unreadCount });
});

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
exports.markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }

  if (String(notification.user) !== String(req.user.id)) {
    res.status(403);
    throw new Error('Not authorized to update this notification');
  }

  notification.read = true;
  await notification.save();

  res.json({ success: true, notification });
});

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/read-all
// @access  Private
exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { user: req.user.id, read: false },
    { read: true },
  );
  res.json({ success: true, message: 'All notifications marked as read' });
});
