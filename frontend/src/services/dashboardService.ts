import type {
  ActivityEvent,
  ActivityType,
  CourseItem,
  CourseProgressGroup,
  DashboardSummary,
} from '../types/dashboard';
import { apiRequest } from './apiClient';

export function getDashboardRequest(): Promise<DashboardSummary> {
  return apiRequest<DashboardSummary>({ method: 'GET', url: '/dashboard' });
}

export function getProgressRequest(): Promise<CourseProgressGroup[]> {
  return apiRequest<CourseProgressGroup[]>({ method: 'GET', url: '/progress' });
}

export function getCoursesRequest(): Promise<CourseItem[]> {
  return apiRequest<CourseItem[]>({ method: 'GET', url: '/courses' });
}

export function getActivityRequest(): Promise<ActivityEvent[]> {
  return apiRequest<ActivityEvent[]>({ method: 'GET', url: '/activity' });
}

export function recordActivityRequest(payload: {
  type: ActivityType;
  duration?: number;
}): Promise<ActivityEvent> {
  return apiRequest<ActivityEvent>({ method: 'POST', url: '/activity', data: payload });
}
