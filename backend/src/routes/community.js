const express = require('express');
const router = express.Router();
const communityController = require('../controllers/communityController');
const { auth, optionalAuth } = require('../middleware/auth');

router.get('/posts', optionalAuth, communityController.getPosts);
router.get('/posts/:id', optionalAuth, communityController.getPostById);
router.post('/posts', auth, communityController.createPost);
router.delete('/posts/:id', auth, communityController.deletePost);
router.post('/posts/:id/like', auth, communityController.toggleLike);
router.post('/posts/:id/comments', auth, communityController.addComment);
router.post('/follow/:id', auth, communityController.followUser);

module.exports = router;
