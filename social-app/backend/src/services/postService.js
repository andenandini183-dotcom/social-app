const fs = require('fs');
const path = require('path');
const Post = require('../models/Post');
const { uploadsDir } = require('../middleware/uploadMiddleware');

async function createPost({ user, text = '', imageUrl = '' }) {
  const cleanText = typeof text === 'string' ? text.trim() : '';
  const cleanImage = typeof imageUrl === 'string' ? imageUrl.trim() : '';

  if (!cleanText && !cleanImage) {
    const err = new Error('Please provide text or upload an image to create a post.');
    err.statusCode = 400;
    throw err;
  }

  const post = await Post.create({
    author: user._id,
    authorUsername: user.username,
    authorProfileImageUrl: user.profileImageUrl || '',
    text: cleanText,
    imageUrl: cleanImage,
    likes: [],
    comments: [],
  });

  return post;
}

async function getPosts({ search = '', sort = 'latest', authorId = '' } = {}) {
  const filter = {};

  if (authorId) {
    filter.author = authorId;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ text: regex }, { authorUsername: regex }];
  }

  const posts = await Post.find(filter).sort({ createdAt: -1 }).lean();

  if (sort === 'most_liked') {
    posts.sort((a, b) => b.likes.length - a.likes.length || new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sort === 'most_commented') {
    posts.sort((a, b) => b.comments.length - a.comments.length || new Date(b.createdAt) - new Date(a.createdAt));
  }

  return posts;
}

async function getPostById(postId) {
  const post = await Post.findById(postId);
  if (!post) {
    const err = new Error('Post not found.');
    err.statusCode = 404;
    throw err;
  }
  return post;
}

async function deletePost(postId, userId) {
  const post = await getPostById(postId);
  if (post.author.toString() !== userId.toString()) {
    const err = new Error('You are not authorized to delete this post.');
    err.statusCode = 403;
    throw err;
  }

  if (post.imageUrl && post.imageUrl.startsWith('/uploads/')) {
    const filename = path.basename(post.imageUrl);
    const filePath = path.join(uploadsDir, filename);
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, () => {});
    }
  }

  await post.deleteOne();
  return { deletedId: postId };
}

async function likePost(postId, user) {
  const updated = await Post.findOneAndUpdate(
    { _id: postId, 'likes.user': { $ne: user._id } },
    { $push: { likes: { user: user._id, username: user.username } } },
    { new: true }
  );

  if (!updated) {
    const existing = await Post.findById(postId);
    if (!existing) {
      const err = new Error('Post not found.');
      err.statusCode = 404;
      throw err;
    }
    const err = new Error('You have already liked this post.');
    err.statusCode = 409;
    throw err;
  }

  return updated;
}

async function unlikePost(postId, userId) {
  const updated = await Post.findByIdAndUpdate(
    postId,
    { $pull: { likes: { user: userId } } },
    { new: true }
  );

  if (!updated) {
    const err = new Error('Post not found.');
    err.statusCode = 404;
    throw err;
  }

  return updated;
}

async function addComment(postId, user, text) {
  const cleanText = typeof text === 'string' ? text.trim() : '';
  if (!cleanText) {
    const err = new Error('Comment text cannot be empty.');
    err.statusCode = 400;
    throw err;
  }

  const newComment = {
    user: user._id,
    username: user.username,
    text: cleanText,
    createdAt: new Date(),
  };

  const updated = await Post.findByIdAndUpdate(
    postId,
    { $push: { comments: newComment } },
    { new: true, runValidators: true }
  );

  if (!updated) {
    const err = new Error('Post not found.');
    err.statusCode = 404;
    throw err;
  }

  const savedComment = updated.comments[updated.comments.length - 1];
  return { post: updated, comment: savedComment };
}

async function getComments(postId) {
  const post = await Post.findById(postId).select('comments');
  if (!post) {
    const err = new Error('Post not found.');
    err.statusCode = 404;
    throw err;
  }
  return [...post.comments].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

module.exports = {
  createPost,
  getPosts,
  getPostById,
  deletePost,
  likePost,
  unlikePost,
  addComment,
  getComments,
};
