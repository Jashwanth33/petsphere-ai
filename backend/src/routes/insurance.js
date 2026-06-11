const express = require('express');
const router = express.Router();
const insuranceController = require('../controllers/insuranceController');
const { auth } = require('../middleware/auth');

router.get('/plans', insuranceController.getPlans);
router.get('/quote', insuranceController.getQuote);
router.get('/policies', auth, insuranceController.getPolicies);
router.post('/policy', auth, insuranceController.createPolicy);
router.get('/claims', auth, insuranceController.getClaims);
router.post('/claim', auth, insuranceController.submitClaim);

module.exports = router;
