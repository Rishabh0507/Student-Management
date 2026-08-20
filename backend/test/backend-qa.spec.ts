import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, type TestingModule } from '@nestjs/testing';
import { DocumentSharePermission } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { AuthService } from '../src/auth/auth.service';
import { LoginDto } from '../src/auth/dto/login.dto';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard';
import { JwtStrategy } from '../src/auth/strategies/jwt.strategy';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DocumentsService, MAX_IMPORT_FILE_SIZE_BYTES } from '../src/documents/documents.service';
import { CreateDocumentDto } from '../src/documents/dto/create-document.dto';
import { DocumentIdParamDto } from '../src/documents/dto/document-id-param.dto';
import { UpdateDocumentDto } from '../src/documents/dto/update-document.dto';
import { PrismaService } from '../src/prisma/prisma.service';
import { DocumentShareParamDto } from '../src/sharing/dto/document-share-param.dto';
import { ShareDocumentDto } from '../src/sharing/dto/share-document.dto';
import { SharingService } from '../src/sharing/sharing.service';

type TestUser = {
  id: string;
  name: string;
  email: string;
};

type TestContext = {
  owner: TestUser;
  editUser: TestUser;
  viewUser: TestUser;
  unrelatedUser: TestUser;
  documentId: string;
};

const TEST_EMAIL_PREFIX = 'batch4-';
const TEST_PASSWORD = 'Batch4Password123!';

