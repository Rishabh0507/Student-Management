import { BookOpen, CheckCircle, Clock, PlusCircle } from 'lucide-react';
import { useState } from 'react';
import type { ActivityEvent, ActivityType } from '../../types/dashboard';

type RecentActivityTimelineProps = {
  activities: ActivityEvent[];
  onRecordActivity?: (type: ActivityType, duration: number) => Promise<void>;
};

export function RecentActivityTimeline({
  activities,
  onRecordActivity,
}: RecentActivityTimelineProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [type, setType] = useState<ActivityType>('STUDY_SESSION');
  const [duration, setDuration] = useState(25);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function getActivityIcon(activityType: ActivityType) {
    switch (activityType) {
      case 'LESSON_COMPLETED':
        return <CheckCircle size={16} className="activity-icon-completed" />;
      case 'LESSON_STARTED':
        return <BookOpen size={16} className="activity-icon-started" />;
      case 'STUDY_SESSION':
      default:
        return <Clock size={16} className="activity-icon-study" />;
    }
  }

  function formatActivityTitle(activityType: ActivityType) {
    switch (activityType) {
      case 'LESSON_COMPLETED':
        return 'Lesson Completed';
      case 'LESSON_STARTED':
        return 'Lesson Started';
      case 'STUDY_SESSION':
      default:
        return 'Study Session';
    }
  }

  function formatTimeAgo(dateStr: string) {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;

      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  async function handleAddActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!onRecordActivity) return;

    setIsSubmitting(true);
    try {
      await onRecordActivity(type, Number(duration));
      setIsAdding(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="activity-timeline-card">
      <div className="timeline-header">
        <div>
          <h4>Recent Activity</h4>
          <p className="chart-subtitle">Latest study events and milestones</p>
        </div>
        {onRecordActivity ? (
          <button
            type="button"
            className="record-activity-btn"
            onClick={() => setIsAdding(!isAdding)}
          >
            <PlusCircle size={15} />
            <span>{isAdding ? 'Cancel' : 'Log Activity'}</span>
          </button>
        ) : null}
      </div>

      {isAdding && onRecordActivity ? (
        <form onSubmit={(e) => void handleAddActivity(e)} className="quick-activity-form">
          <div className="form-row">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ActivityType)}
              className="activity-select"
            >
              <option value="STUDY_SESSION">Study Session</option>
              <option value="LESSON_STARTED">Lesson Started</option>
              <option value="LESSON_COMPLETED">Lesson Completed</option>
            </select>
            <div className="duration-input-wrapper">
              <input
                type="number"
                min="1"
                max="300"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="activity-duration-input"
              />
              <span className="duration-unit">mins</span>
            </div>
            <button type="submit" className="save-activity-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      ) : null}

      {activities.length === 0 ? (
        <p className="empty-timeline">No recent activity recorded yet.</p>
      ) : (
        <div className="timeline-items">
          {activities.slice(0, 8).map((activity) => (
            <div key={activity.id} className="timeline-item">
              <div className="timeline-icon-wrap">{getActivityIcon(activity.type)}</div>
              <div className="timeline-item-content">
                <div className="timeline-item-title-row">
                  <span className="timeline-type">{formatActivityTitle(activity.type)}</span>
                  {activity.duration > 0 ? (
                    <span className="timeline-duration">+{activity.duration} mins</span>
                  ) : null}
                </div>
                <span className="timeline-time">{formatTimeAgo(activity.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
