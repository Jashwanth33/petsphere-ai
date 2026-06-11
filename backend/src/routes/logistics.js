const express = require('express');
const router = express.Router();
const logisticsController = require('../controllers/logisticsController');
const { auth } = require('../middleware/auth');

router.post('/quotes', logisticsController.getQuotes);
router.post('/book', auth, logisticsController.bookTransport);

module.exports = router;
