const db = require('../config/database');
const OpenAI = require('openai');

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const VETERINARY_SYSTEM_PROMPT = `You are PetSphere AI, a veterinary triage assistant. You help pet owners assess symptoms and provide guidance.

RULES:
- Always recommend consulting a veterinarian for serious symptoms
- Never prescribe medication or provide definitive diagnoses
- Ask clarifying questions when symptoms are vague
- Use urgency levels: EMERGENCY (immediate vet visit), URGENT (vet within 24hrs), MONITOR (watch at home)
- Be empathetic and reassuring
- Format responses clearly with bullet points
- Always end with a recommendation to consult a licensed veterinarian

You have knowledge of:
- Dog and cat common diseases and symptoms
- Toxic foods and plants for pets
- Basic first aid for pets
- Vaccination schedules
- Nutrition guidelines`;

const petHealthKnowledge = {
  dog: {
    vomiting: { causes: ['Dietary indiscretion', 'Gastrointestinal infection', 'Parasites', 'Pancreatitis', 'Toxin ingestion'], urgency: 'medium', advice: 'Withhold food for 12 hours, offer small sips of water. If vomiting persists beyond 24 hours or contains blood, seek immediate veterinary care.' },
    'not eating': { causes: ['Stress or anxiety', 'Dental pain', 'Digestive issues', 'Infection', 'Organ disease'], urgency: 'low', advice: 'Monitor for 24 hours. Try warming food or adding broth. If loss of appetite continues beyond 48 hours, consult a veterinarian.' },
    fever: { causes: ['Infection', 'Inflammation', 'Autoimmune disease', 'Toxin exposure'], urgency: 'high', advice: 'Normal dog temperature is 101-102.5F. If above 103F, apply cool compresses and seek veterinary care immediately.' },
    'skin infection': { causes: ['Bacterial infection', 'Fungal infection', 'Allergies', 'Parasites', 'Hormonal imbalance'], urgency: 'medium', advice: 'Keep the area clean and dry. Schedule a veterinary appointment for proper diagnosis and treatment.' },
    limping: { causes: ['Joint injury', 'Fracture', 'Arthritis', 'Ligament tear', 'Paw injury'], urgency: 'medium', advice: 'Rest the dog and limit activity. If limping persists beyond 24 hours or the dog cannot bear weight, see a vet.' },
    diarrhea: { causes: ['Diet change', 'Infection', 'Parasites', 'Food intolerance', 'Stress'], urgency: 'medium', advice: 'Withhold food for 12 hours, ensure hydration. Feed bland diet (boiled chicken and rice). If bloody or lasting beyond 48 hours, see a vet.' },
    coughing: { causes: ['Kennel cough', 'Heart disease', 'Tracheal collapse', 'Allergies', 'Respiratory infection'], urgency: 'medium', advice: 'Monitor frequency and type of cough. If persistent or with difficulty breathing, seek immediate care.' },
    sneezing: { causes: ['Allergies', 'Foreign body', 'Upper respiratory infection', 'Nasal mites'], urgency: 'low', advice: 'Occasional sneezing is normal. If accompanied by discharge or lethargy, consult a veterinarian.' },
    itching: { causes: ['Fleas', 'Allergies', 'Dry skin', 'Skin infection', 'Mites'], urgency: 'low', advice: 'Check for fleas and ticks. Use flea prevention. If itching is severe or causing skin damage, see a vet.' },
  },
  cat: {
    vomiting: { causes: ['Hairballs', 'Dietary issues', 'Infection', 'Kidney disease', 'Toxin ingestion'], urgency: 'medium', advice: 'Common in cats but should not be ignored. If vomiting more than twice in 24 hours or contains blood, seek veterinary care.' },
    'not eating': { causes: ['Stress', 'Dental disease', 'Upper respiratory infection', 'Kidney disease', 'Liver disease'], urgency: 'high', advice: 'Cats should not go more than 24-48 hours without eating as it can cause hepatic lipidosis. Seek veterinary care if appetite loss persists.' },
    'not using litter box': { causes: ['Urinary tract infection', 'Stress', 'Dirty litter box', 'Arthritis', 'Behavioral issue'], urgency: 'medium', advice: 'Ensure litter box is clean. Check for signs of straining or blood in urine. Urinary blockage in male cats is a medical emergency.' },
    sneezing: { causes: ['Upper respiratory infection', 'Allergies', 'Foreign body', 'Dental disease', 'Nasal tumor'], urgency: 'low', advice: 'Occasional sneezing is normal. If accompanied by discharge, lethargy, or loss of appetite, consult a veterinarian.' },
    'skin infection': { causes: ['Flea allergy', 'Ringworm', 'Bacterial infection', 'Allergies', 'Mites'], urgency: 'medium', advice: 'Check for fleas and parasites. Schedule a veterinary appointment for diagnosis.' },
    diarrhea: { causes: ['Diet change', 'Infection', 'Parasites', 'Inflammatory bowel disease'], urgency: 'medium', advice: 'Ensure hydration. If diarrhea persists beyond 24 hours or contains blood, see a vet.' },
    lethargy: { causes: ['Infection', 'Anemia', 'Kidney disease', 'Heart disease', 'Diabetes'], urgency: 'medium', advice: 'Monitor closely. If lethargy persists beyond 24 hours or is accompanied by other symptoms, seek veterinary care.' },
  }
};

