import { PRIORITY_LABELS } from '../../utils/helpers';
import type { TaskPriority } from '../../types';

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-50 text-blue-600',
  high: 'bg-amber-100 text-amber-700',
  critical: 'bg-red-100 text-red-700',
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-xs ${
        PRIORITY_COLORS[priority] ?? 'bg-slate-100'
      }`}
    >
      {PRIORITY_LABELS[priority] ?? priority}
    </span>
  );
}
