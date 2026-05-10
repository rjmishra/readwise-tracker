import React, { useState, useRef } from 'react';
import { Plus, X, Trash2, Edit2, StickyNote } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import DOMPurify from 'dompurify';
import useReadingStore from '../../store/useReadingStore';
import NoteEditor from './NoteEditor';
import EmptyState from '../layout/EmptyState';
import ConfirmPopover from '../layout/ConfirmPopover';

const NotesList = ({ notes, onAdd, onDelete, onUpdate }) => {
  const [editingId, setEditingId] = useState(null);

  const sortedNotes = [...(notes || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );



  return (
    <div className="space-y-4">
      <button
        onClick={onAdd}
        className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Note
      </button>

      <div className="space-y-3">
        {sortedNotes.map((note, index) => (
          <div
            key={note.id}
            className="p-4 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 hover:ring-1 hover:ring-slate-300 dark:hover:ring-slate-500 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Note #{sortedNotes.length - index}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {formatDistanceToNow(new Date(note.createdAt), { addSuffix: true })}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setEditingId(note.id)}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-600 rounded text-slate-600 dark:text-slate-400"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <ConfirmPopover onConfirm={() => onDelete(note.id)} position="top">
                  <button
                    className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-600 dark:text-red-400 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </ConfirmPopover>
              </div>
            </div>

            {editingId === note.id ? (
              <NoteEditor
                note={note}
                onSave={(content) => {
                  onUpdate({ ...note, content, updatedAt: new Date().toISOString() });
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div className="prose prose-sm prose-slate dark:prose-invert max-w-none">
                <div
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(note.content)
                  }}
                  className="text-slate-900 dark:text-slate-100"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {sortedNotes.length === 0 && (
        <EmptyState
          icon={StickyNote}
          title="No notes for this item"
          description="Capture your thoughts, summaries, and key takeaways."
          actionLabel="Add first note"
          onAction={onAdd}
        />
      )}
    </div>
  );
};

const NotesPanel = ({ item }) => {
  const [showEditor, setShowEditor] = useState(false);
  const { updateItem } = useReadingStore();

  const handleAddNote = () => {
    setShowEditor(true);
  };

  const handleSaveNote = (content) => {
    if (content.trim()) {
      const note = {
        id: Math.random().toString(36).substr(2, 9),
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      updateItem({
        ...item,
        notes: [...(item.notes || []), note]
      });
      setShowEditor(false);
    }
  };

  const handleDeleteNote = (noteId) => {
    updateItem({
      ...item,
      notes: item.notes.filter(n => n.id !== noteId)
    });
  };

  const handleUpdateNote = (updatedNote) => {
    updateItem({
      ...item,
      notes: item.notes.map(n => (n.id === updatedNote.id ? updatedNote : n))
    });
  };

  return (
    <div className="p-6 space-y-6">
      {showEditor ? (
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">New Note</h3>
          <NoteEditor
            onSave={handleSaveNote}
            onCancel={() => setShowEditor(false)}
          />
        </div>
      ) : null}

      <NotesList
        notes={item.notes}
        onAdd={handleAddNote}
        onDelete={handleDeleteNote}
        onUpdate={handleUpdateNote}
      />
    </div>
  );
};

export default NotesPanel;