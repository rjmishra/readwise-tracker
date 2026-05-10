import { useState } from 'react';
import { Pencil, Flame } from 'lucide-react';
import useReadingStore from '../store/useReadingStore';

const GoalWidget = () => {
  console.log('GoalWidget rendered');
  const { items, weeklyGoal, setWeeklyGoal } = useReadingStore();
  const [isEditing, setIsEditing] = useState(false);
  const [tempGoal, setTempGoal] = useState(weeklyGoal);

  const completedThisWeek = items.filter(item => {
    if (item.status !== 'completed' || !item.dateCompleted) return false;
    const completedDate = new Date(item.dateCompleted);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return completedDate > weekAgo;
  }).length;

  const progress = Math.min(completedThisWeek / weeklyGoal, 1);
  const percentage = Math.round(progress * 100);

  const getMotivationalMessage = () => {
    if (percentage < 33) return 'Just getting started';
    if (percentage < 66) return 'Good momentum!';
    if (percentage < 100) return 'Almost there!';
    return 'Goal crushed! 🎉';
  };

  const handleSaveGoal = () => {
    setWeeklyGoal(Number(tempGoal));
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempGoal(weeklyGoal);
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Weekly Goal</h3>
        <button
          onClick={() => setIsEditing(true)}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Pencil className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={tempGoal}
              onChange={(e) => setTempGoal(e.target.value)}
              className="w-20 px-2 py-1 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
              min="1"
            />
            <span className="text-sm text-slate-600 dark:text-slate-400">items per week</span>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleSaveGoal}
              className="px-3 py-1 bg-violet-600 text-white rounded text-sm hover:bg-violet-700"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="px-3 py-1 bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-300 rounded text-sm hover:bg-slate-400 dark:hover:bg-slate-500"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="text-3xl font-serif font-bold text-slate-900 dark:text-slate-100 mb-2 tracking-tight">
            {completedThisWeek} <span className="text-sm font-sans font-normal text-slate-400">/ {weeklyGoal} items</span>
          </div>

          <div className="flex space-x-1.5 mb-4">
            {Array.from({ length: weeklyGoal }, (_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                  i < completedThisWeek
                    ? 'bg-violet-600 shadow-[0_0_8px_rgba(124,58,237,0.4)]'
                    : 'bg-slate-100 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>

          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-6">
            {getMotivationalMessage()}
          </p>

          <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/20">
            <Flame className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wide">
              0 day streak
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default GoalWidget;