import GoalWidget from '../components/GoalWidget';

export default function Home() {
  console.log('Home rendered');
  return (
    <div className="flex h-full">
      <div className="flex-1 p-8 space-y-8 overflow-y-auto">
        <h2 className="text-4xl font-serif font-bold text-slate-900 dark:text-slate-100 tracking-tight">Dashboard</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow group">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-4 uppercase tracking-widest group-hover:text-violet-500 transition-colors">Recent Activity</h3>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 italic">No recent activity</p>
          </div>
          
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow group">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-4 uppercase tracking-widest group-hover:text-violet-500 transition-colors">Reading Stats</h3>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 italic">Track your progress</p>
          </div>
          
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow group">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-4 uppercase tracking-widest group-hover:text-violet-500 transition-colors">Upcoming</h3>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 italic">No upcoming items</p>
          </div>
        </div>
      </div>
      <div className="w-80 p-6 border-l border-slate-200 dark:border-slate-700">
        <GoalWidget />
      </div>
    </div>
  );
}