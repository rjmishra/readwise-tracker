import React from 'react';
import useFocusTrap from '../../hooks/useFocusTrap';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const MOD = isMac ? '⌘' : 'Ctrl';

const shortcuts = [
  { category: 'Navigation', key: `${MOD}+K`, action: 'Open command palette' },
  { category: 'Navigation', key: `${MOD}+N`, action: 'Add new item' },
  { category: 'Navigation', key: 'G then L', action: 'Go to Library' },
  { category: 'Navigation', key: 'G then D', action: 'Go to Dashboard' },
  { category: 'Navigation', key: 'G then P', action: 'Go to In Progress' },
  { category: 'Navigation', key: 'G then S', action: 'Go to Settings' },
  { category: 'Editor', key: `${MOD}+S`, action: 'Save current draft / note' },
  { category: 'General', key: 'Escape', action: 'Close any open modal or palette' },
  { category: 'General', key: '?', action: 'Show this keyboard shortcuts reference' },
];

const Kbd = ({ children }) => (
  <kbd className="inline-flex items-center gap-0.5 px-2 py-1 text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded border border-slate-300 dark:border-slate-600 shadow-sm font-mono">
    {children}
  </kbd>
);

const ShortcutsModal = ({ isOpen, onClose }) => {
  const ref = useFocusTrap(isOpen);

  if (!isOpen) return null;

  const categories = [...new Set(shortcuts.map(s => s.category))];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-modal-title"
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-lg overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/40 rounded-lg flex items-center justify-center">
              <span className="text-lg">⌨️</span>
            </div>
            <h2 id="shortcuts-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close shortcuts modal"
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {categories.map(cat => (
            <div key={cat}>
              <h3 className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-3">
                {cat}
              </h3>
              <div className="space-y-2">
                {shortcuts.filter(s => s.category === cat).map((s, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-4 py-2 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <span className="text-sm text-slate-700 dark:text-slate-300">{s.action}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {s.key.split('+').map((part, j) => (
                        <span key={j} className="flex items-center gap-1">
                          {j > 0 && <span className="text-slate-400 text-xs">+</span>}
                          <Kbd>{part.trim()}</Kbd>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 rounded-b-2xl">
          <p className="text-xs text-slate-400 text-center">
            Press <Kbd>?</Kbd> anywhere (outside an input) to toggle this panel.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ShortcutsModal;
