import { FilePlus2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createDocument, importDocument, listDocuments, listSharedWithMe } from '../services/documentsService';
import type { DocumentSummary, SharedDocumentSummary } from '../types/document';
import { getErrorMessage } from '../utils/errorMessage';

export function DashboardPage() {
  const navigate = useNavigate();
  const [ownedDocuments, setOwnedDocuments] = useState<DocumentSummary[]>([]);
  const [sharedDocuments, setSharedDocuments] = useState<SharedDocumentSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDocuments() {
      setIsLoading(true);
      setError(null);

      try {
        const [documentsResponse, sharedResponse] = await Promise.all([
          listDocuments(),
          listSharedWithMe(),
        ]);

        if (!isMounted) {
          return;
        }

        setOwnedDocuments(documentsResponse.owned);
        setSharedDocuments(sharedResponse);
      } catch (loadError) {
        if (isMounted) {
          setError(getErrorMessage(loadError, 'Unable to load documents.'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadDocuments();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleCreateDocument() {
    setIsCreating(true);
    setError(null);

    try {
      const document = await createDocument();
      void navigate(`/documents/${document.id}`);
    } catch (createError) {
      setError(getErrorMessage(createError, 'Unable to create document.'));
      setIsCreating(false);
    }
  }

  return (
    <section className="dashboard-panel" aria-labelledby="dashboard-title">
      <div className="page-heading">
        <div>
          <p className="app-kicker">Dashboard</p>
          <h2 id="dashboard-title">Document Dashboard</h2>
        </div>
        <div className="page-heading-actions">
          <input
            ref={importInputRef}
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            hidden
            onChange={(event) => {
              void handleImportFile(event);
            }}
          />
          <button
            className="secondary-button action-button"
            type="button"
            disabled={isImporting}
            onClick={() => importInputRef.current?.click()}
          >
            <Upload size={18} />
            {isImporting ? 'Importing...' : 'Import File'}
          </button>
          <button
            className="primary-button action-button"
            type="button"
            onClick={() => {
              void handleCreateDocument();
            }}
            disabled={isCreating}
          >
            <FilePlus2 size={18} />
            {isCreating ? 'Creating...' : 'New Document'}
          </button>
        </div>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      {isLoading ? (
        <p className="state-message">Loading documents...</p>
      ) : (
        <div className="document-sections">
          <DocumentSection
            title="My Documents"
            emptyMessage="No documents yet."
            documents={ownedDocuments}
            onOpen={(documentId) => {
              void navigate(`/documents/${documentId}`);
            }}
          />
          <SharedDocumentSection
            documents={sharedDocuments}
            onOpen={(documentId) => {
              void navigate(`/documents/${documentId}`);
            }}
          />
        </div>
      )}
    </section>
  );
}

type DocumentSectionProps = {
  title: string;
  emptyMessage: string;
  documents: DocumentSummary[];
  onOpen: (documentId: string) => void;
};

function DocumentSection({ title, emptyMessage, documents, onOpen }: DocumentSectionProps) {
  return (
    <section className="document-section" aria-labelledby={`${title}-title`}>
      <h3 id={`${title}-title`}>{title}</h3>
      {documents.length === 0 ? (
        <p className="empty-state">{emptyMessage}</p>
      ) : (
        <div className="document-list">
          {documents.map((document) => (
            <button
              className="document-row"
              type="button"
              key={document.id}
              onClick={() => onOpen(document.id)}
            >
              <span>
                <strong>{document.title}</strong>
                <small>Updated {formatDate(document.updatedAt)}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

type SharedDocumentSectionProps = {
  documents: SharedDocumentSummary[];
  onOpen: (documentId: string) => void;
};

function SharedDocumentSection({ documents, onOpen }: SharedDocumentSectionProps) {
  return (
    <section className="document-section" aria-labelledby="shared-documents-title">
      <h3 id="shared-documents-title">Shared With Me</h3>
      {documents.length === 0 ? (
        <p className="empty-state">No shared documents yet.</p>
      ) : (
        <div className="document-list">
          {documents.map((document) => (
            <button
              className="document-row"
              type="button"
              key={document.id}
              onClick={() => onOpen(document.id)}
            >
              <span>
                <strong>{document.title}</strong>
                <small>
                  {document.permission} by {document.owner.name} · Updated{' '}
                  {formatDate(document.updatedAt)}
                </small>
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function isSupportedImportFile(file: File) {
  const lowerName = file.name.toLowerCase();
  return lowerName.endsWith('.txt') || lowerName.endsWith('.md');
}
