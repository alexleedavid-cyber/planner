import { useApp } from '../context/AppContext';
import { MonthSelector } from '../components/common/MonthSelector';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatHours, getTimeDiff } from '../utils/helpers';
import type { Task } from '../types';

export function TimeRecordTab() {
  const { tasks, updateTask } = useApp();

  const handleActualHoursChange = (task: Task, value: string) => {
    const num = value === '' ? undefined : Number(value);
    updateTask(task.id, { actualHours: num });
  };

  const handleActualStartDate = (task: Task, value: string) => {
    updateTask(task.id, { actualStartDate: value || undefined });
  };

  const handleActualEndDate = (task: Task, value: string) => {
    updateTask(task.id, { actualEndDate: value || undefined });
  };

  return (
    <div className="space-y-6">
      <MonthSelector />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-4 py-3 text-left font-medium text-slate-700">업무명</th>
              <th className="px-4 py-3 text-left font-medium text-slate-700">카테고리</th>
              <th className="px-4 py-3 text-center font-medium text-slate-700">상태</th>
              <th className="px-4 py-3 text-center font-medium text-slate-700">
                예상(h)
              </th>
              <th className="px-4 py-3 text-center font-medium text-slate-700">
                실제(h)
              </th>
              <th className="px-4 py-3 text-center font-medium text-slate-700">차이</th>
              <th className="px-4 py-3 text-left font-medium text-slate-700">시작일</th>
              <th className="px-4 py-3 text-left font-medium text-slate-700">종료일</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const { diff, isOver } = getTimeDiff(
                task.estimatedHours,
                task.actualHours
              );
              return (
                <tr
                  key={task.id}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium text-slate-900">{task.title}</td>
                  <td className="px-4 py-3 text-slate-600">{task.category}</td>
                  <td className="px-4 py-3 text-center">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="px-4 py-3 text-center">{formatHours(task.estimatedHours)}</td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={task.actualHours ?? ''}
                      onChange={(e) =>
                        handleActualHoursChange(task, e.target.value)
                      }
                      className="w-16 rounded border border-slate-300 px-2 py-1 text-center"
                      placeholder="-"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    {task.actualHours != null ? (
                      <span
                        className={
                          isOver ? 'text-red-600' : diff < 0 ? 'text-emerald-600' : ''
                        }
                      >
                        {isOver ? '+' : ''}
                        {formatHours(diff)}h
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="date"
                      value={task.actualStartDate ?? ''}
                      onChange={(e) => handleActualStartDate(task, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="date"
                      value={task.actualEndDate ?? ''}
                      onChange={(e) => handleActualEndDate(task, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {tasks.length === 0 && (
        <p className="text-center text-slate-500">등록된 업무가 없습니다.</p>
      )}
    </div>
  );
}
