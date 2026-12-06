const express = require('express');
const router = express.Router();
const { getAvailableDeliveries, getDriverDeliveries, acceptDeliveryJob, updateDeliveryStatus } = require('../controllers/deliveryController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.get('/available', verifyToken, authorizeRoles('DRIVER', 'ADMIN'), getAvailableDeliveries);
router.get('/my-jobs', verifyToken, authorizeRoles('DRIVER'), getDriverDeliveries);
router.put('/accept/:deliveryId', verifyToken, authorizeRoles('DRIVER'), acceptDeliveryJob);
router.put('/status/:deliveryId', verifyToken, authorizeRoles('DRIVER'), updateDeliveryStatus);

module.exports = router;