const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { auth, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, productController.getProducts);
router.get('/orders', auth, productController.getOrders);
router.get('/:id', optionalAuth, productController.getProductById);
router.post('/', auth, productController.createProduct);
router.put('/:id', auth, productController.updateProduct);
router.post('/reviews', auth, productController.createProductReview);
router.post('/orders', auth, productController.createOrder);
router.put('/orders/:id/status', auth, productController.updateOrderStatus);

module.exports = router;
