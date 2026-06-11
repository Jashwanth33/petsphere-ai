const db = require('../config/database');

exports.createHealthRecord = async (req, res) => {
  try {
    const { petId, recordType, title, description, date, nextDueDate, documents, medications, cost } = req.body;
    const pet = await db.query('SELECT owner_id FROM pets WHERE id = $1', [petId]);
    if (pet.rows.length === 0) return res.status(404).json({ error: 'Pet not found.' });
    if (pet.rows[0].owner_id !== req.user.id && req.user.role !== 'vet') {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    const result = await db.query(
      `INSERT INTO health_records (pet_id, record_type, title, description, vet_id, date, next_due_date, documents, medications, cost)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [petId, recordType, title, description, req.user.role === 'vet' ? req.user.id : null, date, nextDueDate, documents || [], JSON.stringify(medications), cost]
    );
    if (recordType === 'vaccination') {
      await db.query("UPDATE pets SET vaccination_status = 'fully_vaccinated' WHERE id = $1", [petId]);
    }
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create health record.' });
  }
};

exports.getHealthRecords = async (req, res) => {
  try {
    const { petId } = req.params;
    const { recordType, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT hr.*, u.first_name as vet_name, u.last_name as vet_last_name
                 FROM health_records hr LEFT JOIN users u ON hr.vet_id = u.id WHERE hr.pet_id = $1`;
    const params = [petId];
    if (recordType) { query += ` AND hr.record_type = $2`; params.push(recordType); }
    query += ` ORDER BY hr.date DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    const result = await db.query(query, params);
    const pet = await db.query('SELECT name, species, breed FROM pets WHERE id = $1', [petId]);
    res.json({ pet: pet.rows[0], records: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch health records.' });
  }
};

exports.getHealthDashboard = async (req, res) => {
  try {
    const pets = await db.query('SELECT id, name, species, breed, avatar_url, vaccination_status, health_status FROM pets WHERE owner_id = $1 AND is_active = true', [req.user.id]);
    const dashboard = [];
    for (const pet of pets.rows) {
      const recentRecords = await db.query('SELECT * FROM health_records WHERE pet_id = $1 ORDER BY date DESC LIMIT 5', [pet.id]);
      const upcomingVaccinations = await db.query("SELECT * FROM health_records WHERE pet_id = $1 AND record_type = 'vaccination' AND next_due_date >= NOW() ORDER BY next_due_date LIMIT 3", [pet.id]);
      const totalCost = await db.query('SELECT COALESCE(SUM(cost), 0) as total FROM health_records WHERE pet_id = $1', [pet.id]);
      dashboard.push({
        ...pet,
        recentRecords: recentRecords.rows,
        upcomingVaccinations: upcomingVaccinations.rows,
        totalHealthCost: totalCost.rows[0].total
      });
    }
    res.json(dashboard);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch health dashboard.' });
  }
};

exports.deleteHealthRecord = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM health_records WHERE id = $1', [id]);
    res.json({ message: 'Health record deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete health record.' });
  }
};
