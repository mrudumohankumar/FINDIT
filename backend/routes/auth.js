import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
const router = Router();
const safe = u => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const tokenFor = u => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email || !password || password.length < 8)
      return res.status(400).json({ message: 'Name, email, and a password of at least eight characters are required.' });
    const user = await User.create({ name: name.trim(), email, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: tokenFor(user), user: safe(user) });
  } catch (e) { next(e); }
});
router.post('/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase() }).select('+password');
    if (!user || !await bcrypt.compare(req.body.password || '', user.password))
      return res.status(401).json({ message: 'Invalid email or password.' });
    res.json({ token: tokenFor(user), user: safe(user) });
  } catch (e) { next(e); }
});
router.get('/me', protect, (req, res) => res.json({ user: safe(req.user) }));
export default router;
