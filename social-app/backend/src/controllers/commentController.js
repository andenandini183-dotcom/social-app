const postService = require('../services/postService');

async function addComment(req, res, next) {
  try {
    const result = await postService.addComment(req.params.id, req.user, req.body.text);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function getComments(req, res, next) {
  try {
    const comments = await postService.getComments(req.params.id);
    res.status(200).json({ comments });
  } catch (err) {
    next(err);
  }
}

module.exports = { addComment, getComments };
