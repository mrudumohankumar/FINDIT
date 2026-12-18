const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ],
    relatedItem: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'relatedItemModel',
      default: null,
    },
    relatedItemModel: {
      type: String,
      enum: ['LostItem', 'FoundItem'],
      default: null,
    },
    lastMessage: { type: String, default: '', trim: true },
    unreadCounts: { type: Map, of: Number, default: {} },
  },
  { timestamps: true },
);

conversationSchema.index({ participants: 1, updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
