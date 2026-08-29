import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

type LessonProgress = {
  lessonId: number;
  id: number;
  title: string;
  lessonTitle: string;
  completed: boolean;
  timeSpent: number;
  completedAt: string | null;
};

type CourseProgress = {
  courseId: number;
  courseTitle: string;
  description: string;
  id: number;
  title: string;
  lessons: LessonProgress[];
};

type LoginResponse = {
  accessToken: string;
};

const SEED_PASSWORD = 'DashboardPassword123!';

describe('Student Progress (Integration)', () => {
  let app: INestApplication;
  let server: App;
  let mayaToken: string;
  let liamToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    server = app.getHttpServer() as App;

    const mayaLogin = await request(server)
      .post('/auth/login')
      .send({
        email: 'maya.patel@example.com',
        password: SEED_PASSWORD,
      })
      .expect(200);

    mayaToken = (mayaLogin.body as LoginResponse).accessToken;

    const liamLogin = await request(server)
      .post('/auth/login')
      .send({
        email: 'liam.chen@example.com',
        password: SEED_PASSWORD,
      })
      .expect(200);

    liamToken = (liamLogin.body as LoginResponse).accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /progress', () => {
    it('returns 401 Unauthorized without JWT', async () => {
      await request(server).get('/progress').expect(401);
    });

    it('returns progress grouped by course for authenticated student (Maya)', async () => {
      const response = await request(server)
        .get('/progress')
        .set('Authorization', `Bearer ${mayaToken}`)
        .expect(200);

      const progress = response.body as CourseProgress[];
      expect(Array.isArray(progress)).toBe(true);
      expect(progress.length).toBe(3);

      const course1 = progress.find((c) => c.courseId === 1);
      expect(course1).toBeDefined();
      expect(course1?.courseTitle).toBe('Foundations of Algebra');
      expect(course1?.lessons.length).toBe(5);

      const lesson1 = course1?.lessons.find((l) => l.lessonId === 1);
      expect(lesson1).toBeDefined();
      expect(lesson1?.title).toBe('Understanding Variables');
      expect(lesson1?.completed).toBe(true);
      expect(lesson1?.timeSpent).toBe(38);
      expect(typeof lesson1?.completedAt).toBe('string');

      const lesson5 = course1?.lessons.find((l) => l.lessonId === 5);
      expect(lesson5).toBeDefined();
      expect(lesson5?.completed).toBe(false);
      expect(lesson5?.timeSpent).toBe(24);
      expect(lesson5?.completedAt).toBeNull();
    });

    it('returns student-specific progress for Liam', async () => {
      const response = await request(server)
        .get('/progress')
        .set('Authorization', `Bearer ${liamToken}`)
        .expect(200);

      const progress = response.body as CourseProgress[];
      const course1 = progress.find((c) => c.courseId === 1);
      const lesson1 = course1?.lessons.find((l) => l.lessonId === 1);
      expect(lesson1?.completed).toBe(true);
      expect(lesson1?.timeSpent).toBe(45);
    });
  });

  describe('GET /progress/:courseId', () => {
    it('returns 401 Unauthorized without JWT', async () => {
      await request(server).get('/progress/1').expect(401);
    });

    it('returns single course progress for valid courseId', async () => {
      const response = await request(server)
        .get('/progress/1')
        .set('Authorization', `Bearer ${mayaToken}`)
        .expect(200);

      const courseProgress = response.body as CourseProgress;
      expect(courseProgress.courseId).toBe(1);
      expect(courseProgress.courseTitle).toBe('Foundations of Algebra');
      expect(Array.isArray(courseProgress.lessons)).toBe(true);
      expect(courseProgress.lessons.length).toBe(5);

      const lesson1 = courseProgress.lessons[0];
      expect(lesson1.title).toBe('Understanding Variables');
      expect(lesson1.completed).toBe(true);
      expect(lesson1.timeSpent).toBe(38);
      expect(lesson1.completedAt).not.toBeNull();
    });

    it('returns 404 Not Found for non-existent courseId', async () => {
      await request(server)
        .get('/progress/999999')
        .set('Authorization', `Bearer ${mayaToken}`)
        .expect(404);
    });
  });
});
