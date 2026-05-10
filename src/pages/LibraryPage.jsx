import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Grid, List, Star, X, Edit, ChevronDown, Tag, Filter, SortAsc } from 'lucide-react';
import useReadingStore from '../store/useReadingStore';
import AddEditItemModal from '../components/reading/AddEditItemModal';
import ItemCard from '../components/reading/ItemCard';
import EmptyState from '../components/layout/EmptyState';
import SkeletonCard from '../components/layout/SkeletonCard';
import { BookPlus } from 'lucide-react';

// ─── Reusable Dropdown Filter ───────────────────────────────────────────────
const FilterDropdown = ({ label, icon: Icon, value, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  const active = value && value !== 'All' && value !== null && (Array.isArray(value) ? value.length > 0 : true);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(p => !p)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-all ${
          active
            ? 'bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/20'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-sm'
        } focus:ring-2 focus:ring-violet-500/30 focus:outline-none`}
      >
        {Icon && <Icon className="w-3.5 h-3.5" />}
        <span>{label}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full mt-1.5 left-0 z-30 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 min-w-[160px]">
          {children}
        </div>
      )}
    </div>
  );
};

const DropdownItem = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center gap-2 ${
      active
        ? 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20 font-medium'
        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
    }`}
  >
    {active && <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />}
    {!active && <span className="w-1.5 h-1.5 shrink-0" />}
    {children}
  </button>
);

