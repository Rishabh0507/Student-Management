import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { HealthController } from '../src/health/health.controller';
import type { HealthResponse } from '../src/health/health.service';

describe('Health endpoint', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('wires the health endpoint controller', () => {
    const controller = app.get(HealthController);
    const health: HealthResponse = controller.check();

    expect(health.status).toBe('ok');
    expect(health.timestamp).toEqual(expect.any(String));
    expect(health.uptime).toEqual(expect.any(Number));
    expect(health.environment).toBe('test');
  });
});
