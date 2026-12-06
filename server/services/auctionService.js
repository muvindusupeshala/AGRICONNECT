const CropListing = require('../models/CropListing');
const Bid = require('../models/Bid');
const Delivery = require('../models/Delivery');
const redisService = require('../config/redis');

const processBid = async (listingId, buyerId, bidAmount) => {
  const lockKey = `auction_${listingId}`;
  const acquired = await redisService.acquireLock(lockKey, 3);
  
  if (!acquired) {
    throw new Error('High bidding traffic. Please try placing your bid again.');
  }

  try {
    const listing = await CropListing.findById(listingId);
    if (!listing || listing.status !== 'ACTIVE') {
      throw new Error('Auction is closed or listing does not exist.');
    }

    if (new Date() > new Date(listing.auctionEndTime)) {
      listing.status = 'CLOSED';
      await listing.save();
      throw new Error('This auction has already ended.');
    }

    if (bidAmount <= listing.currentHighestBid) {
      throw new Error(`Bid must be higher than current highest bid of LKR ${listing.currentHighestBid}`);
    }

    // Atomic update
    listing.currentHighestBid = bidAmount;
    listing.highestBidderId = buyerId;
    await listing.save();

    // Record bid in history
    const newBid = await Bid.create({ listingId, buyerId, bidAmount });
    await redisService.setHighestBid(listingId, bidAmount);

    return { listing, newBid };
  } finally {
    await redisService.releaseLock(lockKey);
  }
};

const closeAuction = async (listingId) => {
  const listing = await CropListing.findById(listingId);
  if (!listing || listing.status !== 'ACTIVE') return null;

  listing.status = 'CLOSED';
  await listing.save();

  // If there is a winning bidder, automatically create a delivery job
  let deliveryJob = null;
  if (listing.highestBidderId) {
    const existingDelivery = await Delivery.findOne({ listingId: listing._id });
    if (!existingDelivery) {
      const cargoWeight = listing.quantityKg;
      const recommendedVehicle = cargoWeight >= 1000 ? 'Heavy Lorry (16ft+)' : 'Mini Truck / Batta Lorry';
      const deliveryFee = cargoWeight * 20 + 5000; // Sri Lankan freight estimation formula

      deliveryJob = await Delivery.create({
        listingId: listing._id,
        driverId: null,
        pickupLocation: listing.pickupLocation,
        dropLocation: 'Peliyagoda Economic Center, Colombo',
        cargoWeightKg: cargoWeight,
        recommendedVehicle: recommendedVehicle,
        deliveryFee: deliveryFee,
        status: 'PENDING_DRIVER',
      });
    }
  }

  return { listing, deliveryJob };
};

module.exports = { processBid, closeAuction };