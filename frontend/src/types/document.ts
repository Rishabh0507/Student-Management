import type { User } from './auth';

export type DocumentPermission = 'VIEW' | 'EDIT';
export type DocumentAccessRole = 'OWNER' | 'EDIT' | 'VIEW' | 'NONE';

export type DocumentContent = unknown;

export type DocumentSummary = {
  id: string;
  title: string;
  content?: DocumentContent;
  ownerId?: string;
  createdAt?: string;
  updatedAt: string;
};

export type SharedDocumentSummary = {
  id: string;
  title: string;
  permission: DocumentPermission;
  owner: User;
  updatedAt: string;
};

export type DocumentDetails = DocumentSummary & {
  content: DocumentContent;
  owner: User;
  accessRole: DocumentAccessRole;
};

export type DocumentsListResponse = {
  owned: DocumentSummary[];
  shared: Array<{
    permission: DocumentPermission;
    document: DocumentSummary & {
      owner?: User;
    };
  }>;
};

export type CreateDocumentInput = {
  title?: string;
  content?: DocumentContent;
};

export type UpdateDocumentInput = {
  title?: string;
  content?: DocumentContent;
};

export type DocumentShare = {
  id: string;
  documentId: string;
  userId: string;
  permission: DocumentPermission;
  createdAt: string;
  user: User;
};

export type ShareDocumentInput = {
  userId: string;
  permission: DocumentPermission;
};