const foodSafetyDB = {
  dog: {
    safe: [
      { name: 'Carrots', note: 'Great low-calorie snack, good for teeth' },
      { name: 'Apples', note: 'Remove seeds and core. Rich in vitamins A and C' },
      { name: 'Blueberries', note: 'Antioxidant-rich treat' },
      { name: 'Watermelon', note: 'Remove seeds and rind. Great hydration' },
      { name: 'Pumpkin', note: 'Good for digestion. Use plain, not pie filling' },
      { name: 'Sweet potatoes', note: 'Cook thoroughly. Good source of fiber' },
      { name: 'Green beans', note: 'Low calorie, high fiber' },
      { name: 'Bananas', note: 'High sugar, feed in small amounts' },
      { name: 'Peanut butter', note: 'Check for xylitol - TOXIC. Use plain, unsalted' },
      { name: 'Cooked chicken', note: 'Plain, boneless, skinless' },
      { name: 'Cooked eggs', note: 'Good protein source' },
      { name: 'Salmon', note: 'Cook thoroughly. Rich in omega-3' },
    ],
    unsafe: [
      { name: 'Chocolate', note: 'Contains theobromine. Dark chocolate is most toxic', severity: 'SEVERE' },
      { name: 'Grapes', note: 'Can cause acute kidney failure', severity: 'SEVERE' },
      { name: 'Raisins', note: 'Can cause acute kidney failure', severity: 'SEVERE' },
      { name: 'Onions', note: 'Damages red blood cells causing anemia', severity: 'HIGH' },
      { name: 'Garlic', note: 'More toxic than onions. Damages red blood cells', severity: 'HIGH' },
      { name: 'Xylitol', note: 'Sugar substitute. Causes rapid insulin release and liver failure', severity: 'SEVERE' },
      { name: 'Avocado', note: 'Contains persin. Toxic to dogs in large amounts', severity: 'MODERATE' },
      { name: 'Macadamia nuts', note: 'Causes weakness, vomiting, tremors', severity: 'HIGH' },
      { name: 'Alcohol', note: 'Causes vomiting, diarrhea, CNS depression', severity: 'SEVERE' },
      { name: 'Caffeine', note: 'Similar to chocolate toxicity', severity: 'HIGH' },
      { name: 'Cooked bones', note: 'Can splinter and cause internal injuries', severity: 'HIGH' },
      { name: 'Raw yeast dough', note: 'Expands in stomach, produces alcohol', severity: 'HIGH' },
    ]
  },
  cat: {
    safe: [
      { name: 'Cooked chicken', note: 'Plain, boneless. Good protein source' },
      { name: 'Cooked fish', note: 'Remove bones. Occasional treat only' },
      { name: 'Cooked eggs', note: 'Good protein source' },
      { name: 'Pumpkin', note: 'Good for digestion. Plain only' },
      { name: 'Carrots', note: 'Cook thoroughly. Small amounts' },
      { name: 'Blueberries', note: 'Antioxidant-rich, small amounts' },
    ],
    unsafe: [
      { name: 'Onions', note: 'Damages red blood cells. Even small amounts toxic', severity: 'SEVERE' },
      { name: 'Garlic', note: 'More toxic than onions for cats', severity: 'SEVERE' },
      { name: 'Chocolate', note: 'Contains theobromine. Very toxic to cats', severity: 'SEVERE' },
      { name: 'Grapes', note: 'Can cause kidney failure', severity: 'SEVERE' },
      { name: 'Raisins', note: 'Can cause kidney failure', severity: 'SEVERE' },
      { name: 'Alcohol', note: 'Extremely toxic to cats', severity: 'SEVERE' },
      { name: 'Caffeine', note: 'Can be fatal', severity: 'SEVERE' },
      { name: 'Xylitol', note: 'Sugar substitute. Highly toxic', severity: 'SEVERE' },
      { name: 'Raw eggs', note: 'Risk of salmonella and avidin deficiency', severity: 'MODERATE' },
      { name: 'Milk', note: 'Most cats are lactose intolerant', severity: 'LOW' },
    ]
  }
};

