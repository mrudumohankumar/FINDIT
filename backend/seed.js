import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Item from './models/Item.js';
await connectDB();
let demo = await User.findOne({ email: 'demo@findit.local' });
if (!demo) demo = await User.create({ name: 'FINDIT Demo', email: 'demo@findit.local', password: await bcrypt.hash('FindItDemo123!', 12) });
await Item.deleteMany({ owner: demo._id });
await Item.create([
 { title:'Black wireless headphones', description:'Black over-ear headphones with a small silver logo.', category:'Electronics', type:'lost', location:'Main Library', date:new Date(), owner:demo._id },
 { title:'Blue water bottle', description:'Blue insulated bottle left near the sports ground.', category:'Other', type:'found', location:'Sports Ground', date:new Date(), owner:demo._id }
]);
console.log('Seed complete. Demo login: demo@findit.local / FindItDemo123!');
await mongoose.disconnect();