describe('Backend QA integration', () => {
  let app: INestApplication;
  let authService: AuthService;
  let documentsService: DocumentsService;
  let jwtAuthGuard: JwtAuthGuard;
  let jwtService: JwtService;
  let jwtStrategy: JwtStrategy;
  let prisma: PrismaService;
  let sharingService: SharingService;
  let validationPipe: ValidationPipe;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    authService = app.get(AuthService);
    documentsService = app.get(DocumentsService);
    jwtAuthGuard = app.get(JwtAuthGuard);
    jwtService = app.get(JwtService);
    jwtStrategy = app.get(JwtStrategy);
    prisma = app.get(PrismaService);
    sharingService = app.get(SharingService);
    validationPipe = new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    });
  });

  beforeEach(async () => {
    await cleanupTestUsers();
  });

  afterEach(async () => {
    await cleanupTestUsers();
  });

  afterAll(async () => {
    await cleanupTestUsers();
    await app.close();
  });

  describe('authentication', () => {
    it('logs in with valid credentials and returns a JWT without password hashes', async () => {
      const { owner } = await createUsers();

      const result = await authService.login(owner.email, TEST_PASSWORD);

      expect(result.accessToken).toEqual(expect.any(String));
      expect(result.user).toEqual({
        id: owner.id,
        email: owner.email,
        name: owner.name,
      });
      expect(result).not.toHaveProperty('passwordHash');
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('rejects login with an invalid password', async () => {
      const { owner } = await createUsers();

      await expect(authService.login(owner.email, 'wrong-password')).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('rejects login for a nonexistent user', async () => {
      await expect(
        authService.login(`${TEST_EMAIL_PREFIX}missing@example.com`, TEST_PASSWORD),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('rejects protected requests with a missing JWT', () => {
      expect(() => jwtAuthGuard.handleRequest(undefined, null)).toThrow(UnauthorizedException);
    });

    it('rejects protected requests with an invalid JWT', async () => {
      await expect(jwtService.verifyAsync('not-a-valid-token')).rejects.toThrow();
      await expect(
        jwtStrategy.validate({ sub: randomUUID(), email: 'missing@example.com' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(() => jwtAuthGuard.handleRequest(new Error('invalid token'), null)).toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('document authorization', () => {
    it('allows owner to read, update, delete, and share their document', async () => {
      const context = await createDocumentScenario();

      await expect(
        documentsService.findOne(context.documentId, context.owner.id),
      ).resolves.toMatchObject({
        id: context.documentId,
      });
      await expect(
        documentsService.update(context.documentId, context.owner.id, { title: 'Owner updated' }),
      ).resolves.toMatchObject({ title: 'Owner updated' });
      await expect(
        sharingService.shareDocument(context.documentId, context.owner.id, {
          userId: context.unrelatedUser.id,
          permission: DocumentSharePermission.VIEW,
        }),
      ).resolves.toMatchObject({ permission: DocumentSharePermission.VIEW });
      await expect(documentsService.remove(context.documentId, context.owner.id)).resolves.toEqual({
        deleted: true,
      });
    });

    it('allows EDIT users to read and update, but not delete or manage sharing', async () => {
      const context = await createDocumentScenario({ editShare: true });

      await expect(
        documentsService.findOne(context.documentId, context.editUser.id),
      ).resolves.toMatchObject({ id: context.documentId });
      await expect(
        documentsService.update(context.documentId, context.editUser.id, {
          title: 'Edited by collaborator',
        }),
      ).resolves.toMatchObject({ title: 'Edited by collaborator' });
      await expect(
        documentsService.remove(context.documentId, context.editUser.id),
      ).rejects.toBeInstanceOf(ForbiddenException);
      await expect(
        sharingService.getShares(context.documentId, context.editUser.id),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('allows VIEW users to read only', async () => {
      const context = await createDocumentScenario({ viewShare: true });

      await expect(
        documentsService.findOne(context.documentId, context.viewUser.id),
      ).resolves.toMatchObject({ id: context.documentId });
      await expect(
        documentsService.update(context.documentId, context.viewUser.id, {
          title: 'Should fail',
        }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      await expect(
        documentsService.remove(context.documentId, context.viewUser.id),
      ).rejects.toBeInstanceOf(ForbiddenException);
      await expect(
        sharingService.getShares(context.documentId, context.viewUser.id),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('blocks unrelated users from private documents', async () => {
      const context = await createDocumentScenario();

      await expect(
        documentsService.findOne(context.documentId, context.unrelatedUser.id),
      ).rejects.toBeInstanceOf(NotFoundException);
      await expect(
        documentsService.update(context.documentId, context.unrelatedUser.id, {
          title: 'Should fail',
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
      await expect(
        documentsService.remove(context.documentId, context.unrelatedUser.id),
      ).rejects.toBeInstanceOf(NotFoundException);
      await expect(
        sharingService.getShares(context.documentId, context.unrelatedUser.id),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('sharing', () => {
    it('stores VIEW and EDIT permissions correctly', async () => {
      const context = await createDocumentScenario();

      const viewShare = await sharingService.shareDocument(context.documentId, context.owner.id, {
        userId: context.viewUser.id,
        permission: DocumentSharePermission.VIEW,
      });
      const editShare = await sharingService.shareDocument(context.documentId, context.owner.id, {
        userId: context.editUser.id,
        permission: DocumentSharePermission.EDIT,
      });

      expect(viewShare.permission).toBe(DocumentSharePermission.VIEW);
      expect(editShare.permission).toBe(DocumentSharePermission.EDIT);
    });

    it('rejects duplicate shares', async () => {
      const context = await createDocumentScenario({ viewShare: true });

      await expect(
        sharingService.shareDocument(context.documentId, context.owner.id, {
          userId: context.viewUser.id,
          permission: DocumentSharePermission.VIEW,
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('rejects owner sharing a document with themselves', async () => {
      const context = await createDocumentScenario();

      await expect(
        sharingService.shareDocument(context.documentId, context.owner.id, {
          userId: context.owner.id,
          permission: DocumentSharePermission.VIEW,
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects sharing with a nonexistent user', async () => {
      const context = await createDocumentScenario();

      await expect(
        sharingService.shareDocument(context.documentId, context.owner.id, {
          userId: randomUUID(),
          permission: DocumentSharePermission.VIEW,
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('allows owner to remove a share and blocks non-owners from managing shares', async () => {
      const context = await createDocumentScenario({ viewShare: true });

      await expect(
        sharingService.removeShare(context.documentId, context.owner.id, context.viewUser.id),
      ).resolves.toEqual({ deleted: true });
      await expect(
        sharingService.removeShare(context.documentId, context.editUser.id, context.viewUser.id),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('document CRUD and persistence', () => {
    it('creates documents for the authenticated user and ignores spoofed ownerId', async () => {
      const { owner, unrelatedUser } = await createUsers();

      const document = await documentsService.create(owner.id, {
        title: 'Created document',
        content: { type: 'doc', content: [{ type: 'paragraph' }] },
        ownerId: unrelatedUser.id,
      } as CreateDocumentDto & { ownerId: string });

      expect(document.ownerId).toBe(owner.id);
      expect(document.ownerId).not.toBe(unrelatedUser.id);
      expect(document).not.toHaveProperty('passwordHash');
      expect(document.owner).not.toHaveProperty('passwordHash');
    });

    it('persists created documents in MySQL', async () => {
      const { owner } = await createUsers();

      const document = await documentsService.create(owner.id, {
        title: 'Persistent document',
        content: { type: 'doc', content: [{ text: 'hello' }] },
      });
      const persisted = await prisma.document.findUniqueOrThrow({
        where: { id: document.id },
      });

      expect(persisted.ownerId).toBe(owner.id);
      expect(persisted.title).toBe('Persistent document');
      expect(persisted.content).toEqual({ type: 'doc', content: [{ text: 'hello' }] });
    });

    it('blocks users from updating another private document', async () => {
      const context = await createDocumentScenario();

      await expect(
        documentsService.update(context.documentId, context.unrelatedUser.id, {
          title: 'Nope',
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('allows owner delete and blocks shared users from deleting', async () => {
      const context = await createDocumentScenario({ editShare: true });

      await expect(
        documentsService.remove(context.documentId, context.editUser.id),
      ).rejects.toBeInstanceOf(ForbiddenException);
      await expect(documentsService.remove(context.documentId, context.owner.id)).resolves.toEqual({
        deleted: true,
      });
    });
  });

  describe('file import', () => {
    it('imports .txt files and stores content with filename-derived title', async () => {
      const { owner } = await createUsers();
      const imported = await documentsService.importTextDocument(
        owner.id,
        createMulterFile('meeting-notes.txt', 'text/plain', 'Plain text content'),
      );

      expect(imported.title).toBe('meeting-notes');
      expect(imported.content).toBe('Plain text content');
      expect(imported.ownerId).toBe(owner.id);
    });

    it('imports .md files and stores markdown content', async () => {
      const { owner } = await createUsers();
      const imported = await documentsService.importTextDocument(
        owner.id,
        createMulterFile('draft.md', 'text/markdown', '# Draft\n\nMarkdown body'),
      );

      expect(imported.title).toBe('draft');
      expect(imported.content).toBe('# Draft\n\nMarkdown body');
    });

    it('rejects unsupported file extensions and oversized files', async () => {
      const { owner } = await createUsers();

      await expect(
        documentsService.importTextDocument(
          owner.id,
          createMulterFile('image.png', 'image/png', 'not supported'),
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
      await expect(
        documentsService.importTextDocument(
          owner.id,
          createMulterFile('huge.txt', 'text/plain', 'x', MAX_IMPORT_FILE_SIZE_BYTES + 1),
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('validation', () => {
    it('rejects invalid login input', async () => {
      await expect(validateDto(LoginDto, { email: 'invalid', password: '' })).rejects.toThrow();
    });

    it('rejects blank titles, invalid ids, invalid permissions, and missing share fields', async () => {
      await expect(validateDto(CreateDocumentDto, { title: '   ' })).rejects.toThrow();
      await expect(
        validateDto(CreateDocumentDto, { title: 'Valid', ownerId: randomUUID() }),
      ).rejects.toThrow();
      await expect(validateDto(UpdateDocumentDto, { title: '' })).rejects.toThrow();
      await expect(validateDto(DocumentIdParamDto, { id: 'not-a-uuid' })).rejects.toThrow();
      await expect(
        validateDto(DocumentShareParamDto, { id: randomUUID(), userId: 'not-a-uuid' }),
      ).rejects.toThrow();
      await expect(
        validateDto(ShareDocumentDto, { userId: randomUUID(), permission: 'ADMIN' }),
      ).rejects.toThrow();
      await expect(validateDto(ShareDocumentDto, { permission: 'VIEW' })).rejects.toThrow();
    });
  });

  describe('database reliability', () => {
    it('has exactly one seeded owner and collaborator after idempotent seed runs', async () => {
      const count = await prisma.user.count({
        where: {
          email: {
            in: ['owner@example.com', 'collaborator@example.com'],
          },
        },
      });

      expect(count).toBe(2);
    });

    it('enforces the DocumentShare duplicate constraint at the database layer', async () => {
      const context = await createDocumentScenario({ viewShare: true });

      await expect(
        prisma.documentShare.create({
          data: {
            documentId: context.documentId,
            userId: context.viewUser.id,
            permission: DocumentSharePermission.VIEW,
          },
        }),
      ).rejects.toMatchObject({ code: 'P2002' });
    });

    it('cascades document share deletion when a document is deleted', async () => {
      const context = await createDocumentScenario({ viewShare: true, editShare: true });

      await documentsService.remove(context.documentId, context.owner.id);

      const shareCount = await prisma.documentShare.count({
        where: { documentId: context.documentId },
      });

      expect(shareCount).toBe(0);
    });
  });

  async function createDocumentScenario(options?: {
    editShare?: boolean;
    viewShare?: boolean;
  }): Promise<TestContext> {
    const users = await createUsers();
    const document = await documentsService.create(users.owner.id, {
      title: 'Scenario document',
      content: { type: 'doc', content: [] },
    });

    if (options?.editShare) {
      await sharingService.shareDocument(document.id, users.owner.id, {
        userId: users.editUser.id,
        permission: DocumentSharePermission.EDIT,
      });
    }

    if (options?.viewShare) {
      await sharingService.shareDocument(document.id, users.owner.id, {
        userId: users.viewUser.id,
        permission: DocumentSharePermission.VIEW,
      });
    }

    return {
      ...users,
      documentId: document.id,
    };
  }

  async function createUsers(): Promise<Omit<TestContext, 'documentId'>> {
    const suffix = randomUUID();
    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 4);

    const [owner, editUser, viewUser, unrelatedUser] = await Promise.all([
      createUser(
        `Owner ${suffix}`,
        `${TEST_EMAIL_PREFIX}owner-${suffix}@example.com`,
        passwordHash,
      ),
      createUser(`Edit ${suffix}`, `${TEST_EMAIL_PREFIX}edit-${suffix}@example.com`, passwordHash),
      createUser(`View ${suffix}`, `${TEST_EMAIL_PREFIX}view-${suffix}@example.com`, passwordHash),
      createUser(
        `Unrelated ${suffix}`,
        `${TEST_EMAIL_PREFIX}unrelated-${suffix}@example.com`,
        passwordHash,
      ),
    ]);

    return {
      owner,
      editUser,
      viewUser,
      unrelatedUser,
    };
  }

  async function createUser(name: string, email: string, passwordHash: string): Promise<TestUser> {
    return prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
  }

  async function cleanupTestUsers(): Promise<void> {
    await prisma.user.deleteMany({
      where: {
        email: {
          startsWith: TEST_EMAIL_PREFIX,
        },
      },
    });
  }

  async function validateDto<T extends object>(
    metatype: new () => T,
    value: Record<string, unknown>,
  ): Promise<unknown> {
    return validationPipe.transform(value, {
      type: 'body',
      metatype,
    });
  }
});

function createMulterFile(
  originalname: string,
  mimetype: string,
  content: string,
  size = Buffer.byteLength(content),
): Express.Multer.File {
  const buffer = Buffer.alloc(size, content);

  return {
    fieldname: 'file',
    originalname,
    encoding: '7bit',
    mimetype,
    size,
    buffer,
    destination: '',
    filename: originalname,
    path: '',
    stream: undefined as never,
  };
}