// AI Chat endpoint for the slide-out drawer
exports.chat = async (req, res) => {
  try {
    const { message, petSpecies, petName, conversationHistory = [], imageUrl } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const animal = (petSpecies || 'dog').toLowerCase();

    if (openai) {
      const messages = [
        { role: 'system', content: VETERINARY_SYSTEM_PROMPT + `\n\nCurrent pet: ${petName || 'Unknown'} (${animal})` },
        ...conversationHistory.map(msg => ({ role: msg.role, content: msg.content })),
      ];

      if (imageUrl) {
        messages.push({
          role: 'user',
          content: [
            { type: 'text', text: message },
            { type: 'image_url', image_url: { url: imageUrl } }
          ]
        });
      } else {
        messages.push({ role: 'user', content: message });
      }

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages,
        max_tokens: 1000,
        temperature: 0.7,
      });

      const aiResponse = completion.choices[0].message.content;
      let urgencyLevel = 'low';
      if (aiResponse.toLowerCase().includes('emergency') || aiResponse.toLowerCase().includes('immediately')) {
        urgencyLevel = 'high';
      } else if (aiResponse.toLowerCase().includes('urgent') || aiResponse.toLowerCase().includes('24 hour')) {
        urgencyLevel = 'medium';
      }

      res.json({
        response: aiResponse,
        urgencyLevel,
        timestamp: new Date().toISOString(),
        conversationId: Date.now().toString()
      });
    } else {
      // Rule-based fallback
      const symptomKey = message.toLowerCase().trim();
      const knowledge = petHealthKnowledge[animal];
      let matchedSymptom = null;
      for (const key of Object.keys(knowledge || {})) {
        if (symptomKey.includes(key)) { matchedSymptom = key; break; }
      }

      if (matchedSymptom && knowledge[matchedSymptom]) {
        const info = knowledge[matchedSymptom];
        res.json({
          response: `Based on "${message}", here's what I found for your ${animal}:\n\n**Possible Causes:**\n${info.causes.map(c => `  • ${c}`).join('\n')}\n\n**My Advice:**\n${info.advice}\n\n**Urgency Level:** ${info.urgency.toUpperCase()}\n\nPlease consult a veterinarian for a proper diagnosis.`,
          urgencyLevel: info.urgency,
          possibleCauses: info.causes,
          timestamp: new Date().toISOString()
        });
      } else {
        res.json({
          response: `I understand you're concerned about your ${animal}. I don't have specific information about "${message}" in my database, but here are some general guidelines:\n\n• Monitor your pet's behavior closely\n• Check for changes in eating, drinking, and energy levels\n• Note when the symptom started and how frequently it occurs\n\n**Recommendation:** Describe the symptom in more detail, try one of the quick symptoms below, or consult a licensed veterinarian.`,
          urgencyLevel: 'unknown',
          timestamp: new Date().toISOString()
        });
      }
    }
  } catch (err) {
    console.error('AI Chat error:', err);
    res.status(500).json({ error: 'AI assistant temporarily unavailable.' });
  }
};

