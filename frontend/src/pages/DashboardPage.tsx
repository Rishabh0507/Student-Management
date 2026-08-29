import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ActivityTrendChart } from '../components/dashboard/ActivityTrendChart';
import { CourseProgressCard } from '../components/dashboard/CourseProgressCard';
import { RecentActivityTimeline } from '../components/dashboard/RecentActivityTimeline';
import { StatusDonutChart } from '../components/dashboard/StatusDonutChart';
import { useAuth } from '../hooks/useAuth';
import {
  getActivityRequest,
  getDashboardRequest,
  getProgressRequest,
  recordActivityRequest,
} from '../services/dashboardService';
import type {
  ActivityEvent,
  ActivityType,
  CourseProgressGroup,
  DashboardSummary,
} from '../types/dashboard';
import { getErrorMessage } from '../utils/errorMessage';

export function DashboardPage() {
  const { user } = useAuth();

  const [dashboardData, setDashboardData] = useState<DashboardSummary | null>(null);
  const [courseProgress, setCourseProgress] = useState<CourseProgressGroup[]>([]);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAllData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const [dashRes, progRes, actRes] = await Promise.all([
        getDashboardRequest(),
        getProgressRequest(),
        getActivityRequest(),
      ]);

      setDashboardData(dashRes);
      setCourseProgress(progRes);
      setActivities(actRes);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data. Please try again.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  async function handleRecordActivity(type: ActivityType, duration: number) {
    try {
      await recordActivityRequest({ type, duration });
      await loadAllData(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to log activity event.'));
    }
  }

  function formatTime(minutes: number) {
    if (!minutes || minutes <= 0) return '0m';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  }

  if (isLoading) {
    return (
      <section className="dashboard-panel" aria-label="Loading student dashboard">
        <div className="dashboard-loading-skeleton">
          <div className="skeleton-header" />
          <div className="skeleton-kpi-grid">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
          <div className="skeleton-charts-grid">
            <div className="skeleton-chart" />
            <div className="skeleton-chart" />
          </div>
        </div>
      </section>
    );
  }

  if (error && !dashboardData) {
    return (
      <section className="dashboard-panel" aria-label="Error loading student dashboard">
        <div className="dashboard-error-banner">
          <AlertCircle size={24} className="error-icon" />
          <div>
            <h3>Failed to load dashboard</h3>
            <p>{error}</p>
          </div>
          <button type="button" className="retry-button" onClick={() => void loadAllData()}>
            Retry
          </button>
        </div>
      </section>
    );
  }

  const totalLessons = dashboardData?.totalLessons ?? 0;
  const completedLessons = dashboardData?.completedLessons ?? 0;
  const overallPercentage = dashboardData?.overallProgressPercentage ?? 0;
  const totalTimeSpent = dashboardData?.totalTimeSpent ?? 0;
  const totalCourses = dashboardData?.totalCourses ?? courseProgress.length;

  return (
    <section className="dashboard-panel" aria-labelledby="dashboard-title">
      {/* Header section */}
      <div className="page-heading">
        <div className="heading-left">
          <p className="app-kicker">Welcome back, {user?.name ?? 'Student'}</p>
          <h2 id="dashboard-title">Student Dashboard</h2>
        </div>
        <div className="heading-actions">
          <button
            type="button"
            className="secondary-button action-button refresh-btn"
            disabled={isRefreshing}
            onClick={() => void loadAllData(true)}
            aria-label="Refresh dashboard data"
          >
            <RefreshCw size={16} className={isRefreshing ? 'spin-icon' : ''} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {error ? (
        <div className="inline-error-banner">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      ) : null}

      {/* KPI Cards Overview */}
      <div className="kpi-grid">
        <div className="kpi-card progress-kpi">
          <div className="kpi-icon-wrap kpi-blue">
            <TrendingUp size={22} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Overall Progress</span>
            <div className="kpi-value-row">
              <span className="kpi-value">{overallPercentage}%</span>
              <span className="kpi-subtext">completion</span>
            </div>
            <div className="kpi-mini-bar">
              <div
                className="kpi-mini-fill"
                style={{
                  width: `${overallPercentage}%`,
                  backgroundColor: overallPercentage === 100 ? '#10b981' : '#3b82f6',
                }}
              />
            </div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap kpi-green">
            <CheckCircle2 size={22} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Lessons Completed</span>
            <div className="kpi-value-row">
              <span className="kpi-value">
                {completedLessons}
                <small className="kpi-value-denom">/{totalLessons}</small>
              </span>
              <span className="kpi-subtext">{totalLessons - completedLessons} remaining</span>
            </div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap kpi-purple">
            <Clock size={22} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Time Spent</span>
            <div className="kpi-value-row">
              <span className="kpi-value">{formatTime(totalTimeSpent)}</span>
              <span className="kpi-subtext">({totalTimeSpent} mins)</span>
            </div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrap kpi-orange">
            <GraduationCap size={22} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Courses Enrolled</span>
            <div className="kpi-value-row">
              <span className="kpi-value">{totalCourses}</span>
              <span className="kpi-subtext">Active courses</span>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="dashboard-charts-grid">
        <div className="dashboard-chart-card">
          <ActivityTrendChart data={dashboardData?.last7DaysActivity ?? []} />
        </div>
        <div className="dashboard-chart-card">
          <StatusDonutChart
            distribution={
              dashboardData?.completionStatusDistribution ?? {
                completed: completedLessons,
                inProgress: 0,
                notStarted: totalLessons - completedLessons,
              }
            }
            totalLessons={totalLessons}
          />
        </div>
      </div>

      {/* Main Content: Courses Breakdown & Activity Timeline */}
      <div className="dashboard-main-grid">
        <div className="courses-section">
          <div className="section-header">
            <div>
              <h3>Course Progress</h3>
              <p className="section-subtitle">Detailed breakdown by enrolled subject</p>
            </div>
          </div>

          {courseProgress.length === 0 ? (
            <div className="empty-courses-state">
              <BookOpen size={36} />
              <p>No enrolled courses available.</p>
            </div>
          ) : (
            <div className="courses-list">
              {courseProgress.map((course) => (
                <CourseProgressCard key={course.courseId} course={course} />
              ))}
            </div>
          )}
        </div>

        <div className="activity-sidebar-section">
          <RecentActivityTimeline activities={activities} onRecordActivity={handleRecordActivity} />
        </div>
      </div>
    </section>
  );
}
