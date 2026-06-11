const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

exports.register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, role, location } = req.body;
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email already registered.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await db.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, role, location)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, email, first_name, last_name, role`,
      [email, passwordHash, firstName, lastName, phone, role || 'buyer', location]
    );
    const user = result.rows[0];
    const token = generateToken(user.id);

    if (role === 'seller' || role === 'breeder') {
      await db.query('INSERT INTO seller_profiles (user_id) VALUES ($1)', [user.id]);
    }
    if (role === 'vet') {
      await db.query('INSERT INTO vet_profiles (user_id) VALUES ($1)', [user.id]);
    }

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed.', details: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await db.query(
      'SELECT id, email, password_hash, first_name, last_name, role, avatar_url, is_verified FROM users WHERE email = $1 AND is_active = true',
      [email]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const user = result.rows[0];
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = generateToken(user.id);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        avatarUrl: user.avatar_url,
        isVerified: user.is_verified
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed.', details: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, email, first_name, last_name, phone, avatar_url, role, location, bio, is_verified, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    const user = result.rows[0];
    let profile = null;
    if (['seller', 'breeder'].includes(user.role)) {
      const profileResult = await db.query('SELECT * FROM seller_profiles WHERE user_id = $1', [user.id]);
      profile = profileResult.rows[0] || null;
    }
    if (user.role === 'vet') {
      const profileResult = await db.query('SELECT * FROM vet_profiles WHERE user_id = $1', [user.id]);
      profile = profileResult.rows[0] || null;
    }
    res.json({ ...user, profile });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, location, bio, avatarUrl } = req.body;
    const result = await db.query(
      `UPDATE users SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name),
       phone = COALESCE($3, phone), location = COALESCE($4, location), bio = COALESCE($5, bio),
       avatar_url = COALESCE($6, avatar_url), updated_at = NOW()
       WHERE id = $7 RETURNING id, email, first_name, last_name, phone, avatar_url, role, location, bio`,
      [firstName, lastName, phone, location, bio, avatarUrl, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT id, first_name, last_name, avatar_url, role, location, bio, is_verified, created_at
       FROM users WHERE id = $1 AND is_active = true`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    const user = result.rows[0];
    if (['seller', 'breeder'].includes(user.role)) {
      const profileResult = await db.query('SELECT * FROM seller_profiles WHERE user_id = $1', [user.id]);
      user.sellerProfile = profileResult.rows[0] || null;
    }
    if (user.role === 'vet') {
      const profileResult = await db.query('SELECT * FROM vet_profiles WHERE user_id = $1', [user.id]);
      user.vetProfile = profileResult.rows[0] || null;
    }
    const petsResult = await db.query('SELECT id, name, species, breed, avatar_url FROM pets WHERE owner_id = $1 AND is_active = true', [user.id]);
    user.pets = petsResult.rows;
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user.' });
  }
};
