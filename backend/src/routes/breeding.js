const express = require('express');
const router = express.Router();
const breedingController = require('../controllers/breedingController');
const { auth } = require('../middleware/auth');

router.get('/', auth, breedingController.getBreedingRecords);
router.get('/:id', auth, breedingController.getBreedingById);
router.post('/', auth, breedingController.createBreedingRecord);
router.put('/:id', auth, breedingController.updateBreedingRecord);
router.post('/register-puppies', auth, breedingController.registerPuppies);
router.post('/compatibility', auth, breedingController.checkCompatibility);
router.post('/inbreeding-check', auth, breedingController.detectInbreeding);
router.get('/:petId/pedigree', auth, breedingController.generatePedigreeCertificate);

module.exports = router;
