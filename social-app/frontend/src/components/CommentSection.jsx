import { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { formatCommentDate, getInitials } from '../utils/formatDate';

export default function CommentSection({ postId, comments = [], onAddComment, currentUser }) {
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Chronological order (oldest first)
  const orderedComments = [...comments].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      setError('Please enter a comment.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onAddComment(postId, trimmed);
      setCommentText('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tp-comments-box">
      {orderedComments.length === 0 ? (
        <p className="tp-comments-empty">No comments yet. Be the first to comment!</p>
      ) : (
        <ul className="tp-comments-list">
          {orderedComments.map((comment, idx) => (
            <li key={comment._id || `${comment.user}-${idx}`} className="tp-comment-item">
              <div className="tp-comment-avatar">{getInitials(comment.username)}</div>
              <div className="tp-comment-bubble">
                <div className="tp-comment-meta">
                  <span className="tp-comment-author">@{comment.username}</span>
                  <span className="tp-comment-time">{formatCommentDate(comment.createdAt)}</span>
                </div>
                <p className="tp-comment-text">{comment.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {currentUser && (
        <form className="tp-comment-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="tp-comment-input"
            placeholder="Write a comment..."
            value={commentText}
            onChange={(e) => {
              setCommentText(e.target.value);
              if (error) setError('');
            }}
            maxLength={1000}
            disabled={submitting}
          />
          <button
            type="submit"
            className="tp-comment-submit"
            disabled={submitting || !commentText.trim()}
            aria-label="Submit comment"
          >
            {submitting ? <Loader2 size={16} className="tp-spin" /> : <Send size={16} />}
          </button>
        </form>
      )}

      {error && <p className="tp-comment-error">{error}</p>}
    </div>
  );
}