exports.healthAssistant = async (req, res) => {
  try {
    const { species, symptom, additionalInfo } = req.body;
    const animal = (species || 'dog').toLowerCase();
    const symptomKey = symptom.toLowerCase().trim();
    const knowledge = petHealthKnowledge[animal];
    let matchedSymptom = null;
    for (const key of Object.keys(knowledge || {})) {
      if (symptomKey.includes(key)) { matchedSymptom = key; break; }
    }
    if (matchedSymptom && knowledge[matchedSymptom]) {
      const info = knowledge[matchedSymptom];
      return res.json({
        symptom: matchedSymptom, species: animal, possibleCauses: info.causes,
        urgencyLevel: info.urgency, advice: info.advice,
        recommendation: info.urgency === 'high' ? 'Seek immediate veterinary care.' :
                       info.urgency === 'medium' ? 'Schedule a veterinary appointment within 24-48 hours.' :
                       'Monitor at home. Consult a vet if symptoms worsen.',
        consultVet: true
      });
    }
    res.json({
      symptom, species: animal,
      possibleCauses: ['Symptom not in database'],
      urgencyLevel: 'unknown',
      advice: 'We recommend consulting with a veterinarian for an accurate diagnosis.',
      recommendation: 'Use our vet consultation feature.',
      consultVet: true
    });
  } catch (err) {
    res.status(500).json({ error: 'AI health assistant error.' });
  }
};

exports.symptomChecker = async (req, res) => {
  try {
    const { species, symptoms } = req.body;
    if (!symptoms || symptoms.length === 0) return res.status(400).json({ error: 'Provide at least one symptom.' });
    const animal = (species || 'dog').toLowerCase();
    const knowledge = petHealthKnowledge[animal] || {};
    const results = symptoms.map(symptom => {
      const key = symptom.toLowerCase().trim();
      let matched = null;
      for (const k of Object.keys(knowledge)) { if (key.includes(k)) { matched = k; break; } }
      if (matched) return { symptom: matched, causes: knowledge[matched].causes, urgency: knowledge[matched].urgency };
      return { symptom: key, causes: ['Unknown - consult veterinarian'], urgency: 'unknown' };
    });
    const maxUrgency = results.some(r => r.urgency === 'high') ? 'high' : results.some(r => r.urgency === 'medium') ? 'medium' : 'low';
    const allCauses = [...new Set(results.flatMap(r => r.causes))];
    res.json({
      symptoms: results, overallUrgency: maxUrgency, possibleConditions: allCauses.slice(0, 5),
      recommendation: maxUrgency === 'high' ? 'Seek immediate veterinary care.' : maxUrgency === 'medium' ? 'Schedule a veterinary appointment within 24 hours.' : 'Monitor symptoms.',
      consultVet: true
    });
  } catch (err) {
    res.status(500).json({ error: 'Symptom checker error.' });
  }
};

exports.foodRecognition = async (req, res) => {
  try {
    const { foodName, petSpecies, imageUrl } = req.body;
    const animal = (petSpecies || 'dog').toLowerCase();
    const food = foodName?.toLowerCase() || '';
    const safeFoods = foodSafetyDB[animal]?.safe || [];
    const unsafeFoods = foodSafetyDB[animal]?.unsafe || [];

    const safeMatch = safeFoods.find(f => f.name.toLowerCase().includes(food) || food.includes(f.name.toLowerCase().split(' ')[0]));
    const unsafeMatch = unsafeFoods.find(f => f.name.toLowerCase().includes(food) || food.includes(f.name.toLowerCase().split(' ')[0]));

    if (unsafeMatch) {
      return res.json({
        foodName: unsafeMatch.name, petSpecies: animal, safety: 'unsafe', severity: unsafeMatch.severity,
        message: `${unsafeMatch.name} is NOT safe for ${animal}s. ${unsafeMatch.note}`,
        action: unsafeMatch.severity === 'SEVERE' ? 'Seek immediate veterinary care if ingested.' :
                unsafeMatch.severity === 'HIGH' ? 'Contact your veterinarian for advice.' : 'Monitor your pet.',
        safeAlternatives: safeFoods.slice(0, 5).map(f => f.name)
      });
    }
    if (safeMatch) {
      return res.json({
        foodName: safeMatch.name, petSpecies: animal, safety: 'safe',
        message: `${safeMatch.name} is generally safe for ${animal}s. ${safeMatch.note}`,
        servingTip: safeMatch.note,
        safeAlternatives: safeFoods.filter(f => f.name !== safeMatch.name).slice(0, 4).map(f => f.name)
      });
    }

    // AI image analysis if available
    if (imageUrl && openai) {
      try {
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'You are a pet food safety expert. Analyze the food/ingredient in the image and tell me if it is safe for dogs and cats.' },
            { role: 'user', content: [{ type: 'text', text: `Is this food safe for a ${animal}?` }, { type: 'image_url', image_url: { url: imageUrl } }] }
          ],
          max_tokens: 500,
        });
        return res.json({
          foodName: foodName || 'Uploaded food', petSpecies: animal, safety: 'analyzed',
          message: completion.choices[0].message.content, aiPowered: true
        });
      } catch (aiErr) { console.error('AI food analysis error:', aiErr); }
    }

    res.json({
      foodName: foodName || 'Unknown', petSpecies: animal, safety: 'unknown',
      message: `We could not verify if "${foodName}" is safe for ${animal}s. Please consult your veterinarian.`,
      safeAlternatives: safeFoods.slice(0, 5).map(f => f.name)
    });
  } catch (err) {
    res.status(500).json({ error: 'Food recognition error.' });
  }
};

