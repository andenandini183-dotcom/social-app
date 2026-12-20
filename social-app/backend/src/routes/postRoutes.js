const express = require('express');
const { createPost, getPosts, getPostById, deletePost } = require('../controllers/postController');
const { likePost, unlikePost } = require('../controllers/likeController');
const { addComment, getComments } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getPosts);
router.post('/', protect, upload.single('image'), createPost);
router.get('/:id', getPostById);
router.delete('/:id', protect, deletePost);

router.post('/:id/like', protect, likePost);
router.delete('/:id/like', protect, unlikePost);

router.get('/:id/comments', getComments);
router.post('/:id/comments', protect, addComment);

module.exports = router;
