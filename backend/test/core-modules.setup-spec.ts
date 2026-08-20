import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { AppModule } from '../src/app.module';
import { DocumentsController } from '../src/documents/documents.controller';
import { DocumentsService } from '../src/documents/documents.service';
import { SharingController } from '../src/sharing/sharing.controller';
import { SharingService } from '../src/sharing/sharing.service';

describe('Core backend modules', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('wires authentication services and controller', () => {
    expect(app.get(AuthController)).toBeInstanceOf(AuthController);
    expect(app.get(AuthService)).toBeInstanceOf(AuthService);
  });

  it('wires document services, controller, and import handler', () => {
    const controller = app.get(DocumentsController);

    expect(controller).toBeInstanceOf(DocumentsController);
    expect(app.get(DocumentsService)).toBeInstanceOf(DocumentsService);
    expect(typeof controller.import).toBe('function');
  });

  it('wires sharing services and controller', () => {
    expect(app.get(SharingController)).toBeInstanceOf(SharingController);
    expect(app.get(SharingService)).toBeInstanceOf(SharingService);
  });
});
