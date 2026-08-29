import type { ExecutionContext, INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test, type TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { RolesGuard } from '../src/auth/guards/roles.guard';
import type { AuthenticatedUser } from '../src/auth/types/authenticated-user.type';
import type { JwtPayload } from '../src/auth/types/jwt-payload.type';
import type { RequestWithUser } from '../src/auth/types/request-with-user.type';

type LoginResponseBody = {
  accessToken: string;
  token: string;
  id: number;
  name: string;
  email: string;
  role: UserRole;
  user: AuthenticatedUser;
  message?: string;
};

type ErrorResponseBody = {
  statusCode: number;
  message: string | string[];
  error?: string;
};

const SEED_PASSWORD = 'DashboardPassword123!';

describe('AuthModule (Integration)', () => {
  let app: INestApplication;
  let server: App;
  let jwtService: JwtService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    server = app.getHttpServer() as App;
    jwtService = app.get(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/login', () => {
    it('successfully logs in a STUDENT (maya.patel@example.com)', async () => {
      const response = await request(server)
        .post('/auth/login')
        .send({
          email: 'maya.patel@example.com',
          password: SEED_PASSWORD,
        })
        .expect(200);

      const body = response.body as LoginResponseBody;

      expect(body).toHaveProperty('accessToken');
      expect(body).toHaveProperty('token');
      expect(typeof body.accessToken).toBe('string');
      expect(body.id).toBe(2);
      expect(body.email).toBe('maya.patel@example.com');
      expect(body.name).toBe('Maya Patel');
      expect(body.role).toBe(UserRole.STUDENT);
      expect(body).not.toHaveProperty('passwordHash');
      expect(body.user).not.toHaveProperty('passwordHash');
      expect(body.user).toEqual({
        id: 2,
        email: 'maya.patel@example.com',
        name: 'Maya Patel',
        role: UserRole.STUDENT,
      });

      // Verify JWT payload
      const decoded = jwtService.verify<JwtPayload>(body.accessToken);
      expect(decoded.sub).toBe(2);
      expect(decoded.userId).toBe(2);
      expect(decoded.email).toBe('maya.patel@example.com');
      expect(decoded.role).toBe(UserRole.STUDENT);
    });

    it('successfully logs in a MENTOR (mentor@example.com)', async () => {
      const response = await request(server)
        .post('/auth/login')
        .send({
          email: 'mentor@example.com',
          password: SEED_PASSWORD,
        })
        .expect(200);

      const body = response.body as LoginResponseBody;

      expect(body).toHaveProperty('accessToken');
      expect(typeof body.accessToken).toBe('string');
      expect(body.id).toBe(1);
      expect(body.email).toBe('mentor@example.com');
      expect(body.name).toBe('Jordan Lee');
      expect(body.role).toBe(UserRole.MENTOR);
      expect(body).not.toHaveProperty('passwordHash');
      expect(body.user).toEqual({
        id: 1,
        email: 'mentor@example.com',
        name: 'Jordan Lee',
        role: UserRole.MENTOR,
      });

      // Verify JWT payload
      const decoded = jwtService.verify<JwtPayload>(body.accessToken);
      expect(decoded.sub).toBe(1);
      expect(decoded.userId).toBe(1);
      expect(decoded.email).toBe('mentor@example.com');
      expect(decoded.role).toBe(UserRole.MENTOR);
    });

    it('successfully logs in student liam.chen@example.com', async () => {
      const response = await request(server)
        .post('/auth/login')
        .send({
          email: 'liam.chen@example.com',
          password: SEED_PASSWORD,
        })
        .expect(200);

      const body = response.body as LoginResponseBody;

      expect(body.id).toBe(3);
      expect(body.email).toBe('liam.chen@example.com');
      expect(body.name).toBe('Liam Chen');
      expect(body.role).toBe(UserRole.STUDENT);
      expect(body).not.toHaveProperty('passwordHash');
    });

    it('returns 401 Unauthorized for wrong password', async () => {
      const response = await request(server)
        .post('/auth/login')
        .send({
          email: 'maya.patel@example.com',
          password: 'IncorrectPassword!',
        })
        .expect(401);

      const body = response.body as ErrorResponseBody;
      expect(body.message).toBe('Invalid email or password.');
    });

    it('returns 401 Unauthorized for unknown email', async () => {
      const response = await request(server)
        .post('/auth/login')
        .send({
          email: 'unknown.user@example.com',
          password: SEED_PASSWORD,
        })
        .expect(401);

      const body = response.body as ErrorResponseBody;
      expect(body.message).toBe('Invalid email or password.');
    });

    it('returns 400 Bad Request for invalid email format', async () => {
      await request(server)
        .post('/auth/login')
        .send({
          email: 'invalid-email-format',
          password: SEED_PASSWORD,
        })
        .expect(400);
    });

    it('returns 400 Bad Request for missing password', async () => {
      await request(server)
        .post('/auth/login')
        .send({
          email: 'maya.patel@example.com',
        })
        .expect(400);
    });
  });

  describe('GET /auth/me', () => {
    it('returns the authenticated student profile with valid JWT', async () => {
      const loginRes = await request(server)
        .post('/auth/login')
        .send({
          email: 'maya.patel@example.com',
          password: SEED_PASSWORD,
        })
        .expect(200);

      const token = (loginRes.body as LoginResponseBody).accessToken;

      const profileRes = await request(server)
        .get('/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const profile = profileRes.body as AuthenticatedUser;
      expect(profile).toEqual({
        id: 2,
        email: 'maya.patel@example.com',
        name: 'Maya Patel',
        role: UserRole.STUDENT,
      });
      expect(profile).not.toHaveProperty('passwordHash');
    });

    it('returns the authenticated mentor profile with valid JWT', async () => {
      const loginRes = await request(server)
        .post('/auth/login')
        .send({
          email: 'mentor@example.com',
          password: SEED_PASSWORD,
        })
        .expect(200);

      const token = (loginRes.body as LoginResponseBody).accessToken;

      const profileRes = await request(server)
        .get('/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const profile = profileRes.body as AuthenticatedUser;
      expect(profile).toEqual({
        id: 1,
        email: 'mentor@example.com',
        name: 'Jordan Lee',
        role: UserRole.MENTOR,
      });
      expect(profile).not.toHaveProperty('passwordHash');
    });

    it('returns 401 Unauthorized without JWT header', async () => {
      const response = await request(server).get('/auth/me').expect(401);

      const body = response.body as ErrorResponseBody;
      expect(body.message).toBe('Missing or invalid authentication token.');
    });

    it('returns 401 Unauthorized with malformed or invalid JWT', async () => {
      const response = await request(server)
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid.token.payload')
        .expect(401);

      const body = response.body as ErrorResponseBody;
      expect(body.message).toBe('Missing or invalid authentication token.');
    });
  });

  describe('RolesGuard & @Roles() authorization', () => {
    it('authorizes when user has matching role', () => {
      const reflector = new Reflector();
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([UserRole.MENTOR]);

      const guard = new RolesGuard(reflector);
      const mockRequest = {
        user: {
          id: 1,
          email: 'mentor@example.com',
          name: 'Jordan Lee',
          role: UserRole.MENTOR,
        },
      } as unknown as RequestWithUser;

      const mockContext = {
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => mockRequest,
        }),
      } as unknown as ExecutionContext;

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('denies access (throws ForbiddenException) when user does not have matching role', () => {
      const reflector = new Reflector();
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([UserRole.MENTOR]);

      const guard = new RolesGuard(reflector);
      const mockRequest = {
        user: {
          id: 2,
          email: 'maya.patel@example.com',
          name: 'Maya Patel',
          role: UserRole.STUDENT,
        },
      } as unknown as RequestWithUser;

      const mockContext = {
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => mockRequest,
        }),
      } as unknown as ExecutionContext;

      expect(() => guard.canActivate(mockContext)).toThrow(
        'Access denied: insufficient permissions.',
      );
    });

    it('permits access when no roles are specified on route', () => {
      const reflector = new Reflector();
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);

      const guard = new RolesGuard(reflector);
      const mockRequest = {
        user: {
          id: 2,
          email: 'maya.patel@example.com',
          name: 'Maya Patel',
          role: UserRole.STUDENT,
        },
      } as unknown as RequestWithUser;

      const mockContext = {
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => mockRequest,
        }),
      } as unknown as ExecutionContext;

      expect(guard.canActivate(mockContext)).toBe(true);
    });
  });
});
