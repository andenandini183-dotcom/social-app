const postService = require('../services/postService');

async function createPost(req, res, next) {
  try {
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl || '';
    const post = await postService.createPost({
      user: req.user,
      text: req.body.text,
      imageUrl,
    });
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
}

async function getPosts(req, res, next) {
  try {
    const { search, sort, authorId } = req.query;
    const posts = await postService.getPosts({ search, sort, authorId });
    res.status(200).json({ posts });
  } catch (err) {
    next(err);
  }
}

async function getPostById(req, res, next) {
  try {
    const post = await postService.getPostById(req.params.id);
    res.status(200).json({ post });
  } catch (err) {
    next(err);
  }
}

async function deletePost(req, res, next) {
  try {
    const result = await postService.deletePost(req.params.id, req.user._id);
    res.status(200).json({ message: 'Post deleted successfully.', ...result });
  } catch (err) {
    next(err);
  }
}

module.exports = { createPost, getPosts, getPostById, deletePost };
