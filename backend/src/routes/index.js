const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const petRoutes = require('./pets');
const marketplaceRoutes = require('./marketplace');
const productRoutes = require('./products');
const breedingRoutes = require('./breeding');
const healthRoutes = require('./health');
const vetRoutes = require('./vet');
const communityRoutes = require('./community');
const aiRoutes = require('./ai');
const messageRoutes = require('./messages');
const notificationRoutes = require('./notifications');
const insuranceRoutes = require('./insurance');
const paymentRoutes = require('./payments');
const kycRoutes = require('./kyc');
const logisticsRoutes = require('./logistics');

router.use('/auth', authRoutes);
router.use('/pets', petRoutes);
router.use('/marketplace', marketplaceRoutes);
router.use('/products', productRoutes);
router.use('/breeding', breedingRoutes);
router.use('/health', healthRoutes);
router.use('/vet', vetRoutes);
router.use('/community', communityRoutes);
router.use('/ai', aiRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/insurance', insuranceRoutes);
router.use('/payments', paymentRoutes);
router.use('/kyc', kycRoutes);
router.use('/logistics', logisticsRoutes);

const { validatePincode } = require('../utils/indiaUtils');

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), region: 'India' });
});

router.get('/validate-pincode/:pincode', (req, res) => {
  const result = validatePincode(req.params.pincode);
  res.json(result);
});

module.exports = router;
