const db = require('../config/database');

// Insurance plans data
const insurancePlans = [
  {
    id: 'basic',
    name: 'Basic Care',
    provider: 'PetGuard',
    monthlyPremium: 15,
    annualLimit: 5000,
    deductible: 250,
    coverage: ['Accidents', 'Illnesses', 'Emergency care'],
    exclusions: ['Pre-existing conditions', 'Cosmetic procedures', 'Breeding costs'],
    reimbursementRate: 70
  },
  {
    id: 'standard',
    name: 'Standard Plus',
    provider: 'PetGuard',
    monthlyPremium: 30,
    annualLimit: 10000,
    deductible: 200,
    coverage: ['Accidents', 'Illnesses', 'Emergency care', 'Prescriptions', 'Diagnostic tests'],
    exclusions: ['Pre-existing conditions', 'Cosmetic procedures', 'Breeding costs'],
    reimbursementRate: 80
  },
  {
    id: 'premium',
    name: 'Premium Complete',
    provider: 'PetGuard',
    monthlyPremium: 50,
    annualLimit: 20000,
    deductible: 100,
    coverage: ['Accidents', 'Illnesses', 'Emergency care', 'Prescriptions', 'Diagnostic tests', 'Dental care', 'Alternative therapy', 'Behavioral therapy'],
    exclusions: ['Pre-existing conditions', 'Breeding costs'],
    reimbursementRate: 90
  },
  {
    id: 'accident',
    name: 'Accident Only',
    provider: 'SafePaws',
    monthlyPremium: 10,
    annualLimit: 3000,
    deductible: 250,
    coverage: ['Accidents', 'Emergency care', 'Fractures', 'Poisoning'],
    exclusions: ['Illnesses', 'Pre-existing conditions', 'Chronic conditions'],
    reimbursementRate: 80
  }
];

exports.getPlans = async (req, res) => {
  try {
    const { species, breed, age } = req.query;
    let multiplier = 1;
    if (species === 'dog') multiplier = 1.2;
    if (age && parseInt(age) > 7) multiplier *= 1.5;

    const plans = insurancePlans.map(plan => ({
      ...plan,
      adjustedPremium: Math.round(plan.monthlyPremium * multiplier * 100) / 100
    }));
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch plans.' });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const { petId, planId, startDate } = req.body;
    const plan = insurancePlans.find(p => p.id === planId);
    if (!plan) return res.status(400).json({ error: 'Invalid plan.' });

    const pet = await db.query('SELECT * FROM pets WHERE id = $1 AND owner_id = $2', [petId, req.user.id]);
    if (pet.rows.length === 0) return res.status(404).json({ error: 'Pet not found.' });

    const policyNumber = `PS-INS-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Store in notifications as a policy record (simplified - in production use a dedicated table)
    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, data) VALUES ($1, 'insurance', 'Insurance Policy Created', $2, $3)`,
      [req.user.id,
       `Your ${plan.name} policy for ${pet.rows[0].name} is now active.`,
       JSON.stringify({
         policyNumber,
         planId: plan.id,
         planName: plan.name,
         petId,
         petName: pet.rows[0].name,
         monthlyPremium: plan.monthlyPremium,
         annualLimit: plan.annualLimit,
         startDate: startDate || new Date().toISOString(),
         status: 'active'
       })]
    );

    res.status(201).json({
      policyNumber,
      planName: plan.name,
      petName: pet.rows[0].name,
      monthlyPremium: plan.monthlyPremium,
      startDate: startDate || new Date().toISOString(),
      status: 'active'
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create policy.' });
  }
};

exports.getPolicies = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM notifications WHERE user_id = $1 AND type = 'insurance' ORDER BY created_at DESC`,
      [req.user.id]
    );
    const policies = result.rows.map(n => ({
      id: n.id,
      createdAt: n.created_at,
      isRead: n.is_read,
      ...JSON.parse(n.data || '{}')
    }));
    res.json(policies);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch policies.' });
  }
};

exports.submitClaim = async (req, res) => {
  try {
    const { policyNumber, petId, claimAmount, description, vetName, visitDate } = req.body;

    const claimId = `CLM-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, data) VALUES ($1, 'claim', 'Claim Submitted', $2, $3)`,
      [req.user.id,
       `Your claim ${claimId} for $${claimAmount} has been submitted and is under review.`,
       JSON.stringify({
         claimId,
         policyNumber,
         petId,
         claimAmount,
         description,
         vetName,
         visitDate,
         status: 'pending',
         submittedAt: new Date().toISOString()
       })]
    );

    res.status(201).json({
      claimId,
      status: 'pending',
      message: 'Claim submitted successfully. We will review it within 3-5 business days.',
      estimatedProcessingDays: 5
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit claim.' });
  }
};

exports.getClaims = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM notifications WHERE user_id = $1 AND type = 'claim' ORDER BY created_at DESC`,
      [req.user.id]
    );
    const claims = result.rows.map(n => ({
      id: n.id,
      createdAt: n.created_at,
      ...JSON.parse(n.data || '{}')
    }));
    res.json(claims);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch claims.' });
  }
};

exports.getQuote = async (req, res) => {
  try {
    const { species, breed, age, zipCode } = req.query;
    let basePrice = 20;
    if (species === 'dog') basePrice += 10;
    if (age && parseInt(age) > 7) basePrice += 15;
    if (age && parseInt(age) > 10) basePrice += 25;

    const quotes = insurancePlans.map(plan => ({
      ...plan,
      monthlyPremium: Math.round(plan.monthlyPremium * (basePrice / 20) * 100) / 100,
      annualPremium: Math.round(plan.monthlyPremium * (basePrice / 20) * 12 * 100) / 100
    }));

    res.json({
      petInfo: { species, breed, age, zipCode },
      quotes,
      disclaimer: 'These quotes are estimates. Final pricing may vary based on medical history and examination.'
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate quote.' });
  }
};
