import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DocumentSharePermission } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export enum DocumentAccessRole {
  Owner = 'OWNER',
  Edit = 'EDIT',
  View = 'VIEW',
  None = 'NONE',
}

type DocumentAccess = {
  documentId: string;
  ownerId: string;
  role: DocumentAccessRole;
};

@Injectable()
export class DocumentAuthorizationService {
  constructor(private readonly prisma: PrismaService) {}

  async getAccess(documentId: string, userId: string): Promise<DocumentAccess | null> {
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
      select: {
        id: true,
        ownerId: true,
        shares: {
          where: { userId },
          select: { permission: true },
          take: 1,
        },
      },
    });

    if (!document) {
      return null;
    }

    if (document.ownerId === userId) {
      return {
        documentId: document.id,
        ownerId: document.ownerId,
        role: DocumentAccessRole.Owner,
      };
    }

    const share = document.shares[0];

    if (!share) {
      return {
        documentId: document.id,
        ownerId: document.ownerId,
        role: DocumentAccessRole.None,
      };
    }

    return {
      documentId: document.id,
      ownerId: document.ownerId,
      role:
        share.permission === DocumentSharePermission.EDIT
          ? DocumentAccessRole.Edit
          : DocumentAccessRole.View,
    };
  }

  async ensureCanRead(documentId: string, userId: string): Promise<DocumentAccessRole> {
    const access = await this.requireVisibleDocument(documentId, userId);
    return access.role;
  }

  async ensureCanUpdate(documentId: string, userId: string): Promise<DocumentAccessRole> {
    const access = await this.requireVisibleDocument(documentId, userId);

    if (access.role === DocumentAccessRole.View) {
      throw new ForbiddenException('You do not have permission to edit this document.');
    }

    return access.role;
  }

  async ensureCanDelete(documentId: string, userId: string): Promise<void> {
    const access = await this.requireVisibleDocument(documentId, userId);

    if (access.role !== DocumentAccessRole.Owner) {
      throw new ForbiddenException('Only the document owner can delete this document.');
    }
  }

  async ensureCanShare(documentId: string, userId: string): Promise<void> {
    const access = await this.requireVisibleDocument(documentId, userId);

    if (access.role !== DocumentAccessRole.Owner) {
      throw new ForbiddenException('Only the document owner can manage sharing.');
    }
  }

  private async requireVisibleDocument(
    documentId: string,
    userId: string,
  ): Promise<DocumentAccess> {
    const access = await this.getAccess(documentId, userId);

    if (!access || access.role === DocumentAccessRole.None) {
      throw new NotFoundException('Document not found.');
    }

    return access;
  }
}
