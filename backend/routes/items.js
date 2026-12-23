import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Item from '../models/Item.js';
import { protect } from '../middleware/auth.js';
import { scoreMatch } from '../utils/match.js';
const router = Router();
const uploadDir = path.resolve('uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) =>
  cb(null, ['image/jpeg','image/png','image/webp'].includes(file.mimetype)) });
router.get('/', async (req, res, next) => {
  try {
    const { q='', location='', type='', category='' } = req.query;
    const filter = { status: 'open' };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (q) filter.$or = ['title','description','location'].map(k => ({ [k]: { $regex: q, $options: 'i' } }));
    const items = await Item.find(filter).populate('owner','name').sort({ createdAt: -1 }).limit(100);
    res.json({ items });
  } catch(e) { next(e); }
});
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    const { title, description, category, type, location, date } = req.body;
    if (!title || !description || !category || !type || !location || !date)
      return res.status(400).json({ message: 'Please complete all required fields.' });
    const item = await Item.create({ title, description, category, type, location, date,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : '', owner: req.user._id });
    res.status(201).json({ item });
  } catch(e) { next(e); }
});
router.get('/mine', protect, async (req, res, next) => {
  try { res.json({ items: await Item.find({ owner: req.user._id }).sort({ createdAt: -1 }) }); }
  catch(e) { next(e); }
});
router.get('/:id/matches', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Report not found.' });
    const opposite = item.type === 'lost' ? 'found' : 'lost';
    const candidates = await Item.find({ _id: { $ne: item._id }, type: opposite, status: 'open' }).populate('owner','name');
    const matches = candidates.map(candidate => ({ item: candidate, ...scoreMatch(item, candidate) }))
      .filter(x => x.percentage >= 15).sort((a,b) => b.percentage-a.percentage).slice(0,10);
    res.json({ matches });
  } catch(e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('owner','name');
    if (!item || item.status === 'hidden') return res.status(404).json({ message: 'Report not found.' });
    res.json({ item });
  } catch(e) { next(e); }
});
router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Report not found.' });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'You cannot update this report.' });
    if (!['open','resolved'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid status.' });
    item.status = req.body.status; await item.save(); res.json({ item });
  } catch(e) { next(e); }
});
export default router;
