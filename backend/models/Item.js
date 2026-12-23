import mongoose from 'mongoose';
const itemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 2000 },
  category: { type: String, required: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  location: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  imageUrl: { type: String, default: '' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['open', 'resolved', 'hidden'], default: 'open' }
}, { timestamps: true });
itemSchema.index({ title: 'text', description: 'text', location: 'text' });
export default mongoose.model('Item', itemSchema);
