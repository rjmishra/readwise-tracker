import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Star, Download, ChevronDown, ChevronUp, CheckCircle2, RotateCcw } from 'lucide-react';
import useReadingStore from '../store/useReadingStore';
import EmptyState from '../components/layout/EmptyState';
import SkeletonCard from '../components/layout/SkeletonCard';

const CompletedPage = () => {
  const { items, updateItem, _hasHydrated } = useReadingStore();
  const navigate = useNavigate();

  const [expandedId, setExpandedId] = useState(null);

  // Filters
  const [filterYear, setFilterYear] = useState('All');
  const [filterType, setFilterType] = useState('All');
  const [filterRating, setFilterRating] = useState('All');
  const [filterTag, setFilterTag] = useState('All');

  const completedItems = useMemo(() => {
    return items.filter(item => item.status === 'completed');
  }, [items]);

  // Derived Stats
  const totalCompleted = completedItems.length;

  const averageRating = useMemo(() => {
    const rated = completedItems.filter(i => i.rating != null);
    if (rated.length === 0) return 0;
    const sum = rated.reduce((acc, curr) => acc + curr.rating, 0);
    return (sum / rated.length).toFixed(1);
  }, [completedItems]);

  const topTags = useMemo(() => {
    const tagCounts = {};
    completedItems.forEach(item => {
      (item.tags || []).forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([tag]) => tag);
  }, [completedItems]);

  const totalDraftWords = useMemo(() => {
    return completedItems.reduce((acc, curr) => acc + (curr.draft?.wordCount || 0), 0);
  }, [completedItems]);

  // Unique filter options from completed items
  const years = ['All', ...new Set(completedItems.map(i => i.year).filter(Boolean))].sort((a, b) => b === 'All' ? -1 : b - a);
  const types = ['All', ...new Set(completedItems.map(i => i.type))];
  const allTags = ['All', ...new Set(completedItems.flatMap(i => i.tags || []))].sort();

  const filteredItems = useMemo(() => {
    return completedItems
      .filter(item => filterYear === 'All' || item.year?.toString() === filterYear?.toString())
      .filter(item => filterType === 'All' || item.type === filterType)
      .filter(item => filterRating === 'All' || item.rating?.toString() === filterRating?.toString())
      .filter(item => filterTag === 'All' || (item.tags || []).includes(filterTag))
      .sort((a, b) => new Date(b.dateCompleted || 0) - new Date(a.dateCompleted || 0));
  }, [completedItems, filterYear, filterType, filterRating, filterTag]);

  const handleExportCSV = () => {
    const headers = ['Title', 'Authors', 'Type', 'Year', 'Source', 'Rating', 'Date Completed', 'Tags', 'Notes Count'];
    
    const rows = filteredItems.map(item => [
      `"${(item.title || '').replace(/"/g, '""')}"`,
      `"${(item.authors || []).join(', ').replace(/"/g, '""')}"`,
      item.type || '',
      item.year || '',
      `"${(item.source || '').replace(/"/g, '""')}"`,
      item.rating || '',
      item.dateCompleted ? new Date(item.dateCompleted).toLocaleDateString() : '',
      `"${(item.tags || []).join(', ').replace(/"/g, '""')}"`,
      (item.notes || []).length
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `reading_list_completed_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReRead = (e, item) => {
    e.stopPropagation();
    if (window.confirm(`Move "${item.title}" back to In Progress?`)) {
      updateItem(item.id, {
        status: 'in-progress',
        currentPage: 0,
        progress: 0,
        dateCompleted: null
      });
    }
  };

  const handleRatingChange = (e, itemId, newRating) => {
    e.stopPropagation();
    updateItem(itemId, { rating: newRating });
  };

  const renderInteractiveStars = (item) => {
    const rating = item.rating || 0;
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={(e) => handleRatingChange(e, item.id, star)}
            className="p-0.5 hover:scale-110 transition-transform focus:outline-none"
          >
            <Star
              className={`w-4 h-4 ${
                star <= rating
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-slate-300 dark:text-slate-600'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900/20 overflow-hidden">
      
      {/* Summary Bar */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-6 shrink-0">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-full">
              <Trophy className="w-8 h-8 text-yellow-600 dark:text-yellow-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                You've completed {totalCompleted} items
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Great job! Here are your all-time stats.
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-6 md:gap-8">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center justify-center gap-1">
                {averageRating} <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              </p>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Avg Rating</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {totalDraftWords.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Words Drafted</p>
            </div>

            <div className="text-center hidden sm:block">
              <div className="flex justify-center gap-1 mb-1">
                {topTags.length > 0 ? topTags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded">
                    {tag}
                  </span>
                )) : (
                  <span className="text-sm text-slate-400">None</span>
                )}
              </div>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Top Tags</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-violet-500"
              >
                <option value="All">All Types</option>
                {types.filter(t => t !== 'All').map(t => <option key={t} value={t}>{t}</option>)}
              </select>

              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-violet-500"
              >
                <option value="All">All Years</option>
                {years.filter(y => y !== 'All').map(y => <option key={y} value={y}>{y}</option>)}
              </select>

              <select
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-violet-500"
              >
                <option value="All">All Ratings</option>
                {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{r} Stars</option>)}
              </select>

              <select
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value)}
                className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-violet-500"
              >
                <option value="All">All Tags</option>
                {allTags.filter(t => t !== 'All').map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <button
              onClick={handleExportCSV}
              disabled={filteredItems.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>

          {/* List */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
            {!_hasHydrated ? (
              <div className="p-4 space-y-4">
                {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : filteredItems.length === 0 ? (
              <EmptyState
                icon={Trophy}
                title={completedItems.length === 0 ? "No completed items yet" : "No items match your filter"}
                description={completedItems.length === 0 ? "When you finish an item, it will show up here." : "Try adjusting your search or filter criteria."}
                actionLabel={completedItems.length === 0 ? "Browse your library" : null}
                onAction={() => navigate('/library')}
              />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {filteredItems.map(item => {
                  const isExpanded = expandedId === item.id;
                  
                  return (
                    <div key={item.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      {/* Row Header */}
                      <div 
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="p-4 flex items-center gap-4 cursor-pointer"
                      >
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        
                        <div className="w-16 shrink-0">
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 rounded">
                            {item.type}
                          </span>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-sm text-slate-500 truncate">
                            {item.authors?.join(', ')}
                          </p>
                        </div>
                        
                        <div className="hidden sm:block shrink-0 px-4 border-l border-slate-200 dark:border-slate-700">
                          {renderInteractiveStars(item)}
                        </div>

                        <div className="hidden md:block shrink-0 text-right w-24 text-sm text-slate-500">
                          {item.dateCompleted ? new Date(item.dateCompleted).toLocaleDateString() : 'N/A'}
                        </div>

                        <button className="p-1 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300">
                          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                      </div>

                      {/* Expanded Content */}
                      {isExpanded && (
                        <div className="px-14 pb-5 pt-1 border-t border-slate-100 dark:border-slate-700/50 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                          <div className="flex gap-6 text-sm">
                            <div className="space-y-1">
                              <p className="text-slate-500">Notes</p>
                              <p className="font-semibold text-slate-900 dark:text-slate-100 text-lg">{(item.notes || []).length}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-slate-500">Highlights</p>
                              <p className="font-semibold text-slate-900 dark:text-slate-100 text-lg">{(item.highlights || []).length}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-slate-500">Draft Words</p>
                              <p className="font-semibold text-slate-900 dark:text-slate-100 text-lg">{item.draft?.wordCount || 0}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-3">
                            <button
                              onClick={() => navigate(`/item/${item.id}`)}
                              className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                            >
                              View Details
                            </button>
                            <button
                              onClick={(e) => handleReRead(e, item)}
                              className="px-4 py-2 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 rounded-lg text-sm font-medium hover:bg-violet-200 dark:hover:bg-violet-900/50 transition-colors flex items-center gap-2"
                            >
                              <RotateCcw className="w-4 h-4" />
                              Re-read
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompletedPage;
