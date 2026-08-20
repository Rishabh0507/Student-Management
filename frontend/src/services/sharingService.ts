import type { DocumentShare, ShareDocumentInput } from '../types/document';
import { apiRequest } from './apiClient';

export function getDocumentShares(documentId: string) {
  return apiRequest<DocumentShare[]>({
    url: `/documents/${documentId}/shares`,
  });
}

export function shareDocument(documentId: string, data: ShareDocumentInput) {
  return apiRequest<DocumentShare>({
    method: 'POST',
    url: `/documents/${documentId}/share`,
    data,
  });
}

export function removeDocumentShare(documentId: string, userId: string) {
  return apiRequest<{ deleted: boolean }>({
    method: 'DELETE',
    url: `/documents/${documentId}/share/${userId}`,
  });
}
