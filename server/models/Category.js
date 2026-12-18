const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: 50,
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },
    icon: {
      type: String,
      default: 'package',
    },
    color: {
      type: String,
      default: '#6366F1',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

categorySchema.index({ slug: 1 }, { unique: true });
categorySchema.index({ name: 1 });

module.exports = mongoose.model('Category', categorySchema);
