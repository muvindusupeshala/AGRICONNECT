const Delivery = require('../models/Delivery');
const { matchDriverToDelivery } = require('../services/logisticsService');

const getAvailableDeliveries = async (req, res, next) => {
  try {
    const deliveries = await Delivery.find({ status: 'PENDING_DRIVER' })
      .populate({
        path: 'listingId',
        populate: { path: 'farmerId', select: 'name phone' }
      });
    res.json({ success: true, data: deliveries });
  } catch (err) {
    next(err);
  }
};

const getDriverDeliveries = async (req, res, next) => {
  try {
    const deliveries = await Delivery.find({ driverId: req.user._id })
      .populate({
        path: 'listingId',
        populate: { path: 'farmerId', select: 'name phone' }
      });
    res.json({ success: true, data: deliveries });
  } catch (err) {
    next(err);
  }
};

const acceptDeliveryJob = async (req, res, next) => {
  try {
    const { deliveryId } = req.params;
    const { vehicleType, maxCapacityKg } = req.user;

    const delivery = await Delivery.findById(deliveryId);
    if (!delivery) return res.status(404).json({ success: false, message: 'Delivery not found' });

    const updated = await matchDriverToDelivery(
      deliveryId,
      req.user._id,
      vehicleType || 'Mini Truck / Batta Lorry',
      maxCapacityKg || 1000,
      delivery.cargoWeightKg
    );

    res.json({ success: true, message: 'Delivery job accepted successfully', data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const updateDeliveryStatus = async (req, res, next) => {
  try {
    const { deliveryId } = req.params;
    const { status } = req.body;

    const validStatuses = ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid delivery status' });
    }

    const delivery = await Delivery.findOneAndUpdate(
      { _id: deliveryId, driverId: req.user._id },
      { status },
      { new: true }
    );

    if (!delivery) return res.status(404).json({ success: false, message: 'Delivery job not found or unauthorized' });

    res.json({ success: true, data: delivery });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAvailableDeliveries, getDriverDeliveries, acceptDeliveryJob, updateDeliveryStatus };