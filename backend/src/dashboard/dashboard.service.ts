import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type DashboardSummary = {
  totalCourses: number;
  totalLessons: number;
  completedLessons: number;
  overallProgressPercentage: number;
  totalTimeSpent: number;
  courseProgress: Array<{
    courseId: number;
    courseTitle: string;
    description: string;
    totalLessons: number;
    completedLessons: number;
    progressPercentage: number;
    timeSpent: number;
  }>;
  courseWiseProgress: Array<{
    courseId: number;
    courseTitle: string;
    description: string;
    totalLessons: number;
    completedLessons: number;
    progressPercentage: number;
    timeSpent: number;
  }>;
  last7DaysActivity: Array<{
    date: string;
    duration: number;
    eventsCount: number;
  }>;
  completionStatusDistribution: {
    completed: number;
    inProgress: number;
    notStarted: number;
  };
};

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStudentDashboard(studentId: number): Promise<DashboardSummary> {
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [courses, progressRecords, activities] = await Promise.all([
      this.prisma.course.findMany({
        include: {
          lessons: {
            orderBy: { id: 'asc' },
          },
        },
        orderBy: { id: 'asc' },
      }),
      this.prisma.progress.findMany({
        where: { studentId },
      }),
      this.prisma.activityEvent.findMany({
        where: {
          studentId,
          createdAt: {
            gte: sevenDaysAgo,
          },
        },
        orderBy: {
          createdAt: 'asc',
        },
      }),
    ]);

    const progressMap = new Map(progressRecords.map((p) => [p.lessonId, p]));

    const totalCourses = courses.length;
    const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);
    const completedLessons = progressRecords.filter((p) => p.completed).length;
    const inProgressLessons = progressRecords.filter((p) => !p.completed && p.timeSpent > 0).length;
    const notStartedLessons = Math.max(0, totalLessons - (completedLessons + inProgressLessons));

    const overallProgressPercentage =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    const totalTimeSpent = progressRecords.reduce((sum, p) => sum + p.timeSpent, 0);

    const courseProgress = courses.map((course) => {
      const cLessons = course.lessons;
      const cCompleted = cLessons.filter((l) => progressMap.get(l.id)?.completed).length;
      const cTimeSpent = cLessons.reduce(
        (sum, l) => sum + (progressMap.get(l.id)?.timeSpent ?? 0),
        0,
      );
      const cPercentage =
        cLessons.length > 0 ? Math.round((cCompleted / cLessons.length) * 100) : 0;

      return {
        courseId: course.id,
        courseTitle: course.title,
        description: course.description,
        totalLessons: cLessons.length,
        completedLessons: cCompleted,
        progressPercentage: cPercentage,
        timeSpent: cTimeSpent,
      };
    });

    const last7DaysActivity = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - i));
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      const dayEvents = activities.filter((event) => {
        const eventDate = new Date(event.createdAt);
        const eYear = eventDate.getFullYear();
        const eMonth = String(eventDate.getMonth() + 1).padStart(2, '0');
        const eDay = String(eventDate.getDate()).padStart(2, '0');
        return `${eYear}-${eMonth}-${eDay}` === dateStr;
      });

      const duration = dayEvents.reduce((sum, e) => sum + e.duration, 0);

      return {
        date: dateStr,
        duration,
        eventsCount: dayEvents.length,
      };
    });

    return {
      totalCourses,
      totalLessons,
      completedLessons,
      overallProgressPercentage,
      totalTimeSpent,
      courseProgress,
      courseWiseProgress: courseProgress,
      last7DaysActivity,
      completionStatusDistribution: {
        completed: completedLessons,
        inProgress: inProgressLessons,
        notStarted: notStartedLessons,
      },
    };
  }
}
