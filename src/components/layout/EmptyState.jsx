import React from 'react';

const EmptyState = ({ icon: Icon, title, description, actionLabel, onAction }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-slate-400 dark:text-slate-500" />
      </div>
      <h3 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-2 font-serif" style={{ fontFamily: 'Lora, serif' }}>
        {title}
      </h3>
      <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="bg-violet-600 hover:bg-violet-700 text-white font-medium px-6 py-2.5 rounded-lg shadow-sm transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
