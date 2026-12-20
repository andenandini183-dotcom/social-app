import { useCallback, useEffect, useState } from 'react';
import { postsAPI } from '../services/api';

export function usePosts({ initialSort = 'latest', authorId = '' } = {}) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState(initialSort);
  const [search, setSearch] = useState('');

  const fetchPosts = useCallback(
    async (overrideParams = {}) => {
      setLoading(true);
      setError('');
      try {
        const params = {
          sort: overrideParams.sort ?? sort,
          search: overrideParams.search ?? search,
        };
        if (authorId) {
          params.authorId = authorId;
        }
        const data = await postsAPI.getPosts(params);
        setPosts(data.posts || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load posts. Please try again.');
      } finally {
        setLoading(false);
      }
    },
    [sort, search, authorId]
  );

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const addPost = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const removePost = async (postId) => {
    const previous = posts;
    setPosts((prev) => prev.filter((p) => p._id !== postId));
    try {
      await postsAPI.deletePost(postId);
    } catch (err) {
      setPosts(previous);
      throw err;
    }
  };

  const toggleLike = async (postId, currentUser) => {
    if (!currentUser) return;
    const targetPost = posts.find((p) => p._id === postId);
    if (!targetPost) return;

    const alreadyLiked = targetPost.likes.some(
      (l) => String(l.user) === String(currentUser.id)
    );

    const previousPosts = posts;

    // Optimistic UI update
    setPosts((prev) =>
      prev.map((post) => {
        if (post._id !== postId) return post;
        const updatedLikes = alreadyLiked
          ? post.likes.filter((l) => String(l.user) !== String(currentUser.id))
          : [...post.likes, { user: currentUser.id, username: currentUser.username }];
        return { ...post, likes: updatedLikes };
      })
    );

    try {
      const data = alreadyLiked
        ? await postsAPI.unlikePost(postId)
        : await postsAPI.likePost(postId);

      if (data?.post) {
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? data.post : p))
        );
      }
    } catch (err) {
      // Revert optimistic update on failure
      setPosts(previousPosts);
      throw err;
    }
  };

  const submitComment = async (postId, text) => {
    const data = await postsAPI.addComment(postId, text);
    if (data?.post) {
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? data.post : p))
      );
    }
    return data;
  };

  return {
    posts,
    loading,
    error,
    sort,
    setSort,
    search,
    setSearch,
    fetchPosts,
    addPost,
    removePost,
    toggleLike,
    submitComment,
  };
}
