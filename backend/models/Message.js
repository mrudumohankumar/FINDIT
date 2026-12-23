import mongoose from 'mongoose';
const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  text: { type: String, required: true, maxlength: 2000, trim: true },
  readAt: Date
}, { timestamps: true });
export default mongoose.model('Message', messageSchema);
