export type ActivityType = 'LESSON_STARTED' | 'LESSON_COMPLETED' | 'STUDY_SESSION';

export type ActivityEvent = {
  id: number;
  studentId: number;
  type: ActivityType;
  duration: number;
  createdAt: string;
};

export type CourseWiseProgress = {
  courseId: number;
  courseTitle: string;
  description: string;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  timeSpent: number;
};

export type DayActivity = {
  date: string;
  duration: number;
  eventsCount: number;
};

export type StatusDistribution = {
  completed: number;
  inProgress: number;
  notStarted: number;
};

export type DashboardSummary = {
  totalCourses: number;
  totalLessons: number;
  completedLessons: number;
  overallProgressPercentage: number;
  totalTimeSpent: number;
  courseProgress: CourseWiseProgress[];
  last7DaysActivity: DayActivity[];
  completionStatusDistribution: StatusDistribution;
};

export type LessonProgressItem = {
  lessonId: number;
  title: string;
  lessonTitle?: string;
  completed: boolean;
  timeSpent: number;
  completedAt: string | null;
};

export type CourseProgressGroup = {
  courseId: number;
  courseTitle: string;
  description: string;
  id?: number;
  title?: string;
  lessons: LessonProgressItem[];
};

export type CourseItem = {
  id: number;
  title: string;
  description: string;
  lessons: Array<{
    id: number;
    title: string;
    courseId: number;
  }>;
};
