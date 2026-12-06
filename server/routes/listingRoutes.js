const express = require('express');
const router = express.Router();
const { getActiveListings, getListingById, createListing } = require('../controllers/listingController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.get('/', getActiveListings);
router.get('/:id', getListingById);
router.post('/', verifyToken, authorizeRoles('FARMER'), createListing);

module.exports = router;