// ─── LibraryPage ─────────────────────────────────────────────────────────────
const LibraryPage = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('grid');
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const { items, filter, setFilter, sortBy, setSortBy, _hasHydrated } = useReadingStore();

  const allTags = useMemo(() => ['All', ...[...new Set(items.flatMap(item => item.tags))].sort()], [items]);

  const filteredItems = useMemo(() => {
    return items
      .filter(item => {
        if (filter.search && !item.title.toLowerCase().includes(filter.search.toLowerCase()) &&
            !item.authors.some(a => a.toLowerCase().includes(filter.search.toLowerCase()))) return false;
        if (filter.type && item.type !== filter.type) return false;
        if (filter.status && item.status !== filter.status) return false;
        if (filter.priority && item.priority !== filter.priority) return false;
        if (filter.tag && filter.tag.length > 0 && !filter.tag.some(tag => item.tags.includes(tag))) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'title': return a.title.localeCompare(b.title);
          case 'dateAdded': return new Date(b.dateAdded) - new Date(a.dateAdded);
          case 'progress': return b.progress - a.progress;
          case 'rating': return (b.rating || 0) - (a.rating || 0);
          case 'priority': {
            const o = { high: 3, medium: 2, low: 1 };
            return (o[b.priority] || 0) - (o[a.priority] || 0);
          }
          default: return 0;
        }
      });
  }, [items, filter, sortBy]);

  const activeFilterCount = [
    filter.type, filter.status, filter.priority,
    filter.tag?.length > 0 ? 'tag' : null
  ].filter(Boolean).length;

  const clearAllFilters = () => setFilter({ ...filter, type: null, status: null, priority: null, tag: [] });

  const toggleSelect = (id) => {
    const s = new Set(selectedItems);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelectedItems(s);
  };

  const selectAll = () => {
    setSelectedItems(
      selectedItems.size === filteredItems.length ? new Set() : new Set(filteredItems.map(i => i.id))
    );
  };

  const typeColors = { paper: 'bg-violet-500', article: 'bg-sky-500', book: 'bg-emerald-500' };
  const statusColors = { 'to-read': 'bg-slate-500', 'in-progress': 'bg-blue-500', completed: 'bg-green-500', 'on-hold': 'bg-yellow-500' };

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`w-3 h-3 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} />
    ));

  const ItemRow = ({ item }) => (
    <div
      onClick={() => navigate(`/item/${item.id}`)}
      className="flex items-center space-x-4 p-4 border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
    >
      <input type="checkbox" checked={selectedItems.has(item.id)}
        onChange={(e) => { e.stopPropagation(); toggleSelect(item.id); }}
        className="rounded text-violet-600" onClick={e => e.stopPropagation()} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={`px-1.5 py-0.5 text-[10px] font-bold uppercase text-white rounded ${typeColors[item.type] || 'bg-slate-500'}`}>
            {item.type}
          </span>
          <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{item.title}</p>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.authors?.join(', ')}</p>
      </div>
      <span className={`w-24 px-2 py-1 text-xs font-medium text-white rounded-full text-center ${statusColors[item.status] || 'bg-slate-500'}`}>
        {item.status?.replace('-', ' ')}
      </span>
      <div className="w-20">
        <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-1.5">
          <div className="bg-violet-500 h-1.5 rounded-full" style={{ width: `${item.progress}%` }} />
        </div>
        <p className="text-xs text-slate-400 text-right mt-0.5">{item.progress}%</p>
      </div>
      <div className="w-20 flex">{renderStars(item.rating)}</div>
      <span className="w-24 text-xs text-slate-400">
        {item.dateAdded ? new Date(item.dateAdded).toLocaleDateString() : '—'}
      </span>
      <button
        onClick={(e) => { e.stopPropagation(); setEditingItem(item); setEditModalOpen(true); }}
        aria-label="Edit item"
        className="p-1.5 text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-lg transition-colors"
      >
        <Edit className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      {/* ── Filter Bar ── */}
      <div className="sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 px-6 py-3 z-10">
        <div className="flex flex-wrap items-center gap-2.5">

          {/* Type pill buttons */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-full border border-slate-200 dark:border-slate-800">
            {['All', 'paper', 'article', 'book'].map(t => {
              const label = t === 'All' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1) + 's';
              const active = t === 'All' ? !filter.type : filter.type === t;
              return (
                <button
                  key={t}
                  onClick={() => setFilter({ ...filter, type: t === 'All' ? null : t })}
                  className={`px-4 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all ${
                    active ? 'bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-200 shadow-sm' : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="w-px h-5 bg-slate-200 dark:bg-slate-700" />

          {/* Status dropdown */}
          <FilterDropdown label={filter.status ? filter.status.replace('-', ' ') : 'Status'} value={filter.status}>
            {['All', 'to-read', 'in-progress', 'completed', 'on-hold'].map(s => (
              <DropdownItem
                key={s}
                active={s === 'All' ? !filter.status : filter.status === s}
                onClick={() => { setFilter({ ...filter, status: s === 'All' ? null : s }); }}
              >
                {s === 'All' ? 'All Statuses' : s.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}
              </DropdownItem>
            ))}
          </FilterDropdown>

          {/* Priority dropdown */}
          <FilterDropdown label={filter.priority ? filter.priority.charAt(0).toUpperCase() + filter.priority.slice(1) : 'Priority'} value={filter.priority}>
            {['All', 'high', 'medium', 'low'].map(p => (
              <DropdownItem
                key={p}
                active={p === 'All' ? !filter.priority : filter.priority === p}
                onClick={() => setFilter({ ...filter, priority: p === 'All' ? null : p })}
              >
                {p === 'All' ? 'All Priorities' : p.charAt(0).toUpperCase() + p.slice(1)}
              </DropdownItem>
            ))}
          </FilterDropdown>

          {/* Tags dropdown — single-select, with All Tags option */}
          <FilterDropdown
            label={
              filter.tag?.length > 0
                ? filter.tag.length === 1 ? filter.tag[0] : `${filter.tag.length} tags`
                : 'Tags'
            }
            icon={Tag}
            value={filter.tag?.length > 0 ? 'active' : null}
          >
            <div className="max-h-56 overflow-y-auto">
              <DropdownItem
                active={!filter.tag || filter.tag.length === 0}
                onClick={() => setFilter({ ...filter, tag: [] })}
              >
                All Tags
              </DropdownItem>
              <div className="my-1 mx-3 border-t border-slate-100 dark:border-slate-700" />
              {allTags.slice(1).map(tag => {
                const isActive = filter.tag?.includes(tag);
                return (
                  <DropdownItem
                    key={tag}
                    active={isActive}
                    onClick={() => {
                      const currentTags = filter.tag || [];
                      const next = isActive
                        ? currentTags.filter(t => t !== tag)
                        : [...currentTags, tag];
                      setFilter({ ...filter, tag: next });
                    }}
                  >
                    {tag}
                  </DropdownItem>
                );
              })}
            </div>
          </FilterDropdown>

          {/* Clear filters */}
          {activeFilterCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors font-medium"
            >
              <X className="w-3 h-3" /> Clear ({activeFilterCount})
            </button>
          )}

          <div className="flex-1" />

          {/* Sort */}
          <FilterDropdown label={`Sort: ${sortBy.replace(/([A-Z])/g, ' $1')}`} icon={SortAsc} value={sortBy}>
            {[
              { value: 'dateAdded', label: 'Date Added' },
              { value: 'title', label: 'Title A–Z' },
              { value: 'progress', label: 'Progress' },
              { value: 'rating', label: 'Rating' },
              { value: 'priority', label: 'Priority' },
            ].map(s => (
              <DropdownItem key={s.value} active={sortBy === s.value} onClick={() => setSortBy(s.value)}>
                {s.label}
              </DropdownItem>
            ))}
          </FilterDropdown>

          {/* View toggle */}
          <div className="flex bg-slate-100 dark:bg-slate-900 rounded-full p-1 border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`p-1.5 rounded-full transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 text-violet-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`p-1.5 rounded-full transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 text-violet-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Active tag pills */}
        {filter.tag?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {filter.tag.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-full text-xs font-medium">
                {tag}
                <button onClick={() => setFilter({ ...filter, tag: filter.tag.filter(t => t !== tag) })} aria-label={`Remove ${tag} filter`} className="hover:text-violet-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedItems.size > 0 && (
        <div className="bg-violet-50 dark:bg-violet-900/20 border-b border-violet-200 dark:border-violet-700 px-6 py-2.5 flex items-center justify-between">
          <span className="text-sm text-violet-800 dark:text-violet-200 font-medium">
            {selectedItems.size} item{selectedItems.size > 1 ? 's' : ''} selected
          </span>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition-colors">Delete Selected</button>
            <button className="px-3 py-1.5 bg-slate-600 text-white rounded-lg text-xs font-semibold hover:bg-slate-700 transition-colors">Change Status</button>
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="px-6 py-2 text-xs text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
        {_hasHydrated && `${filteredItems.length} of ${items.length} items`}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {!_hasHydrated ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={BookPlus}
            title={items.length === 0 ? 'Your library is empty' : 'No items match your filter'}
            description={items.length === 0
              ? 'Start building your reading list by adding books, articles, or research papers.'
              : 'Try adjusting your search or filter criteria.'}
            actionLabel={items.length === 0 ? 'Add your first item' : activeFilterCount > 0 ? 'Clear filters' : null}
            onAction={items.length === 0 ? () => setAddModalOpen(true) : clearAllFilters}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {filteredItems.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center space-x-4 p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
              <input type="checkbox"
                checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
                onChange={selectAll} className="rounded text-violet-600" />
              <span className="flex-1 text-xs font-bold uppercase tracking-wider text-slate-500">Title &amp; Authors</span>
              <span className="w-24 text-xs font-bold uppercase tracking-wider text-slate-500">Status</span>
              <span className="w-20 text-xs font-bold uppercase tracking-wider text-slate-500">Progress</span>
              <span className="w-20 text-xs font-bold uppercase tracking-wider text-slate-500">Rating</span>
              <span className="w-24 text-xs font-bold uppercase tracking-wider text-slate-500">Added</span>
              <span className="w-8" />
            </div>
            {filteredItems.map(item => <ItemRow key={item.id} item={item} />)}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <AddEditItemModal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} item={editingItem} onSave={() => setEditModalOpen(false)} />
      <AddEditItemModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} onSave={() => setAddModalOpen(false)} />
    </div>
  );
};

export default LibraryPage;