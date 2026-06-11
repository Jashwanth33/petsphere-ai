const express = require('express');
const router = express.Router();
const marketplaceController = require('../controllers/marketplaceController');
const { auth, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, marketplaceController.getListings);
router.get('/favorites', auth, marketplaceController.getFavorites);
router.get('/:id', optionalAuth, marketplaceController.getListingById);
router.post('/', auth, marketplaceController.createListing);
router.put('/:id', auth, marketplaceController.updateListing);
router.delete('/:id', auth, marketplaceController.deleteListing);
router.post('/:id/favorite', auth, marketplaceController.toggleFavorite);
router.post('/reviews', auth, marketplaceController.createReview);

module.exports = router;
