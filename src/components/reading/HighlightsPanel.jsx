import React, { useState, useMemo } from 'react';
import { Plus, X, Edit2, Trash2, ClipboardCopy, Quote } from 'lucide-react';
import useReadingStore from '../../store/useReadingStore';
import ConfirmPopover from '../layout/ConfirmPopover';
import EmptyState from '../layout/EmptyState';

const HighlightForm = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState(
    initialData || { text: '', page: '', note: '' }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.text.trim()) {
      onSave(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
      <textarea
        value={formData.text}
        onChange={(e) => setFormData(prev => ({ ...prev, text: e.target.value }))}
        placeholder="Highlight text..."
        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm"
        rows="3"
        required
        autoFocus
      />
      <div className="flex gap-2">
        <input
          type="number"
          min="0"
          value={formData.page}
          onChange={(e) => setFormData(prev => ({ ...prev, page: e.target.value }))}
          placeholder="Page number"
          className="w-32 px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500"
        />
        <input
          type="text"
          value={formData.note}
          onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
          placeholder="Your note on this highlight"
          className="flex-1 px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!formData.text.trim()}
          className="px-4 py-1.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Save
        </button>
      </div>
    </form>
  );
};

const HighlightsPanel = ({ item }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingHighlightId, setEditingHighlightId] = useState(null);
  const [sortBy, setSortBy] = useState('page'); // 'page' or 'date'
  const [groupByPage, setGroupByPage] = useState(true);

  const { addHighlight, deleteHighlight, updateHighlight } = useReadingStore();

  const handleAddHighlight = (data) => {
    addHighlight(item.id, {
      ...data,
      page: data.page ? parseInt(data.page, 10) : null
    });
    setIsAdding(false);
  };

  const handleUpdateHighlight = (id, data) => {
    updateHighlight(item.id, id, {
      ...data,
      page: data.page ? parseInt(data.page, 10) : null
    });
    setEditingHighlightId(null);
  };

  const handleDeleteHighlight = (id) => {
    deleteHighlight(item.id, id);
  };

  const sortedHighlights = useMemo(() => {
    const highlights = item.highlights || [];
    return [...highlights].sort((a, b) => {
      if (sortBy === 'page') {
        const pageA = a.page !== null ? a.page : Infinity;
        const pageB = b.page !== null ? b.page : Infinity;
        if (pageA !== pageB) {
          return pageA - pageB;
        }
      }
      return new Date(b.createdAt) - new Date(a.createdAt); // newest first if same page
    });
  }, [item.highlights, sortBy]);

  const groupedHighlights = useMemo(() => {
    if (!groupByPage || sortBy !== 'page') {
      return { "All Highlights": sortedHighlights };
    }
    const groups = {};
    sortedHighlights.forEach(h => {
      const key = h.page !== null ? `Page ${h.page}` : 'No Page';
      if (!groups[key]) groups[key] = [];
      groups[key].push(h);
    });
    return groups;
  }, [sortedHighlights, groupByPage, sortBy]);

  const handleExport = () => {
    const highlights = item.highlights || [];
    if (highlights.length === 0) return;

    let markdown = `## Highlights — ${item.title}\n\n`;
    
    // Always sort by page for export formatting logically
    const forExport = [...highlights].sort((a, b) => {
      const pageA = a.page !== null ? a.page : Infinity;
      const pageB = b.page !== null ? b.page : Infinity;
      if (pageA !== pageB) return pageA - pageB;
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

    let currentPage = null;

    forExport.forEach((h) => {
      const pageKey = h.page !== null ? `Page ${h.page}` : 'No Page';
      if (currentPage !== pageKey) {
        markdown += `### ${pageKey}\n\n`;
        currentPage = pageKey;
      }
      markdown += `> ${h.text}\n`;
      if (h.note) {
        markdown += `*Note: ${h.note}*\n`;
      }
      markdown += '\n';
    });

    navigator.clipboard.writeText(markdown).then(() => {
      alert("Highlights copied to clipboard as Markdown!");
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex gap-3">
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 flex items-center justify-center gap-2 text-sm font-medium transition-colors"
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isAdding ? 'Cancel' : 'Add Highlight'}
          </button>
          
          {(item.highlights?.length > 0) && (
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 flex items-center justify-center gap-2 text-sm font-medium transition-colors"
              title="Export as Markdown"
            >
              <ClipboardCopy className="w-4 h-4" />
              Export
            </button>
          )}
        </div>

        {(item.highlights?.length > 0) && (
          <div className="flex items-center gap-4 text-sm bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <label className="text-slate-600 dark:text-slate-400">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-medium text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="page">Page</option>
                <option value="date">Date Added</option>
              </select>
            </div>
            {sortBy === 'page' && (
              <label className="flex items-center gap-2 cursor-pointer border-l border-slate-300 dark:border-slate-600 pl-4">
                <input
                  type="checkbox"
                  checked={groupByPage}
                  onChange={(e) => setGroupByPage(e.target.checked)}
                  className="rounded text-violet-600 focus:ring-violet-500"
                />
                <span className="text-slate-700 dark:text-slate-300">Group by page</span>
              </label>
            )}
          </div>
        )}
      </div>

      {/* Add Form */}
      {isAdding && (
        <HighlightForm
          onSave={handleAddHighlight}
          onCancel={() => setIsAdding(false)}
        />
      )}

      {/* Highlights List */}
      <div className="space-y-8">
        {(!item.highlights || item.highlights.length === 0) && !isAdding ? (
          <EmptyState
            icon={Quote}
            title="No highlights yet"
            description="Capture important passages and page references to review later."
            actionLabel="Add Highlight"
            onAction={() => setIsAdding(true)}
          />
        ) : (
          Object.entries(groupedHighlights).map(([groupName, highlights]) => (
            <div key={groupName} className="space-y-4">
              {groupByPage && sortBy === 'page' && (
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-lg sticky top-0 bg-white dark:bg-slate-800 py-2 z-10 opacity-90">
                  {groupName}
                </h3>
              )}
              <div className="space-y-4">
                {highlights.map((highlight) => (
                  <div key={highlight.id} className="group relative">
                    {editingHighlightId === highlight.id ? (
                      <HighlightForm
                        initialData={highlight}
                        onSave={(data) => handleUpdateHighlight(highlight.id, data)}
                        onCancel={() => setEditingHighlightId(null)}
                      />
                    ) : (
                      <div className="p-5 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 border-l-[3px] border-l-violet-400 hover:shadow-md transition-shadow">
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                          <button
                            onClick={() => setEditingHighlightId(highlight.id)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded shadow-sm border border-slate-200 dark:border-slate-700"
                            title="Edit Highlight"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <ConfirmPopover 
                            position="top"
                            onConfirm={() => handleDeleteHighlight(highlight.id)}
                            message="Are you sure you want to delete this highlight?"
                          >
                            <button
                              className="p-1.5 text-slate-400 hover:text-red-600 bg-white dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 rounded shadow-sm border border-slate-200 dark:border-slate-700 transition-colors"
                              title="Delete Highlight"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </ConfirmPopover>
                        </div>

                        <div className="pr-16">
                          <p className="text-lg font-serif text-slate-800 dark:text-slate-200 leading-relaxed italic mb-3">
                            "{highlight.text}"
                          </p>
                          
                          {highlight.note && (
                            <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg mb-3">
                              {highlight.note}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-3">
                            {highlight.page !== null && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs font-medium border border-violet-100 dark:border-violet-800">
                                p. {highlight.page}
                              </span>
                            )}
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              Added {new Date(highlight.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HighlightsPanel;