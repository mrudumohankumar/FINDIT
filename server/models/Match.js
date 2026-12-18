const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    lostItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LostItem',
      required: true,
      index: true,
    },
    foundItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoundItem',
      required: true,
      index: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    reasons: [{ type: String, default: [] }],
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'dismissed', 'completed'],
      default: 'pending',
      index: true,
    },
    viewedByOwner: { type: Boolean, default: false },
    viewedByFinder: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Prevent duplicate match records for the same lost/found pair
matchSchema.index({ lostItem: 1, foundItem: 1 }, { unique: true });
matchSchema.index({ score: -1, createdAt: -1 });
matchSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Match', matchSchema);
