import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MonthSelector } from '../components/common/MonthSelector';
import { StatusBadge } from '../components/common/StatusBadge';
import { TaskFormModal } from '../components/monthly/TaskFormModal';
import { WeeklyDailyView } from '../components/weekly/WeeklyDailyView';
import { getTasksByWeek } from '../utils/helpers';
import type { Task } from '../types';
import type { WeeklyRecord } from '../types';

type WeekTab = 1 | 2 | 3 | 4;
type WeeklyViewMode = 'summary' | 'daily';

export function WeeklyExecutionTab() {
  const {
    year,
    month,
    tasks,
    getOrCreateWeeklyRecord,
    updateWeeklyRecord,
    updateTask,
  } = useApp();

  const [activeWeek, setActiveWeek] = useState<WeekTab>(1);
  const [viewMode, setViewMode] = useState<WeeklyViewMode>('summary');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const weekTasks = getTasksByWeek(tasks, activeWeek);
  const record = getOrCreateWeeklyRecord(activeWeek);

  const handleToggleTaskStatus = (task: Task) => {
    const next: Task['status'] =
      task.status === 'completed' ? 'in_progress' : 'completed';
    updateTask(task.id, { status: next });
  };

  const handleUpdateRecord = <K extends keyof WeeklyRecord>(
    key: K,
    value: WeeklyRecord[K]
  ) => {
    updateWeeklyRecord(activeWeek, { [key]: value });
  };

  const addToList = (
    key: 'completedThisWeek' | 'incompleteThisWeek' | 'nextWeekPlan' | 'issues' | 'helpNeeded',
    value: string
  ) => {
    if (!value.trim()) return;
    const arr = [...(record[key] ?? []), value.trim()];
    handleUpdateRecord(key, arr);
  };

  const removeFromList = (
    key: 'completedThisWeek' | 'incompleteThisWeek' | 'nextWeekPlan' | 'issues' | 'helpNeeded',
    idx: number
  ) => {
    const arr = record[key].filter((_, i) => i !== idx);
    handleUpdateRecord(key, arr);
  };

  return (
    <div className="space-y-6">
      <MonthSelector />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {([1, 2, 3, 4] as const).map((w) => (
          <button
            key={w}
            onClick={() => setActiveWeek(w)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeWeek === w
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {w}주차
          </button>
        ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setIsAddOpen(true);
              setEditingTask(null);
            }}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            + 업무 추가
          </button>
          <div className="flex rounded-lg border border-slate-200 p-0.5">
          <button
            onClick={() => setViewMode('summary')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              viewMode === 'summary' ? 'bg-primary-100 text-primary-700' : 'text-slate-600'
            }`}
          >
            주차 요약 보기
          </button>
          <button
            onClick={() => setViewMode('daily')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              viewMode === 'daily' ? 'bg-primary-100 text-primary-700' : 'text-slate-600'
            }`}
          >
            일자별 보기
          </button>
          </div>
        </div>
      </div>

      {(editingTask || isAddOpen) && (
        <TaskFormModal
          task={editingTask}
          initialTargetWeek={isAddOpen ? activeWeek : undefined}
          onClose={() => {
            setEditingTask(null);
            setIsAddOpen(false);
          }}
        />
      )}

      {viewMode === 'daily' ? (
        <WeeklyDailyView
          year={year}
          month={month}
          weekNumber={activeWeek}
          onTaskClick={(t) => {
            setEditingTask(t);
            setIsAddOpen(false);
          }}
        />
      ) : (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h3 className="font-semibold">이번 주 업무 (월간 계획 연결)</h3>
          <div className="space-y-2">
            {weekTasks.length === 0 ? (
              <p className="text-sm text-slate-500">해당 주차 업무가 없습니다.</p>
            ) : (
              weekTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => handleToggleTaskStatus(task)}
                      className="h-4 w-4 shrink-0 rounded"
                    />
                    <span
                      className={
                        task.status === 'completed' ? 'text-slate-500 line-through' : ''
                      }
                    >
                      {task.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={task.status} />
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTask(task);
                        setIsAddOpen(false);
                      }}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      수정
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold">주간 기록 템플릿</h3>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              이번 주 핵심 목표
            </label>
            <input
              type="text"
              value={record.weeklyGoal}
              onChange={(e) => handleUpdateRecord('weeklyGoal', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="이번 주 핵심 목표"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              이번 주 완료
            </label>
            <ul className="mt-1 space-y-1">
              {record.completedThisWeek.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600">• {item}</span>
                  <button
                    onClick={() => removeFromList('completedThisWeek', i)}
                    className="text-red-500 hover:text-red-600"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <AddItemInput
              onAdd={(v) => addToList('completedThisWeek', v)}
              placeholder="완료 항목 추가"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              이번 주 미완료
            </label>
            <ul className="mt-1 space-y-1">
              {record.incompleteThisWeek.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600">• {item}</span>
                  <button
                    onClick={() => removeFromList('incompleteThisWeek', i)}
                    className="text-red-500 hover:text-red-600"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <AddItemInput
              onAdd={(v) => addToList('incompleteThisWeek', v)}
              placeholder="미완료 항목 추가"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              다음 주 계획
            </label>
            <ul className="mt-1 space-y-1">
              {record.nextWeekPlan.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600">• {item}</span>
                  <button
                    onClick={() => removeFromList('nextWeekPlan', i)}
                    className="text-red-500 hover:text-red-600"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <AddItemInput
              onAdd={(v) => addToList('nextWeekPlan', v)}
              placeholder="다음 주 계획 추가"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              이슈
            </label>
            <ul className="mt-1 space-y-1">
              {record.issues.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600">• {item}</span>
                  <button
                    onClick={() => removeFromList('issues', i)}
                    className="text-red-500 hover:text-red-600"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <AddItemInput
              onAdd={(v) => addToList('issues', v)}
              placeholder="이슈 추가"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              도움 필요사항
            </label>
            <ul className="mt-1 space-y-1">
              {record.helpNeeded.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600">• {item}</span>
                  <button
                    onClick={() => removeFromList('helpNeeded', i)}
                    className="text-red-500 hover:text-red-600"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <AddItemInput
              onAdd={(v) => addToList('helpNeeded', v)}
              placeholder="도움 필요사항 추가"
            />
          </div>
        </div>
      </div>
      )}
    </div>
  );
}

function AddItemInput({
  onAdd,
  placeholder,
}: {
  onAdd: (v: string) => void;
  placeholder: string;
}) {
  const [value, setValue] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(value);
    setValue('');
  };
  return (
    <form onSubmit={handleSubmit} className="mt-1 flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="flex-1 rounded border border-slate-300 px-2 py-1 text-sm"
      />
      <button
        type="submit"
        className="rounded bg-slate-100 px-2 py-1 text-sm hover:bg-slate-200"
      >
        추가
      </button>
    </form>
  );
}