exports.getFoodSafetyDB = async (req, res) => {
  try {
    const { species } = req.query;
    const animal = (species || 'dog').toLowerCase();
    res.json(foodSafetyDB[animal] || foodSafetyDB.dog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch food database.' });
  }
};

exports.dietAnalyzer = async (req, res) => {
  try {
    const { petSpecies, petWeight, petAge, petBreed, currentFoods } = req.body;
    const animal = (petSpecies || 'dog').toLowerCase();
    const weight = parseFloat(petWeight) || 10;
    const dailyCalories = animal === 'dog' ? weight * 30 + 70 : weight * 30 + 40;
    res.json({
      petInfo: { species: animal, weight, age: petAge, breed: petBreed },
      dailyCalorieNeeds: Math.round(dailyCalories),
      recommendedNutrients: { protein: animal === 'dog' ? '18-25%' : '26-30%', fat: '10-15%', fiber: '2-5%' },
      feedingGuidelines: { mealsPerDay: weight > 10 ? 2 : 3, portionSize: `${Math.round(weight * 20)}g per day`, waterIntake: `${Math.round(weight * 50)}ml per day` },
      suggestions: ['Ensure fresh water is always available', 'Maintain consistent feeding schedule', 'Avoid feeding table scraps', 'Monitor weight monthly', 'Consult your vet for specific needs']
    });
  } catch (err) {
    res.status(500).json({ error: 'Diet analysis error.' });
  }
};

exports.clothingPreview = async (req, res) => {
  try {
    const { petSize, petBreed, chestCm } = req.body;
    const sizeChart = {
      'XS': { chest: '25-30cm', weight: '1-3kg' }, 'S': { chest: '30-40cm', weight: '3-7kg' },
      'M': { chest: '40-50cm', weight: '7-15kg' }, 'L': { chest: '50-60cm', weight: '15-25kg' },
      'XL': { chest: '60-70cm', weight: '25-40kg' }, 'XXL': { chest: '70-80cm', weight: '40-60kg' },
    };
    let recommendedSize = petSize || 'M';
    if (chestCm) {
      const c = parseFloat(chestCm);
      if (c < 30) recommendedSize = 'XS'; else if (c < 40) recommendedSize = 'S';
      else if (c < 50) recommendedSize = 'M'; else if (c < 60) recommendedSize = 'L';
      else if (c < 70) recommendedSize = 'XL'; else recommendedSize = 'XXL';
    }
    res.json({
      recommendedSize, sizeChart,
      fittingTips: ['Measure around the widest part of the chest', 'Ensure two fingers can fit between clothing and pet', 'Check leg openings are not too tight', 'Verify clothing does not restrict movement'],
      breedSpecificAdvice: petBreed ? `For ${petBreed}, consider coat thickness when selecting clothing weight.` : null,
    });
  } catch (err) {
    res.status(500).json({ error: 'Clothing preview error.' });
  }
};
