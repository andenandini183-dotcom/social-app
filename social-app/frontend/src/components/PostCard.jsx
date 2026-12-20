import { useState } from 'react';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import CommentSection from './CommentSection';
import { formatPostDate, getInitials } from '../utils/formatDate';
import { resolveMediaUrl } from '../services/api';

/**
 * Highlights #hashtags in post text with TaskPlanet blue.
 */
function renderFormattedText(text) {
  if (!text) return null;
  const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
  return parts.map((part, index) => {
    if (part.startsWith('#') && part.length > 1) {
      return (
        <span key={index} className="tp-hashtag">
          {part}
        </span>
      );
    }
    return part;
  });
}

export default function PostCard({ post, currentUser, onToggleLike, onAddComment, onDeletePost }) {
  const [showComments, setShowComments] = useState(false);
  const [likeError, setLikeError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const likes = post.likes || [];
  const comments = post.comments || [];
  const isLiked = currentUser
    ? likes.some((l) => String(l.user) === String(currentUser.id))
    : false;
  const isAuthor = currentUser && String(post.author) === String(currentUser.id);

  const handleLikeClick = async () => {
    if (!currentUser) return;
    setLikeError('');
    try {
      await onToggleLike(post._id, currentUser);
    } catch (err) {
      setLikeError(err.response?.data?.message || 'Could not update like.');
    }
  };

  const handleDelete = async () => {
    if (!isAuthor || deleting) return;
    setDeleting(true);
    try {
      await onDeletePost(post._id);
    } catch {
      setDeleting(false);
    }
  };

  return (
    <article className="tp-card tp-post-card">
      <div className="tp-post-header">
        <div className="tp-post-author-row">
          {post.authorProfileImageUrl ? (
            <img
              src={resolveMediaUrl(post.authorProfileImageUrl)}
              alt={post.authorUsername}
              className="tp-post-avatar-img"
            />
          ) : (
            <div className="tp-post-avatar-fallback">{getInitials(post.authorUsername)}</div>
          )}

          <div className="tp-post-author-info">
            <div className="tp-post-name-line">
              <span className="tp-post-author-name">{post.authorUsername}</span>
            </div>
            <span className="tp-post-handle">@{post.authorUsername.toLowerCase().replace(/\s+/g, '')}</span>
            <time className="tp-post-time" dateTime={post.createdAt}>
              {formatPostDate(post.createdAt)}
            </time>
          </div>
        </div>

        {isAuthor && (
          <button
            type="button"
            className="tp-delete-btn"
            onClick={handleDelete}
            disabled={deleting}
            title="Delete post"
            aria-label="Delete post"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {post.text && <p className="tp-post-text">{renderFormattedText(post.text)}</p>}

      {post.imageUrl && (
        <div className="tp-post-image-wrap">
          <img
            src={resolveMediaUrl(post.imageUrl)}
            alt={`Post by ${post.authorUsername}`}
            className="tp-post-image"
            loading="lazy"
          />
        </div>
      )}

      {likeError && <p className="tp-comment-error">{likeError}</p>}

      <div className="tp-post-actions">
        <button
          type="button"
          className={`tp-action-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLikeClick}
          disabled={!currentUser}
          aria-pressed={isLiked}
        >
          <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
          <span>{likes.length}</span>
          <span className="tp-action-label">{likes.length === 1 ? 'Like' : 'Likes'}</span>
        </button>

        <button
          type="button"
          className={`tp-action-btn ${showComments ? 'active' : ''}`}
          onClick={() => setShowComments((prev) => !prev)}
          aria-expanded={showComments}
        >
          <MessageCircle size={18} />
          <span>{comments.length}</span>
          <span className="tp-action-label">{comments.length === 1 ? 'Comment' : 'Comments'}</span>
        </button>
      </div>

      {showComments && (
        <CommentSection
          postId={post._id}
          comments={comments}
          onAddComment={onAddComment}
          currentUser={currentUser}
        />
      )}
    </article>
  );
}
