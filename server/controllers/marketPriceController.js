const MarketPrice = require('../models/MarketPrice');

const getMarketPrices = async (req, res, next) => {
  try {
    const { crop, location } = req.query;
    let query = {};
    if (crop) query.cropName = new RegExp(crop, 'i');
    if (location) query.marketLocation = new RegExp(location, 'i');

    // Get latest prices
    const prices = await MarketPrice.find(query).sort({ recordedDate: -1 }).limit(50);
    res.json({ success: true, data: prices });
  } catch (err) {
    next(err);
  }
};

const getPriceTrends = async (req, res, next) => {
  try {
    const { crop } = req.params;
    const history = await MarketPrice.find({ cropName: new RegExp(crop, 'i') })
      .sort({ recordedDate: 1 })
      .limit(30);

    res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMarketPrices, getPriceTrends };