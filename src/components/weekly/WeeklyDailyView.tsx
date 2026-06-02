import type { Task } from '../../types';
import { useApp } from '../../context/AppContext';
import { getTasksByDate, getWeekDays } from '../../utils/helpers';
import { StatusBadge } from '../common/StatusBadge';

type WeeklyDailyViewProps = {
  year: number;
  month: number;
  weekNumber: 1 | 2 | 3 | 4;
  onTaskClick?: (task: Task) => void;
};

const WEEKDAY_NAMES = ['월', '화', '수', '목', '금'];

export function WeeklyDailyView({
  year,
  month,
  weekNumber,
  onTaskClick,
}: WeeklyDailyViewProps) {
  const { tasks, updateTask } = useApp();
  const weekDates = getWeekDays(year, month, weekNumber);

  const handleToggleStatus = (task: Task) => {
    const next = task.status === 'completed' ? 'in_progress' : 'completed';
    updateTask(task.id, { status: next });
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {weekDates.map((dateStr, i) => {
        const dayTasks = getTasksByDate(tasks, dateStr, true);
        const displayDate = dateStr ? new Date(dateStr + 'T12:00:00') : null;
        const dayLabel = displayDate
          ? `${WEEKDAY_NAMES[i]} ${displayDate.getMonth() + 1}/${displayDate.getDate()}`
          : '';

        return (
          <div
            key={dateStr}
            className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
          >
            <h4 className="mb-2 border-b border-slate-100 pb-2 text-sm font-semibold text-slate-700">
              {dayLabel}
            </h4>
            <div className="space-y-2">
              {dayTasks.length === 0 ? (
                <p className="text-xs text-slate-400">등록된 업무 없음</p>
              ) : (
                dayTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2"
                  >
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => handleToggleStatus(task)}
                      className="mt-0.5 h-4 w-4 rounded"
                    />
                    <div className="min-w-0 flex-1">
                      <button
                        onClick={() => onTaskClick?.(task)}
                        className={`block w-full truncate text-left text-sm ${
                          task.status === 'completed' ? 'text-slate-500 line-through' : 'text-slate-800'
                        }`}
                      >
                        {task.title}
                      </button>
                      <div className="mt-1 flex items-center gap-1">
                        <StatusBadge status={task.status} />
                        {task.dueDate === dateStr && (
                          <span className="text-xs text-amber-600">마감</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
