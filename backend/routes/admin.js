import { Router } from 'express';
import Item from '../models/Item.js';
import { protect, adminOnly } from '../middleware/auth.js';
const router = Router();
router.use(protect, adminOnly);
router.get('/items', async (req,res,next) => {
  try { res.json({ items: await Item.find().populate('owner','name email').sort({createdAt:-1}) }); }
  catch(e) { next(e); }
});
router.patch('/items/:id/hide', async (req,res,next) => {
  try {
    const item = await Item.findByIdAndUpdate(req.params.id, { status: 'hidden' }, { new: true });
    if (!item) return res.status(404).json({ message: 'Report not found.' });
    res.json({ item });
  } catch(e) { next(e); }
});
export default router;
