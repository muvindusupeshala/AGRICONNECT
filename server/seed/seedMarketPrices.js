require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const MarketPrice = require('../models/MarketPrice');

const sampleMarketPrices = [
  {
    cropName: 'Carrot',
    marketLocation: 'Nuwara Eliya',
    minPrice: 220,
    maxPrice: 280,
    recordedDate: new Date(),
  },
  {
    cropName: 'Leeks',
    marketLocation: 'Nuwara Eliya',
    minPrice: 180,
    maxPrice: 240,
    recordedDate: new Date(),
  },
  {
    cropName: 'Tomato',
    marketLocation: 'Dambulla',
    minPrice: 150,
    maxPrice: 210,
    recordedDate: new Date(),
  },
  {
    cropName: 'Red Onion',
    marketLocation: 'Dambulla',
    minPrice: 320,
    maxPrice: 390,
    recordedDate: new Date(),
  },
  {
    cropName: 'Green Chilli',
    marketLocation: 'Peliyagoda',
    minPrice: 260,
    maxPrice: 340,
    recordedDate: new Date(),
  },
  {
    cropName: 'Beans',
    marketLocation: 'Keppetipola',
    minPrice: 240,
    maxPrice: 310,
    recordedDate: new Date(),
  },
  {
    cropName: 'Potato',
    marketLocation: 'Keppetipola',
    minPrice: 190,
    maxPrice: 250,
    recordedDate: new Date(),
  },
  {
    cropName: 'Pumpkin',
    marketLocation: 'Peliyagoda',
    minPrice: 90,
    maxPrice: 130,
    recordedDate: new Date(),
  },
];

const seedPrices = async () => {
  try {
    await connectDB();
    await MarketPrice.deleteMany({});
    await MarketPrice.insertMany(sampleMarketPrices);
    console.log('✅ Seeded Sri Lankan Economic Center wholesale prices successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding market prices:', err);
    process.exit(1);
  }
};

seedPrices();