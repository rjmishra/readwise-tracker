import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { List as ListIcon, Kanban, Plus, BookOpen } from 'lucide-react';
import { 
  DndContext, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragOverlay
} from '@dnd-kit/core';
import { 
  SortableContext, 
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import useReadingStore from '../store/useReadingStore';
import EmptyState from '../components/layout/EmptyState';
import SkeletonCard from '../components/layout/SkeletonCard';

// ==========================================
// Kanban Components
// ==========================================

const SortableKanbanCard = ({ item }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, data: item });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const navigate = useNavigate();

  const typeColors = {
    paper: 'bg-violet-500',
    article: 'bg-sky-500',
    book: 'bg-emerald-500'
  };

  const priorityColors = {
    high: 'bg-red-500',
    medium: 'bg-amber-500',
    low: 'bg-slate-500'
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onDoubleClick={() => navigate(`/item/${item.id}`)}
      className={`bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing hover:ring-1 hover:ring-violet-400 ${isDragging ? 'ring-2 ring-violet-500 z-10' : ''}`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className={`px-2 py-0.5 text-[10px] font-semibold text-white rounded uppercase tracking-wider ${typeColors[item.type] || 'bg-slate-500'}`}>
          {item.type}
        </span>
        <div className={`w-2 h-2 rounded-full ${priorityColors[item.priority] || 'bg-slate-300'}`} />
      </div>
      <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200 line-clamp-2 mb-2">
        {item.title}
      </h4>
      <div className="flex items-center justify-between mt-2">
        <div className="flex-1 mr-3">
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
            <div 
              className="bg-violet-500 h-1.5 rounded-full" 
              style={{ width: `${item.progress || 0}%` }}
            />
          </div>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {item.progress || 0}%
        </span>
      </div>
    </div>
  );
};

const KanbanColumn = ({ id, title, items }) => {
  return (
    <div className="flex flex-col bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 h-full max-h-full overflow-hidden">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-white dark:bg-slate-800 rounded-t-xl shrink-0">
        <h3 className="font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs font-bold rounded-full">
          {items.length}
        </span>
      </div>
      
      <div className="flex-1 p-3 overflow-y-auto space-y-3 min-h-[150px]">
        <SortableContext 
          id={id}
          items={items.map(i => i.id)} 
          strategy={verticalListSortingStrategy}
        >
          {items.map(item => (
            <SortableKanbanCard key={item.id} item={item} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

// ==========================================
// Main Page
// ==========================================

const InProgressPage = () => {
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'kanban'
  const { items, updateItem, updateProgress, _hasHydrated } = useReadingStore();
  const navigate = useNavigate();

  const [activeId, setActiveId] = useState(null);

  const inProgressItems = useMemo(() => {
    return items
      .filter(item => item.status === 'in-progress')
      .sort((a, b) => (b.progress || 0) - (a.progress || 0));
  }, [items]);

  const handlePlusFivePages = (item) => {
    const current = item.currentPage || 0;
    const total = item.totalPages || 100; // fallback
    const newPage = Math.min(total, current + 5);
    updateProgress(item.id, newPage);
  };

  // Kanban setup
  const columns = [
    { id: 'to-read', title: 'To Read' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'on-hold', title: 'On Hold' },
    { id: 'completed', title: 'Completed' },
  ];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const itemId = active.id;
    // Determine the container we dropped into.
    // If dropped on an item, over.data.current?.sortable?.containerId has it.
    // If dropped on empty space in column, over.id is the column id.
    const destinationColumnId = over.data.current?.sortable?.containerId || over.id;

    if (columns.map(c => c.id).includes(destinationColumnId)) {
      const item = items.find(i => i.id === itemId);
      if (item && item.status !== destinationColumnId) {
        // Status changed
        let partialUpdate = { status: destinationColumnId };
        if (destinationColumnId === 'completed') {
          partialUpdate.progress = 100;
          partialUpdate.currentPage = item.totalPages || 0;
          partialUpdate.dateCompleted = new Date().toISOString();
        } else if (item.status === 'completed' && destinationColumnId !== 'completed') {
          partialUpdate.dateCompleted = null;
        }
        updateItem(itemId, partialUpdate);
      }
    }
  };

  const getItemsByStatus = (status) => items.filter(item => item.status === status);

  const activeItem = activeId ? items.find(i => i.id === activeId) : null;

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-800">
      {/* Header & Toolbar */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {viewMode === 'list' ? 'In Progress' : 'Reading Board'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {viewMode === 'list' 
              ? `${inProgressItems.length} items currently being read` 
              : 'Drag and drop to move items between statuses'
            }
          </p>
        </div>
        
        <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${
              viewMode === 'list' 
                ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            title="List View"
          >
            <ListIcon className="w-4 h-4" />
            <span className="hidden sm:inline">List</span>
          </button>
          <button
            onClick={() => setViewMode('kanban')}
            className={`p-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${
              viewMode === 'kanban' 
                ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            title="Kanban View"
          >
            <Kanban className="w-4 h-4" />
            <span className="hidden sm:inline">Board</span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'list' ? (
          // List View
          <div className="h-full overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto space-y-4">
              {!_hasHydrated ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : inProgressItems.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="Nothing in progress"
                  description="You don't have any items currently marked as in progress."
                  actionLabel="Browse your library"
                  onAction={() => navigate('/library')}
                />
              ) : (
                inProgressItems.map(item => (
                  <div key={item.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      
                      <div className="flex-1 cursor-pointer" onClick={() => navigate(`/item/${item.id}`)}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white bg-slate-500 rounded">
                            {item.type}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            Last updated {item.lastActiveDate ? new Date(item.lastActiveDate).toLocaleDateString() : 'never'}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-sm italic text-slate-600 dark:text-slate-400">
                          {item.authors?.join(', ')}
                        </p>
                      </div>

                      <div className="md:w-64 shrink-0 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{item.progress || 0}%</span>
                          <span className="text-slate-500">
                            {item.currentPage || 0} / {item.totalPages || '?'} p.
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mb-3">
                          <div 
                            className="bg-violet-500 h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${item.progress || 0}%` }}
                          />
                        </div>
                        <button
                          onClick={() => handlePlusFivePages(item)}
                          disabled={item.currentPage >= item.totalPages}
                          className="w-full py-1.5 flex items-center justify-center gap-1 text-sm font-medium bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 rounded hover:bg-violet-200 dark:hover:bg-violet-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          5 pages
                        </button>
                      </div>

                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          // Kanban View
          <div className="h-full p-6 overflow-x-auto">
            <div className="flex gap-6 h-full min-w-max pb-4">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                {columns.map(col => (
                  <div key={col.id} className="w-80 shrink-0 h-full">
                    <KanbanColumn 
                      id={col.id}
                      title={col.title}
                      items={getItemsByStatus(col.id)}
                    />
                  </div>
                ))}

                <DragOverlay>
                  {activeItem ? <SortableKanbanCard item={activeItem} /> : null}
                </DragOverlay>
              </DndContext>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InProgressPage;
