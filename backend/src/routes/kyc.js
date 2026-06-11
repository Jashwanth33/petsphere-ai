const express = require('express');
const router = express.Router();
const kycController = require('../controllers/kycController');
const { auth } = require('../middleware/auth');

router.post('/submit', auth, kycController.submitKYC);
router.get('/status', auth, kycController.getKYCStatus);
router.post('/awbi', auth, kycController.verifyAWBI);

module.exports = router;
