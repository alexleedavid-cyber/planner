import type { Task } from '../../types';
import { getTasksByDate } from '../../utils/helpers';
import { getCalendarDays } from '../../utils/calendar';

const VISIBLE_TASKS_PER_DAY = 3;

type MonthlyCalendarViewProps = {
  year: number;
  month: number;
  tasks: Task[];
  selectedDate?: string | null;
  onSelectDate?: (dateStr: string) => void;
  onTaskClick?: (task: Task) => void;
};

const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

export function MonthlyCalendarView({
  year,
  month,
  tasks,
  selectedDate = null,
  onSelectDate,
  onTaskClick,
}: MonthlyCalendarViewProps) {
  const days = getCalendarDays(year, month);

  const getTasksForDate = (dateStr: string | null): Task[] => {
    if (!dateStr) return [];
    return getTasksByDate(tasks, dateStr, true);
  };

  const handleSelect = (dateStr: string) => {
    if (!onSelectDate) return;
    onSelectDate(dateStr);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="border-r border-slate-200 py-2 text-center text-xs font-medium text-slate-600 last:border-r-0"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((dateStr, idx) => {
          const dayTasks = getTasksForDate(dateStr);
          const dayNum = dateStr ? parseInt(dateStr.slice(8, 10), 10) : null;
          const isCurrentMonth =
            dateStr &&
            dateStr.startsWith(`${year}-${String(month).padStart(2, '0')}`);
          const isSelected = Boolean(dateStr && selectedDate === dateStr);
          const canSelect = Boolean(dateStr && isCurrentMonth && onSelectDate);

          return (
            <div
              key={idx}
              role={canSelect ? 'button' : undefined}
              tabIndex={canSelect ? 0 : undefined}
              onClick={() => {
                if (canSelect && dateStr) handleSelect(dateStr);
              }}
              onKeyDown={(e) => {
                if (!canSelect || !dateStr) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelect(dateStr);
                }
              }}
              className={`relative isolate min-h-[100px] border-b border-r border-slate-200 p-2 last:border-r-0 transition-colors ${
                isCurrentMonth ? 'bg-white' : 'bg-slate-50'
              } ${isSelected ? 'bg-primary-50 ring-2 ring-inset ring-primary-400' : ''} ${
                canSelect ? 'cursor-pointer hover:bg-slate-50/80' : ''
              }`}
            >
              <span
                className={`inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-full px-1 text-xs font-medium ${
                  isSelected
                    ? 'bg-primary-600 text-white'
                    : isCurrentMonth
                      ? 'text-slate-700'
                      : 'text-slate-400'
                }`}
              >
                {dayNum ?? ''}
              </span>
              <div className="relative z-10 mt-1 flex flex-col gap-1">
                {dayTasks.slice(0, VISIBLE_TASKS_PER_DAY).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (dateStr && isCurrentMonth) handleSelect(dateStr);
                      onTaskClick?.(t);
                    }}
                    className="pointer-events-auto block w-full max-w-full truncate rounded bg-primary-50 px-1.5 py-0.5 text-left text-xs text-primary-800 hover:bg-primary-100"
                    title={t.title}
                  >
                    {t.title}
                  </button>
                ))}
                {dayTasks.length > VISIBLE_TASKS_PER_DAY && dateStr && isCurrentMonth && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSelect(dateStr);
                    }}
                    title="클릭하면 이 날짜의 전체 업무를 볼 수 있습니다"
                    className="pointer-events-auto relative z-20 w-full min-h-[2rem] cursor-pointer rounded border border-transparent px-1.5 py-1.5 text-left text-xs font-semibold text-primary-700 underline decoration-primary-400 underline-offset-2 hover:border-primary-200 hover:bg-primary-50 hover:text-primary-900"
                  >
                    +{dayTasks.length - VISIBLE_TASKS_PER_DAY}건
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
