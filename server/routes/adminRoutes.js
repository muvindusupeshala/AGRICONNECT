const express = require('express');
const router = express.Router();
const { getSystemStats, updateMarketPriceAdmin } = require('../controllers/adminController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.get('/stats', verifyToken, authorizeRoles('ADMIN'), getSystemStats);
router.post('/market-price', verifyToken, authorizeRoles('ADMIN'), updateMarketPriceAdmin);

module.exports = router;