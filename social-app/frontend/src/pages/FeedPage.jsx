import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MessageSquarePlus, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../hooks/usePosts';
import RewardsBanner from '../components/RewardsBanner';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import { getInitials } from '../utils/formatDate';
import { resolveMediaUrl } from '../services/api';

export default function FeedPage() {
  const { user } = useAuth();
  const {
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
  } = usePosts();

  const [searchInput, setSearchInput] = useState('');
  const [feedScope, setFeedScope] = useState('all'); // 'all' | 'mine'

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearch('');
  };

  const displayedPosts = useMemo(() => {
    if (feedScope === 'mine' && user) {
      return posts.filter((p) => String(p.author) === String(user.id));
    }
    return posts;
  }, [posts, feedScope, user]);

  const userStats = useMemo(() => {
    if (!user) return { postsCount: 0, interactionsCount: 0 };
    let postsCount = 0;
    let interactionsCount = 0;
    for (const post of posts) {
      if (String(post.author) === String(user.id)) postsCount += 1;
      if (post.likes?.some((l) => String(l.user) === String(user.id))) interactionsCount += 1;
      if (post.comments?.some((c) => String(c.user) === String(user.id))) interactionsCount += 1;
    }
    return { postsCount, interactionsCount };
  }, [posts, user]);

  return (
    <main className="tp-container">
      {/* Search Row */}
      <form className="tp-search-row" onSubmit={handleSearchSubmit}>
        <div className="tp-search-input-wrap">
          <input
            type="search"
            className="tp-search-input"
            placeholder="Search users, posts..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              if (e.target.value === '') setSearch('');
            }}
            aria-label="Search posts and users"
          />
        </div>
        <button type="submit" className="tp-search-btn" aria-label="Search">
          <Search size={18} />
        </button>
        {user && (
          <Link to="/profile" className="tp-search-avatar" title={`Signed in as ${user.username}`}>
            {user.profileImageUrl ? (
              <img src={resolveMediaUrl(user.profileImageUrl)} alt={user.username} />
            ) : (
              <span>{getInitials(user.username)}</span>
            )}
          </Link>
        )}
      </form>

      {/* Daily Social Rewards Card */}
      <RewardsBanner
        userPostsCount={userStats.postsCount}
        userInteractionsCount={userStats.interactionsCount}
      />

      {/* Create Post Card */}
      <CreatePost
        onPostCreated={addPost}
        feedScope={feedScope}
        onChangeFeedScope={setFeedScope}
        hasPostedBefore={userStats.postsCount > 0}
      />

      {/* Feed Filter Tabs */}
      <div className="tp-filter-bar" role="tablist" aria-label="Sort posts">
        <button
          type="button"
          className={`tp-filter-pill ${sort === 'latest' && feedScope === 'all' ? 'active' : ''}`}
          onClick={() => {
            setFeedScope('all');
            setSort('latest');
          }}
        >
          All Post
        </button>
        <button
          type="button"
          className={`tp-filter-pill ${sort === 'most_liked' ? 'active' : ''}`}
          onClick={() => setSort('most_liked')}
        >
          Most Liked
        </button>
        <button
          type="button"
          className={`tp-filter-pill ${sort === 'most_commented' ? 'active' : ''}`}
          onClick={() => setSort('most_commented')}
        >
          Most Commented
        </button>
        <button
          type="button"
          className={`tp-filter-pill ${feedScope === 'mine' ? 'active' : ''}`}
          onClick={() => setFeedScope((prev) => (prev === 'mine' ? 'all' : 'mine'))}
        >
          My Posts
        </button>
      </div>

      {search && (
        <div className="tp-search-status">
          <span>
            Showing results for <strong>&ldquo;{search}&rdquo;</strong>
          </span>
          <button type="button" className="tp-link-btn" onClick={handleClearSearch}>
            Clear
          </button>
        </div>
      )}

      {/* Feed Content */}
      {loading ? (
        <div className="tp-card tp-state-card">
          <div className="tp-spinner" />
          <p>Loading social feed...</p>
        </div>
      ) : error ? (
        <div className="tp-card tp-state-card">
          <p className="tp-error-text">{error}</p>
          <button type="button" className="tp-btn tp-btn-primary" onClick={() => fetchPosts()}>
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      ) : displayedPosts.length === 0 ? (
        <div className="tp-card tp-state-card">
          <div className="tp-empty-icon">
            <MessageSquarePlus size={28} />
          </div>
          <h3>No posts found</h3>
          <p>
            {search
              ? 'Try another search keyword or clear the filter.'
              : 'Be the first to share something with the TaskPlanet community!'}
          </p>
        </div>
      ) : (
        <div className="tp-feed-list">
          {displayedPosts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onToggleLike={toggleLike}
              onAddComment={submitComment}
              onDeletePost={removePost}
            />
          ))}
        </div>
      )}
    </main>
  );
}
