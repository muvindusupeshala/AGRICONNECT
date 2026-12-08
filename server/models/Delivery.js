const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropListing',
      required: [true, 'Listing ID is required'],
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    pickupLocation: {
      type: String,
      required: [true, 'Pickup location is required'],
      trim: true,
    },
    dropLocation: {
      type: String,
      default: 'Economic Center / Buyer Hub',
      trim: true,
    },
    cargoWeightKg: {
      type: Number,
      required: [true, 'Cargo weight in kg is required'],
      min: [1, 'Cargo weight must be at least 1 kg'],
    },
    status: {
      type: String,
      enum: ['PENDING_DRIVER', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'],
      default: 'PENDING_DRIVER',
    },
  },
  {
    timestamps: true,
  }
);

const Delivery = mongoose.model('Delivery', deliverySchema);

module.exports = Delivery;