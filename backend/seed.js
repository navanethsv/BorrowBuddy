const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

const User = require('./models/User');
const Item = require('./models/Item');

dotenv.config({ path: path.join(__dirname, '.env') });

// Inserts sample users and 4 sample items into the database
async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    console.error('Missing MONGO_URI in backend/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Item.deleteMany({});
    await User.deleteMany({});

    const hashedPassword = await bcrypt.hash('password123', 10);

    const alice = await User.create({
      name: 'Alice Green',
      email: 'alice@example.com',
      password: hashedPassword,
      neighbourhood: 'Oak Street',
    });

    const bob = await User.create({
      name: 'Bob Patel',
      email: 'bob@example.com',
      password: hashedPassword,
      neighbourhood: 'Maple Avenue',
    });

    const sampleItems = [
      {
        title: 'Cordless Power Drill',
        description: '18V cordless drill with battery, charger, and basic screw bits.',
        category: 'Tools',
        imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500',
        owner: alice._id,
        isAvailable: true,
      },
      {
        title: 'Aluminum Step Ladder',
        description: '6-foot sturdy ladder, great for painting or changing ceiling bulbs.',
        category: 'Tools',
        imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64646cc6952?w=500',
        owner: bob._id,
        isAvailable: true,
      },
      {
        title: 'Stand Mixer',
        description: '5-quart kitchen stand mixer for baking bread, cakes, and cookies.',
        category: 'Kitchen',
        imageUrl: 'https://images.unsplash.com/photo-1578643463396-0997cb5328c1?w=500',
        owner: alice._id,
        isAvailable: true,
      },
      {
        title: '4-Person Camping Tent',
        description: 'Easy setup waterproof tent with stakes and carry bag.',
        category: 'Sports',
        imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=500',
        owner: bob._id,
        isAvailable: true,
      },
    ];

    await Item.insertMany(sampleItems);

    console.log('Sample users and items added!');
    console.log('Demo login 1: alice@example.com / password123');
    console.log('Demo login 2: bob@example.com / password123');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
