const express = require('express');
const router = express.Router();
const vetController = require('../controllers/vetController');
const { auth } = require('../middleware/auth');

router.get('/', vetController.getVets);
router.get('/consultations', auth, vetController.getConsultations);
router.get('/:id', vetController.getVetById);
router.put('/profile', auth, vetController.updateVetProfile);
router.post('/consultations', auth, vetController.bookConsultation);
router.put('/consultations/:id', auth, vetController.updateConsultation);

module.exports = router;
