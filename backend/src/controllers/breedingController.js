const db = require('../config/database');

exports.createBreedingRecord = async (req, res) => {
  try {
    const { sireId, damId, breedingDate, expectedBirthDate, notes } = req.body;
    const compatibilityScore = await calculateCompatibility(sireId, damId);
    const result = await db.query(
      `INSERT INTO breeding_records (breeder_id, sire_id, dam_id, breeding_date, expected_birth_date, ai_compatibility_score, genetic_risk_level, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [req.user.id, sireId, damId, breedingDate, expectedBirthDate, compatibilityScore.score, compatibilityScore.riskLevel, notes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create breeding record.' });
  }
};

exports.getBreedingRecords = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT br.*,
                 sire.name as sire_name, sire.breed as sire_breed, sire.avatar_url as sire_avatar,
                 dam.name as dam_name, dam.breed as dam_breed, dam.avatar_url as dam_avatar
                 FROM breeding_records br
                 JOIN pets sire ON br.sire_id = sire.id
                 JOIN pets dam ON br.dam_id = dam.id
                 WHERE br.breeder_id = $1`;
    const params = [req.user.id];
    if (status) { query += ` AND br.status = $2`; params.push(status); }
    query += ` ORDER BY br.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch breeding records.' });
  }
};

exports.getBreedingById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT br.*,
       sire.name as sire_name, sire.breed as sire_breed, sire.avatar_url as sire_avatar,
       dam.name as dam_name, dam.breed as dam_breed, dam.avatar_url as dam_avatar
       FROM breeding_records br
       JOIN pets sire ON br.sire_id = sire.id
       JOIN pets dam ON br.dam_id = dam.id WHERE br.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Breeding record not found.' });
    const record = result.rows[0];
    const puppies = await db.query(
      `SELECT bp.*, p.name as pet_name, p.avatar_url, u.first_name as owner_name
       FROM breeding_puppies bp
       LEFT JOIN pets p ON bp.pet_id = p.id
       LEFT JOIN users u ON bp.owner_id = u.id
       WHERE bp.breeding_id = $1`,
      [id]
    );
    record.puppies = puppies.rows;
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch breeding record.' });
  }
};

exports.updateBreedingRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, actualBirthDate, litterSize, notes } = req.body;
    const result = await db.query(
      `UPDATE breeding_records SET status = COALESCE($1, status), actual_birth_date = COALESCE($2, actual_birth_date),
       litter_size = COALESCE($3, litter_size), notes = COALESCE($4, notes), updated_at = NOW()
       WHERE id = $5 AND breeder_id = $6 RETURNING *`,
      [status, actualBirthDate, litterSize, notes, id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Record not found or not authorized.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update breeding record.' });
  }
};

exports.registerPuppies = async (req, res) => {
  try {
    const { breedingId, puppies } = req.body;
    const registered = [];
    for (const puppy of puppies) {
      const petResult = await db.query(
        `INSERT INTO pets (owner_id, name, species, breed, gender, color, birth_date, father_id, mother_id)
         SELECT $1, $2, 'dog', sire.breed, $3, $4, NOW(), br.sire_id, br.dam_id
         FROM breeding_records br JOIN pets sire ON br.sire_id = sire.id WHERE br.id = $5 RETURNING id`,
        [req.user.id, puppy.name || 'Puppy', puppy.gender, puppy.color, breedingId]
      );
      if (petResult.rows.length > 0) {
        const petId = petResult.rows[0].id;
        await db.query(
          `INSERT INTO breeding_puppies (breeding_id, pet_id, gender, color, birth_weight, status)
           VALUES ($1, $2, $3, $4, $5, 'available')`,
          [breedingId, petId, puppy.gender, puppy.color, puppy.birthWeight]
        );
        registered.push({ petId, name: puppy.name });
      }
    }
    await db.query("UPDATE breeding_records SET status = 'born' WHERE id = $1", [breedingId]);
    res.status(201).json({ message: 'Puppies registered successfully.', puppies: registered });
  } catch (err) {
    res.status(500).json({ error: 'Failed to register puppies.' });
  }
};

exports.checkCompatibility = async (req, res) => {
  try {
    const { sireId, damId } = req.body;
    const result = await calculateCompatibility(sireId, damId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to check compatibility.' });
  }
};

exports.detectInbreeding = async (req, res) => {
  try {
    const { pet1Id, pet2Id } = req.body;
    const commonAncestors = await findCommonAncestors(pet1Id, pet2Id);
    const isRelated = commonAncestors.length > 0;
    const riskLevel = commonAncestors.some(a => a.generation <= 2) ? 'high' :
                      commonAncestors.some(a => a.generation <= 3) ? 'medium' : 'low';
    res.json({
      isRelated,
      riskLevel,
      commonAncestors,
      recommendation: riskLevel === 'high' ? 'Breeding not recommended - shared ancestor detected within 2 generations.' :
                      riskLevel === 'medium' ? 'Proceed with caution - shared ancestors found. Consult a veterinarian.' :
                      'Low inbreeding risk detected.'
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to detect inbreeding.' });
  }
};

exports.generatePedigreeCertificate = async (req, res) => {
  try {
    const { petId } = req.params;
    const pet = await db.query('SELECT * FROM pets WHERE id = $1', [petId]);
    if (pet.rows.length === 0) return res.status(404).json({ error: 'Pet not found.' });
    const lineage = await db.query(
      `SELECT pl.*, p.name, p.breed, p.color, p.gender, p.registration_number
       FROM pet_lineage pl JOIN pets p ON pl.ancestor_id = p.id WHERE pl.pet_id = $1 ORDER BY pl.generation`,
      [petId]
    );
    const owner = await db.query('SELECT first_name, last_name FROM users WHERE id = $1', [pet.rows[0].owner_id]);
    const certificate = {
      petName: pet.rows[0].name,
      breed: pet.rows[0].breed,
      registrationNumber: pet.rows[0].registration_number || `PS-${Date.now()}`,
      color: pet.rows[0].color,
      gender: pet.rows[0].gender,
      birthDate: pet.rows[0].birth_date,
      owner: owner.rows[0] ? `${owner.rows[0].first_name} ${owner.rows[0].last_name}` : 'Unknown',
      lineage: lineage.rows,
      issuedDate: new Date().toISOString(),
      qrCode: `https://petsphere.com/verify/${petId}`,
    };
    res.json(certificate);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate certificate.' });
  }
};

