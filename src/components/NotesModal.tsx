import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface NoteItem {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface NotesModalProps {
  isOpen: boolean;
  notes: NoteItem[];
  activeId: number | null;
  pendingTitle: string;
  noteTitle: string;
  noteContent: string;
  isLoading: boolean;
  onPendingTitleChange: (value: string) => void;
  onCreateFromTitle: () => void;
  onSelectNote: (noteId: number) => void;
  onStartNew: () => void;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
}

const NotesModal: React.FC<NotesModalProps> = ({
  isOpen,
  notes,
  activeId,
  pendingTitle,
  noteTitle,
  noteContent,
  isLoading,
  onPendingTitleChange,
  onCreateFromTitle,
  onSelectNote,
  onStartNew,
  onTitleChange,
  onContentChange,
  onSave,
  onClose,
}) => {
  const pendingRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (activeId === null) {
      pendingRef.current?.focus();
    } else {
      contentRef.current?.focus();
    }
  }, [isOpen, activeId]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-surface w-full max-w-5xl h-[70vh] rounded-2xl shadow-2xl border border-white/5 overflow-hidden"
        >
          <div className="flex h-full">
            <aside className="w-64 border-r border-white/5 bg-background/60 p-4 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm uppercase tracking-wide text-subtext">Notes</span>
                <button
                  type="button"
                  className="text-xs px-2 py-1 rounded bg-surface/70 hover:bg-surface transition"
                  onClick={onStartNew}
                >
                  New
                </button>
              </div>
              <div className="flex-1 overflow-auto space-y-2">
                {isLoading ? (
                  <div className="text-sm text-subtext">Loading...</div>
                ) : notes.length === 0 ? (
                  <div className="text-sm text-subtext">No notes yet.</div>
                ) : (
                  notes.map((note) => (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => onSelectNote(note.id)}
                      className={`w-full text-left px-3 py-2 rounded transition ${
                        note.id === activeId ? 'bg-surface text-white' : 'hover:bg-surface/60 text-subtext'
                      }`}
                    >
                      <div className="text-sm font-semibold truncate">{note.title}</div>
                      <div className="text-xs opacity-60 truncate">
                        {new Date(note.updated_at).toLocaleString()}
                      </div>
                    </button>
                  ))
                )}
              </div>
              <button
                type="button"
                className="mt-4 text-xs px-3 py-2 rounded bg-surface/70 hover:bg-surface transition"
                onClick={onClose}
              >
                Close (Ctrl+N)
              </button>
            </aside>

            <section className="flex-1 p-6 flex flex-col gap-4">
              {activeId === null ? (
                <div className="mt-6">
                  <div className="text-sm text-subtext mb-2">Note title</div>
                  <input
                    ref={pendingRef}
                    value={pendingTitle}
                    onChange={(event) => onPendingTitleChange(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        onCreateFromTitle();
                      }
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-background/60 border border-white/10 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    placeholder="Type a title and press Enter"
                  />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <input
                      ref={titleRef}
                      value={noteTitle}
                      onChange={(event) => onTitleChange(event.target.value)}
                      className="flex-1 px-4 py-2 rounded-lg bg-background/60 border border-white/10 focus:outline-none focus:ring-2 focus:ring-primary/40"
                      placeholder="Note title"
                    />
                    <button
                      type="button"
                      className="px-4 py-2 rounded-lg bg-primary text-background font-semibold hover:bg-primary/90 transition"
                      onClick={onSave}
                    >
                      Save
                    </button>
                  </div>
                  <textarea
                    ref={contentRef}
                    value={noteContent}
                    onChange={(event) => onContentChange(event.target.value)}
                    className="flex-1 w-full resize-none px-4 py-3 rounded-xl bg-background/60 border border-white/10 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    placeholder="Write your note here..."
                  />
                </>
              )}
            </section>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default NotesModal;
