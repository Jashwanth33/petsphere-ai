const db = require('../config/database');

exports.getVets = async (req, res) => {
  try {
    const { specialization, location, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT vp.*, u.first_name, u.last_name, u.avatar_url, u.location
                 FROM vet_profiles vp JOIN users u ON vp.user_id = u.id WHERE u.is_active = true`;
    const params = [];
    let pc = 0;
    if (specialization) { pc++; query += ` AND vp.specialization ILIKE $${pc}`; params.push(`%${specialization}%`); }
    if (location) { pc++; query += ` AND u.location ILIKE $${pc}`; params.push(`%${location}%`); }
    query += ` ORDER BY vp.rating DESC LIMIT $${pc + 1} OFFSET $${pc + 2}`;
    params.push(limit, offset);
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vets.' });
  }
};

exports.getVetById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT vp.*, u.first_name, u.last_name, u.avatar_url, u.location, u.bio
       FROM vet_profiles vp JOIN users u ON vp.user_id = u.id WHERE vp.user_id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Vet not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vet.' });
  }
};

exports.updateVetProfile = async (req, res) => {
  try {
    const { specialization, clinicName, clinicAddress, consultationFee, isAvailable, availableSlots, licenseNumber } = req.body;
    const result = await db.query(
      `UPDATE vet_profiles SET specialization = COALESCE($1, specialization), clinic_name = COALESCE($2, clinic_name),
       clinic_address = COALESCE($3, clinic_address), consultation_fee = COALESCE($4, consultation_fee),
       is_available = COALESCE($5, is_available), available_slots = COALESCE($6, available_slots),
       license_number = COALESCE($7, license_number), updated_at = NOW()
       WHERE user_id = $8 RETURNING *`,
      [specialization, clinicName, clinicAddress, consultationFee, isAvailable, availableSlots ? JSON.stringify(availableSlots) : null, licenseNumber, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update vet profile.' });
  }
};

exports.bookConsultation = async (req, res) => {
  try {
    const { vetId, petId, consultationType, scheduledAt, durationMinutes, symptoms } = req.body;
    const vet = await db.query('SELECT consultation_fee FROM vet_profiles WHERE user_id = $1', [vetId]);
    if (vet.rows.length === 0) return res.status(404).json({ error: 'Vet not found.' });
    const result = await db.query(
      `INSERT INTO consultations (pet_id, owner_id, vet_id, consultation_type, scheduled_at, duration_minutes, symptoms, fee)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [petId, req.user.id, vetId, consultationType, scheduledAt, durationMinutes || 30, symptoms, vet.rows[0].consultation_fee]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to book consultation.' });
  }
};

exports.getConsultations = async (req, res) => {
  try {
    const { status, role = 'owner' } = req.query;
    const column = role === 'vet' ? 'vet_id' : 'owner_id';
    let query = `SELECT c.*,
                 p.name as pet_name, p.species, p.breed, p.avatar_url as pet_avatar,
                 owner.first_name as owner_name, owner.last_name as owner_last_name,
                 vet.first_name as vet_name, vet.last_name as vet_last_name
                 FROM consultations c
                 JOIN pets p ON c.pet_id = p.id
                 JOIN users owner ON c.owner_id = owner.id
                 JOIN users vet ON c.vet_id = vet.id
                 WHERE c.${column} = $1`;
    const params = [req.user.id];
    if (status) { query += ` AND c.status = $2`; params.push(status); }
    query += ' ORDER BY c.scheduled_at DESC';
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch consultations.' });
  }
};

exports.updateConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, diagnosis, prescription, notes } = req.body;
    const result = await db.query(
      `UPDATE consultations SET status = COALESCE($1, status), diagnosis = COALESCE($2, diagnosis),
       prescription = COALESCE($3, prescription), notes = COALESCE($4, notes), updated_at = NOW()
       WHERE id = $5 RETURNING *`,
      [status, diagnosis, prescription, notes, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Consultation not found.' });
    if (status === 'completed') {
      await db.query('UPDATE vet_profiles SET total_consultations = total_consultations + 1 WHERE user_id = $1', [result.rows[0].vet_id]);
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update consultation.' });
  }
};
