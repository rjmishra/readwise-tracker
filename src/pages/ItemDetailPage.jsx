import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { X, Star, Plus, Trash2, Edit2, ChevronLeft } from 'lucide-react';
import useReadingStore from '../store/useReadingStore';
import NotesPanel from '../components/reading/NotesPanel';
import HighlightsPanel from '../components/reading/HighlightsPanel';
import DraftPanel from '../components/reading/DraftPanel';
import ConfirmPopover from '../components/layout/ConfirmPopover';
import AddEditItemModal from '../components/reading/AddEditItemModal';

const ItemDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get('tab') || 'notes';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [tagInput, setTagInput] = useState('');
  const [editingTags, setEditingTags] = useState(false);
  const [currentPageInput, setCurrentPageInput] = useState('');
  const [totalPagesInput, setTotalPagesInput] = useState('');
  const [editingProgress, setEditingProgress] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const { items, updateItem, deleteItem } = useReadingStore();
  const item = items.find(i => i.id === id);

  useEffect(() => {
    if (item) {
      setCurrentPageInput(item.currentPage || 0);
      setTotalPagesInput(item.totalPages || 0);
    }
  }, [item]);

  useEffect(() => {
    let interval;
    if (timerRunning) {
      interval = setInterval(() => {
        setSessionTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  if (!item) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-slate-600 dark:text-slate-400 mb-4">Item not found</p>
          <button
            onClick={() => navigate('/library')}
            className="text-blue-600 hover:text-blue-700"
          >
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const typeColors = { paper: 'bg-blue-600', article: 'bg-purple-600', book: 'bg-amber-600' };
  const statusColors = { 'To Read': 'bg-slate-400', 'Reading': 'bg-blue-500', 'Read': 'bg-emerald-500', 'Archived': 'bg-slate-600' };
  const priorityColors = { Low: 'bg-slate-400', Medium: 'bg-yellow-500', High: 'bg-red-500' };

  // Find related items (same tags)
  const relatedItems = useMemo(() => {
    return items.filter(i => 
      i.id !== id && i.tags.some(tag => item.tags.includes(tag))
    ).slice(0, 5);
  }, [items, id, item.tags]);

  const handleUpdateProgress = () => {
    const newProgress = totalPagesInput > 0 ? Math.round((currentPageInput / totalPagesInput) * 100) : 0;
    updateItem({
      ...item,
      currentPage: parseInt(currentPageInput) || 0,
      totalPages: parseInt(totalPagesInput) || 0,
      progress: Math.min(100, newProgress)
    });
    setEditingProgress(false);
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!item.tags.includes(tagInput.trim())) {
        updateItem({
          ...item,
          tags: [...item.tags, tagInput.trim()]
        });
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    updateItem({
      ...item,
      tags: item.tags.filter(t => t !== tag)
    });
  };

  const handleSetRating = (rating) => {
    updateItem({ ...item, rating });
  };

  const handleMarkComplete = () => {
    updateItem({
      ...item,
      status: item.status === 'Read' ? 'Reading' : 'Read',
      progress: item.status === 'Read' ? item.progress : 100,
      dateCompleted: item.status === 'Read' ? null : new Date().toISOString()
    });
  };

  const handleLogSession = () => {
    setTimerRunning(false);
    // Could add session logging logic here
    setSessionTime(0);
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-800 md:flex-row md:overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center gap-2 p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-20">
        <button
          onClick={() => navigate('/library')}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="font-serif font-bold text-slate-900 dark:text-slate-100 flex-1 truncate tracking-tight">{item.title}</h1>
      </div>

      {/* Left Metadata Panel */}
      <div className="md:w-80 md:border-r border-slate-200 dark:border-slate-700 md:overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Type & Status */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <span className={`px-2 py-1 text-xs font-semibold text-white rounded ${typeColors[item.type]}`}>
                {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
              </span>
              <span className={`px-2 py-1 text-xs font-semibold text-white rounded ${statusColors[item.status]}`}>
                {item.status}
              </span>
            </div>
          </div>

          {/* Title & Authors */}
          <div className="hidden md:block space-y-2">
            <h1 className="font-serif text-3xl font-bold text-slate-900 dark:text-slate-100 leading-tight tracking-tight">
              {item.title}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
              {item.authors.join(', ')}
            </p>
          </div>

          {/* Source, Year, URL */}
          <div className="space-y-2 text-sm">
            {item.source && (
              <div>
                <span className="text-slate-600 dark:text-slate-400">Source:</span>
                <p className="font-medium text-slate-900 dark:text-slate-100">{item.source}</p>
              </div>
            )}
            {item.year && (
              <div>
                <span className="text-slate-600 dark:text-slate-400">Year:</span>
                <p className="font-medium text-slate-900 dark:text-slate-100">{item.year}</p>
              </div>
            )}
            {item.url && (
              <div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm"
                >
                  View Source →
                </a>
              </div>
            )}
          </div>

          {/* Priority */}
          {item.priority && (
            <div>
              <span className={`px-2 py-1 text-xs font-semibold text-white rounded ${priorityColors[item.priority]}`}>
                {item.priority} Priority
              </span>
            </div>
          )}

          {/* Tags */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tags</span>
              <button
                onClick={() => setEditingTags(!editingTags)}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-400"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              {item.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            {editingTags && (
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Add tag..."
                className="w-full px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            )}
          </div>

          {/* Progress Section */}
          <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-3 text-xs uppercase tracking-widest">Progress</h3>
              {editingProgress ? (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      value={currentPageInput}
                      onChange={(e) => setCurrentPageInput(e.target.value)}
                      placeholder="Current"
                      className="flex-1 px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 focus:ring-2 focus:ring-violet-500/20"
                    />
                    <span className="text-slate-400 dark:text-slate-600 py-1.5">/</span>
                    <input
                      type="number"
                      min="0"
                      value={totalPagesInput}
                      onChange={(e) => setTotalPagesInput(e.target.value)}
                      placeholder="Total"
                      className="flex-1 px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 focus:ring-2 focus:ring-violet-500/20"
                    />
                  </div>
                  <button
                    onClick={handleUpdateProgress}
                    className="w-full px-3 py-2 text-sm font-bold bg-violet-600 text-white rounded-xl hover:bg-violet-500 shadow-lg shadow-violet-500/20 transition-all"
                  >
                    Update Reading
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setEditingProgress(true)}
                  className="text-sm font-semibold text-violet-600 dark:text-violet-400 hover:opacity-80 transition-opacity"
                >
                  {item.currentPage} / {item.totalPages} pages read
                </button>
              )}
            </div>

            {/* Circular Progress Ring */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative inline-flex items-center justify-center">
                <svg width="120" height="120" className="transform -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray={`${(item.progress / 100) * 339.29} 339.29`}
                    strokeLinecap="round"
                    className="text-violet-600 dark:text-violet-500 transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(124,58,237,0.3)]"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{Math.round(item.progress)}%</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleMarkComplete}
              className={`w-full px-4 py-2.5 text-sm font-bold rounded-xl text-white transition-all shadow-lg ${
                item.status === 'Read'
                  ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20'
                  : 'bg-violet-600 hover:bg-violet-500 shadow-violet-500/20'
              }`}
            >
              {item.status === 'Read' ? 'Mark as Reading' : 'Mark as Complete'}
            </button>
          </div>

          {/* Dates */}
          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
            {item.dateAdded && (
              <p>Added: {new Date(item.dateAdded).toLocaleDateString()}</p>
            )}
            {item.dateStarted && (
              <p>Started: {new Date(item.dateStarted).toLocaleDateString()}</p>
            )}
            {item.dateCompleted && (
              <p>Completed: {new Date(item.dateCompleted).toLocaleDateString()}</p>
            )}
          </div>

          {/* Rating */}
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Rating</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => handleSetRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= (item.rating || 0)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-600">
            <button
              onClick={() => setEditModalOpen(true)}
              className="flex-1 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded hover:bg-slate-200 dark:hover:bg-slate-600 flex items-center justify-center gap-2"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
            <ConfirmPopover 
              position="top"
              className="flex-1"
              onConfirm={() => {
                deleteItem(id);
                navigate('/library');
              }}
              message="Delete this item? This cannot be undone."
            >
              <button
                className="w-full h-full px-3 py-2 text-sm font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded hover:bg-red-100 dark:hover:bg-red-900/40 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </ConfirmPopover>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:min-w-0">
        {/* Tab Bar */}
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 sticky top-0 z-10">
          <div className="flex px-4">
            {['notes', 'highlights', 'draft'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 md:px-8 py-4 font-bold text-xs uppercase tracking-widest transition-all border-b-2 ${
                  activeTab === tab
                    ? 'text-violet-600 dark:text-violet-400 border-violet-600 dark:border-violet-400'
                    : 'text-slate-400 dark:text-slate-500 border-transparent hover:text-slate-600 dark:hover:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'notes' && <NotesPanel item={item} />}
          {activeTab === 'highlights' && <HighlightsPanel item={item} />}
          {activeTab === 'draft' && <DraftPanel item={item} />}
        </div>
      </div>

      {/* Right Mini Panel */}
      <div className="hidden lg:flex lg:w-60 lg:border-l border-slate-200 dark:border-slate-700 lg:flex-col lg:overflow-y-auto">
        <div className="p-4 space-y-6">
          {/* Reading Session Timer */}
          <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Reading Session</h3>
            <div className="text-center">
              <p className="text-3xl font-mono font-bold text-slate-900 dark:text-slate-100">
                {formatTime(sessionTime)}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className={`flex-1 px-3 py-2 text-sm font-medium rounded text-white transition-colors ${
                  timerRunning
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {timerRunning ? 'Stop' : 'Start'}
              </button>
              <button
                onClick={handleLogSession}
                disabled={sessionTime === 0}
                className="flex-1 px-3 py-2 text-sm font-medium bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded hover:bg-slate-300 dark:hover:bg-slate-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Log
              </button>
            </div>
          </div>

          {/* Word Count */}
          {item.draft && (
            <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">DRAFT</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {item.draft.wordCount || 0}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">words</p>
            </div>
          )}

          {/* Related Items */}
          {relatedItems.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Related Items</h3>
              <div className="space-y-2">
                {relatedItems.map(relItem => (
                  <button
                    key={relItem.id}
                    onClick={() => navigate(`/item/${relItem.id}`)}
                    className="w-full text-left p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-100 line-clamp-2 hover:underline">
                      {relItem.title}
                    </p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {relItem.tags.slice(0, 2).map(tag => (
                        <span
                          key={tag}
                          className="text-xs px-1 rounded bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <AddEditItemModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        item={item}
        onSave={() => setEditModalOpen(false)}
      />
    </div>
  );
};

export default ItemDetailPage;