async function calculateCompatibility(sireId, damId) {
  const sire = await db.query('SELECT * FROM pets WHERE id = $1', [sireId]);
  const dam = await db.query('SELECT * FROM pets WHERE id = $1', [damId]);
  if (sire.rows.length === 0 || dam.rows.length === 0) {
    return { score: 0, riskLevel: 'unknown', message: 'One or both pets not found.' };
  }
  if (sire.rows[0].breed !== dam.rows[0].breed) {
    return { score: 30, riskLevel: 'medium', message: 'Different breeds - crossbreeding considerations apply.' };
  }
  const commonAncestors = await findCommonAncestors(sireId, damId);
  let score = 95;
  let riskLevel = 'low';
  if (commonAncestors.length > 0) {
    const minGen = Math.min(...commonAncestors.map(a => a.generation));
    if (minGen <= 2) { score = 20; riskLevel = 'high'; }
    else if (minGen <= 3) { score = 50; riskLevel = 'medium'; }
    else { score = 75; riskLevel = 'low'; }
  }
  return {
    score,
    riskLevel,
    commonAncestors: commonAncestors.length,
    message: riskLevel === 'high' ? 'Close genetic relation detected. Not recommended.' :
             riskLevel === 'medium' ? 'Moderate genetic relation. Consult vet.' :
             'Good genetic compatibility.'
  };
}

async function findCommonAncestors(pet1Id, pet2Id, depth = 4) {
  const getAncestors = async (petId, d) => {
    const result = await db.query('SELECT ancestor_id, generation FROM pet_lineage WHERE pet_id = $1 AND generation <= $2', [petId, d]);
    return result.rows;
  };
  const ancestors1 = await getAncestors(pet1Id, depth);
  const ancestors2 = await getAncestors(pet2Id, depth);
  const set1 = new Map(ancestors1.map(a => [a.ancestor_id, a.generation]));
  const common = [];
  for (const a of ancestors2) {
    if (set1.has(a.ancestor_id)) {
      common.push({ ancestorId: a.ancestor_id, generation: Math.min(set1.get(a.ancestor_id), a.generation) });
    }
  }
  return common;
}

module.exports = exports;
