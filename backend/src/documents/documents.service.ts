import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { extname, parse } from 'node:path';
import { PrismaService } from '../prisma/prisma.service';
import { DocumentAuthorizationService } from './document-authorization.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';

const DEFAULT_DOCUMENT_TITLE = 'Untitled Document';
const MAX_IMPORT_FILE_SIZE_BYTES = 1024 * 1024;
const SUPPORTED_IMPORT_EXTENSIONS = new Set(['.txt', '.md']);
const SUPPORTED_IMPORT_MIME_TYPES = new Set([
  'text/plain',
  'text/markdown',
  'text/x-markdown',
  'application/octet-stream',
]);

export { MAX_IMPORT_FILE_SIZE_BYTES };

@Injectable()
export class DocumentsService {
  constructor(
    private readonly authorization: DocumentAuthorizationService,
    private readonly prisma: PrismaService,
  ) {}

  async create(ownerId: string, dto: CreateDocumentDto) {
    return this.prisma.document.create({
      data: {
        title: this.normalizeTitle(dto.title),
        content: this.normalizeContent(dto.content),
        ownerId,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAllForUser(userId: string) {
    const [owned, shared] = await Promise.all([
      this.prisma.document.findMany({
        where: { ownerId: userId },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.documentShare.findMany({
        where: {
          userId,
          document: {
            ownerId: {
              not: userId,
            },
          },
        },
        orderBy: {
          document: {
            updatedAt: 'desc',
          },
        },
        include: {
          document: {
            include: {
              owner: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      owned,
      shared: shared.map((share) => ({
        permission: share.permission,
        document: share.document,
      })),
    };
  }

  async findSharedWithUser(userId: string) {
    const shares = await this.prisma.documentShare.findMany({
      where: {
        userId,
        document: {
          ownerId: {
            not: userId,
          },
        },
      },
      orderBy: {
        document: {
          updatedAt: 'desc',
        },
      },
      include: {
        document: {
          select: {
            id: true,
            title: true,
            updatedAt: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return shares.map((share) => ({
      id: share.document.id,
      title: share.document.title,
      permission: share.permission,
      owner: share.document.owner,
      updatedAt: share.document.updatedAt,
    }));
  }

  async findOne(documentId: string, userId: string) {
    const accessRole = await this.authorization.ensureCanRead(documentId, userId);
    const document = await this.prisma.document.findUniqueOrThrow({
      where: { id: documentId },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return {
      ...document,
      accessRole,
    };
  }

  async update(documentId: string, userId: string, dto: UpdateDocumentDto) {
    await this.authorization.ensureCanUpdate(documentId, userId);

    const data: Prisma.DocumentUpdateInput = {};

    if (dto.title !== undefined) {
      data.title = this.normalizeTitle(dto.title);
    }

    if (dto.content !== undefined) {
      data.content = this.normalizeContent(dto.content);
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('At least one field must be provided.');
    }

    return this.prisma.document.update({
      where: { id: documentId },
      data,
    });
  }

  async remove(documentId: string, userId: string) {
    await this.authorization.ensureCanDelete(documentId, userId);
    await this.prisma.document.delete({
      where: { id: documentId },
    });

    return {
      deleted: true,
    };
  }

  async importTextDocument(ownerId: string, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('A .txt or .md file is required.');
    }

    const extension = extname(file.originalname).toLowerCase();

    if (!SUPPORTED_IMPORT_EXTENSIONS.has(extension)) {
      throw new BadRequestException('Only .txt and .md files are supported.');
    }

    if (file.mimetype && !SUPPORTED_IMPORT_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException('Unsupported file type.');
    }

    if (file.size > MAX_IMPORT_FILE_SIZE_BYTES) {
      throw new BadRequestException('Uploaded file is too large.');
    }

    const content = file.buffer.toString('utf8');
    const title = parse(file.originalname).name.trim() || DEFAULT_DOCUMENT_TITLE;

    return this.create(ownerId, {
      title,
      content,
    });
  }

  private normalizeTitle(title?: string): string {
    const normalizedTitle = title?.trim();
    return normalizedTitle || DEFAULT_DOCUMENT_TITLE;
  }

  private normalizeContent(content: unknown): Prisma.InputJsonValue {
    if (content === undefined) {
      return {
        type: 'doc',
        content: [],
      };
    }

    if (!this.isJsonValue(content)) {
      throw new BadRequestException('Document content must be valid JSON.');
    }

    return content;
  }

  private isJsonValue(value: unknown): value is Prisma.InputJsonValue {
    if (value === null) {
      return false;
    }

    if (typeof value === 'string' || typeof value === 'boolean') {
      return true;
    }

    if (typeof value === 'number') {
      return Number.isFinite(value);
    }

    if (Array.isArray(value)) {
      return value.every((item) => this.isJsonValue(item) || item === null);
    }

    if (typeof value === 'object') {
      return Object.values(value).every((item) => this.isJsonValue(item) || item === null);
    }

    return false;
  }
}
