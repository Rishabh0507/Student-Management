import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

type CourseItem = {
  id: number;
  title: string;
  description: string;
  lessons: Array<{ id: number; title: string; courseId: number }>;
};

type LessonItem = {
  id: number;
  courseId: number;
  title: string;
  course?: { id: number; title: string };
};

type LoginResponse = {
  accessToken: string;
};

const SEED_PASSWORD = 'DashboardPassword123!';

describe('Courses and Lessons (Integration)', () => {
  let app: INestApplication;
  let server: App;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    server = app.getHttpServer() as App;

    const loginRes = await request(server)
      .post('/auth/login')
      .send({
        email: 'maya.patel@example.com',
        password: SEED_PASSWORD,
      })
      .expect(200);

    authToken = (loginRes.body as LoginResponse).accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /courses', () => {
    it('returns 401 Unauthorized without JWT', async () => {
      await request(server).get('/courses').expect(401);
    });

    it('returns all courses with JWT', async () => {
      const response = await request(server)
        .get('/courses')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const courses = response.body as CourseItem[];
      expect(Array.isArray(courses)).toBe(true);
      expect(courses.length).toBeGreaterThan(0);
      expect(courses[0]).toHaveProperty('id');
      expect(courses[0]).toHaveProperty('title');
      expect(courses[0]).toHaveProperty('description');
      expect(courses[0]).toHaveProperty('lessons');
    });
  });

  describe('GET /courses/:id', () => {
    it('returns 401 Unauthorized without JWT', async () => {
      await request(server).get('/courses/1').expect(401);
    });

    it('returns a single course with lessons for a valid ID', async () => {
      const response = await request(server)
        .get('/courses/1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const course = response.body as CourseItem;
      expect(course.id).toBe(1);
      expect(course.title).toBe('Foundations of Algebra');
      expect(Array.isArray(course.lessons)).toBe(true);
      expect(course.lessons.length).toBe(5);
    });

    it('returns 404 Not Found for non-existent course ID', async () => {
      await request(server)
        .get('/courses/999999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('GET /courses/:courseId/lessons', () => {
    it('returns 401 Unauthorized without JWT', async () => {
      await request(server).get('/courses/1/lessons').expect(401);
    });

    it('returns lessons for a valid course ID', async () => {
      const response = await request(server)
        .get('/courses/1/lessons')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const lessons = response.body as LessonItem[];
      expect(Array.isArray(lessons)).toBe(true);
      expect(lessons.length).toBe(5);
      expect(lessons[0].courseId).toBe(1);
    });

    it('returns 404 Not Found for non-existent course ID', async () => {
      await request(server)
        .get('/courses/999999/lessons')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('GET /lessons/:id', () => {
    it('returns 401 Unauthorized without JWT', async () => {
      await request(server).get('/lessons/1').expect(401);
    });

    it('returns a single lesson for a valid ID', async () => {
      const response = await request(server)
        .get('/lessons/1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const lesson = response.body as LessonItem;
      expect(lesson.id).toBe(1);
      expect(lesson.title).toBe('Understanding Variables');
      expect(lesson.courseId).toBe(1);
      expect(lesson.course).toBeDefined();
      expect(lesson.course?.id).toBe(1);
    });

    it('returns 404 Not Found for non-existent lesson ID', async () => {
      await request(server)
        .get('/lessons/999999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});
