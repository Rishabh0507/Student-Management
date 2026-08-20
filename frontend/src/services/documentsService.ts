import { apiRequest } from './apiClient';
import type {
  CreateDocumentInput,
  DocumentDetails,
  DocumentsListResponse,
  DocumentSummary,
  SharedDocumentSummary,
  UpdateDocumentInput,
} from '../types/document';

export function listDocuments() {
  return apiRequest<DocumentsListResponse>({
    url: '/documents',
  });
}

export function listSharedWithMe() {
  return apiRequest<SharedDocumentSummary[]>({
    url: '/documents/shared-with-me',
  });
}

export function createDocument(data: CreateDocumentInput = {}) {
  return apiRequest<DocumentSummary>({
    method: 'POST',
    url: '/documents',
    data,
  });
}

export function getDocument(documentId: string) {
  return apiRequest<DocumentDetails>({
    url: `/documents/${documentId}`,
  });
}

export function updateDocument(documentId: string, data: UpdateDocumentInput) {
  return apiRequest<DocumentSummary>({
    method: 'PATCH',
    url: `/documents/${documentId}`,
    data,
  });
}

export function importDocument(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  return apiRequest<DocumentSummary>({
    method: 'POST',
    url: '/documents/import',
    formData,
  });
}
