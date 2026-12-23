import { Router } from 'express';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.post('/', async (req,res,next) => {
  try {
    const { receiverId, itemId, text } = req.body;
    if (!receiverId || !text?.trim()) return res.status(400).json({ message: 'Recipient and message are required.' });
    if (String(receiverId) === String(req.user._id)) return res.status(400).json({ message: 'You cannot message yourself.' });
    if (!await User.exists({ _id: receiverId })) return res.status(404).json({ message: 'Recipient not found.' });
    const message = await Message.create({ sender: req.user._id, receiver: receiverId, item: itemId || undefined, text: text.trim() });
    res.status(201).json({ message });
  } catch(e) { next(e); }
});
router.get('/:userId', async (req,res,next) => {
  try {
    const messages = await Message.find({ $or: [
      { sender: req.user._id, receiver: req.params.userId },
      { sender: req.params.userId, receiver: req.user._id }
    ] }).sort({ createdAt: 1 }).populate('sender receiver','name');
    res.json({ messages });
  } catch(e) { next(e); }
});
export default router;
