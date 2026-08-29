import { ActivityType, PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { loadEnvFile } from 'node:process';

try {
  loadEnvFile('.env');
} catch {
  // Prisma CLI loads .env before running seeds; this keeps direct npm scripts usable too.
}

const prisma = new PrismaClient();

const DASHBOARD_PASSWORD = 'DashboardPassword123!';

const users = [
  {
    id: 1,
    name: 'Jordan Lee',
    email: 'mentor@example.com',
    role: UserRole.MENTOR,
  },
  {
    id: 2,
    name: 'Maya Patel',
    email: 'maya.patel@example.com',
    role: UserRole.STUDENT,
  },
  {
    id: 3,
    name: 'Liam Chen',
    email: 'liam.chen@example.com',
    role: UserRole.STUDENT,
  },
  {
    id: 4,
    name: 'Ava Robinson',
    email: 'ava.robinson@example.com',
    role: UserRole.STUDENT,
  },
];

const courses = [
  {
    id: 1,
    title: 'Foundations of Algebra',
    description: 'Variables, expressions, equations, graphs, and word problems.',
  },
  {
    id: 2,
    title: 'Data Literacy',
    description: 'Collect, summarize, visualize, and interpret real-world data.',
  },
  {
    id: 3,
    title: 'Academic Writing',
    description: 'Build clear claims, use evidence, revise, and reflect on learning.',
  },
];

const lessons = [
  { id: 1, courseId: 1, title: 'Understanding Variables' },
  { id: 2, courseId: 1, title: 'Writing Expressions' },
  { id: 3, courseId: 1, title: 'Solving One-Step Equations' },
  { id: 4, courseId: 1, title: 'Graphing Linear Relationships' },
  { id: 5, courseId: 1, title: 'Algebra Word Problems' },
  { id: 6, courseId: 2, title: 'Collecting Reliable Data' },
  { id: 7, courseId: 2, title: 'Choosing the Right Chart' },
  { id: 8, courseId: 2, title: 'Mean, Median, and Mode' },
  { id: 9, courseId: 2, title: 'Spotting Trends' },
  { id: 10, courseId: 2, title: 'Reading a Dashboard' },
  { id: 11, courseId: 3, title: 'Making a Strong Claim' },
  { id: 12, courseId: 3, title: 'Using Evidence' },
  { id: 13, courseId: 3, title: 'Revision Strategies' },
  { id: 14, courseId: 3, title: 'Learning Reflection' },
];

const progressRecords = [
  { studentId: 2, lessonId: 1, completed: true, timeSpent: 38, createdAt: daysAgo(6, 16, 20) },
  { studentId: 2, lessonId: 2, completed: true, timeSpent: 42, createdAt: daysAgo(5, 17, 10) },
  { studentId: 2, lessonId: 3, completed: true, timeSpent: 47, createdAt: daysAgo(4, 18, 5) },
  { studentId: 2, lessonId: 4, completed: true, timeSpent: 52, createdAt: daysAgo(3, 16, 40) },
  { studentId: 2, lessonId: 5, completed: false, timeSpent: 24, createdAt: daysAgo(1, 19, 0) },
  { studentId: 2, lessonId: 6, completed: true, timeSpent: 31, createdAt: daysAgo(2, 17, 35) },
  { studentId: 2, lessonId: 7, completed: true, timeSpent: 44, createdAt: daysAgo(1, 18, 15) },
  { studentId: 2, lessonId: 8, completed: false, timeSpent: 19, createdAt: daysAgo(0, 16, 10) },
  { studentId: 3, lessonId: 1, completed: true, timeSpent: 45, createdAt: daysAgo(6, 19, 5) },
  { studentId: 3, lessonId: 2, completed: true, timeSpent: 50, createdAt: daysAgo(4, 19, 20) },
  { studentId: 3, lessonId: 3, completed: false, timeSpent: 29, createdAt: daysAgo(1, 19, 30) },
  { studentId: 3, lessonId: 6, completed: true, timeSpent: 36, createdAt: daysAgo(3, 18, 45) },
  { studentId: 3, lessonId: 7, completed: false, timeSpent: 21, createdAt: daysAgo(2, 19, 10) },
  { studentId: 3, lessonId: 11, completed: false, timeSpent: 18, createdAt: daysAgo(0, 18, 0) },
  { studentId: 4, lessonId: 1, completed: true, timeSpent: 34, createdAt: daysAgo(5, 16, 50) },
  { studentId: 4, lessonId: 2, completed: false, timeSpent: 23, createdAt: daysAgo(1, 16, 55) },
  { studentId: 4, lessonId: 6, completed: false, timeSpent: 16, createdAt: daysAgo(0, 15, 30) },
  { studentId: 4, lessonId: 11, completed: true, timeSpent: 32, createdAt: daysAgo(2, 17, 0) },
  { studentId: 4, lessonId: 12, completed: false, timeSpent: 14, createdAt: daysAgo(0, 17, 30) },
];

const activityEvents = [
  {
    id: 1,
    studentId: 2,
    type: ActivityType.LESSON_COMPLETED,
    duration: 38,
    createdAt: daysAgo(6, 16, 20),
  },
  {
    id: 2,
    studentId: 3,
    type: ActivityType.LESSON_COMPLETED,
    duration: 45,
    createdAt: daysAgo(6, 19, 5),
  },
  {
    id: 3,
    studentId: 2,
    type: ActivityType.LESSON_COMPLETED,
    duration: 42,
    createdAt: daysAgo(5, 17, 10),
  },
  {
    id: 4,
    studentId: 4,
    type: ActivityType.LESSON_COMPLETED,
    duration: 34,
    createdAt: daysAgo(5, 16, 50),
  },
  {
    id: 5,
    studentId: 3,
    type: ActivityType.LESSON_COMPLETED,
    duration: 50,
    createdAt: daysAgo(4, 19, 20),
  },
  {
    id: 6,
    studentId: 2,
    type: ActivityType.LESSON_COMPLETED,
    duration: 47,
    createdAt: daysAgo(4, 18, 5),
  },
  {
    id: 7,
    studentId: 2,
    type: ActivityType.LESSON_COMPLETED,
    duration: 52,
    createdAt: daysAgo(3, 16, 40),
  },
  {
    id: 8,
    studentId: 3,
    type: ActivityType.LESSON_COMPLETED,
    duration: 36,
    createdAt: daysAgo(3, 18, 45),
  },
  {
    id: 9,
    studentId: 4,
    type: ActivityType.LESSON_COMPLETED,
    duration: 32,
    createdAt: daysAgo(2, 17, 0),
  },
  {
    id: 10,
    studentId: 2,
    type: ActivityType.LESSON_COMPLETED,
    duration: 31,
    createdAt: daysAgo(2, 17, 35),
  },
  {
    id: 11,
    studentId: 3,
    type: ActivityType.LESSON_STARTED,
    duration: 0,
    createdAt: daysAgo(2, 19, 10),
  },
  {
    id: 12,
    studentId: 2,
    type: ActivityType.LESSON_COMPLETED,
    duration: 44,
    createdAt: daysAgo(1, 18, 15),
  },
  {
    id: 13,
    studentId: 4,
    type: ActivityType.LESSON_STARTED,
    duration: 0,
    createdAt: daysAgo(1, 16, 25),
  },
  {
    id: 14,
    studentId: 4,
    type: ActivityType.STUDY_SESSION,
    duration: 23,
    createdAt: daysAgo(1, 16, 55),
  },
  {
    id: 15,
    studentId: 2,
    type: ActivityType.STUDY_SESSION,
    duration: 24,
    createdAt: daysAgo(1, 19, 0),
  },
  {
    id: 16,
    studentId: 3,
    type: ActivityType.STUDY_SESSION,
    duration: 29,
    createdAt: daysAgo(1, 19, 30),
  },
  {
    id: 17,
    studentId: 2,
    type: ActivityType.LESSON_STARTED,
    duration: 0,
    createdAt: daysAgo(0, 15, 45),
  },
  {
    id: 18,
    studentId: 2,
    type: ActivityType.STUDY_SESSION,
    duration: 19,
    createdAt: daysAgo(0, 16, 10),
  },
  {
    id: 19,
    studentId: 4,
    type: ActivityType.STUDY_SESSION,
    duration: 14,
    createdAt: daysAgo(0, 17, 30),
  },
  {
    id: 20,
    studentId: 3,
    type: ActivityType.STUDY_SESSION,
    duration: 18,
    createdAt: daysAgo(0, 18, 0),
  },
  {
    id: 21,
    studentId: 4,
    type: ActivityType.STUDY_SESSION,
    duration: 11,
    createdAt: daysAgo(0, 18, 25),
  },
];

function daysAgo(days: number, hours: number, minutes: number): Date {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(DASHBOARD_PASSWORD, 12);

  for (const user of users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: {
        name: user.name,
        email: user.email,
        passwordHash,
        role: user.role,
      },
      create: {
        ...user,
        passwordHash,
      },
    });
  }

  for (const course of courses) {
    await prisma.course.upsert({
      where: { id: course.id },
      update: {
        title: course.title,
        description: course.description,
      },
      create: course,
    });
  }

  for (const lesson of lessons) {
    await prisma.lesson.upsert({
      where: { id: lesson.id },
      update: {
        courseId: lesson.courseId,
        title: lesson.title,
      },
      create: lesson,
    });
  }

  for (const progress of progressRecords) {
    await prisma.progress.upsert({
      where: {
        studentId_lessonId: {
          studentId: progress.studentId,
          lessonId: progress.lessonId,
        },
      },
      update: {
        completed: progress.completed,
        timeSpent: progress.timeSpent,
        createdAt: progress.createdAt,
      },
      create: progress,
    });
  }

  for (const event of activityEvents) {
    await prisma.activityEvent.upsert({
      where: { id: event.id },
      update: {
        studentId: event.studentId,
        type: event.type,
        duration: event.duration,
        createdAt: event.createdAt,
      },
      create: event,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
