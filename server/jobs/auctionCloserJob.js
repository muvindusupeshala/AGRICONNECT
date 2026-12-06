const cron = require('node-cron');
const CropListing = require('../models/CropListing');
const { closeAuction } = require('../services/auctionService');

const initAuctionCloserCron = (io) => {
  // Run every minute to check for expired auctions
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const expiredListings = await CropListing.find({
        status: 'ACTIVE',
        auctionEndTime: { $lte: now },
      });

      for (const listing of expiredListings) {
        const result = await closeAuction(listing._id);
        if (result) {
          console.log(`🔒 Auction closed automatically: ${listing.cropName} (${listing._id})`);
          io.to(`listing_${listing._id}`).emit('auction_ended', {
            listingId: listing._id,
            message: 'Auction has ended',
            currentHighestBid: result.listing.currentHighestBid,
            highestBidderId: result.listing.highestBidderId,
          });
        }
      }
    } catch (err) {
      console.error('❌ Error in auction closer cron job:', err);
    }
  });
};

module.exports = initAuctionCloserCron;