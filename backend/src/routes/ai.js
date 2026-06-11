const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { optionalAuth } = require('../middleware/auth');

router.post('/chat', optionalAuth, aiController.chat);
router.post('/health-assistant', aiController.healthAssistant);
router.post('/symptom-checker', aiController.symptomChecker);
router.post('/food-recognition', aiController.foodRecognition);
router.get('/food-safety', aiController.getFoodSafetyDB);
router.post('/diet-analyzer', aiController.dietAnalyzer);
router.post('/clothing-preview', aiController.clothingPreview);

module.exports = router;
