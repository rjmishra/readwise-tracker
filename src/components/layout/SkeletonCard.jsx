import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
        <div className="h-5 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
      </div>
      
      <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
      <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-700 rounded mb-6"></div>
      
      <div className="mt-auto space-y-4">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            <div className="h-4 w-4 bg-slate-200 dark:bg-slate-700 rounded"></div>
            <div className="h-4 w-4 bg-slate-200 dark:bg-slate-700 rounded"></div>
            <div className="h-4 w-4 bg-slate-200 dark:bg-slate-700 rounded"></div>
            <div className="h-4 w-4 bg-slate-200 dark:bg-slate-700 rounded"></div>
            <div className="h-4 w-4 bg-slate-200 dark:bg-slate-700 rounded"></div>
          </div>
          <div className="h-8 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
