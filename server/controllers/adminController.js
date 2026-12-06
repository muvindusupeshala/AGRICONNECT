const User = require('../models/User');
const CropListing = require('../models/CropListing');
const MarketPrice = require('../models/MarketPrice');

const getSystemStats = async (req, res, next) => {
  try {
    const [farmersCount, buyersCount, driversCount, activeListings] = await Promise.all([
      User.countDocuments({ role: 'FARMER' }),
      User.countDocuments({ role: 'BUYER' }),
      User.countDocuments({ role: 'DRIVER' }),
      CropListing.countDocuments({ status: 'ACTIVE' }),
    ]);

    res.json({
      success: true,
      stats: { farmersCount, buyersCount, driversCount, activeListings },
    });
  } catch (err) {
    next(err);
  }
};

const updateMarketPriceAdmin = async (req, res, next) => {
  try {
    const { cropName, marketLocation, minPrice, maxPrice } = req.body;
    const priceRecord = await MarketPrice.create({
      cropName,
      marketLocation,
      minPrice,
      maxPrice,
      recordedDate: new Date(),
    });
    res.status(201).json({ success: true, data: priceRecord });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSystemStats, updateMarketPriceAdmin };