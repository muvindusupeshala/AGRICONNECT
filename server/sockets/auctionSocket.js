const { processBid } = require('../services/auctionService');

const configureSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on('join_auction', (listingId) => {
      socket.join(`listing_${listingId}`);
      console.log(`User joined room: listing_${listingId}`);
    });

    socket.on('place_bid', async (data) => {
      try {
        const { listingId, buyerId, bidAmount } = data;
        const { listing, newBid } = await processBid(listingId, buyerId, bidAmount);

        // Broadcast updated highest bid to all clients in the auction room
        io.to(`listing_${listingId}`).emit('bid_update', {
          success: true,
          listingId: listing._id,
          currentHighestBid: listing.currentHighestBid,
          highestBidderId: listing.highestBidderId,
          bidAmount: newBid.bidAmount,
          createdAt: newBid.createdAt,
        });
      } catch (err) {
        socket.emit('bid_error', { success: false, message: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });
};

module.exports = configureSocket;