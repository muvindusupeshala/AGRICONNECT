const Delivery = require('../models/Delivery');

const matchDriverToDelivery = async (deliveryId, driverId, vehicleType, maxCapacityKg, cargoWeightKg) => {
  const delivery = await Delivery.findById(deliveryId);
  if (!delivery || delivery.status !== 'PENDING_DRIVER') {
    throw new Error('Delivery job not available or already assigned.');
  }

  if (maxCapacityKg < cargoWeightKg) {
    throw new Error(`Vehicle capacity (${maxCapacityKg}kg) is less than cargo weight (${cargoWeightKg}kg).`);
  }

  delivery.driverId = driverId;
  delivery.status = 'ASSIGNED';
  await delivery.save();

  return delivery;
};

module.exports = { matchDriverToDelivery };