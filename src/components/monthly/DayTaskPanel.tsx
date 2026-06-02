import type { Task } from '../../types';
import { useApp } from '../../context/AppContext';
import { getTasksByDate } from '../../utils/helpers';
import { StatusBadge } from '../common/StatusBadge';

type DayTaskPanelProps = {
  dateStr: string;
  onTaskClick?: (task: Task) => void;
  onAddTask?: (dateStr: string) => void;
  onClose?: () => void;
};

function formatPanelTitle(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${weekdays[d.getDay()]}) 업무`;
}

export function DayTaskPanel({
  dateStr,
  onTaskClick,
  onAddTask,
  onClose,
}: DayTaskPanelProps) {
  const { tasks, updateTask } = useApp();
  const dayTasks = getTasksByDate(tasks, dateStr, true);

  const handleToggleStatus = (task: Task) => {
    const next = task.status === 'completed' ? 'in_progress' : 'completed';
    updateTask(task.id, { status: next });
  };

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white shadow-sm"
      aria-label={formatPanelTitle(dateStr)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
        <h3 className="text-base font-semibold text-slate-800">
          {formatPanelTitle(dateStr)}
        </h3>
        <div className="flex items-center gap-2">
          {onAddTask && (
            <button
              type="button"
              onClick={() => onAddTask(dateStr)}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              + 업무 추가
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              접기
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2 p-4">
        {dayTasks.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            이 날짜에 등록된 업무가 없습니다.
          </p>
        ) : (
          dayTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2.5"
            >
              <input
                type="checkbox"
                checked={task.status === 'completed'}
                onChange={() => handleToggleStatus(task)}
                className="h-4 w-4 shrink-0 rounded border-slate-300"
                aria-label={`${task.title} 완료 토글`}
              />
              <span
                className={`min-w-0 flex-1 text-sm ${
                  task.status === 'completed'
                    ? 'text-slate-500 line-through'
                    : 'text-slate-800'
                }`}
              >
                {task.title}
              </span>
              <StatusBadge status={task.status} />
              <button
                type="button"
                onClick={() => onTaskClick?.(task)}
                className="shrink-0 text-sm font-medium text-blue-600 hover:text-blue-800"
              >
                수정
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
