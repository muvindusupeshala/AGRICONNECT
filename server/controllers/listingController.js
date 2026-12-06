const CropListing = require('../models/CropListing');

const getActiveListings = async (req, res, next) => {
  try {
    const { crop, district, category } = req.query;
    let query = { status: 'ACTIVE' };

    if (crop) query.cropName = new RegExp(crop, 'i');
    if (category) query.category = category;

    const listings = await CropListing.find(query)
      .populate('farmerId', 'name location district phone')
      .populate('highestBidderId', 'name')
      .sort({ auctionEndTime: 1 });

    res.json({ success: true, count: listings.length, data: listings });
  } catch (err) {
    next(err);
  }
};

const getListingById = async (req, res, next) => {
  try {
    const listing = await CropListing.findById(req.params.id)
      .populate('farmerId', 'name location district phone')
      .populate('highestBidderId', 'name email');

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Crop listing not found' });
    }
    res.json({ success: true, data: listing });
  } catch (err) {
    next(err);
  }
};

const createListing = async (req, res, next) => {
  try {
    const { cropName, category, quantityKg, startingPrice, pickupLocation, auctionHours, imageUrl } = req.body;
    
    const auctionEndTime = new Date(Date.now() + (auctionHours || 24) * 60 * 60 * 1000);

    const listing = await CropListing.create({
      farmerId: req.user._id,
      cropName,
      category,
      quantityKg,
      startingPrice,
      currentHighestBid: startingPrice,
      pickupLocation,
      auctionEndTime,
      imageUrl: imageUrl || undefined,
    });

    res.status(201).json({ success: true, data: listing });
  } catch (err) {
    next(err);
  }
};

module.exports = { getActiveListings, getListingById, createListing };