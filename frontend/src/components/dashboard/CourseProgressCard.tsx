import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Circle, Clock } from 'lucide-react';
import { useState } from 'react';
import type { CourseProgressGroup } from '../../types/dashboard';

type CourseProgressCardProps = {
  course: CourseProgressGroup;
};

export function CourseProgressCard({ course }: CourseProgressCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const lessons = course.lessons ?? [];
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter((l) => l.completed).length;
  const progressPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const totalTimeSpent = lessons.reduce((sum, l) => sum + (l.timeSpent ?? 0), 0);

  function formatDate(dateStr: string | null) {
    if (!dateStr) return null;
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return null;
    }
  }

  return (
    <div className={`course-card ${isExpanded ? 'card-expanded' : ''}`}>
      <div className="course-card-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="course-title-section">
          <div className="course-badge-icon">
            <BookOpen size={20} />
          </div>
          <div>
            <h4 className="course-title">{course.courseTitle || course.title}</h4>
            <p className="course-desc">{course.description}</p>
          </div>
        </div>

        <div className="course-stats-summary">
          <div className="course-stat-badge">
            <Clock size={15} />
            <span>{totalTimeSpent}m</span>
          </div>
          <div className="course-stat-badge">
            <span>
              {completedLessons}/{totalLessons} ({progressPercentage}%)
            </span>
          </div>
          <button
            type="button"
            className="expand-btn"
            aria-label={isExpanded ? 'Collapse course lessons' : 'Expand course lessons'}
          >
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      <div className="course-progress-bar-container">
        <div className="course-progress-bar-track">
          <div
            className="course-progress-bar-fill"
            style={{
              width: `${progressPercentage}%`,
              backgroundColor: progressPercentage === 100 ? '#10b981' : '#3b82f6',
            }}
          />
        </div>
      </div>

      {isExpanded ? (
        <div className="course-lessons-list">
          <div className="lessons-header">
            <span>Lessons</span>
            <span>Status / Time</span>
          </div>
          {lessons.map((lesson, idx) => {
            const completedDate = formatDate(lesson.completedAt);
            return (
              <div
                key={lesson.lessonId || idx}
                className={`lesson-row ${lesson.completed ? 'lesson-completed' : ''}`}
              >
                <div className="lesson-info">
                  {lesson.completed ? (
                    <CheckCircle2 size={18} className="icon-completed" />
                  ) : (
                    <Circle size={18} className="icon-pending" />
                  )}
                  <span className="lesson-title">{lesson.title || lesson.lessonTitle}</span>
                </div>
                <div className="lesson-meta">
                  {lesson.timeSpent > 0 ? (
                    <span className="lesson-time">
                      <Clock size={14} />
                      {lesson.timeSpent}m
                    </span>
                  ) : null}
                  {lesson.completed ? (
                    <span className="lesson-badge-completed">
                      Completed {completedDate ? `· ${completedDate}` : ''}
                    </span>
                  ) : (
                    <span className="lesson-badge-pending">Not completed</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
