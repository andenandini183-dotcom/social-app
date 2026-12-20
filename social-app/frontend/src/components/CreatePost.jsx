import { useRef, useState } from 'react';
import { Image as ImageIcon, Smile, Star, X, Loader2 } from 'lucide-react';
import { postsAPI } from '../services/api';

const QUICK_EMOJIS = ['😊', '🔥', '🎉', '🚀', '💡', '👏', '❤️', '🏆', '✨', '🙌', '📸', '💬'];

export default function CreatePost({ onPostCreated, feedScope, onChangeFeedScope, hasPostedBefore }) {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);

  const canSubmit = (text.trim().length > 0 || Boolean(imageFile)) && !submitting;

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a valid image (JPEG, PNG, GIF, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be 5 MB or less.');
      return;
    }

    setError('');
    setSuccess('');
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleEmojiClick = (emoji) => {
    setText((prev) => prev + emoji);
    setShowEmojis(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!text.trim() && !imageFile) {
      setError('Please write something or attach an image before posting.');
      return;
    }

    const formData = new FormData();
    if (text.trim()) {
      formData.append('text', text.trim());
    }
    if (imageFile) {
      formData.append('image', imageFile);
    }

    setSubmitting(true);
    setUploadProgress(0);

    try {
      const data = await postsAPI.createPost(formData, (progressEvent) => {
        if (progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      });

      onPostCreated(data.post);
      setText('');
      removeImage();
      setShowEmojis(false);
      setSuccess('Post published successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not publish post. Please try again.');
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <section className="tp-card tp-create-card" aria-label="Create a post">
      <div className="tp-create-header">
        <h2 className="tp-create-title">Create Post</h2>
        <div className="tp-segmented" role="tablist" aria-label="Feed view">
          <button
            type="button"
            role="tab"
            aria-selected={feedScope === 'all'}
            className={`tp-segmented-btn ${feedScope === 'all' ? 'active' : ''}`}
            onClick={() => onChangeFeedScope('all')}
          >
            All Posts
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={feedScope === 'mine'}
            className={`tp-segmented-btn ${feedScope === 'mine' ? 'active' : ''}`}
            onClick={() => onChangeFeedScope('mine')}
          >
            My Posts
          </button>
        </div>
      </div>

      <div className="tp-create-banner">
        <Star size={15} className="tp-banner-star" fill="currentColor" />
        <span>
          {hasPostedBefore
            ? 'Share a thought, achievement, or photo with the community!'
            : 'First post of the day gets +100 Points!'}
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        <textarea
          className="tp-create-textarea"
          rows={3}
          placeholder="What's on your mind?"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          maxLength={2000}
          disabled={submitting}
        />

        {imagePreview && (
          <div className="tp-image-preview-wrap">
            <img src={imagePreview} alt="Post preview" className="tp-image-preview" />
            <button
              type="button"
              className="tp-remove-image-btn"
              onClick={removeImage}
              aria-label="Remove selected image"
              disabled={submitting}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {submitting && imageFile && (
          <div className="tp-upload-progress">
            <div className="tp-upload-progress-bar" style={{ width: `${uploadProgress}%` }} />
          </div>
        )}

        {error && <div className="tp-alert tp-alert-error">{error}</div>}
        {success && <div className="tp-alert tp-alert-success">{success}</div>}

        <div className="tp-create-footer">
          <div className="tp-create-tools">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleImageSelect}
              className="tp-hidden-input"
              id="post-image-input"
              disabled={submitting}
            />
            <button
              type="button"
              className="tp-tool-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Upload image"
              aria-label="Upload image"
              disabled={submitting}
            >
              <ImageIcon size={20} />
              <span>Photo</span>
            </button>

            <div className="tp-emoji-wrapper">
              <button
                type="button"
                className="tp-tool-btn"
                onClick={() => setShowEmojis((prev) => !prev)}
                title="Add emoji"
                aria-label="Add emoji"
                disabled={submitting}
              >
                <Smile size={20} />
                <span>Emoji</span>
              </button>

              {showEmojis && (
                <div className="tp-emoji-popover" role="menu">
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      className="tp-emoji-option"
                      onClick={() => handleEmojiClick(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            className={`tp-post-submit-btn ${canSubmit ? 'ready' : ''}`}
            disabled={!canSubmit}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="tp-spin" />
                <span>Posting...</span>
              </>
            ) : (
              'Post'
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
