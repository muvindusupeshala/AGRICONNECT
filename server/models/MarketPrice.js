const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema(
  {
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    marketLocation: {
      type: String,
      required: [true, 'Market location is required'],
      trim: true,
    },
    minPrice: {
      type: Number,
      required: [true, 'Minimum price is required'],
      min: 0,
    },
    maxPrice: {
      type: Number,
      required: [true, 'Maximum price is required'],
      min: 0,
    },
    unit: {
      type: String,
      default: 'kg',
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const MarketPrice = mongoose.model('MarketPrice', marketPriceSchema);

module.exports = MarketPrice;