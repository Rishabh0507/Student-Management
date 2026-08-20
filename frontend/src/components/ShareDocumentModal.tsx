import { useEffect, useState } from 'react';
import type { DocumentPermission, DocumentShare } from '../types/document';
import {
  getDocumentShares,
  removeDocumentShare,
  shareDocument,
} from '../services/sharingService';
import { getErrorMessage } from '../utils/errorMessage';

type ShareDocumentModalProps = {
  documentId: string;
  onClose: () => void;
};

export function ShareDocumentModal({ documentId, onClose }: ShareDocumentModalProps) {
  const [shares, setShares] = useState<DocumentShare[]>([]);
  const [userId, setUserId] = useState('');
  const [permission, setPermission] = useState<DocumentPermission>('VIEW');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadShares() {
      setIsLoading(true);
      setError(null);

      try {
        const loadedShares = await getDocumentShares(documentId);

        if (isMounted) {
          setShares(loadedShares);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(getErrorMessage(loadError, 'Unable to load shares.'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadShares();

    return () => {
      isMounted = false;
    };
  }, [documentId]);

  async function handleShare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUserId = userId.trim();

    if (!trimmedUserId) {
      setError('User ID is required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const createdShare = await shareDocument(documentId, {
        userId: trimmedUserId,
        permission,
      });

      setShares((currentShares) => [
        createdShare,
        ...currentShares.filter((share) => share.userId !== createdShare.userId),
      ]);
      setUserId('');
      setPermission('VIEW');
    } catch (shareError) {
      setError(getErrorMessage(shareError, 'Unable to share document.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRemoveShare(targetUserId: string) {
    setRemovingUserId(targetUserId);
    setError(null);

    try {
      await removeDocumentShare(documentId, targetUserId);
      setShares((currentShares) =>
        currentShares.filter((share) => share.userId !== targetUserId),
      );
    } catch (removeError) {
      setError(getErrorMessage(removeError, 'Unable to remove share.'));
    } finally {
      setRemovingUserId(null);
    }
  }

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
      >
        <div className="modal-header">
          <h3 id="share-modal-title">Share document</h3>
          <button className="text-button" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="share-form" onSubmit={(event) => void handleShare(event)}>
          <label htmlFor="share-user-id">
            User ID
            <input
              id="share-user-id"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              placeholder="Enter user UUID"
              disabled={isSubmitting}
            />
          </label>

          <label htmlFor="share-permission">
            Permission
            <select
              id="share-permission"
              value={permission}
              onChange={(event) => setPermission(event.target.value as DocumentPermission)}
              disabled={isSubmitting}
            >
              <option value="VIEW">View</option>
              <option value="EDIT">Edit</option>
            </select>
          </label>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sharing...' : 'Share'}
          </button>
        </form>

        {error ? <p className="form-error">{error}</p> : null}

        <section className="share-list-section" aria-labelledby="current-shares-title">
          <h4 id="current-shares-title">Shared with</h4>
          {isLoading ? (
            <p className="state-message">Loading shares...</p>
          ) : shares.length === 0 ? (
            <p className="empty-state">Not shared with anyone yet.</p>
          ) : (
            <ul className="share-list">
              {shares.map((share) => (
                <li className="share-row" key={share.id}>
                  <div>
                    <strong>{share.user.name}</strong>
                    <small>
                      {share.user.email} · {share.permission}
                    </small>
                  </div>
                  <button
                    className="text-button"
                    type="button"
                    disabled={removingUserId === share.userId}
                    onClick={() => {
                      void handleRemoveShare(share.userId);
                    }}
                  >
                    {removingUserId === share.userId ? 'Removing...' : 'Remove'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </div>
  );
}
