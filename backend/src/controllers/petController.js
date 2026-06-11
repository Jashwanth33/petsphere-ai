const db = require('../config/database');
const { generateDescription } = require('../services/descriptionGenerator');

exports.createPet = async (req, res) => {
  try {
    const { name, species, breed, gender, birthDate, color, weight, height, microchipId, fatherId, motherId, description, avatarUrl, galleryUrls } = req.body;
    
    // Auto-generate description if not provided
    const ageMonths = birthDate ? Math.floor((Date.now() - new Date(birthDate).getTime()) / (30 * 24 * 60 * 60 * 1000)) : null;
    const autoDescription = description || generateDescription({
      name, species, breed, gender, age_months: ageMonths, vaccination_status: 'not_vaccinated', color, weight
    });
    
    const result = await db.query(
      `INSERT INTO pets (owner_id, name, species, breed, gender, birth_date, color, weight, height, microchip_id, father_id, mother_id, description, avatar_url, gallery_urls)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *`,
      [req.user.id, name, species, breed, gender, birthDate, color, weight, height, microchipId, fatherId || null, motherId || null, autoDescription, avatarUrl, galleryUrls || []]
    );
    const pet = result.rows[0];
    if (fatherId) {
      await db.query('INSERT INTO pet_lineage (pet_id, ancestor_id, generation, relationship) VALUES ($1, $2, 1, $3)', [pet.id, fatherId, 'father']);
      const fatherLineage = await db.query('SELECT ancestor_id, generation, relationship FROM pet_lineage WHERE pet_id = $1', [fatherId]);
      for (const row of fatherLineage.rows) {
        await db.query('INSERT INTO pet_lineage (pet_id, ancestor_id, generation, relationship) VALUES ($1, $2, $3, $4)',
          [pet.id, row.ancestor_id, row.generation + 1, `paternal_${row.relationship}`]);
      }
    }
    if (motherId) {
      await db.query('INSERT INTO pet_lineage (pet_id, ancestor_id, generation, relationship) VALUES ($1, $2, 1, $3)', [pet.id, motherId, 'mother']);
      const motherLineage = await db.query('SELECT ancestor_id, generation, relationship FROM pet_lineage WHERE pet_id = $1', [motherId]);
      for (const row of motherLineage.rows) {
        await db.query('INSERT INTO pet_lineage (pet_id, ancestor_id, generation, relationship) VALUES ($1, $2, $3, $4)',
          [pet.id, row.ancestor_id, row.generation + 1, `maternal_${row.relationship}`]);
      }
    }
    res.status(201).json(pet);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create pet.', details: err.message });
  }
};

exports.getPets = async (req, res) => {
  try {
    const { page = 1, limit = 20, species, breed, ownerId } = req.query;
    const offset = (page - 1) * limit;
    let query = 'SELECT p.*, u.first_name as owner_name, u.last_name as owner_last_name FROM pets p JOIN users u ON p.owner_id = u.id WHERE p.is_active = true';
    const params = [];
    let paramCount = 0;
    if (species) { paramCount++; query += ` AND p.species = $${paramCount}`; params.push(species); }
    if (breed) { paramCount++; query += ` AND p.breed ILIKE $${paramCount}`; params.push(`%${breed}%`); }
    if (ownerId) { paramCount++; query += ` AND p.owner_id = $${paramCount}`; params.push(ownerId); }
    query += ` ORDER BY p.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(limit, offset);
    const result = await db.query(query, params);
    const countResult = await db.query('SELECT COUNT(*) FROM pets WHERE is_active = true');
    res.json({ pets: result.rows, total: parseInt(countResult.rows[0].count), page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pets.' });
  }
};

exports.getPetById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT p.*, u.first_name as owner_name, u.last_name as owner_last_name, u.avatar_url as owner_avatar
       FROM pets p JOIN users u ON p.owner_id = u.id WHERE p.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Pet not found.' });
    const pet = result.rows[0];
    const lineage = await db.query(
      `SELECT pl.*, p.name, p.breed, p.species, p.avatar_url, p.color, p.gender
       FROM pet_lineage pl JOIN pets p ON pl.ancestor_id = p.id WHERE pl.pet_id = $1 ORDER BY pl.generation`,
      [id]
    );
    pet.lineage = lineage.rows;
    const offspring = await db.query(
      `SELECT pl.generation, pl.relationship, p.id, p.name, p.breed, p.avatar_url
       FROM pet_lineage pl JOIN pets p ON pl.pet_id = p.id WHERE pl.ancestor_id = $1 ORDER BY pl.generation`,
      [id]
    );
    pet.offspring = offspring.rows;
    const healthRecords = await db.query('SELECT * FROM health_records WHERE pet_id = $1 ORDER BY date DESC LIMIT 10', [id]);
    pet.healthRecords = healthRecords.rows;
    res.json(pet);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pet.' });
  }
};

exports.updatePet = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, breed, gender, birthDate, color, weight, height, description, avatarUrl, galleryUrls, healthStatus, vaccinationStatus, isNeutered } = req.body;
    const pet = await db.query('SELECT owner_id FROM pets WHERE id = $1', [id]);
    if (pet.rows.length === 0) return res.status(404).json({ error: 'Pet not found.' });
    if (pet.rows[0].owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this pet.' });
    }
    const result = await db.query(
      `UPDATE pets SET name = COALESCE($1, name), breed = COALESCE($2, breed), gender = COALESCE($3, gender),
       birth_date = COALESCE($4, birth_date), color = COALESCE($5, color), weight = COALESCE($6, weight),
       height = COALESCE($7, height), description = COALESCE($8, description), avatar_url = COALESCE($9, avatar_url),
       gallery_urls = COALESCE($10, gallery_urls), health_status = COALESCE($11, health_status),
       vaccination_status = COALESCE($12, vaccination_status), is_neutered = COALESCE($13, is_neutered),
       updated_at = NOW() WHERE id = $14 RETURNING *`,
      [name, breed, gender, birthDate, color, weight, height, description, avatarUrl, galleryUrls, healthStatus, vaccinationStatus, isNeutered, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update pet.' });
  }
};

exports.deletePet = async (req, res) => {
  try {
    const { id } = req.params;
    const pet = await db.query('SELECT owner_id FROM pets WHERE id = $1', [id]);
    if (pet.rows.length === 0) return res.status(404).json({ error: 'Pet not found.' });
    if (pet.rows[0].owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    await db.query('UPDATE pets SET is_active = false WHERE id = $1', [id]);
    res.json({ message: 'Pet deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete pet.' });
  }
};

exports.getLineage = async (req, res) => {
  try {
    const { id } = req.params;
    const buildTree = async (petId, depth = 0) => {
      if (depth > 4) return null;
      const pet = await db.query('SELECT id, name, breed, species, avatar_url, color, gender FROM pets WHERE id = $1', [petId]);
      if (pet.rows.length === 0) return null;
      const node = { ...pet.rows[0], parents: {} };
      const father = await db.query('SELECT ancestor_id FROM pet_lineage WHERE pet_id = $1 AND relationship = $2', [petId, 'father']);
      const mother = await db.query('SELECT ancestor_id FROM pet_lineage WHERE pet_id = $1 AND relationship = $2', [petId, 'mother']);
      if (father.rows.length > 0) node.parents.father = await buildTree(father.rows[0].ancestor_id, depth + 1);
      if (mother.rows.length > 0) node.parents.mother = await buildTree(mother.rows[0].ancestor_id, depth + 1);
      return node;
    };
    const tree = await buildTree(id);
    res.json(tree);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch lineage.' });
  }
};
