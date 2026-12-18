const mongoose = require('mongoose');

const foundItemSchema = new mongoose.Schema(
  {
    finder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    itemName: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      maxlength: 200,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 3000,
    },
    brand: { type: String, trim: true, default: '', maxlength: 100 },
    color: { type: String, trim: true, default: '', maxlength: 100 },
    distinguishingFeatures: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    foundLocation: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    foundDate: { type: Date, required: [true, 'Found date is required'], index: true },
    foundTime: { type: String, trim: true, default: '' },
    images: [{ type: String, default: [] }],
    contactPreference: {
      type: String,
      enum: ['email', 'phone', 'in-app'],
      default: 'in-app',
    },
    visibilitySettings: {
      showEmail: { type: Boolean, default: false },
      showPhone: { type: Boolean, default: false },
      showLocation: { type: Boolean, default: true },
    },
    status: {
      type: String,
      enum: ['active', 'claimed', 'returned', 'closed', 'archived'],
      default: 'active',
      index: true,
    },
    isVerified: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false },
  },
  { timestamps: true },
);

foundItemSchema.index({ finder: 1, createdAt: -1 });
foundItemSchema.index({ category: 1, status: 1, createdAt: -1 });
foundItemSchema.index({ status: 1, foundDate: -1 });
foundItemSchema.index(
  { itemName: 'text', description: 'text', category: 'text' },
  { weights: { itemName: 10, description: 5, category: 5 } },
);

module.exports = mongoose.model('FoundItem', foundItemSchema);
