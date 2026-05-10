import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';

const typeColors = {
  paper: 'bg-violet-500',
  article: 'bg-sky-500',
  book: 'bg-emerald-500'
};

const statusColors = {
  'to-read': 'bg-slate-500',
  'in-progress': 'bg-blue-500',
  completed: 'bg-green-500',
  'on-hold': 'bg-yellow-500'
};

const priorityColors = {
  high: 'bg-red-500',
  medium: 'bg-amber-500',
  low: 'bg-slate-500'
};

const renderStars = (rating) => {
  return Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      className={`w-3 h-3 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
    />
  ));
};

const ItemCard = ({ item, selectable = false, selected = false, onToggleSelect = null }) => {
  const navigate = useNavigate();

  const handleCardClick = (e) => {
    navigate(`/item/${item.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group bg-white dark:bg-slate-800/50 rounded-2xl p-4 shadow-sm border transition-all duration-300 cursor-pointer relative ${
        selected 
          ? 'border-violet-500 ring-2 ring-violet-500/20 bg-violet-50/30 dark:bg-violet-900/10' 
          : 'border-slate-200 dark:border-slate-800 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-xl hover:shadow-violet-500/5 hover:-translate-y-1'
      }`}
    >
      {selectable && (
        <div className="absolute top-4 right-4 z-10" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect && onToggleSelect(item.id)}
            className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 cursor-pointer"
          />
        </div>
      )}

      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 text-xs font-medium text-white rounded ${typeColors[item.type] || 'bg-slate-500'}`}>
            {item.type}
          </span>
          <div className={`w-2 h-2 rounded-full ${priorityColors[item.priority] || 'bg-slate-300'}`} />
        </div>
      </div>
      <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-slate-100 mb-0.5 pr-6 leading-snug tracking-tight">
        {item.title}
      </h3>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
        {item.authors?.join(', ')}
      </p>
      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 mb-4 font-medium uppercase tracking-wider">
        <span>{item.source}</span>
        {item.year && (
          <>
            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
            <span>{item.year}</span>
          </>
        )}
      </div>
      {(item.status === 'Reading' || item.status === 'Read' || item.status === 'in-progress' || item.status === 'completed') && (
        <div className="mb-4">
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-violet-500 h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(139,92,246,0.5)]"
              style={{ width: `${item.progress}%` }}
            />
          </div>
        </div>
      )}
      <div className="flex items-center justify-between mb-2">
        <span className={`px-2 py-1 text-xs font-medium text-white rounded ${statusColors[item.status] || 'bg-slate-500'}`}>
          {item.status.replace('-', ' ')}
        </span>
        {item.rating && (
          <div className="flex">
            {renderStars(item.rating)}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {item.tags?.slice(0, 3).map(tag => (
          <span key={tag} className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md uppercase tracking-wider">
            {tag}
          </span>
        ))}
        {item.tags?.length > 3 && (
          <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-md uppercase tracking-wider">
            +{item.tags.length - 3}
          </span>
        )}
      </div>
    </div>
  );
};

export default ItemCard;
