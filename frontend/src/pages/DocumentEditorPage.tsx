import Underline from '@tiptap/extension-underline';
import type { Editor } from '@tiptap/core';
import { EditorContent, useEditor, type JSONContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Share2,
  Underline as UnderlineIcon,
} from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ShareDocumentModal } from '../components/ShareDocumentModal';
import { getDocument, updateDocument } from '../services/documentsService';
import type { DocumentAccessRole, DocumentContent, DocumentDetails } from '../types/document';
import { getErrorMessage } from '../utils/errorMessage';

const AUTOSAVE_DELAY_MS = 800;
const EMPTY_DOCUMENT: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
    },
  ],
};

type SaveStatus = 'saving' | 'saved' | 'failed';

export function DocumentEditorPage() {
  const navigate = useNavigate();
  const { documentId } = useParams<{ documentId: string }>();
  const [document, setDocument] = useState<DocumentDetails | null>(null);
  const [title, setTitle] = useState('');
  const [contentJson, setContentJson] = useState<JSONContent>(EMPTY_DOCUMENT);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const isApplyingLoadedContent = useRef(false);
  const latestSnapshot = useRef('');

  const canEdit = canEditDocument(document?.accessRole);
  const canManageSharing = document?.accessRole === 'OWNER';

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          heading: {
            levels: [1, 2],
          },
        }),
        Underline,
      ],
      content: EMPTY_DOCUMENT,
      editable: canEdit,
      onUpdate: ({ editor: activeEditor }) => {
        if (isApplyingLoadedContent.current) {
          return;
        }

        setContentJson(activeEditor.getJSON());
      },
    },
    [canEdit],
  );

  useEffect(() => {
    let isMounted = true;

    async function loadDocument() {
      if (!documentId) {
        setError('Document id is missing.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const loadedDocument = await getDocument(documentId);

        if (!isMounted) {
          return;
        }

        const loadedContent = toEditorContent(loadedDocument.content);

        setDocument(loadedDocument);
        setTitle(loadedDocument.title);
        setContentJson(loadedContent);
        setLastSavedSnapshot(createSnapshot(loadedDocument.title, loadedContent));
      } catch (loadError) {
        if (isMounted) {
          setError(getErrorMessage(loadError, 'Unable to load document.'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadDocument();

    return () => {
      isMounted = false;
    };
  }, [documentId]);

  useEffect(() => {
    if (isUsableEditor(editor)) {
      editor.setEditable(canEdit);
    }
  }, [canEdit, editor]);

  useEffect(() => {
    if (!document || !isUsableEditor(editor)) {
      return;
    }

    const nextContent = toEditorContent(document.content);
    const nextSnapshot = createSnapshot(document.title, nextContent);

    isApplyingLoadedContent.current = true;
    editor.chain().setContent(nextContent).run();
    isApplyingLoadedContent.current = false;

    setContentJson(nextContent);
    setLastSavedSnapshot(nextSnapshot);
    setSaveStatus('saved');
    setError(null);
  }, [document?.id, editor]);

  useEffect(() => {
    const currentSnapshot = createSnapshot(title, contentJson);
    latestSnapshot.current = currentSnapshot;

    if (!documentId || !document || !canEdit || isLoading || currentSnapshot === lastSavedSnapshot) {
      return;
    }

    setSaveStatus('saving');

    const timeoutId = window.setTimeout(() => {
      void saveDocument(currentSnapshot);
    }, AUTOSAVE_DELAY_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [canEdit, contentJson, document, documentId, isLoading, lastSavedSnapshot, title]);

  async function saveDocument(snapshot: string) {
    if (!documentId || !document) {
      return;
    }

    try {
      const trimmedTitle = title.trim();

      if (!trimmedTitle) {
        throw new Error('Title is required.');
      }

      const updatedDocument = await updateDocument(documentId, {
        title: trimmedTitle,
        content: contentJson,
      });

      setDocument((currentDocument) =>
        currentDocument
          ? {
              ...currentDocument,
              ...updatedDocument,
              content: contentJson,
            }
          : currentDocument,
      );
      setLastSavedSnapshot(snapshot);
      setSaveStatus(latestSnapshot.current === snapshot ? 'saved' : 'saving');
      setError(null);
    } catch (saveError) {
      setSaveStatus('failed');
      setError(getErrorMessage(saveError, 'Unable to save document.'));
    }
  }

  if (isLoading) {
    return <p className="state-message">Loading document...</p>;
  }

  if (error && !document) {
    return (
      <section className="editor-panel" aria-labelledby="editor-title">
        <button
          className="text-button"
          type="button"
          onClick={() => {
            void navigate('/dashboard');
          }}
        >
          Back to dashboard
        </button>
        <h2 id="editor-title">Document unavailable</h2>
        <p className="form-error">{error}</p>
      </section>
    );
  }

  if (!document) {
    return (
      <section className="editor-panel" aria-labelledby="editor-title">
        <h2 id="editor-title">Document unavailable</h2>
        <p className="empty-state">No document was found.</p>
      </section>
    );
  }

  return (
    <section className="editor-panel" aria-labelledby="editor-title">
      <div className="editor-toolbar">
        <Link className="text-link" to="/dashboard">
          Back to dashboard
        </Link>
        <div className="editor-toolbar-actions">
          {canManageSharing ? (
            <button
              className="secondary-button action-button"
              type="button"
              onClick={() => setIsShareModalOpen(true)}
            >
              <Share2 size={18} />
              Share
            </button>
          ) : null}
          <span className="permission-badge">{document.accessRole}</span>
        </div>
      </div>

      <label className="title-field" htmlFor="document-title">
        <span>Title</span>
        <input
          id="document-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={!canEdit}
          maxLength={255}
        />
      </label>

      <div className="rich-editor-panel">
        <EditorToolbar editor={editor} disabled={!canEdit} />
        <EditorContent editor={editor} className="rich-editor" />
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="editor-actions">
        {!canEdit ? <p className="state-message">Read-only</p> : <span />}
        <span className={`save-status save-status-${saveStatus}`}>{getSaveStatusText(saveStatus)}</span>
      </div>

      {isShareModalOpen && documentId ? (
        <ShareDocumentModal
          documentId={documentId}
          onClose={() => setIsShareModalOpen(false)}
        />
      ) : null}
    </section>
  );
}

type EditorToolbarProps = {
  editor: Editor | null;
  disabled: boolean;
};

function EditorToolbar({ editor, disabled }: EditorToolbarProps) {
  const isEditorReady = isUsableEditor(editor);

  return (
    <div className="editor-format-toolbar" aria-label="Formatting toolbar">
      <ToolbarButton
        label="Bold"
        disabled={disabled || !isEditorReady}
        active={Boolean(isEditorReady && editor.isActive('bold'))}
        onClick={() => editor?.chain().focus().toggleBold().run()}
      >
        <Bold size={18} />
      </ToolbarButton>
      <ToolbarButton
        label="Italic"
        disabled={disabled || !isEditorReady}
        active={Boolean(isEditorReady && editor.isActive('italic'))}
        onClick={() => editor?.chain().focus().toggleItalic().run()}
      >
        <Italic size={18} />
      </ToolbarButton>
      <ToolbarButton
        label="Underline"
        disabled={disabled || !isEditorReady}
        active={Boolean(isEditorReady && editor.isActive('underline'))}
        onClick={() => editor?.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon size={18} />
      </ToolbarButton>
      <ToolbarButton
        label="Heading 1"
        disabled={disabled || !isEditorReady}
        active={Boolean(isEditorReady && editor.isActive('heading', { level: 1 }))}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <Heading1 size={18} />
      </ToolbarButton>
      <ToolbarButton
        label="Heading 2"
        disabled={disabled || !isEditorReady}
        active={Boolean(isEditorReady && editor.isActive('heading', { level: 2 }))}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 size={18} />
      </ToolbarButton>
      <ToolbarButton
        label="Bullet list"
        disabled={disabled || !isEditorReady}
        active={Boolean(isEditorReady && editor.isActive('bulletList'))}
        onClick={() => editor?.chain().focus().toggleBulletList().run()}
      >
        <List size={18} />
      </ToolbarButton>
      <ToolbarButton
        label="Numbered list"
        disabled={disabled || !isEditorReady}
        active={Boolean(isEditorReady && editor.isActive('orderedList'))}
        onClick={() => editor?.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered size={18} />
      </ToolbarButton>
    </div>
  );
}

type ToolbarButtonProps = {
  active: boolean;
  disabled: boolean;
  label: string;
  children: ReactNode;
  onClick: () => void;
};

function ToolbarButton({ active, children, disabled, label, onClick }: ToolbarButtonProps) {
  return (
    <button
      className={`toolbar-button${active ? ' toolbar-button-active' : ''}`}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={label}
    >
      {children}
    </button>
  );
}

function canEditDocument(accessRole?: DocumentAccessRole) {
  return accessRole === 'OWNER' || accessRole === 'EDIT';
}

function isUsableEditor(editor: Editor | null): editor is Editor {
  return Boolean(editor && !editor.isDestroyed);
}

function getSaveStatusText(status: SaveStatus) {
  if (status === 'saving') {
    return 'Saving...';
  }

  if (status === 'failed') {
    return 'Save failed';
  }

  return 'Saved';
}

function toEditorContent(content: DocumentContent): JSONContent {
  if (typeof content === 'string') {
    return textToTipTapDocument(content);
  }

  if (isEditorJsonContent(content)) {
    return content;
  }

  return EMPTY_DOCUMENT;
}

function isEditorJsonContent(content: DocumentContent): content is JSONContent {
  return Boolean(
    content &&
      typeof content === 'object' &&
      !Array.isArray(content) &&
      'type' in content &&
      typeof content.type === 'string',
  );
}

function textToTipTapDocument(value: string): JSONContent {
  const paragraphs = value
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map<JSONContent>((block) => ({
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: block,
        },
      ],
    }));

  return {
    type: 'doc',
    content: paragraphs.length > 0 ? paragraphs : EMPTY_DOCUMENT.content,
  };
}

function createSnapshot(title: string, content: JSONContent) {
  return JSON.stringify({
    title: title.trim(),
    content,
  });
}
