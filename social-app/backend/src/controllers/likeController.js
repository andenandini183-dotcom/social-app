const postService = require('../services/postService');

async function likePost(req, res, next) {
  try {
    const post = await postService.likePost(req.params.id, req.user);
    res.status(200).json({ post });
  } catch (err) {
    next(err);
  }
}

async function unlikePost(req, res, next) {
  try {
    const post = await postService.unlikePost(req.params.id, req.user._id);
    res.status(200).json({ post });
  } catch (err) {
    next(err);
  }
}

module.exports = { likePost, unlikePost };
