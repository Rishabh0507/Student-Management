import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async getStudentProgress(studentId: number) {
    const [courses, progressRecords] = await Promise.all([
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
    ]);

    const progressMap = new Map(progressRecords.map((p) => [p.lessonId, p]));

    return courses.map((course) => ({
      courseId: course.id,
      courseTitle: course.title,
      description: course.description,
      id: course.id,
      title: course.title,
      lessons: course.lessons.map((lesson) => {
        const p = progressMap.get(lesson.id);
        const completed = p ? p.completed : false;
        return {
          lessonId: lesson.id,
          id: lesson.id,
          title: lesson.title,
          lessonTitle: lesson.title,
          completed,
          timeSpent: p ? p.timeSpent : 0,
          completedAt: p && completed ? p.createdAt : null,
        };
      }),
    }));
  }

  async getStudentCourseProgress(studentId: number, courseId: number) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        lessons: {
          orderBy: { id: 'asc' },
        },
      },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    const progressRecords = await this.prisma.progress.findMany({
      where: {
        studentId,
        lessonId: {
          in: course.lessons.map((l) => l.id),
        },
      },
    });

    const progressMap = new Map(progressRecords.map((p) => [p.lessonId, p]));

    return {
      courseId: course.id,
      courseTitle: course.title,
      description: course.description,
      id: course.id,
      title: course.title,
      lessons: course.lessons.map((lesson) => {
        const p = progressMap.get(lesson.id);
        const completed = p ? p.completed : false;
        return {
          lessonId: lesson.id,
          id: lesson.id,
          title: lesson.title,
          lessonTitle: lesson.title,
          completed,
          timeSpent: p ? p.timeSpent : 0,
          completedAt: p && completed ? p.createdAt : null,
        };
      }),
    };
  }
}
