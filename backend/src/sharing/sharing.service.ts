import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DocumentAuthorizationService } from '../documents/document-authorization.service';
import { PrismaService } from '../prisma/prisma.service';
import { ShareDocumentDto } from './dto/share-document.dto';

@Injectable()
export class SharingService {
  constructor(
    private readonly authorization: DocumentAuthorizationService,
    private readonly prisma: PrismaService,
  ) {}

  async shareDocument(documentId: string, ownerId: string, dto: ShareDocumentDto) {
    await this.authorization.ensureCanShare(documentId, ownerId);

    if (dto.userId === ownerId) {
      throw new BadRequestException('A document owner cannot share a document with themselves.');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: dto.userId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (!targetUser) {
      throw new NotFoundException('Target user not found.');
    }

    const existingShare = await this.prisma.documentShare.findUnique({
      where: {
        documentId_userId: {
          documentId,
          userId: dto.userId,
        },
      },
    });

    if (existingShare) {
      throw new ConflictException('This document is already shared with the selected user.');
    }

    try {
      return await this.prisma.documentShare.create({
        data: {
          documentId,
          userId: dto.userId,
          permission: dto.permission,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This document is already shared with the selected user.');
      }

      throw error;
    }
  }

  async getShares(documentId: string, ownerId: string) {
    await this.authorization.ensureCanShare(documentId, ownerId);

    return this.prisma.documentShare.findMany({
      where: { documentId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async removeShare(documentId: string, ownerId: string, userId: string) {
    await this.authorization.ensureCanShare(documentId, ownerId);

    const result = await this.prisma.documentShare.deleteMany({
      where: {
        documentId,
        userId,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Share not found.');
    }

    return {
      deleted: true,
    };
  }
}
