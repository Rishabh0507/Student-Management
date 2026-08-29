import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { ActivityType } from '@prisma/client';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

type ActivityItem = {
  id: number;
  studentId: number;
  type: ActivityType;
  duration: number;
  createdAt: string;
};

type DashboardResponse = {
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

type LoginResponse = {
  accessToken: string;
};

const SEED_PASSWORD = 'DashboardPassword123!';

describe('Activity and Dashboard (Integration)', () => {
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

  describe('POST /activity & GET /activity', () => {
    it('returns 401 Unauthorized for POST /activity without JWT', async () => {
      await request(server)
        .post('/activity')
        .send({ type: ActivityType.STUDY_SESSION, duration: 30 })
        .expect(401);
    });

    it('returns 400 Bad Request for POST /activity with invalid type', async () => {
      await request(server)
        .post('/activity')
        .set('Authorization', `Bearer ${mayaToken}`)
        .send({ type: 'INVALID_TYPE', duration: 30 })
        .expect(400);
    });

    it('successfully records activity for authenticated student (Maya)', async () => {
      const response = await request(server)
        .post('/activity')
        .set('Authorization', `Bearer ${mayaToken}`)
        .send({
          type: ActivityType.STUDY_SESSION,
          duration: 45,
        })
        .expect(201);

      const event = response.body as ActivityItem;
      expect(event).toHaveProperty('id');
      expect(event.studentId).toBe(2);
      expect(event.type).toBe(ActivityType.STUDY_SESSION);
      expect(event.duration).toBe(45);
    });

    it('returns activities for authenticated student newest first with student isolation', async () => {
      const mayaRes = await request(server)
        .get('/activity')
        .set('Authorization', `Bearer ${mayaToken}`)
        .expect(200);

      const mayaActivities = mayaRes.body as ActivityItem[];
      expect(Array.isArray(mayaActivities)).toBe(true);
      expect(mayaActivities.length).toBeGreaterThan(0);
      expect(mayaActivities.every((a) => a.studentId === 2)).toBe(true);

      // Verify newest first ordering
      for (let i = 0; i < mayaActivities.length - 1; i++) {
        const current = new Date(mayaActivities[i].createdAt).getTime();
        const next = new Date(mayaActivities[i + 1].createdAt).getTime();
        expect(current).toBeGreaterThanOrEqual(next);
      }

      // Check Liam's activities are isolated
      const liamRes = await request(server)
        .get('/activity')
        .set('Authorization', `Bearer ${liamToken}`)
        .expect(200);

      const liamActivities = liamRes.body as ActivityItem[];
      expect(liamActivities.every((a) => a.studentId === 3)).toBe(true);
    });
  });

  describe('GET /dashboard', () => {
    it('returns 401 Unauthorized for GET /dashboard without JWT', async () => {
      await request(server).get('/dashboard').expect(401);
    });

    it('returns accurate student dashboard metrics for Maya', async () => {
      const response = await request(server)
        .get('/dashboard')
        .set('Authorization', `Bearer ${mayaToken}`)
        .expect(200);

      const data = response.body as DashboardResponse;
      expect(data.totalCourses).toBe(3);
      expect(data.totalLessons).toBe(14);
      expect(typeof data.completedLessons).toBe('number');
      expect(data.completedLessons).toBeGreaterThan(0);
      expect(typeof data.overallProgressPercentage).toBe('number');
      expect(data.overallProgressPercentage).toBeGreaterThanOrEqual(0);
      expect(data.overallProgressPercentage).toBeLessThanOrEqual(100);
      expect(typeof data.totalTimeSpent).toBe('number');
      expect(data.totalTimeSpent).toBeGreaterThan(0);

      // Course progress
      expect(Array.isArray(data.courseProgress)).toBe(true);
      expect(data.courseProgress.length).toBe(3);
      expect(data.courseProgress[0]).toHaveProperty('courseId');
      expect(data.courseProgress[0]).toHaveProperty('courseTitle');
      expect(data.courseProgress[0]).toHaveProperty('totalLessons');
      expect(data.courseProgress[0]).toHaveProperty('completedLessons');
      expect(data.courseProgress[0]).toHaveProperty('progressPercentage');
      expect(data.courseProgress[0]).toHaveProperty('timeSpent');

      // 7 days activity time-series
      expect(Array.isArray(data.last7DaysActivity)).toBe(true);
      expect(data.last7DaysActivity.length).toBe(7);
      expect(data.last7DaysActivity[0]).toHaveProperty('date');
      expect(data.last7DaysActivity[0]).toHaveProperty('duration');
      expect(data.last7DaysActivity[0]).toHaveProperty('eventsCount');

      // Completion status distribution
      expect(data.completionStatusDistribution).toBeDefined();
      expect(typeof data.completionStatusDistribution.completed).toBe('number');
      expect(typeof data.completionStatusDistribution.inProgress).toBe('number');
      expect(typeof data.completionStatusDistribution.notStarted).toBe('number');
      expect(
        data.completionStatusDistribution.completed +
          data.completionStatusDistribution.inProgress +
          data.completionStatusDistribution.notStarted,
      ).toBe(data.totalLessons);
    });

    it('returns student-isolated metrics for Liam', async () => {
      const response = await request(server)
        .get('/dashboard')
        .set('Authorization', `Bearer ${liamToken}`)
        .expect(200);

      const data = response.body as DashboardResponse;
      expect(data.totalCourses).toBe(3);
      expect(data.totalLessons).toBe(14);
      expect(typeof data.completedLessons).toBe('number');
    });
  });
});
