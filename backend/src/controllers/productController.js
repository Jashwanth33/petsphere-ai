const db = require('../config/database');

exports.createProduct = async (req, res) => {
  try {
    const { name, description, category, subcategory, price, brand, images, stockQuantity, targetSpecies } = req.body;
    const result = await db.query(
      `INSERT INTO products (seller_id, name, description, category, subcategory, price, brand, images, stock_quantity, target_species)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [req.user.id, name, description, category, subcategory, price, brand, images || [], stockQuantity || 0, targetSpecies || []]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product.' });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, category, subcategory, minPrice, maxPrice, targetSpecies, search, sortBy = 'created_at' } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT p.*, u.first_name as seller_name, u.last_name as seller_last_name
                 FROM products p JOIN users u ON p.seller_id = u.id WHERE p.is_active = true`;
    const params = [];
    let pc = 0;
    if (category) { pc++; query += ` AND p.category = $${pc}`; params.push(category); }
    if (subcategory) { pc++; query += ` AND p.subcategory = $${pc}`; params.push(subcategory); }
    if (minPrice) { pc++; query += ` AND p.price >= $${pc}`; params.push(minPrice); }
    if (maxPrice) { pc++; query += ` AND p.price <= $${pc}`; params.push(maxPrice); }
    if (targetSpecies) { pc++; query += ` AND $${pc} = ANY(p.target_species)`; params.push(targetSpecies); }
    if (search) { pc++; query += ` AND (p.name ILIKE $${pc} OR p.description ILIKE $${pc})`; params.push(`%${search}%`); }
    const allowed = ['created_at', 'price', 'rating'];
    const sort = allowed.includes(sortBy) ? sortBy : 'created_at';
    query += ` ORDER BY p.${sort} DESC LIMIT $${pc + 1} OFFSET $${pc + 2}`;
    params.push(limit, offset);
    const result = await db.query(query, params);
    const countResult = await db.query('SELECT COUNT(*) FROM products WHERE is_active = true');
    res.json({ products: result.rows, total: parseInt(countResult.rows[0].count), page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products.' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT p.*, u.first_name as seller_name, u.last_name as seller_last_name, u.avatar_url as seller_avatar
       FROM products p JOIN users u ON p.seller_id = u.id WHERE p.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Product not found.' });
    const product = result.rows[0];
    const reviews = await db.query(
      `SELECT pr.*, u.first_name, u.last_name, u.avatar_url FROM product_reviews pr
       JOIN users u ON pr.user_id = u.id WHERE pr.product_id = $1 ORDER BY pr.created_at DESC`,
      [id]
    );
    product.reviews = reviews.rows;
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product.' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await db.query('SELECT seller_id FROM products WHERE id = $1', [id]);
    if (product.rows.length === 0) return res.status(404).json({ error: 'Product not found.' });
    if (product.rows[0].seller_id !== req.user.id) return res.status(403).json({ error: 'Not authorized.' });
    const { name, description, price, images, stockQuantity, isActive } = req.body;
    const result = await db.query(
      `UPDATE products SET name = COALESCE($1, name), description = COALESCE($2, description),
       price = COALESCE($3, price), images = COALESCE($4, images), stock_quantity = COALESCE($5, stock_quantity),
       is_active = COALESCE($6, is_active), updated_at = NOW() WHERE id = $7 RETURNING *`,
      [name, description, price, images, stockQuantity, isActive, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product.' });
  }
};

exports.createProductReview = async (req, res) => {
  try {
    const { productId, rating, title, comment, images } = req.body;
    const result = await db.query(
      `INSERT INTO product_reviews (product_id, user_id, rating, title, comment, images) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [productId, req.user.id, rating, title, comment, images || []]
    );
    await db.query(
      `UPDATE products SET rating = (SELECT AVG(rating) FROM product_reviews WHERE product_id = $1),
       total_reviews = (SELECT COUNT(*) FROM product_reviews WHERE product_id = $1) WHERE id = $1`,
      [productId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create review.' });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { sellerId, listingId, productId, quantity, totalAmount, shippingAddress, paymentMethod } = req.body;
    const commission = totalAmount * 0.05;
    const result = await db.query(
      `INSERT INTO orders (buyer_id, seller_id, listing_id, product_id, quantity, total_amount, commission_amount, shipping_address, payment_method)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [req.user.id, sellerId, listingId, productId, quantity || 1, totalAmount, commission, shippingAddress, paymentMethod]
    );
    if (listingId) {
      await db.query("UPDATE marketplace_listings SET status = 'reserved' WHERE id = $1", [listingId]);
    }
    if (productId) {
      await db.query('UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2', [quantity || 1, productId]);
    }
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create order.' });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const { type = 'buyer' } = req.query;
    const column = type === 'seller' ? 'seller_id' : 'buyer_id';
    const result = await db.query(
      `SELECT o.*, l.title as listing_title, l.images as listing_images,
       p.name as product_name, p.images as product_images,
       buyer.first_name as buyer_name, seller.first_name as seller_name
       FROM orders o
       LEFT JOIN marketplace_listings l ON o.listing_id = l.id
       LEFT JOIN products p ON o.product_id = p.id
       JOIN users buyer ON o.buyer_id = buyer.id
       JOIN users seller ON o.seller_id = seller.id
       WHERE o.${column} = $1 ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await db.query('UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *', [status, id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Order not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order.' });
  }
};
