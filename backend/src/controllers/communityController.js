const db = require('../config/database');

exports.createPost = async (req, res) => {
  try {
    const { content, mediaUrls, mediaType, petId } = req.body;
    const result = await db.query(
      `INSERT INTO community_posts (user_id, pet_id, content, media_urls, media_type) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, petId, content, mediaUrls || [], mediaType || 'none']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create post.' });
  }
};

exports.getPosts = async (req, res) => {
  try {
    const { page = 1, limit = 20, userId } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT cp.*, u.first_name, u.last_name, u.avatar_url, u.role,
                 p.name as pet_name, p.species as pet_species, p.breed as pet_breed
                 FROM community_posts cp
                 JOIN users u ON cp.user_id = u.id
                 LEFT JOIN pets p ON cp.pet_id = p.id
                 WHERE cp.is_active = true`;
    const params = [];
    if (userId) { query += ` AND cp.user_id = $1`; params.push(userId); }
    query += ` ORDER BY cp.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    const result = await db.query(query, params);
    for (let post of result.rows) {
      if (req.user) {
        const like = await db.query('SELECT id FROM post_likes WHERE post_id = $1 AND user_id = $2', [post.id, req.user.id]);
        post.isLiked = like.rows.length > 0;
      }
    }
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch posts.' });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT cp.*, u.first_name, u.last_name, u.avatar_url, u.role
       FROM community_posts cp JOIN users u ON cp.user_id = u.id WHERE cp.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Post not found.' });
    const post = result.rows[0];
    const comments = await db.query(
      `SELECT pc.*, u.first_name, u.last_name, u.avatar_url FROM post_comments pc
       JOIN users u ON pc.user_id = u.id WHERE pc.post_id = $1 ORDER BY pc.created_at ASC`,
      [id]
    );
    post.comments = comments.rows;
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch post.' });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await db.query('SELECT id FROM post_likes WHERE post_id = $1 AND user_id = $2', [id, req.user.id]);
    if (existing.rows.length > 0) {
      await db.query('DELETE FROM post_likes WHERE post_id = $1 AND user_id = $2', [id, req.user.id]);
      await db.query('UPDATE community_posts SET likes_count = likes_count - 1 WHERE id = $1', [id]);
      res.json({ liked: false });
    } else {
      await db.query('INSERT INTO post_likes (post_id, user_id) VALUES ($1, $2)', [id, req.user.id]);
      await db.query('UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = $1', [id]);
      res.json({ liked: true });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle like.' });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, parentId } = req.body;
    const result = await db.query(
      `INSERT INTO post_comments (post_id, user_id, parent_id, content) VALUES ($1, $2, $3, $4) RETURNING *`,
      [id, req.user.id, parentId || null, content]
    );
    await db.query('UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = $1', [id]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add comment.' });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await db.query('SELECT user_id FROM community_posts WHERE id = $1', [id]);
    if (post.rows.length === 0) return res.status(404).json({ error: 'Post not found.' });
    if (post.rows[0].user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Not authorized.' });
    await db.query('UPDATE community_posts SET is_active = false WHERE id = $1', [id]);
    res.json({ message: 'Post deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete post.' });
  }
};

exports.followUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (id === req.user.id) return res.status(400).json({ error: 'Cannot follow yourself.' });
    const existing = await db.query('SELECT id FROM user_follows WHERE follower_id = $1 AND following_id = $2', [req.user.id, id]);
    if (existing.rows.length > 0) {
      await db.query('DELETE FROM user_follows WHERE follower_id = $1 AND following_id = $2', [req.user.id, id]);
      res.json({ following: false });
    } else {
      await db.query('INSERT INTO user_follows (follower_id, following_id) VALUES ($1, $2)', [req.user.id, id]);
      res.json({ following: true });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle follow.' });
  }
};
