import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp, storeAuth } from './test/testUtils';
import type { ActivityEvent, CourseProgressGroup, DashboardSummary } from './types/dashboard';
import { clearStoredAuth, getStoredAuth } from './utils/authStorage';

const mockDashboardData: DashboardSummary = {
  totalCourses: 3,
  totalLessons: 14,
  completedLessons: 8,
  overallProgressPercentage: 57,
  totalTimeSpent: 312,
  courseProgress: [
    {
      courseId: 1,
      courseTitle: 'Foundations of Algebra',
      description: 'Variables, expressions, equations, graphs, and word problems.',
      totalLessons: 5,
      completedLessons: 4,
      progressPercentage: 80,
      timeSpent: 179,
    },
  ],
  last7DaysActivity: [
    { date: '2026-08-23', duration: 45, eventsCount: 1 },
    { date: '2026-08-24', duration: 50, eventsCount: 1 },
    { date: '2026-08-25', duration: 36, eventsCount: 1 },
    { date: '2026-08-26', duration: 0, eventsCount: 0 },
    { date: '2026-08-27', duration: 21, eventsCount: 1 },
    { date: '2026-08-28', duration: 0, eventsCount: 0 },
    { date: '2026-08-29', duration: 18, eventsCount: 1 },
  ],
  completionStatusDistribution: {
    completed: 8,
    inProgress: 3,
    notStarted: 3,
  },
};

const mockProgressData: CourseProgressGroup[] = [
  {
    courseId: 1,
    courseTitle: 'Foundations of Algebra',
    description: 'Variables, expressions, equations, graphs, and word problems.',
    lessons: [
      {
        lessonId: 1,
        title: 'Understanding Variables',
        completed: true,
        timeSpent: 38,
        completedAt: '2026-08-23T10:00:00.000Z',
      },
      {
        lessonId: 2,
        title: 'Writing Expressions',
        completed: true,
        timeSpent: 42,
        completedAt: '2026-08-24T10:00:00.000Z',
      },
    ],
  },
];

const mockActivities: ActivityEvent[] = [
  {
    id: 1,
    studentId: 2,
    type: 'LESSON_COMPLETED',
    duration: 38,
    createdAt: '2026-08-29T10:00:00.000Z',
  },
  {
    id: 2,
    studentId: 2,
    type: 'STUDY_SESSION',
    duration: 25,
    createdAt: '2026-08-28T14:00:00.000Z',
  },
];

describe('Student Dashboard Frontend', () => {
  beforeEach(() => {
    clearStoredAuth();
    vi.restoreAllMocks();
  });

  it('redirects logged-out users from dashboard to login', () => {
    renderApp('/dashboard');
    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows login errors for invalid credentials', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse({ message: 'Invalid email or password.' }, 401),
    );

    renderApp('/login');
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    await userEvent.clear(passwordInput);
    await userEvent.type(passwordInput, 'bad-password');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
    expect(getStoredAuth()).toBeNull();
  });

  it('renders student dashboard with KPIs, charts, course progress, and activities', async () => {
    mockDashboardRequests();
    storeAuth();
    renderApp('/dashboard');

    // Header & KPIs
    expect(await screen.findByRole('heading', { name: /student dashboard/i })).toBeInTheDocument();
    expect(screen.getAllByText('57%').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/5h 12m/i)).toBeInTheDocument();

    // Charts
    expect(screen.getByText(/study time trend/i)).toBeInTheDocument();
    expect(screen.getByText(/status distribution/i)).toBeInTheDocument();

    // Course Progress
    expect(screen.getByText('Foundations of Algebra')).toBeInTheDocument();

    // Activities
    expect(screen.getByText(/recent activity/i)).toBeInTheDocument();
    expect(screen.getByText('Lesson Completed')).toBeInTheDocument();
  });

  it('expands course card to show lesson progress details', async () => {
    mockDashboardRequests();
    storeAuth();
    renderApp('/dashboard');

    const courseCard = await screen.findByText('Foundations of Algebra');
    await userEvent.click(courseCard);

    expect(await screen.findByText('Understanding Variables')).toBeInTheDocument();
    expect(screen.getByText('Writing Expressions')).toBeInTheDocument();
  });

  it('allows logging a quick activity directly from the dashboard', async () => {
    mockDashboardRequests();
    storeAuth();
    renderApp('/dashboard');

    const logBtn = await screen.findByRole('button', { name: /log activity/i });
    await userEvent.click(logBtn);

    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
  });

  it('handles error state and provides a retry button', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ message: 'Network error.' }, 500),
    );
    storeAuth();
    renderApp('/dashboard');

    expect(
      await screen.findByRole('heading', { name: /failed to load dashboard/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('logs out successfully to login page', async () => {
    mockDashboardRequests();
    storeAuth();
    renderApp('/dashboard');

    expect(await screen.findByRole('heading', { name: /student dashboard/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /log out/i }));

    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    expect(getStoredAuth()).toBeNull();
  });
});

function mockDashboardRequests() {
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = getRequestUrl(input);

    if (url.endsWith('/dashboard')) {
      return Promise.resolve(jsonResponse(mockDashboardData));
    }
    if (url.endsWith('/progress')) {
      return Promise.resolve(jsonResponse(mockProgressData));
    }
    if (url.endsWith('/activity')) {
      return Promise.resolve(jsonResponse(mockActivities));
    }

    return Promise.resolve(jsonResponse({ message: 'Not found.' }, 404));
  });
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function getRequestUrl(input: RequestInfo | URL) {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  return input.url;
}
