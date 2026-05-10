import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, StickyNote, Quote, Tag } from 'lucide-react';
import useReadingStore from '../store/useReadingStore';
import useDebounce from '../hooks/useDebounce';
import useFocusTrap from '../hooks/useFocusTrap';

const extractPlainText = (htmlContent) => {
  if (!htmlContent) return '';
  const doc = new DOMParser().parseFromString(htmlContent, 'text/html');
  return doc.body.textContent || '';
};

const getSnippet = (text, query, length = 80) => {
  if (!text || !query) return text.substring(0, length);
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const index = lowerText.indexOf(lowerQuery);
  
  if (index === -1) return text.substring(0, length);
  
  const start = Math.max(0, index - length / 2);
  const end = Math.min(text.length, index + query.length + length / 2);
  return (start > 0 ? '...' : '') + text.substring(start, end) + (end < text.length ? '...' : '');
};

const HighlightedText = ({ text, query }) => {
  if (!query.trim()) return <span>{text}</span>;

  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  
  return (
    <span>
      {parts.map((part, i) => 
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="bg-yellow-200 dark:bg-yellow-800 text-inherit rounded-sm px-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
};

const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 150);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const modalRef = useFocusTrap(isOpen);

  const { items, customTags } = useReadingStore();
  const navigate = useNavigate();

  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Global Keyboard Shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Autofocus when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  // Search Logic
  const results = useMemo(() => {
    if (!debouncedQuery.trim()) return [];

    const q = debouncedQuery.toLowerCase();
    
    const matchedItems = [];
    const matchedNotes = [];
    const matchedHighlights = [];
    const matchedTags = [];

    // Collect all unique tags globally
    const allTags = new Set([...(customTags || [])]);

    items.forEach(item => {
      // Tags aggregation
      (item.tags || []).forEach(t => allTags.add(t));

      // Items matching
      const titleMatch = item.title?.toLowerCase().includes(q);
      const authorMatch = item.authors?.some(a => a.toLowerCase().includes(q));
      if (titleMatch || authorMatch) {
        if (matchedItems.length < 5) {
          matchedItems.push({
            type: 'item',
            id: item.id,
            title: item.title,
            icon: BookOpen,
            action: () => navigate(`/item/${item.id}`)
          });
        }
      }

      // Notes matching
      (item.notes || []).forEach(note => {
        if (matchedNotes.length >= 3) return;
        const plainNote = extractPlainText(note.content);
        if (plainNote.toLowerCase().includes(q)) {
          matchedNotes.push({
            type: 'note',
            id: `note-${note.id}`,
            title: item.title,
            snippet: getSnippet(plainNote, q),
            icon: StickyNote,
            action: () => navigate(`/item/${item.id}?tab=notes`)
          });
        }
      });

      // Draft matching (treat as note for search simplicity)
      if (item.draft && typeof item.draft.content === 'string') {
        if (matchedNotes.length < 3) {
          const plainDraft = extractPlainText(item.draft.content);
          if (plainDraft.toLowerCase().includes(q)) {
            matchedNotes.push({
              type: 'note',
              id: `draft-${item.id}`,
              title: item.title + ' (Draft)',
              snippet: getSnippet(plainDraft, q),
              icon: StickyNote,
              action: () => navigate(`/item/${item.id}?tab=draft`)
            });
          }
        }
      }

      // Highlights matching
      (item.highlights || []).forEach(hl => {
        if (matchedHighlights.length >= 3) return;
        if (hl.text.toLowerCase().includes(q)) {
          matchedHighlights.push({
            type: 'highlight',
            id: `hl-${hl.id}`,
            title: item.title,
            snippet: getSnippet(hl.text, q),
            icon: Quote,
            action: () => navigate(`/item/${item.id}?tab=highlights`)
          });
        }
      });
    });

    // Process Tags
    Array.from(allTags).forEach(tag => {
      if (tag.toLowerCase().includes(q)) {
        matchedTags.push({
          type: 'tag',
          id: `tag-${tag}`,
          title: tag,
          icon: Tag,
          action: () => {
            // Ideally we'd set the selected tag in the Tags page, but routing to /tags is a start
            navigate('/tags');
          }
        });
      }
    });

    return [
      ...matchedItems,
      ...matchedNotes,
      ...matchedHighlights,
      ...matchedTags
    ];
  }, [debouncedQuery, items, customTags, navigate]);

  // Reset selection when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  // Keyboard Navigation inside Palette
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + Math.max(1, results.length)) % Math.max(1, results.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (results[selectedIndex]) {
          results[selectedIndex].action();
          setIsOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  // Scroll active item into view
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector('[data-selected="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-start justify-center pt-[20vh] px-4"
      onClick={() => setIsOpen(false)}
    >
      <div 
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        className="bg-white dark:bg-slate-800 w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[60vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items, notes, tags... (Cmd+K)"
            className="flex-1 bg-transparent px-4 py-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none text-lg"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-700 dark:text-slate-400 rounded">
            ESC
          </kbd>
        </div>

        {query.trim() && (
          <div className="flex-1 overflow-y-auto p-2" ref={listRef}>
            {results.length === 0 ? (
              <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                No results found for "{query}"
              </div>
            ) : (
              <div className="space-y-1">
                {results.map((result, index) => {
                  const Icon = result.icon;
                  const isSelected = index === selectedIndex;
                  return (
                    <button
                      key={result.id}
                      data-selected={isSelected}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => {
                        result.action();
                        setIsOpen(false);
                      }}
                      className={`w-full text-left px-3 py-3 rounded-xl flex gap-4 transition-colors ${
                        isSelected 
                          ? 'bg-violet-50 dark:bg-violet-900/30' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                      }`}
                    >
                      <div className={`mt-0.5 shrink-0 p-1.5 rounded-lg ${
                        isSelected 
                          ? 'bg-violet-100 dark:bg-violet-900/50 text-violet-600 dark:text-violet-400' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        {result.type === 'item' || result.type === 'tag' ? (
                          <div className={`text-sm font-medium truncate ${
                            isSelected ? 'text-violet-900 dark:text-violet-100' : 'text-slate-900 dark:text-slate-100'
                          }`}>
                            <HighlightedText text={result.title} query={debouncedQuery} />
                          </div>
                        ) : (
                          <>
                            <div className={`text-xs font-medium mb-1 truncate ${
                              isSelected ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500 dark:text-slate-400'
                            }`}>
                              {result.title}
                            </div>
                            <div className={`text-sm line-clamp-2 leading-relaxed ${
                              isSelected ? 'text-violet-900 dark:text-violet-100' : 'text-slate-700 dark:text-slate-300'
                            }`}>
                              <HighlightedText text={result.snippet} query={debouncedQuery} />
                            </div>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommandPalette;
