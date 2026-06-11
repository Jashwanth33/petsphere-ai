const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');
const { auth } = require('../middleware/auth');

router.get('/dashboard', auth, healthController.getHealthDashboard);
router.get('/records/:petId', auth, healthController.getHealthRecords);
router.post('/records', auth, healthController.createHealthRecord);
router.delete('/records/:id', auth, healthController.deleteHealthRecord);

module.exports = router;
