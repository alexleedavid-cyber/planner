import type { Task } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { PriorityBadge } from '../common/PriorityBadge';
import { formatDate, formatHours } from '../../utils/helpers';

type TaskCardProps = {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
};

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="font-medium text-slate-900">{task.title}</h4>
          <div className="mt-1 flex flex-wrap gap-2">
            <span className="text-xs text-slate-500">{task.category}</span>
            <span className="text-xs text-slate-400">|</span>
            <span className="text-xs text-slate-500">{task.project}</span>
            <span className="text-xs text-slate-400">|</span>
            <span className="text-xs text-slate-500">{task.targetWeek}주차</span>
          </div>
        </div>
        <div className="flex gap-1">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
        {task.scheduledDate && (
          <span>예정: {formatDate(task.scheduledDate)}</span>
        )}
        <span>마감: {formatDate(task.dueDate)}</span>
        <span>예상: {formatHours(task.estimatedHours)}h</span>
        {task.actualHours != null && (
          <span>실제: {formatHours(task.actualHours)}h</span>
        )}
      </div>
      {task.memo && (
        <p className="mt-2 text-xs text-slate-600">{task.memo}</p>
      )}
      <div className="mt-3 flex gap-2">
        <button
          onClick={onEdit}
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          수정
        </button>
        <button
          onClick={onDelete}
          className="text-sm text-red-600 hover:text-red-700"
        >
          삭제
        </button>
      </div>
    </div>
  );
}
