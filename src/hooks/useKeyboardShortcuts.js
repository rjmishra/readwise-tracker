import { useEffect, useRef } from 'react';

const EDITING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

function isEditingText() {
  const el = document.activeElement;
  if (!el) return false;
  if (EDITING_TAGS.includes(el.tagName)) return true;
  if (el.isContentEditable) return true;
  return false;
}

/**
 * Register global keyboard shortcuts.
 * shortcuts: Array of { keys: string[], meta?: bool, ctrl?: bool, shift?: bool, handler: fn, allowInEditor?: bool }
 */
export default function useKeyboardShortcuts(shortcuts) {
  const pendingKeyRef = useRef(null);
  const pendingTimerRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const inEditor = isEditingText();

      // --- Two-key sequences (g then X) ---
      // Only fire when NOT in an editor, and only when pendingKey is set
      if (pendingKeyRef.current) {
        clearTimeout(pendingTimerRef.current);
        const seq = pendingKeyRef.current + '+' + e.key.toLowerCase();
        pendingKeyRef.current = null;

        const seqShortcut = shortcuts.find(s => s.sequence === seq);
        if (seqShortcut) {
          e.preventDefault();
          seqShortcut.handler();
        }
        return;
      }

      for (const shortcut of shortcuts) {
        // Sequence-starter shortcuts
        if (shortcut.sequenceStart) {
          if (!inEditor && e.key.toLowerCase() === shortcut.sequenceStart) {
            pendingKeyRef.current = shortcut.sequenceStart;
            pendingTimerRef.current = setTimeout(() => {
              pendingKeyRef.current = null;
            }, 1000);
            return;
          }
          continue;
        }

        // Skip regular shortcuts when in an editor (unless allowed)
        if (inEditor && !shortcut.allowInEditor) continue;

        const metaOk = shortcut.meta ? (e.metaKey || e.ctrlKey) : true;
        const ctrlOk = shortcut.ctrl ? e.ctrlKey : true;
        const shiftOk = shortcut.shift ? e.shiftKey : !(e.shiftKey && shortcut.shift === false);
        // if meta/ctrl required, make sure the other modifier flags match
        const noSpuriousMeta = shortcut.meta || shortcut.ctrl ? true : !(e.metaKey || e.ctrlKey);

        const keyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase()
          || e.key === shortcut.key;

        if (keyMatch && metaOk && ctrlOk && noSpuriousMeta) {
          e.preventDefault();
          shortcut.handler(e);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(pendingTimerRef.current);
    };
  }, [shortcuts]);
}
