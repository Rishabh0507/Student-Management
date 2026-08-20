import { Test, type TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('returns a healthy status', () => {
    const response = controller.check();

    expect(response.status).toBe('ok');
    expect(response.timestamp).toEqual(expect.any(String));
    expect(response.uptime).toEqual(expect.any(Number));
    expect(response.environment).toBe('test');
  });
});
