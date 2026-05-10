import React, { useState, useCallback, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import CharacterCount from '@tiptap/extension-character-count';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Code,
  List,
  ListOrdered,
  Quote,
  Heading2,
  Heading3,
  Minus,
  RotateCcw,
  RotateCw,
  Check,
  X
} from 'lucide-react';

const NoteEditor = ({ note, onSave, onCancel }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);
  const debounceTimer = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      CharacterCount.configure({
        limit: 50000
      })
    ],
    content: note?.content || '',
    editorProps: {
      attributes: {
        class:
          'prose prose-sm prose-slate dark:prose-invert max-w-none focus:outline-none min-h-[180px] p-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-400'
      }
    }
  });

  if (!editor) {
    return null;
  }

  const handleAutoSave = useCallback(
    (content) => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      setIsSaving(true);
      debounceTimer.current = setTimeout(() => {
        // Auto-save logic would go here
        setSavedMessage(true);
        setIsSaving(false);
        setTimeout(() => setSavedMessage(false), 2000);
      }, 2000);
    },
    []
  );

  const handleSave = () => {
    const content = editor.getHTML();
    onSave(content);
  };

  const getCharacterCount = () => {
    return editor.storage.characterCount.characters();
  };

  const ToolbarButton = ({ icon: Icon, onClick, isActive, title, disabled = false }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
        isActive
          ? 'bg-violet-100 dark:bg-violet-900 text-violet-700 dark:text-violet-300'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );

  return (
    <div className="space-y-3 bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg border border-slate-200 dark:border-slate-600">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-600">
        <ToolbarButton
          icon={Bold}
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          title="Bold (Ctrl+B)"
        />
        <ToolbarButton
          icon={Italic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          title="Italic (Ctrl+I)"
        />
        <ToolbarButton
          icon={UnderlineIcon}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
          title="Underline (Ctrl+U)"
        />
        <ToolbarButton
          icon={Code}
          onClick={() => editor.chain().focus().toggleCode().run()}
          isActive={editor.isActive('code')}
          title="Inline Code"
        />

        <div className="w-px bg-slate-300 dark:bg-slate-600 mx-1" />

        <ToolbarButton
          icon={List}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          title="Bullet List"
        />
        <ToolbarButton
          icon={ListOrdered}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          title="Ordered List"
        />

        <div className="w-px bg-slate-300 dark:bg-slate-600 mx-1" />

        <ToolbarButton
          icon={Quote}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
          title="Block Quote"
        />

        <div className="w-px bg-slate-300 dark:bg-slate-600 mx-1" />

        <ToolbarButton
          icon={Heading2}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive('heading', { level: 2 })}
          title="Heading 2"
        />
        <ToolbarButton
          icon={Heading3}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive('heading', { level: 3 })}
          title="Heading 3"
        />

        <div className="w-px bg-slate-300 dark:bg-slate-600 mx-1" />

        <ToolbarButton
          icon={Minus}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Horizontal Rule"
        />

        <div className="w-px bg-slate-300 dark:bg-slate-600 mx-1" />

        <ToolbarButton
          icon={RotateCcw}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo"
        />
        <ToolbarButton
          icon={RotateCw}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo"
        />
      </div>

      {/* Editor */}
      <EditorContent editor={editor} />

      {/* Character Count & Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {getCharacterCount()} characters
          </p>
          {isSaving && (
            <p className="text-xs text-blue-600 dark:text-blue-400">Saving...</p>
          )}
          {savedMessage && !isSaving && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">Saved!</p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-600 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-2 text-sm font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors flex items-center gap-1"
          >
            <Check className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 italic">
        Write your thoughts, key takeaways, or questions...
      </p>
    </div>
  );
};

export default NoteEditor;