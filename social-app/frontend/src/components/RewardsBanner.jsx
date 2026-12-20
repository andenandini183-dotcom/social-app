import { FileText, Heart, Sparkles } from 'lucide-react';

export default function RewardsBanner({ userPostsCount = 0, userInteractionsCount = 0 }) {
  const hasFirstPost = userPostsCount > 0;
  const maxInteractions = 15;
  const clampedInteractions = Math.min(userInteractionsCount, maxInteractions);
  const progressPercent = Math.round((clampedInteractions / maxInteractions) * 100);
  const pointsLeft = (hasFirstPost ? 0 : 100) + (maxInteractions - clampedInteractions) * 5;

  return (
    <section className="tp-rewards-card" aria-label="Daily Social Activity">
      <div className="tp-rewards-header">
        <div className="tp-rewards-title-group">
          <div className="tp-rewards-coin">
            <Sparkles size={18} />
          </div>
          <div>
            <h2 className="tp-rewards-title">Daily Social Rewards</h2>
            <p className="tp-rewards-subtitle">Engage with the community to earn points</p>
          </div>
        </div>
        <span className="tp-rewards-badge">+{pointsLeft} Pts Left</span>
      </div>

      <div className="tp-rewards-body">
        <div className={`tp-task-row tp-task-post ${hasFirstPost ? 'completed' : ''}`}>
          <div className="tp-task-left">
            <div className="tp-task-icon tp-task-icon-orange">
              <FileText size={16} />
            </div>
            <div>
              <div className="tp-task-name">Publish Your 1st Post</div>
              <div className="tp-task-desc">
                {hasFirstPost
                  ? `You have published ${userPostsCount} post${userPostsCount > 1 ? 's' : ''}!`
                  : 'Share a post today & get +100 Points!'}
              </div>
            </div>
          </div>
          <span className="tp-task-pill tp-task-pill-orange">
            {hasFirstPost ? 'Done ✓' : '+100 Pts'}
          </span>
        </div>

        <div className="tp-task-row tp-task-engage">
          <div className="tp-task-top">
            <div className="tp-task-left">
              <div className="tp-task-icon tp-task-icon-blue">
                <Heart size={16} />
              </div>
              <div>
                <div className="tp-task-name">Like &amp; Comment on Posts</div>
                <div className="tp-task-desc">+5 Pts per interaction • Likes &amp; comments</div>
              </div>
            </div>
            <span className="tp-task-pill tp-task-pill-blue">
              {clampedInteractions} / {maxInteractions}
            </span>
          </div>
          <div className="tp-progress-track">
            <div className="tp-progress-fill" style={{ width: `${Math.max(progressPercent, 4)}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}
