const asyncHandler = require('express-async-handler');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');

// @desc    Get conversations for current user
// @route   GET /api/messages/conversations
// @access  Private
exports.getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user.id,
  })
    .populate('participants', 'fullName avatar')
    .sort({ updatedAt: -1 });

  // Add last message preview and unread count per conversation
  const enriched = await Promise.all(
    conversations.map(async (conv) => {
      const lastMsg = await Message.findOne({ conversation: conv._id })
        .sort({ createdAt: -1 })
        .populate('sender', 'fullName');
      const unread = conv.unreadCounts.get(String(req.user.id)) || 0;
      return {
        ...conv.toObject(),
        lastMessage: lastMsg ? lastMsg.content : '',
        lastMessageAt: lastMsg ? lastMsg.createdAt : conv.updatedAt,
        unreadCount: unread,
      };
    }),
  );

  res.json({ success: true, conversations: enriched });
});

// @desc    Get messages in a conversation
// @route   GET /api/messages/:conversationId
// @access  Private (participant only)
exports.getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  if (
    !conversation.participants.includes(req.user.id) &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Not authorized to view this conversation');
  }

  const messages = await Message.find({ conversation: req.params.conversationId })
    .populate('sender', 'fullName avatar')
    .sort({ createdAt: 1 });

  // Mark as read
  await Message.updateMany(
    { conversation: req.params.conversationId, sender: { $ne: req.user.id }, read: false },
    { read: true },
  );

  res.json({ success: true, messages });
});

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
exports.sendMessage = asyncHandler(async (req, res) => {
  const { conversationId, content, attachment } = req.body;

  let conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  if (
    !conversation.participants.includes(req.user.id) &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Not authorized to send to this conversation');
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: req.user.id,
    content: content || '',
    attachment: attachment || {},
  });

  conversation.lastMessage = content || '';
  conversation.updatedAt = new Date();
  // increment unread for other participant
  const other = conversation.participants.find(
    (p) => String(p) !== String(req.user.id),
  );
  if (other) {
    const count = conversation.unreadCounts.get(String(other)) || 0;
    conversation.unreadCounts.set(String(other), count + 1);
  }
  await conversation.save();

  const populated = await Message.findById(message._id).populate('sender', 'fullName avatar');

  res.status(201).json({ success: true, message: populated });
});

// @desc    Create or get a conversation for an item
// @route   POST /api/messages/conversation
// @access  Private
exports.getOrCreateConversation = asyncHandler(async (req, res) => {
  const { participantId, relatedItem, relatedItemModel } = req.body;

  if (!participantId) {
    res.status(400);
    throw new Error('Participant ID required');
  }

  if (String(participantId) === String(req.user.id)) {
    res.status(400);
    throw new Error('Cannot start conversation with yourself');
  }

  const participant = await User.findById(participantId);
  if (!participant) {
    res.status(404);
    throw new Error('Participant not found');
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [req.user.id, participantId] },
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user.id, participantId],
      relatedItem: relatedItem || null,
      relatedItemModel: relatedItemModel || null,
    });
  }

  res.json({ success: true, conversation });
});
