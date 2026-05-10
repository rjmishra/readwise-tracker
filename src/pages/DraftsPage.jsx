import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import TurndownService from 'turndown';
import { 
  FileText, 
  Trash2, 
  Copy, 
  ExternalLink,
  BookOpen,
  Filter
} from 'lucide-react';
import useReadingStore from '../store/useReadingStore';
import { toast } from '../store/useToastStore';
import EmptyState from '../components/layout/EmptyState';
import SkeletonCard from '../components/layout/SkeletonCard';
import ConfirmPopover from '../components/layout/ConfirmPopover';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced'
});

const extractPlainText = (htmlContent) => {
  if (!htmlContent) return '';
  const doc = new DOMParser().parseFromString(htmlContent, 'text/html');
  return doc.body.textContent || '';
};

const DraftsPage = () => {
  const { items, saveDraft, _hasHydrated } = useReadingStore();
  const navigate = useNavigate();

  const [minWords, setMinWords] = useState(0);
  const [sortBy, setSortBy] = useState('updatedAt'); // 'updatedAt' | 'wordCount' | 'title'
  


  // Filter items that have an actual draft
  const itemsWithDrafts = useMemo(() => {
    return items.filter(item => 
      item.draft && 
      typeof item.draft.content === 'string' && 
      item.draft.content.trim().length > 0 &&
      (item.draft.wordCount || 0) >= minWords
    );
  }, [items, minWords]);

  const sortedDrafts = useMemo(() => {
    return [...itemsWithDrafts].sort((a, b) => {
      if (sortBy === 'updatedAt') {
        const dateA = new Date(a.draft.updatedAt || 0);
        const dateB = new Date(b.draft.updatedAt || 0);
        return dateB - dateA;
      } else if (sortBy === 'wordCount') {
        return (b.draft.wordCount || 0) - (a.draft.wordCount || 0);
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });
  }, [itemsWithDrafts, sortBy]);

  // Derived Stats (using all items that have drafts, ignoring the minWords filter for global stats? 
  // Let's use the unfiltered list of ALL drafts for the stats bar so it represents the true total.)
  const allDrafts = useMemo(() => {
    return items.filter(item => 
      item.draft && 
      typeof item.draft.content === 'string' && 
      item.draft.content.trim().length > 0
    );
  }, [items]);

  const totalDraftsCount = allDrafts.length;
  const totalWords = allDrafts.reduce((acc, curr) => acc + (curr.draft.wordCount || 0), 0);
  const avgLength = totalDraftsCount > 0 ? Math.round(totalWords / totalDraftsCount) : 0;

  const handleCopyMarkdown = (e, draftHtml) => {
    e.stopPropagation();
    try {
      const markdown = turndownService.turndown(draftHtml);
      navigator.clipboard.writeText(markdown);
      toast.success('Draft copied as Markdown!');
    } catch (err) {
      console.error('Failed to convert to Markdown', err);
      toast.error('Failed to convert Markdown.');
    }
  };

  const handleDeleteDraft = (item) => {
    saveDraft(item.id, '', 0);
    toast.success('Draft deleted.');
  };

  const handleOpenDraft = (id) => {
    navigate(`/item/${id}?tab=draft`);
  };

  const typeColors = {
    paper: 'bg-violet-500',
    article: 'bg-sky-500',
    book: 'bg-emerald-500'
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900/20 overflow-hidden relative">
      
      {/* Top Stats Bar */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-6 shrink-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-violet-100 dark:bg-violet-900/30 rounded-full">
              <FileText className="w-8 h-8 text-violet-600 dark:text-violet-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                Writing Desk
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Your thoughts and drafts across all reading materials.
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-6 md:gap-8">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {totalDraftsCount}
              </p>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Drafts</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {totalWords.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Words Written</p>
            </div>

            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {avgLength.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Avg Words / Draft</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            
            <div className="flex items-center gap-4 flex-1">
              <Filter className="w-5 h-5 text-slate-400 shrink-0" />
              <div className="flex-1 max-w-xs">
                <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                  <span>Min Words: {minWords}</span>
                  <span>5000+</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5000"
                  step="100"
                  value={minWords}
                  onChange={(e) => setMinWords(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-violet-600"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-violet-500 transition-shadow"
              >
                <option value="updatedAt">Last Updated</option>
                <option value="wordCount">Word Count</option>
                <option value="title">Item Title</option>
              </select>
            </div>
            
          </div>

          {/* Drafts Grid */}
          {!_hasHydrated ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : sortedDrafts.length === 0 ? (
            <EmptyState
              icon={FileText}
              title={allDrafts.length === 0 ? "No drafts yet" : "No drafts found"}
              description={allDrafts.length > 0 
                ? "None of your drafts meet the current filter criteria. Try adjusting the minimum word count."
                : "Start writing your thoughts on any item to see them appear here."}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedDrafts.map(item => {
                const plainText = extractPlainText(item.draft.content);
                const previewText = plainText.length > 120 ? plainText.substring(0, 120) + '...' : plainText;

                return (
                  <div 
                    key={item.id} 
                    className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all hover:border-violet-300 group"
                  >
                    <div className="p-5 flex-1 cursor-pointer" onClick={() => handleOpenDraft(item.id)}>
                      <div className="flex items-start justify-between mb-3">
                        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white rounded shadow-sm ${typeColors[item.type] || 'bg-slate-500'}`}>
                          {item.type}
                        </span>
                        {item.draft.updatedAt && (
                          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                            {formatDistanceToNow(new Date(item.draft.updatedAt), { addSuffix: true })}
                          </span>
                        )}
                      </div>
                      
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-4 line-clamp-2 leading-snug group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                        {item.title}
                      </h3>

                      <div className="mb-4">
                        <span className="font-serif text-4xl text-slate-800 dark:text-slate-200" style={{ fontFamily: 'Lora, serif' }}>
                          {item.draft.wordCount || 0}
                        </span>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2">words</span>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700/50">
                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 italic leading-relaxed">
                          "{previewText}"
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between bg-slate-50 dark:bg-slate-900/30 rounded-b-xl">
                      <button
                        onClick={(e) => handleCopyMarkdown(e, item.draft.content)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white rounded-md transition-colors shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-600"
                        title="Copy as Markdown"
                      >
                        <Copy className="w-4 h-4" />
                        <span className="hidden sm:inline">Copy MD</span>
                      </button>

                      <div className="flex gap-1">
                        <button
                          onClick={() => handleOpenDraft(item.id)}
                          className="p-1.5 text-slate-400 hover:bg-violet-100 dark:hover:bg-violet-900/30 hover:text-violet-600 dark:hover:text-violet-400 rounded-md transition-colors"
                          title="Open Draft"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        <ConfirmPopover 
                          position="top"
                          onConfirm={() => handleDeleteDraft(item)}
                          message={`Are you sure you want to delete the draft for "${item.title}"? This cannot be undone.`}
                        >
                          <button
                            className="p-1.5 text-slate-400 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 rounded-md transition-colors"
                            title="Delete Draft"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </ConfirmPopover>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default DraftsPage;
