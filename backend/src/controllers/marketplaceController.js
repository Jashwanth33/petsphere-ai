const db = require('../config/database');

const stringifyArray = (arr) => Array.isArray(arr) ? arr.join(',') : arr;

exports.createListing = async (req, res) => {
  try {
    const { petId, listingType, title, description, price, breed, species, ageMonths, gender, location, images, videos, isVaccinated } = req.body;
    const result = await db.query(
      `INSERT INTO marketplace_listings (seller_id, pet_id, listing_type, title, description, price, breed, species, age_months, gender, location, images, videos, is_vaccinated)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [req.user.id, petId, listingType, title, description, price, breed, species, ageMonths, gender, location, stringifyArray(images), stringifyArray(videos), isVaccinated ? 1 : 0]
    );
    res.status(201).json({ message: 'Listing created', ...req.body });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create listing.' });
  }
};

exports.getListings = async (req, res) => {
  try {
    const { page = 1, limit = 20, species, breed, minPrice, maxPrice, location, listingType, gender, isVaccinated, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT l.*, u.first_name as seller_name, u.last_name as seller_last_name, u.avatar_url as seller_avatar,
                 sp.rating as seller_rating, sp.verification_status as seller_verified
                 FROM marketplace_listings l
                 JOIN users u ON l.seller_id = u.id
                 LEFT JOIN seller_profiles sp ON u.id = sp.user_id
                 WHERE l.status = 'active'`;
    const params = [];
    let paramCount = 0;
    if (species) { paramCount++; query += ` AND l.species = $${paramCount}`; params.push(species); }
    if (breed) { paramCount++; query += ` AND LOWER(l.breed) LIKE LOWER($${paramCount})`; params.push(`%${breed}%`); }
    if (minPrice) { paramCount++; query += ` AND l.price >= $${paramCount}`; params.push(minPrice); }
    if (maxPrice) { paramCount++; query += ` AND l.price <= $${paramCount}`; params.push(maxPrice); }
    if (location) { paramCount++; query += ` AND LOWER(l.location) LIKE LOWER($${paramCount})`; params.push(`%${location}%`); }
    if (listingType) { paramCount++; query += ` AND l.listing_type = $${paramCount}`; params.push(listingType); }
    if (gender) { paramCount++; query += ` AND l.gender = $${paramCount}`; params.push(gender); }
    if (isVaccinated === 'true') { query += ` AND l.is_vaccinated = 1`; }
    const allowedSort = ['created_at', 'price', 'views'];
    const sortColumn = allowedSort.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY l.${sortColumn} ${order} LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(limit, offset);
    const result = await db.query(query, params);
    const countResult = await db.query(`SELECT COUNT(*) as count FROM marketplace_listings WHERE status = 'active'`);
    res.json({ listings: result.rows, total: countResult.rows[0].count, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch listings.' });
  }
};

exports.getListingById = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE marketplace_listings SET views = views + 1 WHERE id = $1', [id]);
    const result = await db.query(
      `SELECT l.*, u.first_name as seller_name, u.last_name as seller_last_name, u.avatar_url as seller_avatar,
       u.location as seller_location, u.bio as seller_bio,
       sp.business_name, sp.rating as seller_rating, sp.total_reviews as seller_total_reviews,
       sp.total_sales, sp.response_rate, sp.verification_status, sp.experience_years
       FROM marketplace_listings l
       JOIN users u ON l.seller_id = u.id
       LEFT JOIN seller_profiles sp ON u.id = sp.user_id
       WHERE l.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Listing not found.' });
    const listing = result.rows[0];
    const reviews = await db.query(
      `SELECT sr.*, u.first_name, u.last_name, u.avatar_url FROM seller_reviews sr
       JOIN users u ON sr.reviewer_id = u.id WHERE sr.seller_id = $1 ORDER BY sr.created_at DESC LIMIT 10`,
      [listing.seller_id]
    );
    listing.reviews = reviews.rows;
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch listing.' });
  }
};

exports.updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await db.query('SELECT seller_id FROM marketplace_listings WHERE id = $1', [id]);
    if (listing.rows.length === 0) return res.status(404).json({ error: 'Listing not found.' });
    if (listing.rows[0].seller_id !== req.user.id) return res.status(403).json({ error: 'Not authorized.' });
    const { title, description, price, images, videos, status } = req.body;
    await db.query(
      `UPDATE marketplace_listings SET title = COALESCE($1, title), description = COALESCE($2, description),
       price = COALESCE($3, price), images = COALESCE($4, images), videos = COALESCE($5, videos),
       status = COALESCE($6, status), updated_at = datetime('now') WHERE id = $7`,
      [title, description, price, stringifyArray(images), stringifyArray(videos), status, id]
    );
    const updated = await db.query('SELECT * FROM marketplace_listings WHERE id = $1', [id]);
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update listing.' });
  }
};

exports.deleteListing = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await db.query('SELECT seller_id FROM marketplace_listings WHERE id = $1', [id]);
    if (listing.rows.length === 0) return res.status(404).json({ error: 'Listing not found.' });
    if (listing.rows[0].seller_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Not authorized.' });
    await db.query("UPDATE marketplace_listings SET status = 'removed' WHERE id = $1", [id]);
    res.json({ message: 'Listing removed successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete listing.' });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await db.query('SELECT id FROM favorites WHERE user_id = $1 AND listing_id = $2', [req.user.id, id]);
    if (existing.rows.length > 0) {
      await db.query('DELETE FROM favorites WHERE user_id = $1 AND listing_id = $2', [req.user.id, id]);
      await db.query('UPDATE marketplace_listings SET favorites = favorites - 1 WHERE id = $1', [id]);
      res.json({ favorited: false });
    } else {
      await db.query('INSERT INTO favorites (user_id, listing_id) VALUES ($1, $2)', [req.user.id, id]);
      await db.query('UPDATE marketplace_listings SET favorites = favorites + 1 WHERE id = $1', [id]);
      res.json({ favorited: true });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle favorite.' });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT l.*, f.created_at as favorited_at FROM favorites f
       JOIN marketplace_listings l ON f.listing_id = l.id WHERE f.user_id = $1 ORDER BY f.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch favorites.' });
  }
};

exports.createReview = async (req, res) => {
  try {
    const { sellerId, listingId, rating, petHealthRating, communicationRating, deliveryRating, comment, images } = req.body;
    await db.query(
      `INSERT INTO seller_reviews (seller_id, reviewer_id, listing_id, rating, pet_health_rating, communication_rating, delivery_rating, comment, images)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [sellerId, req.user.id, listingId, rating, petHealthRating, communicationRating, deliveryRating, comment, stringifyArray(images)]
    );
    await db.query(
      `UPDATE seller_profiles SET rating = (SELECT AVG(rating) FROM seller_reviews WHERE seller_id = $1),
       total_reviews = (SELECT COUNT(*) FROM seller_reviews WHERE seller_id = $1) WHERE user_id = $1`,
      [sellerId]
    );
    res.status(201).json({ message: 'Review created' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create review.' });
  }
};
