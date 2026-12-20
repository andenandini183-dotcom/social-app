import { useAuth } from '../context/AuthContext';
import { usePosts } from '../hooks/usePosts';
import PostCard from '../components/PostCard';
import { formatPostDate, getInitials } from '../utils/formatDate';
import { Calendar, Mail, FileText, Heart } from 'lucide-react';
import { resolveMediaUrl } from '../services/api';

export default function ProfilePage() {
  const { user } = useAuth();
  const { posts, loading, toggleLike, submitComment, removePost } = usePosts({
    authorId: user?.id || '',
  });

  if (!user) return null;

  const totalLikesReceived = posts.reduce((acc, p) => acc + (p.likes?.length || 0), 0);

  return (
    <main className="tp-container">
      <section className="tp-card tp-profile-card">
        <div className="tp-profile-top">
          {user.profileImageUrl ? (
            <img
              src={resolveMediaUrl(user.profileImageUrl)}
              alt={user.username}
              className="tp-profile-avatar-img"
            />
          ) : (
            <div className="tp-profile-avatar-fallback">{getInitials(user.username)}</div>
          )}

          <div className="tp-profile-info">
            <h1>{user.username}</h1>
            <p className="tp-profile-handle">@{user.username.toLowerCase().replace(/\s+/g, '')}</p>
            <div className="tp-profile-meta">
              <span>
                <Mail size={14} /> {user.email}
              </span>
              <span>
                <Calendar size={14} /> Joined {formatPostDate(user.createdAt).split(',')[1] || 'Recently'}
              </span>
            </div>
          </div>
        </div>

        <div className="tp-profile-stats">
          <div className="tp-profile-stat-box">
            <FileText size={18} />
            <div>
              <strong>{posts.length}</strong>
              <span>Posts</span>
            </div>
          </div>
          <div className="tp-profile-stat-box">
            <Heart size={18} />
            <div>
              <strong>{totalLikesReceived}</strong>
              <span>Likes Received</span>
            </div>
          </div>
        </div>
      </section>

      <h2 className="tp-section-heading">Your Posts</h2>

      {loading ? (
        <div className="tp-card tp-state-card">
          <div className="tp-spinner" />
          <p>Loading your posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="tp-card tp-state-card">
          <p>You haven&apos;t published any posts yet.</p>
        </div>
      ) : (
        <div className="tp-feed-list">
          {posts.map((post) => (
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
