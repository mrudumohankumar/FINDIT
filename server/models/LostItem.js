const mongoose = require('mongoose');

const lostItemSchema = new mongoose.Schema(
  {
    reporter: {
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
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    dateLost: {
      type: Date,
      required: [true, 'Date lost is required'],
      index: true,
    },
    approximateTime: { type: String, trim: true, default: '' },
    locationNotes: { type: String, trim: true, default: '', maxlength: 1000 },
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
      enum: ['active', 'matched', 'recovered', 'closed', 'archived'],
      default: 'active',
      index: true,
    },
    isSuspended: { type: Boolean, default: false },
  },
  { timestamps: true },
);

lostItemSchema.index({ reporter: 1, createdAt: -1 });
lostItemSchema.index({ category: 1, status: 1, createdAt: -1 });
lostItemSchema.index({ status: 1, dateLost: -1 });
lostItemSchema.index(
  { itemName: 'text', description: 'text', category: 'text' },
  { weights: { itemName: 10, description: 5, category: 5 } },
);

module.exports = mongoose.model('LostItem', lostItemSchema);
