import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import { Save, Sparkles, ChevronDown, RefreshCw, Check, X } from 'lucide-react';
import useReadingStore from '../../store/useReadingStore';
import useAIAssist from '../../hooks/useAIAssist';
import { toast } from '../../store/useToastStore';

// --- Toolbar button ---
const ToolbarBtn = ({ onClick, active, title, children }) => (
  <button
    type="button"
    onMouseDown={(e) => { e.preventDefault(); onClick(); }}
    title={title}
    aria-label={title}
    aria-pressed={active}
    className={`px-2 py-1 text-xs rounded font-medium transition-colors ${
      active
        ? 'bg-slate-700 text-white'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
    }`}
  >
    {children}
  </button>
);

// --- AI Assist Dropdown ---
const AI_VARIANTS = [
  { id: 'summary', label: 'Generate Summary' },
  { id: 'discussion', label: 'Suggest Discussion Points' },
  { id: 'gaps', label: 'Identify Research Gaps' },
];

const AIAssistButton = ({ onSelect, isLoading }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(p => !p)}
        disabled={isLoading}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-60 text-xs font-semibold transition-colors"
      >
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        {isLoading ? 'Generating…' : 'AI Assist'}
        <ChevronDown className="w-3 h-3" aria-hidden="true" />
      </button>

      {open && !isLoading && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1 z-30 w-52 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl py-1 overflow-hidden"
        >
          {AI_VARIANTS.map(v => (
            <button
              key={v.id}
              role="menuitem"
              onClick={() => { onSelect(v.id); setOpen(false); }}
              className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
            >
              {v.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Shimmer loading placeholder ---
const ShimmerLoader = () => (
  <div className="space-y-3 p-4 animate-pulse" aria-busy="true" aria-label="Generating AI content">
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6" />
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
  </div>
);

// --- Main DraftPanel ---
const DraftPanel = ({ item }) => {
  const { updateItem } = useReadingStore();
  const { generate, isLoading: aiLoading } = useAIAssist();

  const [isSaving, setIsSaving] = useState(false);
  const [aiDraft, setAiDraft] = useState(null); // { text, variant }

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Write your notes and thoughts here…' }),
      CharacterCount,
    ],
    content: item.draft?.content || '',
    editorProps: {
      attributes: {
        class: 'prose prose-sm prose-slate dark:prose-invert max-w-none focus:outline-none min-h-[300px] px-1',
        'aria-label': 'Draft editor',
        'aria-multiline': 'true',
        role: 'textbox',
      },
    },
  });

  const wordCount = editor ? editor.storage.characterCount?.words() ?? 0 : 0;

  const handleSave = useCallback(async () => {
    if (!editor) return;
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 200));
    const content = editor.getHTML();
    const words = editor.storage.characterCount?.words() ?? 0;
    updateItem(item.id, {
      draft: { content, updatedAt: new Date().toISOString(), wordCount: words }
    });
    setIsSaving(false);
    toast.success('Draft saved');
  }, [editor, item.id, updateItem]);

  // Cmd/Ctrl+S inside editor
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        const el = document.activeElement;
        if (el && (el.classList.contains('ProseMirror') || el.closest('.ProseMirror'))) {
          e.preventDefault();
          handleSave();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSave]);

  const handleAIGenerate = async (variant) => {
    const notes = (item.notes || []).map(n => n.content || '');
    const highlights = item.highlights || [];
    const result = await generate(variant, item, notes, highlights);
    if (result) {
      setAiDraft({ text: result, variant });
    } else {
      toast.error('AI generation failed. Check your API key in Settings.');
    }
  };

  const handleAcceptAI = () => {
    if (!editor || !aiDraft) return;
    editor.commands.insertContent(`\n\n${aiDraft.text}`);
    setAiDraft(null);
    toast.success('AI suggestion inserted into draft');
  };

  const handleDiscardAI = () => setAiDraft(null);

  const handleRegenerateAI = () => {
    const v = aiDraft?.variant || 'summary';
    setAiDraft(null);
    handleAIGenerate(v);
  };

  if (!editor) return null;

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shrink-0 flex-wrap gap-y-2">
        {/* Format buttons */}
        <div className="flex items-center gap-1 flex-wrap">
          <ToolbarBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold (⌘B)">
            <strong>B</strong>
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic (⌘I)">
            <em>I</em>
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2">
            H2
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet list">
            •—
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered list">
            1.
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote">
            ❝
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Inline code">
            {'</>'}
          </ToolbarBtn>
        </div>

        {/* Right side: AI + Save */}
        <div className="flex items-center gap-2">
          <AIAssistButton onSelect={handleAIGenerate} isLoading={aiLoading} />
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            aria-label="Save draft (⌘S)"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-60 text-xs font-semibold transition-colors"
          >
            <Save className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} aria-hidden="true" />
            {isSaving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      {/* AI Loading shimmer */}
      {aiLoading && <ShimmerLoader />}

      {/* AI Result preview */}
      {aiDraft && !aiLoading && (
        <div className="mx-4 mt-4 border border-violet-300 dark:border-violet-700 rounded-xl overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-4 py-2 bg-violet-50 dark:bg-violet-900/20">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
              <span className="text-xs font-semibold text-violet-700 dark:text-violet-300">
                AI Suggestion — {AI_VARIANTS.find(v => v.id === aiDraft.variant)?.label}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleRegenerateAI}
                aria-label="Regenerate AI suggestion"
                className="p-1.5 text-violet-600 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-900/40 rounded-lg transition-colors"
                title="Regenerate"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                onClick={handleAcceptAI}
                aria-label="Accept AI suggestion and insert into draft"
                className="flex items-center gap-1 px-2 py-1 bg-violet-600 text-white rounded-lg text-xs font-semibold hover:bg-violet-700 transition-colors"
              >
                <Check className="w-3 h-3" aria-hidden="true" /> Accept
              </button>
              <button
                onClick={handleDiscardAI}
                aria-label="Discard AI suggestion"
                className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                title="Discard"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="p-4 max-h-56 overflow-y-auto bg-white dark:bg-slate-800">
            <pre className="whitespace-pre-wrap text-xs text-slate-700 dark:text-slate-300 font-mono leading-relaxed">
              {aiDraft.text}
            </pre>
          </div>
        </div>
      )}

      {/* Editor */}
      <div className="flex-1 overflow-y-auto p-4">
        <EditorContent editor={editor} />
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 shrink-0">
        <span>{wordCount} words</span>
        {item.draft?.updatedAt && (
          <span>Last saved {new Date(item.draft.updatedAt).toLocaleTimeString()}</span>
        )}
      </div>
    </div>
  );
};

export default DraftPanel;