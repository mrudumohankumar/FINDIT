require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Category = require('../models/Category');
const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/findit';

const categories = [
  { name: 'Electronics', slug: 'electronics', icon: 'smartphone', color: '#3b82f6' },
  { name: 'Mobile Phones', slug: 'mobile-phones', icon: 'smartphone', color: '#6366f1' },
  { name: 'Wallets', slug: 'wallets', icon: 'credit-card', color: '#8b5cf6' },
  { name: 'Documents', slug: 'documents', icon: 'file-text', color: '#f59e0b' },
  { name: 'Bags', slug: 'bags', icon: 'backpack', color: '#10b981' },
  { name: 'Keys', slug: 'keys', icon: 'key', color: '#ef4444' },
  { name: 'Clothing', slug: 'clothing', icon: 'shirt', color: '#ec4899' },
  { name: 'Books', slug: 'books', icon: 'book-open', color: '#06b6d4' },
  { name: 'Jewelry', slug: 'jewelry', icon: 'watch', color: '#f43f5e' },
  { name: 'Accessories', slug: 'accessories', icon: 'headphones', color: '#84cc16' },
  { name: 'Other', slug: 'other', icon: 'package', color: '#64748b' },
];

const demoItems = [
  {
    itemName: 'Black Samsung Galaxy Smartphone',
    category: 'Mobile Phones',
    description: 'Black Samsung smartphone with a cracked screen protector and a blue case.',
    brand: 'Samsung',
    color: 'Black',
    distinguishingFeatures: 'Cracked screen protector, blue protective case',
  },
  {
    itemName: 'Brown Leather Wallet',
    category: 'Wallets',
    description: 'Brown leather wallet with multiple card slots.',
    brand: '',
    color: 'Brown',
    distinguishingFeatures: 'Monogram stitching on corner',
  },
  {
    itemName: 'University ID Card',
    category: 'Documents',
    description: 'Student identity card with photo.',
    brand: '',
    color: 'Blue and white',
    distinguishingFeatures: 'University logo, student number visible',
  },
  {
    itemName: 'Nike Backpack',
    category: 'Bags',
    description: 'Black Nike backpack with side water bottle pocket.',
    brand: 'Nike',
    color: 'Black',
    distinguishingFeatures: 'White swoosh logo, name tag inside',
  },
  {
    itemName: 'Car Keys',
    category: 'Keys',
    description: 'Set of car keys with a keychain.',
    brand: '',
    color: 'Silver',
    distinguishingFeatures: 'Toyota logo keychain',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected for seeding');

    // Clear existing data
    await Category.deleteMany();
    await User.deleteMany();
    await LostItem.deleteMany();
    await FoundItem.deleteMany();

    // Create categories
    await Category.insertMany(categories);
    console.log(`Seeded ${categories.length} categories`);

    // Create demo users
    const hashedPassword = await bcrypt.hash('password123', 12);
    const users = [];
    for (let i = 0; i < 5; i++) {
      users.push(await User.create({
        fullName: `Demo User ${i + 1}`,
        email: `user${i + 1}@demo.findit.local`,
        password: 'password123',
        accountType: 'student',
        avatar: '',
      }));
    }
    // Admin user
    await User.create({
      fullName: 'Admin User',
      email: 'admin@demo.findit.local',
      password: 'admin123',
      accountType: 'employee',
      role: 'admin',
    });
    console.log('Seeded demo users');

    // Create demo lost and found items
    for (let i = 0; i < demoItems.length; i++) {
      const item = demoItems[i];
      const user = users[i % users.length];

      await LostItem.create({
        reporter: user._id,
        itemName: item.itemName,
        category: item.category,
        description: item.description,
        brand: item.brand,
        color: item.color,
        distinguishingFeatures: item.distinguishingFeatures,
        location: 'Campus Library',
        dateLost: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        approximateTime: 'Afternoon',
        images: [],
      });

      await FoundItem.create({
        finder: users[(i + 1) % users.length]._id,
        itemName: item.itemName,
        category: item.category,
        description: item.description,
        brand: item.brand,
        color: item.color,
        distinguishingFeatures: item.distinguishingFeatures,
        foundLocation: 'Campus Cafeteria',
        foundDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        foundTime: 'Morning',
        images: [],
      });
    }
    console.log('Seeded demo items');

    console.log('Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seed();
