const express = require('express');
const router = express.Router();
const petController = require('../controllers/petController');
const { auth, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, petController.getPets);
router.get('/:id', optionalAuth, petController.getPetById);
router.get('/:id/lineage', petController.getLineage);
router.post('/', auth, petController.createPet);
router.put('/:id', auth, petController.updatePet);
router.delete('/:id', auth, petController.deletePet);

module.exports = router;
